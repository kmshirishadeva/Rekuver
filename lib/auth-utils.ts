import { supabase } from './supabase/client'

export interface UserProfile {
  id: string
  email: string
  full_name: string | null
  user_type: 'patient' | 'doctor' | 'hospital' | 'admin'
  profile_data: any
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    console.log('Looking up user profile for ID:', userId)
    
    // Check if user is a patient
    const { data: patient, error: patientError } = await supabase
      .from('patient')
      .select('*')
      .eq('pid', userId)
      .single()

    if (!patientError && patient) {
      console.log('Found patient profile:', patient)
      return {
        id: userId,
        email: patient.email || '',
        full_name: patient.full_name,
        user_type: 'patient',
        profile_data: patient
      }
    }

    // Check if user is a doctor
    const { data: doctor, error: doctorError } = await supabase
      .from('doctor')
      .select('*')
      .eq('doc_id', userId)
      .single()

    if (!doctorError && doctor) {
      console.log('Found doctor profile:', doctor)
      return {
        id: userId,
        email: doctor.email || '',
        full_name: doctor.full_name,
        user_type: 'doctor',
        profile_data: doctor
      }
    }

    // Check if user is a hospital
    const { data: hospital, error: hospitalError } = await supabase
      .from('hospital')
      .select('*')
      .eq('hos_id', userId)
      .single()

    if (!hospitalError && hospital) {
      console.log('Found hospital profile:', hospital)
      return {
        id: userId,
        email: hospital.email || '',
        full_name: hospital.name,
        user_type: 'hospital',
        profile_data: hospital
      }
    }

    // If no profile found, log the errors
    console.log('No profile found for user:', userId)
    console.log('Patient error:', patientError?.message)
    console.log('Doctor error:', doctorError?.message)
    console.log('Hospital error:', hospitalError?.message)
    
    return null
  } catch (error) {
    console.error('Error getting user profile:', error)
    return null
  }
}

export function getRedirectPath(userType: string): string {
  switch (userType) {
    case 'patient':
      return '/patient/dashboard'
    case 'doctor':
      return '/doctor/dashboard'
    case 'hospital':
      return '/hospital/dashboard'
    case 'admin':
      return '/admin/dashboard'
    default:
      return '/patient/dashboard'
  }
}

export async function createPatientProfile(userId: string, userData: any): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('patient')
      .insert({
        pid: userId,
        full_name: userData.full_name || userData.email?.split('@')[0] || 'User',
        contact_number: userData.contact_number || null,
        date_of_birth: userData.date_of_birth || null,
      })

    if (error) {
      console.error('Error creating patient profile:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Unexpected error creating patient profile:', error)
    return false
  }
}
