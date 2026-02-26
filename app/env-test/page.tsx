'use client'

export default function EnvTestPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Environment Variables Test</h1>
        
        <div className="space-y-4">
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold text-gray-700 mb-2">NEXT_PUBLIC_SUPABASE_URL:</h3>
            <p className="text-sm text-gray-600 break-all">
              {process.env.NEXT_PUBLIC_SUPABASE_URL || 'NOT SET'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Status: {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Set' : '❌ Not Set'}
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold text-gray-700 mb-2">NEXT_PUBLIC_SUPABASE_ANON_KEY:</h3>
            <p className="text-sm text-gray-600 break-all">
              {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 
                `${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.substring(0, 20)}...` : 
                'NOT SET'
              }
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Status: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Not Set'}
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold text-gray-700 mb-2">DATABASE_URL:</h3>
            <p className="text-sm text-gray-600 break-all">
              {process.env.DATABASE_URL || 'NOT SET'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Status: {process.env.DATABASE_URL ? '✅ Set' : '❌ Not Set'}
            </p>
          </div>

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
