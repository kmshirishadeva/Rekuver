import { supabase } from './supabase/client'

export interface Appointment {
  ap_no?: string
  Ap_no?: string
  pid?: string
  Pid?: string
  doc_hos_id?: string | null
  Doc_Hos_id?: string | null
  appointment_datetime: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes: string | null
  created_at: string
  // Joined data via doc_hosp (lowercase preferred)
  doc_hosp?: {
    doc_hos_id?: string
    Doc_Hos_id?: string
    doc_id?: string
    Doc_id?: string
    hos_id?: string
    Hos_id?: string
    doctor?: {
      doc_id?: string
      Doc_id?: string
      full_name: string | null
      specialization: string | null
      phone_number?: string | null
      email?: string | null
    }
    hospital?: {
      hos_id?: string
      Hos_id?: string
      name: string | null
      city: string | null
      address?: string | null
      Address?: string | null
    }
  }
  // Review data
  review?: {
    id: string
    rating: number
    review_text: string | null
    created_at: string
  }
}

export interface AppointmentBookingData {
  doctorId: string
  hospitalId?: string | null
  appointmentDatetime: string
  notes?: string
}

/**
 * Get all appointments for a patient
 */
export async function getPatientAppointments(patientId: string): Promise<{
  data: Appointment[] | null
  error: string | null
}> {
  try {
    console.log('Fetching appointments for patient:', patientId)
    
    // Always use manual join approach for maximum reliability
    // Step 1: Fetch appointments
    let { data: appointments, error: aptError } = await supabase
      .from('appointment')
      .select('*')
      .eq('pid', patientId)
      .order('appointment_datetime', { ascending: false })

    // Fallback to uppercase if needed
    if (aptError && (aptError.message?.includes('pid') || aptError.message?.includes('column'))) {
      console.log('Trying with uppercase Pid...')
      const result = await supabase
        .from('appointment')
        .select('*')
        .eq('Pid', patientId)
        .order('appointment_datetime', { ascending: false })
      appointments = result.data
      aptError = result.error
    }

    if (aptError) {
      console.error('Error fetching appointments:', aptError)
      return { data: null, error: aptError.message || JSON.stringify(aptError) }
    }

    if (!appointments || appointments.length === 0) {
      console.log('No appointments found for patient:', patientId)
      return { data: [], error: null }
    }

    console.log(`Found ${appointments.length} appointments, fetching related data...`)

    // Step 2: Manually fetch doc_hosp, doctor, and hospital for each appointment
    const appointmentsWithDetails = await Promise.all(
      appointments.map(async (apt: any) => {
        const docHosId = apt.doc_hos_id || apt.Doc_Hos_id
        if (!docHosId) {
          console.warn('No doc_hos_id found for appointment:', apt.ap_no || apt.Ap_no)
          return apt
        }

        // Fetch doc_hosp record
        let { data: docHosp } = await supabase
          .from('doc_hosp')
          .select('*')
          .eq('doc_hos_id', docHosId)
          .maybeSingle()

        // Fallback to uppercase
        if (!docHosp) {
          const result = await supabase
            .from('doc_hosp')
            .select('*')
            .eq('Doc_Hos_id', docHosId)
            .maybeSingle()
          docHosp = result.data
        }

        if (!docHosp) {
          console.warn('doc_hosp not found for doc_hos_id:', docHosId)
          return apt
        }

        const docId = docHosp.doc_id || docHosp.Doc_id
        const hosId = docHosp.hos_id || docHosp.Hos_id

        // Fetch doctor
        let doctor = null
        if (docId) {
          let { data: doctorData } = await supabase
            .from('doctor')
            .select('*')
            .eq('doc_id', docId)
            .maybeSingle()

          if (!doctorData) {
            const result = await supabase
              .from('doctor')
              .select('*')
              .eq('Doc_id', docId)
              .maybeSingle()
            doctorData = result.data
          }

          if (doctorData) {
            doctor = {
              doc_id: doctorData.doc_id || doctorData.Doc_id,
              Doc_id: doctorData.Doc_id || doctorData.doc_id,
              full_name: doctorData.full_name || null,
              specialization: doctorData.specialization || null,
              phone_number: doctorData.phone_number || null,
              email: doctorData.email || null
            }
            console.log('Doctor found:', doctor.full_name, 'Specialization:', doctor.specialization)
          } else {
            console.warn('Doctor not found with doc_id:', docId)
          }
        }

        // Fetch hospital
        let hospital = null
        if (hosId) {
          let { data: hospitalData } = await supabase
            .from('hospital')
            .select('*')
            .eq('hos_id', hosId)
            .maybeSingle()

          if (!hospitalData) {
            const result = await supabase
              .from('hospital')
              .select('*')
              .eq('Hos_id', hosId)
              .maybeSingle()
            hospitalData = result.data
          }

          if (hospitalData) {
            hospital = {
              hos_id: hospitalData.hos_id || hospitalData.Hos_id,
              Hos_id: hospitalData.Hos_id || hospitalData.hos_id,
              name: hospitalData.name || null,
              city: hospitalData.city || null,
              address: hospitalData.address || hospitalData.Address || null,
              Address: hospitalData.Address || hospitalData.address || null
            }
            console.log('Hospital found:', hospital.name, 'Address:', hospital.address)
          } else {
            console.warn('Hospital not found with hos_id:', hosId)
          }
        }

        return {
          ...apt,
          doc_hosp: {
            ...docHosp,
            doctor: doctor,
            hospital: hospital
          }
        }
      })
    )

    // Log first appointment to debug
    if (appointmentsWithDetails.length > 0) {
      const firstApt = appointmentsWithDetails[0]
      console.log('Sample appointment data:', {
        appointmentId: firstApt.ap_no || firstApt.Ap_no,
        hasDocHosp: !!firstApt.doc_hosp,
        hasDoctor: !!firstApt.doc_hosp?.doctor,
        hasHospital: !!firstApt.doc_hosp?.hospital,
        doctorName: firstApt.doc_hosp?.doctor?.full_name,
        specialization: firstApt.doc_hosp?.doctor?.specialization,
        hospitalName: firstApt.doc_hosp?.hospital?.name,
        hospitalAddress: firstApt.doc_hosp?.hospital?.address || firstApt.doc_hosp?.hospital?.Address
      })
    }

    return { data: appointmentsWithDetails as Appointment[], error: null }
  } catch (error: unknown) {
    console.error('Unexpected error fetching appointments:', error)
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Failed to fetch appointments'
    }
  }
}

