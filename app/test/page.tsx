'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'

export default function TestPage() {
  const [status, setStatus] = useState('Testing...')
  const [error, setError] = useState('')

  useEffect(() => {
    const testConnection = async () => {
      try {
        // Test Supabase connection
        const { data, error } = await supabase
          .from('hospital')
          .select('count')
          .limit(1)

        if (error) {
          setError(`Supabase Error: ${error.message}`)
          setStatus('❌ Connection Failed')
        } else {
          setStatus('✅ Supabase Connected Successfully')
        }
      } catch (err) {
        setError(`Connection Error: ${err}`)
        setStatus('❌ Connection Failed')
      }
    }

    testConnection()
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Connection Test</h1>
        <div className="space-y-4">
          <div>
            <span className="font-medium">Status:</span>
            <span className={`ml-2 ${status.includes('✅') ? 'text-green-600' : 'text-red-600'}`}>
              {status}
            </span>
          </div>
          
          <div>
            <span className="font-medium">Supabase URL:</span>
            <span className="ml-2 text-sm text-gray-600">
              {process.env.NEXT_PUBLIC_SUPABASE_URL || 'Not set'}
            </span>
          </div>
          
          <div>
            <span className="font-medium">Anon Key:</span>
            <span className="ml-2 text-sm text-gray-600">
              {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set' : 'Not set'}
            </span>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded">
              {error}
            </div>
          )}

          <div className="pt-4">
            <a 
              href="/" 
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              ← Back to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
