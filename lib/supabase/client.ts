import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

// Enhanced error checking and debugging
if (process.env.NODE_ENV === 'development') {
  console.log('Supabase Configuration Check:')
  console.log('NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl)
  console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', supabaseAnonKey ? 'Set' : 'Missing')
  
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || supabaseUrl === 'https://placeholder.supabase.co') {
    console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL environment variable')
    console.error('Please create a .env.local file with your Supabase credentials')
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || supabaseAnonKey === 'placeholder-key') {
    console.error('❌ Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable')
    console.error('Please create a .env.local file with your Supabase credentials')
  }
}

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
      storageKey: 'supabase.auth.token',
      debug: false, // Disable debug to reduce console noise
    },
  }
)

// Clear invalid tokens on client side
if (typeof window !== 'undefined') {
  // Clear any invalid tokens that might be causing issues
  const clearInvalidTokens = () => {
    try {
      const keys = Object.keys(localStorage)
      keys.forEach(key => {
        if (key.includes('supabase.auth.token')) {
          try {
            const token = JSON.parse(localStorage.getItem(key) || '{}')
            if (token.refresh_token && token.refresh_token.includes('Invalid')) {
              console.log('Clearing invalid token:', key)
              localStorage.removeItem(key)
            }
          } catch (e) {
            // If token is invalid JSON, remove it
            console.log('Clearing malformed token:', key)
            localStorage.removeItem(key)
          }
        }
      })
    } catch (error) {
      console.log('Error clearing tokens:', error)
    }
  }
  
  // Clear tokens on page load
  clearInvalidTokens()
}