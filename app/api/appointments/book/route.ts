import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
// Use existing environment variables - try service role key first, fallback to anon key
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Create supabase client function (will be called inside POST handler)
function getSupabaseClient() {
  // Use service role key if available, otherwise use anon key (will be subject to RLS)
  const keyToUse = process.env.SUPABASE_SERVICE_ROLE_KEY || 
                   process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY || 
                   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  if (!keyToUse) {
    console.error('❌ No Supabase key found!')
    return null
  }

  const isServiceRole = !!(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY)
  
  if (!isServiceRole) {
    console.warn('⚠️ Using anon key - RLS policies will apply. For admin operations, use service role key.')
  }

  return createClient(
    supabaseUrl, 
    keyToUse,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )
}

const bookingSchema = z.object({
  doctorId: z.string().uuid('Invalid doctor ID'),
  hospitalId: z.string().uuid().optional().nullable(),
  appointmentDatetime: z.string().datetime('Invalid datetime format'),
  notes: z.string().optional()
})

export async function POST(request: NextRequest) {
  try {
    // Get supabase client
    const supabase = getSupabaseClient()
    if (!supabase) {
      return NextResponse.json(
        { 
          error: 'Server configuration error: No Supabase key found',
          hint: 'Please check your .env.local file has NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY'
        },
        { status: 500 }
      )
    }

    // Get patient ID from auth header
    const authHeader = request.headers.get('authorization')
    let patientId: string | null = null

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7)
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser(token)
        if (authError) {
          console.error('Auth error:', authError)
          return NextResponse.json(
            { error: 'Invalid authentication token' },
            { status: 401 }
          )
        }
        patientId = user?.id ?? null
      } catch (error) {
        console.error('Error verifying token:', error)
        return NextResponse.json(
          { error: 'Authentication failed' },
          { status: 401 }
        )
      }
    }

    if (!patientId) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in to book an appointment.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const parsed = bookingSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: parsed.error.flatten()
        },
        { status: 400 }
      )
    }

    const { doctorId, hospitalId, appointmentDatetime, notes } = parsed.data

    // Validate appointment datetime is in the future
    const appointmentDate = new Date(appointmentDatetime)
    if (appointmentDate <= new Date()) {
      return NextResponse.json(
        { error: 'Appointment date must be in the future' },
        { status: 400 }
      )
    }

    // Get or create doc_hosp relationship
    // First, get default PiHealth hospital
    let hosId: string | null = hospitalId || null

    if (!hosId) {
      // First, try to find existing PiHealth hospital using * to get all columns
      let { data: hospitalData, error: hospitalError } = await supabase
        .from('hospital')
        .select('*')
        .ilike('name', '%pihealth%')
        .limit(1)
        .maybeSingle()

      // If that fails, try alternative query
      if (hospitalError || !hospitalData) {
        const altResult = await supabase
          .from('hospital')
          .select('*')
          .or('name.ilike.%pihealth%,name.ilike.%pi health%')
          .limit(1)
          .maybeSingle()
        
        if (!altResult.error && altResult.data) {
          hospitalData = altResult.data
          hospitalError = null
        } else if (altResult.error) {
          hospitalError = altResult.error
        }
      }

      // Extract hospital ID from any possible column name
      if (hospitalData) {
        // Try all possible column name variations
        const data = hospitalData as any
        hosId = data.hos_id || data.Hos_id || data.id || data.hospital_id || null
        
        if (hosId) {
          console.log('Found existing PiHealth hospital with ID:', hosId)
        }
      }

      // If not found, create default PiHealth hospital
      if (!hosId) {
        console.log('Creating default PiHealth hospital...')
        
        // Try to insert without specifying primary key (let DB generate it)
        let { data: newHospital, error: createError } = await supabase
          .from('hospital')
          .insert({
            name: 'PiHealth Hospital',
            city: 'Default City',
            address: 'Default Address'
          })
          .select('*')
          .single()

        // If that fails, try minimal insert
        if (createError) {
          console.log('First insert attempt failed, trying minimal insert...', createError.message)
          const fallbackResult = await supabase
            .from('hospital')
            .insert({
              name: 'PiHealth Hospital',
              city: 'Default City'
            })
            .select('*')
            .single()

          if (fallbackResult.error) {
            console.error('Error creating default hospital:', fallbackResult.error)
            return NextResponse.json(
              { 
                error: `Failed to create default hospital: ${fallbackResult.error.message}. Please ensure hospital table exists and has name and city columns.`,
                hint: 'You may need to run the migration to create the default PiHealth hospital.'
              },
              { status: 500 }
            )
          }

          newHospital = fallbackResult.data
          createError = null
        }

        if (newHospital) {
          const data = newHospital as any
          hosId = data.hos_id || data.Hos_id || data.id || data.hospital_id || null
          console.log('Created default PiHealth hospital with ID:', hosId)
        }
      }
    }

    if (!hosId) {
      return NextResponse.json(
        { error: 'Failed to determine hospital for appointment' },
        { status: 500 }
      )
    }

    // Find or create doc_hosp relationship (handle column name variations)
    let docHosId: string | null = null

    // Check if doc_hosp relationship already exists
    // Use select('*') to get all columns regardless of naming
    let { data: existingDocHosp, error: docHospError } = await supabase
      .from('doc_hosp')
      .select('*')
      .eq('doc_id', doctorId)
      .eq('hos_id', hosId)
      .maybeSingle()

    // If that fails, try with uppercase column names
    if (docHospError && (docHospError.message?.includes('column') || docHospError.message?.includes('does not exist'))) {
      const result = await supabase
        .from('doc_hosp')
        .select('*')
        .eq('Doc_id', doctorId)
        .eq('Hos_id', hosId)
        .maybeSingle()
      existingDocHosp = result.data
      docHospError = result.error
    }

    // If still fails, try with mixed case
    if (docHospError && (docHospError.message?.includes('column') || docHospError.message?.includes('does not exist'))) {
      const result = await supabase
        .from('doc_hosp')
        .select('*')
        .eq('doc_id', doctorId)
        .eq('Hos_id', hosId)
        .maybeSingle()
      existingDocHosp = result.data
      docHospError = result.error
    }

    // If still fails, try other mixed case
    if (docHospError && (docHospError.message?.includes('column') || docHospError.message?.includes('does not exist'))) {
      const result = await supabase
        .from('doc_hosp')
        .select('*')
        .eq('Doc_id', doctorId)
        .eq('hos_id', hosId)
        .maybeSingle()
      existingDocHosp = result.data
      docHospError = result.error
    }

    if (docHospError) {
      console.error('Error finding doc_hosp relationship:', docHospError)
      return NextResponse.json(
        { error: `Failed to find doctor-hospital relationship: ${docHospError.message}` },
        { status: 500 }
      )
    }

    // Extract doc_hos_id from any possible column name
    if (existingDocHosp) {
      const data = existingDocHosp as any
      docHosId = data.doc_hos_id || data.Doc_Hos_id || data.doc_hos_ID || null
    } else {
      // Create new doc_hosp relationship
      // Try lowercase first
      let { data: newDocHosp, error: createError } = await supabase
        .from('doc_hosp')
        .insert({
          doc_id: doctorId,
          hos_id: hosId
        })
        .select('*')
        .single()

      // Fallback to uppercase if lowercase fails
      if (createError && (createError.message?.includes('column') || createError.message?.includes('does not exist'))) {
        const result = await supabase
          .from('doc_hosp')
          .insert({
            Doc_id: doctorId,
            Hos_id: hosId
          })
          .select('*')
          .single()
        newDocHosp = result.data
        createError = result.error
      }

      // Try mixed case combinations
      if (createError && (createError.message?.includes('column') || createError.message?.includes('does not exist'))) {
        const result = await supabase
          .from('doc_hosp')
          .insert({
            doc_id: doctorId,
            Hos_id: hosId
          })
          .select('*')
          .single()
        newDocHosp = result.data
        createError = result.error
      }

      if (createError && (createError.message?.includes('column') || createError.message?.includes('does not exist'))) {
        const result = await supabase
          .from('doc_hosp')
          .insert({
            Doc_id: doctorId,
            hos_id: hosId
          })
          .select('*')
          .single()
        newDocHosp = result.data
        createError = result.error
      }

      if (createError) {
        console.error('Error creating doc_hosp relationship:', createError)
        return NextResponse.json(
          { error: `Failed to create doctor-hospital relationship: ${createError.message}` },
          { status: 500 }
        )
      }

      // Extract doc_hos_id from any possible column name
      if (newDocHosp) {
        const data = newDocHosp as any
        docHosId = data.doc_hos_id || data.Doc_Hos_id || data.doc_hos_ID || null
      }
    }

    if (!docHosId) {
      return NextResponse.json(
        { error: 'Failed to create doctor-hospital relationship' },
        { status: 500 }
      )
    }

    // Create appointment with proper relationships
    // Log which key we're using
    if (!supabaseServiceKey) {
      console.warn('⚠️ WARNING: Using anon key - RLS policies will apply. Set SUPABASE_SERVICE_ROLE_KEY to bypass RLS.')
    }
    
    // Try lowercase column names first
    let { data, error } = await supabase
      .from('appointment')
      .insert({
        pid: patientId,
        doc_hos_id: docHosId,
        appointment_datetime: appointmentDatetime,
        status: 'pending',
        notes: notes || null
      })
      .select('*')
      .single()

    // If that fails, try uppercase column names
    if (error && (error.message?.includes('column') || error.message?.includes('does not exist'))) {
      console.log('Trying with uppercase column names...')
      const result = await supabase
        .from('appointment')
        .insert({
          Pid: patientId,
          Doc_Hos_id: docHosId,
          appointment_datetime: appointmentDatetime,
          status: 'pending',
          notes: notes || null
        })
        .select('*')
        .single()
      data = result.data
      error = result.error
    }

    // If still fails, try mixed case
    if (error && (error.message?.includes('column') || error.message?.includes('does not exist'))) {
      console.log('Trying with mixed case column names...')
      const result = await supabase
        .from('appointment')
        .insert({
          pid: patientId,
          Doc_Hos_id: docHosId,
          appointment_datetime: appointmentDatetime,
          status: 'pending',
          notes: notes || null
        })
        .select('*')
        .single()
      data = result.data
      error = result.error
    }

    if (error) {
      console.error('Error booking appointment:', error)
      console.error('Error details:', JSON.stringify(error, null, 2))
      return NextResponse.json(
        { 
          error: `Failed to book appointment: ${error.message}`,
          details: error.details || null,
          hint: error.hint || null
        },
        { status: 500 }
      )
    }

    // Extract appointment ID from any possible column name
    if (!data) {
      console.error('No appointment data returned')
      return NextResponse.json(
        { error: 'Appointment created but data not returned' },
        { status: 500 }
      )
    }

    const appointmentData = data as any
    const appointmentId = appointmentData.ap_no || 
                          appointmentData.Ap_no || 
                          appointmentData.ap_no_id ||
                          appointmentData.id ||
                          null

    if (!appointmentId) {
      console.error('No appointment ID found in returned data:', Object.keys(appointmentData))
      return NextResponse.json(
        { 
          error: 'Appointment created but ID not found',
          hint: 'Please check the appointment table structure. Expected column: ap_no or Ap_no'
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          appointmentId,
          status: 'pending'
        }
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/appointments/book failed', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