/**
 * Get appointment statistics for a patient
 */
export async function getAppointmentStats(patientId: string): Promise<{
  upcoming: number
  completed: number
  total: number
} | null> {
  try {
    // Try lowercase pid first
    let { data, error } = await supabase
      .from('appointment')
      .select('status, appointment_datetime')
      .eq('pid', patientId)

    // Fallback to uppercase if needed
    if (error && (error.message?.includes('pid') || error.message?.includes('column'))) {
      const result = await supabase
        .from('appointment')
        .select('status, appointment_datetime')
        .eq('Pid', patientId)
      data = result.data
      error = result.error
    }

    if (error) {
      console.error('Error fetching appointment stats:', error)
      return null
    }

    const now = new Date()
    const upcoming = (data ?? []).filter(
      (apt) =>
        apt.status !== 'completed' &&
        apt.status !== 'cancelled' &&
        new Date(apt.appointment_datetime) >= now
    ).length

    const completed = (data ?? []).filter((apt) => apt.status === 'completed').length
    const total = (data ?? []).length

    return { upcoming, completed, total }
  } catch (error) {
    console.error('Unexpected error fetching appointment stats:', error)
    return null
  }
}

/**
 * Book a new appointment
 */
export async function bookAppointment(
  patientId: string,
  bookingData: AppointmentBookingData
): Promise<{ success: boolean; appointmentId?: string; error?: string }> {
  try {
    // Get default PiHealth hospital
    let hosId: string | null = bookingData.hospitalId || null

    if (!hosId) {
      // Try lowercase hos_id first
      let { data: hospitalData, error: hospitalError } = await supabase
        .from('hospital')
        .select('hos_id, Hos_id')
        .or('name.ilike.%pihealth%,name.ilike.%pi health%')
        .limit(1)
        .maybeSingle()

      // Fallback to uppercase if lowercase fails
      if (hospitalError && (hospitalError.message?.includes('column') || hospitalError.message?.includes('does not exist'))) {
        const result = await supabase
          .from('hospital')
          .select('Hos_id, hos_id')
          .or('name.ilike.%pihealth%,name.ilike.%pi health%')
          .limit(1)
          .maybeSingle()
        hospitalData = result.data
        hospitalError = result.error
      }

      if (hospitalError) {
        console.error('Error finding PiHealth hospital:', hospitalError)
        return {
          success: false,
          error: `Failed to find default hospital: ${hospitalError.message}`
        }
      }

      if (hospitalData) {
        hosId = hospitalData.hos_id || hospitalData.Hos_id || null
      }
    }

    if (!hosId) {
      return {
        success: false,
        error: 'Default hospital not found. Please contact support.'
      }
    }

    // Find or create doc_hosp relationship (using lowercase)
    let { data: existingDocHosp, error: docHospError } = await supabase
      .from('doc_hosp')
      .select('doc_hos_id, Doc_Hos_id')
      .eq('doc_id', bookingData.doctorId)
      .eq('hos_id', hosId)
      .maybeSingle()

    // Fallback to uppercase if lowercase fails
    if (docHospError && (docHospError.message?.includes('column') || docHospError.message?.includes('does not exist'))) {
      const result = await supabase
        .from('doc_hosp')
        .select('Doc_Hos_id, doc_hos_id')
        .eq('Doc_id', bookingData.doctorId)
        .eq('Hos_id', hosId)
        .maybeSingle()
      existingDocHosp = result.data
      docHospError = result.error
    }

    if (docHospError) {
      console.error('Error finding doc_hosp relationship:', docHospError)
      return {
        success: false,
        error: `Failed to find doctor-hospital relationship: ${docHospError.message}`
      }
    }

    let docHosId: string | null = null

    if (existingDocHosp) {
      docHosId = existingDocHosp.doc_hos_id || existingDocHosp.Doc_Hos_id || null
    } else {
      // Create new doc_hosp relationship (try lowercase first)
      let { data: newDocHosp, error: createError } = await supabase
        .from('doc_hosp')
        .insert({
          doc_id: bookingData.doctorId,
          hos_id: hosId
        })
        .select('doc_hos_id, Doc_Hos_id')
        .single()

      // Fallback to uppercase if lowercase fails
      if (createError && (createError.message?.includes('column') || createError.message?.includes('does not exist'))) {
        const result = await supabase
          .from('doc_hosp')
          .insert({
            Doc_id: bookingData.doctorId,
            Hos_id: hosId
          })
          .select('Doc_Hos_id, doc_hos_id')
          .single()
        newDocHosp = result.data
        createError = result.error
      }

      if (createError) {
        console.error('Error creating doc_hosp relationship:', createError)
        return {
          success: false,
          error: `Failed to create doctor-hospital relationship: ${createError.message}`
        }
      }

      docHosId = newDocHosp?.doc_hos_id || newDocHosp?.Doc_Hos_id || null
    }

    if (!docHosId) {
      return {
        success: false,
        error: 'Failed to create doctor-hospital relationship'
      }
    }

    // Validate appointment datetime is in the future
    const appointmentDate = new Date(bookingData.appointmentDatetime)
    if (appointmentDate <= new Date()) {
      return {
        success: false,
        error: 'Appointment date must be in the future'
      }
    }

    // Prepare appointment data with proper relationships (lowercase)
    const appointmentData = {
      pid: patientId,
      doc_hos_id: docHosId,
      appointment_datetime: bookingData.appointmentDatetime,
      status: 'pending' as const,
      notes: bookingData.notes || null
    }

    const { data, error } = await supabase
      .from('appointment')
      .insert(appointmentData)
      .select('ap_no, Ap_no')
      .single()

    if (error) {
      console.error('Error booking appointment:', error)
      return { success: false, error: error.message }
    }

    const appointmentId = data?.ap_no || data?.Ap_no || (data as any)?.ap_no
    return { success: true, appointmentId: appointmentId || undefined }
  } catch (error: unknown) {
    console.error('Unexpected error booking appointment:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to book appointment'
    }
  }
}

