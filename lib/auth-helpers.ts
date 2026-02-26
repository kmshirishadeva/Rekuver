import { supabase } from './supabase/client'

export async function createPatientAfterSignup(userId: string, patientData: {
  full_name: string
  phone_number?: string
  country_code?: string
  date_of_birth?: string
}) {
  try {
    console.log('Creating patient record for user:', userId)
    
    // Wait a moment for the user to be fully authenticated
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Clean phone number to ensure only 10 digits
    const phoneDigits = patientData.phone_number 
      ? patientData.phone_number.replace(/\D/g, '').slice(0, 10)
      : null
    
    const { data, error } = await supabase
      .from('patient')
      .insert({
        pid: userId,
        full_name: patientData.full_name,
        phone_number: phoneDigits,
        country_code: patientData.country_code || '+91',
        date_of_birth: patientData.date_of_birth || null,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating patient record:', error)
      return { success: false, error: error.message }
    }

    console.log('Patient record created successfully:', data)
    return { success: true, data }
  } catch (error) {
    console.error('Unexpected error creating patient record:', error)
    return { success: false, error: 'Failed to create patient record' }
  }
}

export async function checkPatientExists(userId: string) {
  try {
    const { data, error } = await supabase
      .from('patient')
      .select('pid, full_name')
      .eq('pid', userId)
      .single()

    if (error && error.code !== 'PGRST116') {
      console.error('Error checking patient:', error)
      return { exists: false, error: error.message }
    }

    return { exists: !!data, data }
  } catch (error) {
    console.error('Unexpected error checking patient:', error)
    return { exists: false, error: 'Failed to check patient record' }
  }
}
