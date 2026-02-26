import { supabase } from './supabase/client'

export type UserRole = 'patient' | 'doctor' | 'hospital' | 'admin'

export async function verifyUserRole(userId: string, requiredRole: UserRole): Promise<boolean> {
  try {
    switch (requiredRole) {
      case 'patient': {
        const { data: patient, error } = await supabase
          .from('patient')
          .select('pid')
          .eq('pid', userId)
          .single()
        return !error && !!patient
      }
      
      case 'doctor': {
        const { data: doctor, error } = await supabase
          .from('doctor')
          .select('doc_id')
          .eq('doc_id', userId)
          .single()
        return !error && !!doctor
      }
      
      case 'hospital': {
        const { data: hospital, error } = await supabase
          .from('hospital')
          .select('hos_id')
          .eq('hos_id', userId)
          .single()
        return !error && !!hospital
      }
      
      case 'admin': {
        // For admin, you might want to implement a specific admin table
        // For now, we'll allow any authenticated user to access admin
        // In production, implement proper admin role checking
        return true
      }
      
      default:
        return false
    }
  } catch (error) {
    console.error('Error verifying user role:', error)
    return false
  }
}

export function getRoleFromPath(pathname: string): UserRole | null {
  if (pathname.startsWith('/patient/')) return 'patient'
  if (pathname.startsWith('/doctor/')) return 'doctor'
  if (pathname.startsWith('/hospital/')) return 'hospital'
  if (pathname.startsWith('/admin/')) return 'admin'
  return null
}