/**
 * Cancel an appointment
 */
export async function cancelAppointment(
  appointmentId: string,
  patientId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Try lowercase first
    let { error } = await supabase
      .from('appointment')
      .update({ status: 'cancelled' })
      .eq('ap_no', appointmentId)
      .eq('pid', patientId)

    // Fallback to uppercase if needed
    if (error && (error.message?.includes('column') || error.message?.includes('does not exist'))) {
      const result = await supabase
        .from('appointment')
        .update({ status: 'cancelled' })
        .eq('Ap_no', appointmentId)
        .eq('Pid', patientId)
      error = result.error
    }

    if (error) {
      console.error('Error cancelling appointment:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error: unknown) {
    console.error('Unexpected error cancelling appointment:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to cancel appointment'
    }
  }
}

/**
 * Reschedule an appointment
 */
export async function rescheduleAppointment(
  appointmentId: string,
  patientId: string,
  newDatetime: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Validate new datetime is in the future
    const newDate = new Date(newDatetime)
    if (newDate <= new Date()) {
      return {
        success: false,
        error: 'New appointment date must be in the future'
      }
    }

    // Try lowercase first
    let { error } = await supabase
      .from('appointment')
      .update({ appointment_datetime: newDatetime })
      .eq('ap_no', appointmentId)
      .eq('pid', patientId)

    // Fallback to uppercase if needed
    if (error && (error.message?.includes('column') || error.message?.includes('does not exist'))) {
      const result = await supabase
        .from('appointment')
        .update({ appointment_datetime: newDatetime })
        .eq('Ap_no', appointmentId)
        .eq('Pid', patientId)
      error = result.error
    }

    if (error) {
      console.error('Error rescheduling appointment:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error: unknown) {
    console.error('Unexpected error rescheduling appointment:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to reschedule appointment'
    }
  }
}

/**
 * Mark an appointment as completed
 */
export async function markAppointmentDone(
  appointmentId: string,
  patientId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Try lowercase first
    let { error } = await supabase
      .from('appointment')
      .update({ status: 'completed' })
      .eq('ap_no', appointmentId)
      .eq('pid', patientId)

    // Fallback to uppercase if needed
    if (error && (error.message?.includes('column') || error.message?.includes('does not exist'))) {
      const result = await supabase
        .from('appointment')
        .update({ status: 'completed' })
        .eq('Ap_no', appointmentId)
        .eq('Pid', patientId)
      error = result.error
    }

    if (error) {
      console.error('Error marking appointment as done:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error: unknown) {
    console.error('Unexpected error marking appointment as done:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to mark appointment as done'
    }
  }
}

/**
 * Get review for an appointment
 */
export async function getAppointmentReview(appointmentId: string): Promise<{
  review: {
    id: string
    rating: number
    review_text: string | null
    created_at: string
  } | null
  error: string | null
}> {
  try {
    const { data, error } = await supabase
      .from('doctor_reviews')
      .select('id, rating, review_text, created_at')
      .eq('appointment_id', appointmentId)
      .maybeSingle()

    if (error) {
      // If table doesn't exist, return null (no review)
      if (error.message?.includes('does not exist') || error.message?.includes('relation')) {
        return { review: null, error: null }
      }
      console.error('Error fetching review:', error)
      return { review: null, error: error.message }
    }

    return { review: data || null, error: null }
  } catch (error: unknown) {
    console.error('Unexpected error fetching review:', error)
    return {
      review: null,
      error: error instanceof Error ? error.message : 'Failed to fetch review'
    }
  }
}

/**
 * Get all reviews for a patient with appointment and doctor details
 */
export async function getPatientReviews(patientId: string): Promise<{
  data: Array<{
    id: string
    appointment_id: string
    rating: number
    review_text: string | null
    created_at: string
    updated_at: string
    appointment: Appointment
  }> | null
  error: string | null
}> {
  try {
    // First, get all appointments for the patient
    const { data: appointments, error: aptError } = await getPatientAppointments(patientId)
    
    if (aptError || !appointments) {
      return { data: null, error: aptError || 'Failed to fetch appointments' }
    }

    // Get all appointment IDs
    const appointmentIds = appointments
      .map(apt => apt.ap_no || apt.Ap_no)
      .filter((id): id is string => !!id)

    if (appointmentIds.length === 0) {
      return { data: [], error: null }
    }

    // Fetch all reviews for these appointments
    const { data: reviews, error: reviewsError } = await supabase
      .from('doctor_reviews')
      .select('id, appointment_id, rating, review_text, created_at, updated_at')
      .in('appointment_id', appointmentIds)
      .order('created_at', { ascending: false })

    if (reviewsError) {
      // If table doesn't exist, return empty array
      if (reviewsError.message?.includes('does not exist') || reviewsError.message?.includes('relation')) {
        return { data: [], error: null }
      }
      console.error('Error fetching reviews:', reviewsError)
      return { data: null, error: reviewsError.message }
    }

    // Map reviews to appointments
    const reviewsWithAppointments = (reviews || [])
      .map(review => {
        const appointment = appointments.find(
          apt => (apt.ap_no || apt.Ap_no) === review.appointment_id
        )
        return appointment ? { ...review, appointment } : null
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)

    return { data: reviewsWithAppointments, error: null }
  } catch (error: unknown) {
    console.error('Unexpected error fetching patient reviews:', error)
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Failed to fetch reviews'
    }
  }
}

/**
 * Get pending reviews (completed appointments without reviews)
 */
export async function getPendingReviews(patientId: string): Promise<{
  data: Appointment[] | null
  error: string | null
}> {
  try {
    // Get all appointments for the patient
    const { data: appointments, error: aptError } = await getPatientAppointments(patientId)
    
    if (aptError || !appointments) {
      return { data: null, error: aptError || 'Failed to fetch appointments' }
    }

    // Filter to only completed appointments
    const completedAppointments = appointments.filter(
      apt => apt.status === 'completed'
    )

    if (completedAppointments.length === 0) {
      return { data: [], error: null }
    }

    // Get all appointment IDs
    const appointmentIds = completedAppointments
      .map(apt => apt.ap_no || apt.Ap_no)
      .filter((id): id is string => !!id)

    // Fetch all reviews for these appointments
    const { data: reviews, error: reviewsError } = await supabase
      .from('doctor_reviews')
      .select('appointment_id')
      .in('appointment_id', appointmentIds)

    if (reviewsError) {
      // If table doesn't exist, return all completed appointments as pending
      if (reviewsError.message?.includes('does not exist') || reviewsError.message?.includes('relation')) {
        return { data: completedAppointments, error: null }
      }
      console.error('Error fetching reviews:', reviewsError)
      return { data: null, error: reviewsError.message }
    }

    // Get appointment IDs that have reviews
    const reviewedAppointmentIds = new Set(
      (reviews || []).map(r => r.appointment_id)
    )

    // Filter to appointments without reviews
    const pendingReviews = completedAppointments.filter(
      apt => {
        const aptId = apt.ap_no || apt.Ap_no
        return aptId && !reviewedAppointmentIds.has(aptId)
      }
    )

    return { data: pendingReviews, error: null }
  } catch (error: unknown) {
    console.error('Unexpected error fetching pending reviews:', error)
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Failed to fetch pending reviews'
    }
  }
}

/**
 * Get review statistics for a patient
 */
export async function getReviewStats(patientId: string): Promise<{
  averageRating: number
  totalReviews: number
  helpfulVotes: number
} | null> {
  try {
    const { data: reviews, error } = await getPatientReviews(patientId)
    
    if (error || !reviews) {
      return null
    }

    if (reviews.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        helpfulVotes: 0 // Not implemented yet
      }
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0)
    const averageRating = totalRating / reviews.length

    return {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      totalReviews: reviews.length,
      helpfulVotes: 0 // Not implemented yet
    }
  } catch (error: unknown) {
    console.error('Unexpected error fetching review stats:', error)
    return null
  }
}

/**
 * Update an existing review
 */
export async function updateReview(
  reviewId: string,
  rating: number,
  reviewText: string | null,
  patientId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (rating < 1 || rating > 5) {
      return { success: false, error: 'Rating must be between 1 and 5' }
    }

    const updateData = {
      rating,
      review_text: reviewText || null,
      updated_at: new Date().toISOString()
    }

    const { error } = await supabase
      .from('doctor_reviews')
      .update(updateData)
      .eq('id', reviewId)

    if (error) {
      console.error('Error updating review:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error: unknown) {
    console.error('Unexpected error updating review:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update review'
    }
  }
}

/**
 * Get count of upcoming appointments for sidebar badge
 */
export async function getUpcomingAppointmentsCount(patientId: string): Promise<number> {
  try {
    if (!patientId) return 0
    
    const now = new Date()
    
    // Use select('*') to get all columns and avoid column name issues
    // Try lowercase pid first
    let { data, error } = await supabase
      .from('appointment')
      .select('*')
      .eq('pid', patientId)
      .in('status', ['pending', 'confirmed'])

    // Fallback to uppercase if needed
    if (error && (error.message?.includes('pid') || error.message?.includes('column') || error.message?.includes('does not exist'))) {
      const result = await supabase
        .from('appointment')
        .select('*')
        .eq('Pid', patientId)
        .in('status', ['pending', 'confirmed'])
      data = result.data
      error = result.error
    }

    // If still error, try without status filter
    if (error) {
      const result = await supabase
        .from('appointment')
        .select('*')
        .eq('pid', patientId)
      data = result.data
      error = result.error
      
      // If that also fails, try uppercase
      if (error && (error.message?.includes('pid') || error.message?.includes('column'))) {
        const result2 = await supabase
          .from('appointment')
          .select('*')
          .eq('Pid', patientId)
        data = result2.data
        error = result2.error
      }
    }

    if (error) {
      const errorMessage = error.message || JSON.stringify(error) || 'Unknown error'
      console.error('Error fetching upcoming appointments count:', errorMessage)
      return 0
    }

    // Filter to only future appointments with pending/confirmed status
    const upcoming = (data ?? []).filter(
      (apt: any) => {
        const status = apt.status || apt.Status
        const appointmentDatetime = apt.appointment_datetime || apt.appointment_datetime
        if (!appointmentDatetime) return false
        
        return (
          (status === 'pending' || status === 'confirmed') &&
          new Date(appointmentDatetime) >= now
        )
      }
    )

    return upcoming.length
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : JSON.stringify(error) || 'Unknown error'
    console.error('Unexpected error fetching upcoming appointments count:', errorMessage)
    return 0
  }
}

