'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'

export default function AuthDebugPage() {
  const [user, setUser] = useState<any>(null)
  const [patient, setPatient] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      setLoading(true)
      addLog('Checking authentication status...')
      
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError) {
        addLog(`Error getting user: ${userError.message}`)
        return
      }
      
      if (!user) {
        addLog('No user found - not logged in')
        setUser(null)
        setPatient(null)
        return
      }
      
      addLog(`User found: ${user.email} (ID: ${user.id})`)
      addLog(`Email confirmed: ${user.email_confirmed_at ? 'Yes' : 'No'}`)
      addLog(`Created at: ${user.created_at}`)
      setUser(user)
      
      // Check patient record
      addLog('Checking patient record...')
      const { data: patientData, error: patientError } = await supabase
        .from('patient')
        .select('*')
        .eq('pid', user.id)
        .single()
      
      if (patientError) {
        if (patientError.code === 'PGRST116') {
          addLog('Patient record not found')
          setPatient(null)
        } else {
          addLog(`Error checking patient: ${patientError.message}`)
          setPatient(null)
        }
      } else {
        addLog(`Patient record found: ${patientData.full_name}`)
        setPatient(patientData)
      }
      
    } catch (error) {
      addLog(`Unexpected error: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  const createPatientRecord = async () => {
    if (!user) return
    
    try {
      addLog('Creating patient record...')
      
      const { error } = await supabase
        .from('patient')
        .insert({
          pid: user.id,
          full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Unknown',
          contact_number: null,
          date_of_birth: null,
        })
      
      if (error) {
        addLog(`Error creating patient: ${error.message}`)
      } else {
        addLog('Patient record created successfully!')
        checkAuthStatus() // Refresh
      }
    } catch (error) {
      addLog(`Unexpected error: ${error}`)
    }
  }

  const signOut = async () => {
    try {
      addLog('Signing out...')
      await supabase.auth.signOut()
      setUser(null)
      setPatient(null)
      addLog('Signed out successfully')
    } catch (error) {
      addLog(`Error signing out: ${error}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Authentication Debug</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Info */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">User Information</h2>
            {loading ? (
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ) : user ? (
              <div className="space-y-2">
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>ID:</strong> {user.id}</p>
                <p><strong>Email Confirmed:</strong> {user.email_confirmed_at ? 'Yes' : 'No'}</p>
                <p><strong>Created:</strong> {new Date(user.created_at).toLocaleString()}</p>
                <p><strong>Last Sign In:</strong> {user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : 'Never'}</p>
              </div>
            ) : (
              <p className="text-gray-500">Not logged in</p>
            )}
          </div>

          {/* Patient Info */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Patient Record</h2>
            {loading ? (
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ) : patient ? (
              <div className="space-y-2">
                <p><strong>Name:</strong> {patient.full_name}</p>
                <p><strong>Contact:</strong> {patient.contact_number || 'Not provided'}</p>
                <p><strong>DOB:</strong> {patient.date_of_birth || 'Not provided'}</p>
                <p><strong>Created:</strong> {new Date(patient.created_at).toLocaleString()}</p>
              </div>
            ) : user ? (
              <div className="space-y-4">
                <p className="text-red-600">No patient record found</p>
                <button
                  onClick={createPatientRecord}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Create Patient Record
                </button>
              </div>
            ) : (
              <p className="text-gray-500">Not logged in</p>
            )}
          </div>
        </div>

        {/* Logs */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Debug Logs</h2>
          <div className="bg-gray-100 rounded-lg p-4 max-h-64 overflow-y-auto">
            {logs.map((log, index) => (
              <p key={index} className="text-sm text-gray-700 font-mono">{log}</p>
            ))}
          </div>
          <div className="mt-4 flex space-x-4">
            <button
              onClick={checkAuthStatus}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Refresh Status
            </button>
            {user && (
              <button
                onClick={signOut}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 text-center">
          <a 
            href="/" 
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  )
}
