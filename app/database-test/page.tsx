'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'

export default function DatabaseTestPage() {
  const [status, setStatus] = useState('Testing...')
  const [tables, setTables] = useState<{[key: string]: any}>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    testDatabase()
  }, [])

  const testDatabase = async () => {
    try {
      setLoading(true)
      setStatus('Testing database connection...')
      
      const tableNames = ['hospital', 'doctor', 'surgery', 'sug_doc_hos', 'patient', 'appointment', 'surgery_procedure']
      const results: {[key: string]: any} = {}
      
      for (const tableName of tableNames) {
        try {
          const { data, error } = await supabase
            .from(tableName)
            .select('*')
            .limit(1)
          
          if (error) {
            results[tableName] = { status: 'error', message: error.message }
          } else {
            results[tableName] = { status: 'success', count: data?.length || 0 }
          }
        } catch (err) {
          results[tableName] = { status: 'error', message: 'Connection failed' }
        }
      }
      
      setTables(results)
      
      // Test surgery offerings query
      const { data: offerings, error: offeringError } = await supabase
        .from('sug_doc_hos')
        .select(`
          sug_doc_hos_id,
          price,
          description,
          surgery:Sug_id (
            name,
            description,
            category
          ),
          doctor:Doc_id (
            full_name,
            specialization
          ),
          hospital:Hos_id (
            name,
            city
          )
        `)
        .limit(3)
      
      if (offeringError) {
        setStatus(`Database connected but JOIN query failed: ${offeringError.message}`)
      } else {
        setStatus(`Database connected! Found ${offerings?.length || 0} surgery offerings`)
      }
      
    } catch (error) {
      setStatus(`Database connection failed: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Database Connection Test</h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Connection Status</h2>
          <div className={`p-4 rounded-lg ${status.includes('connected') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                {status}
              </div>
            ) : (
              status
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Table Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(tables).map(([tableName, result]) => (
              <div key={tableName} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900 capitalize">{tableName}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    result.status === 'success' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {result.status}
                  </span>
                </div>
                {result.status === 'success' ? (
                  <p className="text-sm text-gray-600">Records: {result.count}</p>
                ) : (
                  <p className="text-sm text-red-600">{result.message}</p>
                )}
              </div>
            ))}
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
