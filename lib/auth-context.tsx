'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from './supabase/client'
import { redirectToDashboard } from './auth-role-utils'

interface AuthContextType {
  user: User | null
  loading: boolean
  dashboardPath: string | null
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  dashboardPath: null
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [dashboardPath, setDashboardPath] = useState<string | null>(null)
  const [redirecting, setRedirecting] = useState(false)

  useEffect(() => {
    let mounted = true

    // Only run on client side
    if (typeof window === 'undefined') {
      setLoading(false)
      return
    }

    const initializeAuth = async () => {
      try {
        // Get initial session
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Error getting session:', error)
          if (mounted) {
            setUser(null)
            setDashboardPath(null)
            setLoading(false)
          }
          return
        }

        if (session?.user && mounted) {
          setUser(session.user)
          
          // Get dashboard path for this user
          console.log('Auth context: Getting dashboard path for user:', session.user.id)
          
          
          const path = await redirectToDashboard(session.user.id)
          console.log('Auth context: Dashboard path result:', path)
          if (path && mounted) {
            setDashboardPath(path)
            console.log('Auth context: Dashboard path set to', path)
          } else if (mounted) {
            // No role found, don't set a dashboard path
            console.log('Auth context: No role found, no dashboard path set')
            setDashboardPath(null)
          }
        } else if (mounted) {
          setUser(null)
          setDashboardPath(null)
        }

        if (mounted) {
          setLoading(false)
        }
      } catch (error) {
        console.error('Error initializing auth:', error)
        if (mounted) {
          setUser(null)
          setDashboardPath(null)
          setLoading(false)
        }
      }
    }

    initializeAuth()

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state change:', event, session?.user?.id)
        
        if (!mounted) return

        if (session?.user) {
          setUser(session.user)
          
          // Get dashboard path for this user
          console.log('Auth context: Getting dashboard path for user:', session.user.id)
          
          try {
            const path = await redirectToDashboard(session.user.id)
            console.log('Auth context: Dashboard path result:', path)
            if (path) {
              setDashboardPath(path)
              console.log('Auth context: Dashboard path set to', path)
            } else {
              // No role found, don't set a dashboard path
              console.log('Auth context: No role found, no dashboard path set')
              setDashboardPath(null)
            }
          } catch (error) {
            console.error('Error getting dashboard path:', error)
            setDashboardPath(null)
          }
        } else {
          setUser(null)
          setDashboardPath(null)
        }
        
        setLoading(false)
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, dashboardPath }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
