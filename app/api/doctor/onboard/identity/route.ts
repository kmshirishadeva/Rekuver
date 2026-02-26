// API endpoint for doctor identity and contact information
// POST /api/doctor/onboard/identity

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

// Validation schema for identity and contact data
interface IdentityContactData {
  // Basic Information
  fullName: string
  gender: string
  dateOfBirth: string
  age: number
  
  // Contact Information
  mobileNumber: string
  email: string
  
  // Address Information
  presentAddress: {
    line1: string
    line2?: string
    city: string
    state: string
    pincode: string
    country: string
  }
  
  permanentAddress: {
    line1: string
    line2?: string
    city: string
    state: string
    pincode: string
    country: string
  }
  
  // Practice Address
  practiceAddress: {
    line1: string
    line2?: string
    city: string
    state: string
    pincode: string
    country: string
  }
  
  // Languages and Verification
  languagesKnown: string[]
  aadhaarNumber?: string
  
  // Emergency Contact
  emergencyContact: {
    name: string
    relation: string
    phoneNumber: string
  }
  
  // Photo
  photo?: string
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Identity & Contact API called')
    
    const body = await request.json()
    console.log('📊 Request body:', body)
    
    // Validate required fields
    const requiredFields = [
      'fullName', 'gender', 'dateOfBirth', 'age',
      'mobileNumber', 'email',
      'presentAddress', 'permanentAddress', 'practiceAddress',
      'languagesKnown', 'emergencyContact'
    ]
    
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }
    
    // Validate email format
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }
    
    // Validate mobile number (10 digits)
    const mobileRegex = /^[0-9]{10}$/
    if (!mobileRegex.test(body.mobileNumber)) {
      return NextResponse.json(
        { error: 'Mobile number must be exactly 10 digits' },
        { status: 400 }
      )
    }
    
    // Validate age
    if (body.age < 18 || body.age > 100) {
      return NextResponse.json(
        { error: 'Age must be between 18 and 100' },
        { status: 400 }
      )
    }
    
    // Validate gender
    const validGenders = ['Male', 'Female', 'Other']
    if (!validGenders.includes(body.gender)) {
      return NextResponse.json(
        { error: 'Invalid gender. Must be Male, Female, or Other' },
        { status: 400 }
      )
    }
    
    console.log('✅ All validations passed')
    
    // Check if doctor exists by email
    const { data: existingDoctor, error: findError } = await supabase
      .from('doctor')
      .select('doc_id, email')
      .eq('email', body.email)
      .maybeSingle()
    
    if (findError) {
      console.error('❌ Error finding doctor:', findError)
      return NextResponse.json(
        { error: 'Database error while finding doctor' },
        { status: 500 }
      )
    }
    
    if (!existingDoctor) {
      return NextResponse.json(
        { error: 'Doctor not found. Please complete signup first.' },
        { status: 404 }
      )
    }
    
    console.log('✅ Doctor found:', existingDoctor.doc_id)
    
    // Prepare data for update (only existing columns)
    const updateData = {
      // Basic Information
      full_name: body.fullName,
      gender: body.gender,
      dob: body.dateOfBirth,
      age: body.age,
      
      // Contact Information
      mobile_number: body.mobileNumber,
      email: body.email,
      
      // Present Address (existing fields)
      address_line1: body.presentAddress.line1,
      address_line2: body.presentAddress.line2 || null,
      city: body.presentAddress.city,
      state: body.presentAddress.state,
      pincode: body.presentAddress.pincode,
      country: body.presentAddress.country,
      
      // Languages
      languages_spoken: body.languagesKnown,
      
      // Emergency Contact
      emergency_contact_name: body.emergencyContact.name,
      emergency_contact_relation: body.emergencyContact.relation,
      emergency_contact_phone: body.emergencyContact.phoneNumber,
      
      // Photo
      photo: body.photo || null,
      
      // Update timestamp
      updated_at: new Date().toISOString()
    }
    
    // Try to add permanent and practice address fields if they exist
    const extendedUpdateData = { ...updateData }
    
    try {
      // Check if permanent address columns exist by trying to update with them
      extendedUpdateData.permanent_address_line1 = body.permanentAddress.line1
      extendedUpdateData.permanent_address_line2 = body.permanentAddress.line2 || null
      extendedUpdateData.permanent_city = body.permanentAddress.city
      extendedUpdateData.permanent_state = body.permanentAddress.state
      extendedUpdateData.permanent_pincode = body.permanentAddress.pincode
      extendedUpdateData.permanent_country = body.permanentAddress.country
      
      extendedUpdateData.practice_address_line1 = body.practiceAddress.line1
      extendedUpdateData.practice_address_line2 = body.practiceAddress.line2 || null
      extendedUpdateData.practice_city = body.practiceAddress.city
      extendedUpdateData.practice_state = body.practiceAddress.state
      extendedUpdateData.practice_pincode = body.practiceAddress.pincode
      extendedUpdateData.practice_country = body.practiceAddress.country
      
      extendedUpdateData.aadhaar_number = body.aadhaarNumber || null
    } catch (error) {
      console.log('ℹ️  Permanent/Practice address columns not available yet')
    }
    
    console.log('🔍 Updating doctor with data:', {
      doc_id: existingDoctor.doc_id,
      full_name: updateData.full_name,
      gender: updateData.gender,
      mobile_number: updateData.mobile_number,
      email: updateData.email,
      address_line1: updateData.address_line1,
      city: updateData.city,
      state: updateData.state,
      pincode: updateData.pincode,
      languages_spoken: updateData.languages_spoken
    })
    
    // Update doctor record - try with extended data first, fallback to basic data
    let updatedDoctor, updateError
    
    try {
      const result = await supabase
        .from('doctor')
        .update(extendedUpdateData)
        .eq('doc_id', existingDoctor.doc_id)
        .select()
        .single()
      
      updatedDoctor = result.data
      updateError = result.error
    } catch (error) {
      console.log('ℹ️  Extended update failed, trying basic update...')
      
      const result = await supabase
        .from('doctor')
        .update(updateData)
        .eq('doc_id', existingDoctor.doc_id)
        .select()
        .single()
      
      updatedDoctor = result.data
      updateError = result.error
    }
    
    if (updateError) {
      console.error('❌ Error updating doctor:', updateError)
      
      // Check if it's because of missing columns
      if (updateError.message.includes('column') && updateError.message.includes('does not exist')) {
        return NextResponse.json(
          { 
            error: 'Missing database columns. Please add the required columns to the doctor table.',
            missingColumns: [
              'permanent_address_line1', 'permanent_address_line2', 'permanent_city', 'permanent_state', 'permanent_pincode', 'permanent_country',
              'practice_address_line1', 'practice_address_line2', 'practice_city', 'practice_state', 'practice_pincode', 'practice_country',
              'aadhaar_number'
            ],
            sqlCommands: [
              '-- Permanent Address Fields',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_address_line1 VARCHAR(200);',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_address_line2 VARCHAR(200);',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_city VARCHAR(100);',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_state VARCHAR(100);',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_pincode VARCHAR(10);',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS permanent_country VARCHAR(100) DEFAULT \'India\';',
              '',
              '-- Practice Address Fields',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_address_line1 VARCHAR(200);',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_address_line2 VARCHAR(200);',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_city VARCHAR(100);',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_state VARCHAR(100);',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_pincode VARCHAR(10);',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS practice_country VARCHAR(100) DEFAULT \'India\';',
              '',
              '-- Aadhaar Field',
              'ALTER TABLE doctor ADD COLUMN IF NOT EXISTS aadhaar_number VARCHAR(12);'
            ]
          },
          { status: 400 }
        )
      }
      
      return NextResponse.json(
        { error: `Failed to update doctor: ${updateError.message}` },
        { status: 500 }
      )
    }
    
    console.log('✅ Doctor updated successfully:', updatedDoctor.doc_id)
    
    // TODO: Store permanent and practice addresses in separate tables
    // For now, we'll store them in the doctor table with prefixed column names
    
    return NextResponse.json({
      success: true,
      message: 'Identity & Contact information saved successfully',
      data: {
        doc_id: updatedDoctor.doc_id,
        full_name: updatedDoctor.full_name,
        email: updatedDoctor.email,
        mobile_number: updatedDoctor.mobile_number
      }
    })
    
  } catch (error) {
    console.error('❌ Identity & Contact API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET endpoint to retrieve identity and contact information
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')
    
    if (!email) {
      return NextResponse.json(
        { error: 'Email parameter is required' },
        { status: 400 }
      )
    }
    
    const { data: doctor, error } = await supabase
      .from('doctor')
      .select('*')
      .eq('email', email)
      .maybeSingle()
    
    if (error) {
      console.error('❌ Error fetching doctor:', error)
      return NextResponse.json(
        { error: 'Database error while fetching doctor' },
        { status: 500 }
      )
    }
    
    if (!doctor) {
      return NextResponse.json(
        { error: 'Doctor not found' },
        { status: 404 }
      )
    }
    
    // Transform database data to API response format
    const response = {
      // Basic Information
      fullName: doctor.full_name,
      gender: doctor.gender,
      dateOfBirth: doctor.dob,
      age: doctor.age,
      
      // Contact Information
      mobileNumber: doctor.mobile_number,
      email: doctor.email,
      
      // Present Address
      presentAddress: {
        line1: doctor.address_line1,
        line2: doctor.address_line2,
        city: doctor.city,
        state: doctor.state,
        pincode: doctor.pincode,
        country: doctor.country
      },
      
      // Permanent Address (if stored)
      permanentAddress: {
        line1: doctor.permanent_address_line1,
        line2: doctor.permanent_address_line2,
        city: doctor.permanent_city,
        state: doctor.permanent_state,
        pincode: doctor.permanent_pincode,
        country: doctor.permanent_country
      },
      
      // Practice Address (if stored)
      practiceAddress: {
        line1: doctor.practice_address_line1,
        line2: doctor.practice_address_line2,
        city: doctor.practice_city,
        state: doctor.practice_state,
        pincode: doctor.practice_pincode,
        country: doctor.practice_country
      },
      
      // Languages
      languagesKnown: doctor.languages_spoken || [],
      
      // Emergency Contact
      emergencyContact: {
        name: doctor.emergency_contact_name,
        relation: doctor.emergency_contact_relation,
        phoneNumber: doctor.emergency_contact_phone
      },
      
      // Photo
      photo: doctor.photo,
      
      // Aadhaar
      aadhaarNumber: doctor.aadhaar_number
    }
    
    return NextResponse.json({
      success: true,
      data: response
    })
    
  } catch (error) {
    console.error('❌ GET Identity & Contact API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
