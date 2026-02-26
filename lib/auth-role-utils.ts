import { supabase } from './supabase/client'

export type UserRole = 'patient' | 'doctor' | 'hospital' | 'admin'

export async function getUserRole(userId: string, retryCount = 0): Promise<UserRole | null> {
  try {
    console.log(`getUserRole: Checking role for user: ${userId} (attempt ${retryCount + 1})`)
    
    // First, check user metadata for role (this is the most reliable source)
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError) {
        console.error('Error getting user metadata:', userError)
        // If there's an auth error, try database queries as fallback
      } else {
        console.log('getUserRole: User metadata:', user?.user_metadata)
        
        if (user?.user_metadata?.role) {
          const role = user.user_metadata.role as UserRole
          console.log(`getUserRole: Found role from metadata: ${role}`)
          return role
        }
      }
    } catch (error) {
      console.error('Error in getUserRole metadata check:', error)
      // Continue to database queries as fallback
    }

    // If no metadata role, check database tables
    console.log('getUserRole: No metadata role found, checking database tables...')
    
    // Check patient table
    const { data: patient, error: patientError } = await supabase
      .from('patient')
      .select('pid')
      .eq('pid', userId)
      .maybeSingle()

    console.log('getUserRole: Patient query result:', { patient, patientError })

    if (patient && !patientError) {
      console.log('getUserRole: Found patient role from database')
      return 'patient'
    }

    // Check doctor table
    const { data: doctor, error: doctorError } = await supabase
      .from('doctor')
      .select('doc_id')
      .eq('doc_id', userId)
      .maybeSingle()

    console.log('getUserRole: Doctor query result:', { doctor, doctorError })

    if (doctor && !doctorError) {
      console.log('getUserRole: Found doctor role from database')
      return 'doctor'
    }

    // Check hospital table
    const { data: hospital, error: hospitalError } = await supabase
      .from('hospital')
      .select('hos_id')
      .eq('hos_id', userId)
      .maybeSingle()

    console.log('getUserRole: Hospital query result:', { hospital, hospitalError })

    if (hospital && !hospitalError) {
      console.log('getUserRole: Found hospital role from database')
      return 'hospital'
    }

    // If no role found and this is the first attempt, retry once after a short delay
    if (retryCount === 0) {
      console.log('getUserRole: No role found on first attempt, retrying in 1 second...')
      await new Promise(resolve => setTimeout(resolve, 1000))
      return getUserRole(userId, 1)
    }

    console.log('getUserRole: No role found for user after retry')
    return null
  } catch (error) {
    console.error('Error getting user role:', error)
    return null
  }
}

export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case 'patient':
      return '/patient/dashboard'
    case 'doctor':
      return '/doctor/dashboard'
    case 'hospital':
      return '/hospital/dashboard'
    case 'admin':
      return '/admin/dashboard'
    default:
      return '/'
  }
}

export async function redirectToDashboard(userId: string): Promise<string | null> {
  console.log('redirectToDashboard: Checking role for user:', userId)
  const role = await getUserRole(userId)
  console.log('redirectToDashboard: Role result:', role)
  if (role) {
    const path = getDashboardPath(role)
    console.log('redirectToDashboard: Dashboard path:', path)
    return path
  }
  console.log('redirectToDashboard: No role found, returning null')
  return null
}

// Add a function to test role detection
export async function testRoleDetection(userId: string): Promise<void> {
  console.log('=== Testing Role Detection ===')
  console.log('User ID:', userId)
  
  // Test patient table
  const { data: patient, error: patientError } = await supabase
    .from('patient')
    .select('*')
    .eq('pid', userId)
    .maybeSingle()
  
  console.log('Patient query result:', { patient, patientError })
  
  // Test doctor table
  const { data: doctor, error: doctorError } = await supabase
    .from('doctor')
    .select('*')
    .eq('doc_id', userId)
    .maybeSingle()
  
  console.log('Doctor query result:', { doctor, doctorError })
  
  // Test hospital table
  const { data: hospital, error: hospitalError } = await supabase
    .from('hospital')
    .select('*')
    .eq('hos_id', userId)
    .maybeSingle()
  
  console.log('Hospital query result:', { hospital, hospitalError })
  
  // Test user metadata
  const { data: { user } } = await supabase.auth.getUser()
  console.log('User metadata:', user?.user_metadata)
  
  // Additional debugging - check if there are any records in the doctor table
  const { data: allDoctors, error: allDoctorsError } = await supabase
    .from('doctor')
    .select('doc_id, full_name, email')
    .limit(5)
  
  console.log('All doctors in database:', { allDoctors, allDoctorsError })
  
  // Check if the specific user ID exists in any table
  const { data: anyPatient } = await supabase
    .from('patient')
    .select('pid')
    .eq('pid', userId)
    .maybeSingle()
  
  const { data: anyDoctor } = await supabase
    .from('doctor')
    .select('doc_id')
    .eq('doc_id', userId)
    .maybeSingle()
  
  const { data: anyHospital } = await supabase
    .from('hospital')
    .select('hos_id')
    .eq('hos_id', userId)
    .maybeSingle()
  
  console.log('Direct ID checks:', {
    patient: anyPatient,
    doctor: anyDoctor,
    hospital: anyHospital
  })
  
  console.log('=== End Role Detection Test ===')
}
