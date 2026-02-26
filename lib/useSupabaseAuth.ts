'use client'

import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from './supabase/client'

interface AuthState {
  user: User | null
  role: string | null
  loading: boolean
  dashboardPath: string | null
}

export function useSupabaseAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    role: null,
    loading: true,
    dashboardPath: null
  })

  // Get user role from metadata or database
  const getUserRole = async (user: User): Promise<string | null> => {
    try {
      // First check user metadata
      if (user.user_metadata?.role) {
        console.log('Role from metadata:', user.user_metadata.role)
        return user.user_metadata.role
      }

      // If not in metadata, check database tables
      const { data: patient } = await supabase
        .from('patient')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (patient) return 'patient'

      const { data: doctor } = await supabase
        .from('doctor')
        .select('doc_id')
        .eq('email', user.email)
        .maybeSingle()

      if (doctor) return 'doctor'

      const { data: hospital } = await supabase
        .from('hospital')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (hospital) return 'hospital'

      // Check if admin (special case)
      if (user.email?.includes('admin') || user.user_metadata?.is_admin) {
        return 'admin'
      }

      return null
    } catch (error) {
      console.error('Error getting user role:', error)
      return null
    }
  }

  // Check if doctor is verified (has completed onboarding)
  const isDoctorVerified = async (user: User): Promise<boolean> => {
    try {
      const { data: doctor } = await supabase
        .from('doctor')
        .select('verified')
        .eq('email', user.email)
        .maybeSingle()

      return doctor?.verified === true
    } catch (error) {
      console.error('Error checking doctor verification:', error)
      return false
    }
  }

  // Get dashboard path based on role and verification status
  const getDashboardPath = async (role: string | null, user: User | null): Promise<string | null> => {
    if (!role || !user) return null
    
    switch (role) {
      case 'patient':
        return '/patient/dashboard'
      case 'doctor':
        // Check if doctor is verified before allowing dashboard access
        const isVerified = await isDoctorVerified(user)
        return isVerified ? '/doctor/dashboard' : '/doctor/onboarding'
      case 'hospital':
        return '/hospital/dashboard'
      case 'admin':
        return '/admin/dashboard'
      default:
        return null
    }
  }

  // Initialize auth state
  useEffect(() => {
    let mounted = true

    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (mounted) {
          if (session?.user) {
            const role = await getUserRole(session.user)
            const dashboardPath = await getDashboardPath(role, session.user)
            
            setAuthState({
              user: session.user,
              role,
              loading: false,
              dashboardPath
            })
          } else {
            setAuthState({
              user: null,
              role: null,
              loading: false,
              dashboardPath: null
            })
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error)
        if (mounted) {
          setAuthState({
            user: null,
            role: null,
            loading: false,
            dashboardPath: null
          })
        }
      }
    }

    initializeAuth()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return

        if (session?.user) {
          const role = await getUserRole(session.user)
          const dashboardPath = await getDashboardPath(role, session.user)
          
          setAuthState({
            user: session.user,
            role,
            loading: false,
            dashboardPath
          })
        } else {
          setAuthState({
            user: null,
            role: null,
            loading: false,
            dashboardPath: null
          })
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Sign out function
  const signOut = async () => {
    try {
      await supabase.auth.signOut()
      setAuthState({
        user: null,
        role: null,
        loading: false,
        dashboardPath: null
      })
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  return {
    user: authState.user,
    role: authState.role,
    loading: authState.loading,
    dashboardPath: authState.dashboardPath,
    signOut
  }
}
