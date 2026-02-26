'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { getUserProfile, getRedirectPath } from '@/lib/auth-utils'

export default function TestLoginPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const checkCurrentUser = async () => {
    setLoading(true)
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (error) {
        console.error('Error getting user:', error)
        return
      }

      if (!user) {
        setUser(null)
        setProfile(null)
        return
      }

      setUser(user)
      
      // Get user profile
      const userProfile = await getUserProfile(user.id)
      setProfile(userProfile)
      
      if (userProfile) {
        const redirectPath = getRedirectPath(userProfile.user_type)
        console.log(`User type: ${userProfile.user_type}`)
        console.log(`Would redirect to: ${redirectPath}`)
      }
      
    } catch (error) {
      console.error('Error checking user:', error)
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Login Test Page</h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Current User Status</h2>
          
          <div className="space-y-4">
            <button
              onClick={checkCurrentUser}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Check Current User'}
            </button>
            
            {user && (
              <button
                onClick={signOut}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium ml-4"
              >
                Sign Out
              </button>
            )}
          </div>

          {user && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">User Information:</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>ID:</strong> {user.id}</p>
                <p><strong>Email Confirmed:</strong> {user.email_confirmed_at ? 'Yes' : 'No'}</p>
                <p><strong>Created:</strong> {new Date(user.created_at).toLocaleString()}</p>
              </div>
            </div>
          )}

          {profile && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">Profile Information:</h3>
              <div className="space-y-2 text-sm">
                <p><strong>User Type:</strong> {profile.user_type}</p>
                <p><strong>Full Name:</strong> {profile.full_name || 'Not set'}</p>
                <p><strong>Redirect Path:</strong> {getRedirectPath(profile.user_type)}</p>
                <p><strong>Has Profile Data:</strong> {profile.profile_data ? 'Yes' : 'No'}</p>
              </div>
            </div>
          )}

          {!user && (
            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <p className="text-yellow-800">No user logged in. Please sign in to test the redirection logic.</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Different User Types</h2>
          <p className="text-gray-600 mb-4">
            This page helps you test the login redirection logic. Currently, all users are treated as patients.
          </p>
          
          <div className="space-y-2 text-sm text-gray-600">
            <p><strong>Patient:</strong> Redirects to /dashboard</p>
            <p><strong>Doctor:</strong> Redirects to /doctor-dashboard (placeholder)</p>
            <p><strong>Admin:</strong> Redirects to /admin-dashboard (placeholder)</p>
          </div>
          
          <div className="mt-6">
            <a 
              href="/login" 
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Go to Login Page
            </a>
            <a 
              href="/" 
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium ml-4"
            >
              Back to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
