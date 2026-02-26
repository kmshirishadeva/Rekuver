'use client'

import { useState, useEffect, Suspense } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

function PatientSigninPageContent() {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [usernameOrEmail, setUsernameOrEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [usePassword, setUsePassword] = useState(false) // Toggle between OTP and password login
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const msg = searchParams.get('message')
    if (msg) {
      setMessage(msg)
    }
  }, [searchParams])

  const handleSendOTP = async () => {
    if (!phoneNumber) {
      setError('Please enter your phone number')
      return
    }

    // Validate phone number is exactly 10 digits
    const phoneDigits = phoneNumber.replace(/\D/g, '')
    if (phoneDigits.length !== 10) {
      setError('Phone number must be exactly 10 digits')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    setMessage('')

    try {
      // Format phone number for Supabase with country code (default +91 for India)
      // For now, we'll use +91 as default, but this could be made configurable
      const formattedPhone = `+91${phoneDigits}`
      
      const { data, error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
      })

      if (error) {
        // Development mode: If SMS provider not configured, allow test OTP
        const errorMessage = error.message || ''
        const errorString = JSON.stringify(error).toLowerCase()
        
        if (
          errorMessage.includes('incorrect access_key') || 
          errorMessage.includes('Request not allowed') ||
          errorMessage.includes('access_key') ||
          errorString.includes('incorrect access_key') ||
          errorString.includes('request not allowed') ||
          error.status === 400 ||
          error.code === 'sms_provider_error'
        ) {
          console.warn('⚠️ SMS provider not configured - Using development/test mode')
          setOtpSent(true)
          setMessage('⚠️ DEVELOPMENT MODE: SMS not configured. Use test OTP: 123456')
          setError('')
          setLoading(false)
          return
        }
        
        setError(`Failed to send OTP: ${errorMessage || 'Unknown error'}`)
        setLoading(false)
        return
      }

      setOtpSent(true)
      setMessage('OTP sent to your phone number. Please enter it below.')
    } catch (err) {
      console.error('OTP send error:', err)
      setError('Failed to send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Clean phone number to ensure only 10 digits
      const phoneDigits = phoneNumber.replace(/\D/g, '').slice(0, 10)
      if (phoneDigits.length !== 10) {
        setError('Phone number must be exactly 10 digits')
        setLoading(false)
        return
      }
      
      // Format phone number for Supabase with country code (default +91 for India)
      const formattedPhone = `+91${phoneDigits}`
      
      // Check if using test OTP (development mode)
      const isTestMode = otp === '123456'
      
      let authData: any = null
      let authError: any = null
      
      if (isTestMode) {
        // In test mode, sign in using email/password (test accounts use email generated from phone)
        const testEmail = `test.${phoneDigits}@test.rekuver.local`
        
        console.log('🧪 Test mode: Signing in with test credentials')
        
        // Check if patient exists with this phone number
        const { data: patientData, error: patientError } = await supabase
          .from('patient')
          .select('pid, phone_number, username')
          .eq('phone_number', phoneDigits)
          .limit(1)
          .single()
        
        if (patientError || !patientData) {
          setError('Test mode: No account found with this phone number. Please sign up first.')
          setLoading(false)
          return
        }
        
        // In test mode, try to sign in with the default test password
        // New signups use 'test123456', older signups may have used their actual password
        const defaultPassword = 'test123456'
        
        // Try signing in with default test password
        const { data: signInAttempt, error: signInAttemptError } = await supabase.auth.signInWithPassword({
          email: testEmail,
          password: defaultPassword
        })
        
        if (!signInAttemptError && signInAttempt?.user) {
          // Success! Signed in with default password
          authData = signInAttempt
          console.log('🧪 Test mode: Signed in successfully with default password')
        } else {
          // Auth user exists but password doesn't match default
          // This means the user signed up before we switched to default password
          // OR the auth user was created with their actual password
          
          console.log('🧪 Test mode: Default password failed, auth user may have been created with signup password')
          
          // Try to create/recreate auth user with default password
          // This will fail if user exists, but we'll handle that
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: testEmail,
            password: defaultPassword,
            options: {
              data: {
                role: 'patient',
                phone_number: phoneDigits,
                pid: patientData.pid
              }
            }
          })
          
          if (signUpData?.user) {
            // New auth user created, sign in with it
            const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
              email: testEmail,
              password: defaultPassword
            })
            
            if (!signInError && signInData?.user) {
              authData = signInData
              console.log('🧪 Test mode: Created new auth user and signed in')
            } else {
              setError(`Test mode: Please use Username/Password login. Your username is: ${patientData.username || 'your username'}`)
              setLoading(false)
              return
            }
          } else if (signUpError?.message?.includes('already registered')) {
            // Auth user exists with a different password (user's signup password)
            // We can't change it from client, so direct user to username/password login
            setError(`Test mode: Your account was created with your signup password. Please use Username/Password login with username: ${patientData.username || 'your username'} and your signup password.`)
            setLoading(false)
            return
          } else {
            // Some other error
            setError(`Test mode: Authentication failed. Please use Username/Password login with username: ${patientData.username || 'your username'}`)
            setLoading(false)
            return
          }
        }
        
        if (!authData?.user) {
          setError(`Test mode: Authentication failed. Please use Username/Password login with username: ${patientData.username || 'your username'}`)
          setLoading(false)
          return
        }
        
        console.log('🧪 Test mode authentication successful')
      } else {
        // Normal OTP verification
        const verifyResult = await supabase.auth.verifyOtp({
          phone: formattedPhone,
          token: otp,
          type: 'sms'
        })
        
        authData = verifyResult.data
        authError = verifyResult.error

        if (authError) {
          setError(`OTP verification failed: ${authError.message}`)
          setLoading(false)
          return
        }
      }

      if (!authData?.user) {
        setError('Verification failed. Please try again.')
        setLoading(false)
        return
      }

      console.log('Authentication successful for user:', authData.user.id)

      // Redirect to dashboard
      router.replace('/patient/dashboard')
      
      // Update user metadata with role (non-blocking)
      supabase.auth.updateUser({
        data: { role: 'patient' }
      }).catch(err => {
        console.log('User update failed (non-critical):', err)
      })
      
    } catch (err) {
      console.error('OTP verification error:', err)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSignin = async () => {
    if (!usernameOrEmail || !password) {
      setError('Please enter username/email and password')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Determine if input is email or username
      const input = usernameOrEmail.trim()
      const isEmail = input.includes('@')

      let patientData: any = null
      let patientError: any = null

      // Try to find patient by username or email
      if (isEmail) {
        // Search by email
        const { data, error } = await supabase
          .from('patient')
          .select('pid, username, phone_number, password, email')
          .eq('email', input)
          .limit(1)
          .maybeSingle()
        patientData = data
        patientError = error
      } else {
        // Search by username
        const { data, error } = await supabase
          .from('patient')
          .select('pid, username, phone_number, password, email')
          .eq('username', input)
          .limit(1)
          .maybeSingle()
        patientData = data
        patientError = error
      }

      if (patientError || !patientData) {
        setError('Invalid username, email, or password')
        setLoading(false)
        return
      }

      // Hash the provided password to compare with stored hash
      const encoder = new TextEncoder()
      const data = encoder.encode(password)
      const hashBuffer = await crypto.subtle.digest('SHA-256', data)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      const hashedPassword = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

      // Compare with stored password
      if (patientData.password !== hashedPassword) {
        setError('Invalid username or password')
        setLoading(false)
        return
      }

      // Password matches - now authenticate with Supabase using test email
      // Clean phone number to ensure only 10 digits
      const patientPhoneDigits = patientData.phone_number?.replace(/\D/g, '').slice(0, 10) || ''
      const testEmail = `test.${patientPhoneDigits}@test.rekuver.local`

      // Try to sign in with email/password
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: testEmail,
        password: password
      })

      if (signInError) {
        setError(`Sign in failed: ${signInError.message}`)
        setLoading(false)
        return
      }

      if (!signInData?.user) {
        setError('Authentication failed. Please try again.')
        setLoading(false)
        return
      }

      console.log('Password authentication successful for user:', signInData.user.id)

      // Redirect to dashboard
      router.replace('/patient/dashboard')
      
      // Update user metadata with role (non-blocking)
      supabase.auth.updateUser({
        data: { role: 'patient' }
      }).catch(err => {
        console.log('User update failed (non-critical):', err)
      })

    } catch (err) {
      console.error('Password signin error:', err)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (usePassword) {
      await handlePasswordSignin()
    } else if (!otpSent) {
      await handleSendOTP()
    } else {
      await handleVerifyOTP()
    }
  }


  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Rekuver</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-8">Patient Sign In</h2>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="bg-white rounded-lg shadow-lg p-8">
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
                {message}
              </div>
            )}
            
            <div className="mb-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUsePassword(false)
                    setOtpSent(false)
                    setOtp('')
                    setUsernameOrEmail('')
                    setPassword('')
                    setError('')
                    setMessage('')
                  }}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium ${
                    !usePassword 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Phone OTP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUsePassword(true)
                    setOtpSent(false)
                    setOtp('')
                    setPhoneNumber('')
                    setError('')
                    setMessage('')
                  }}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium ${
                    usePassword 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Username/Email
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {usePassword ? (
                <>
                  <div>
                    <label htmlFor="usernameOrEmail" className="block text-sm font-medium text-gray-700">
                      Username / Email
                    </label>
                    <input
                      id="usernameOrEmail"
                      name="usernameOrEmail"
                      type="text"
                      required
                      value={usernameOrEmail}
                      onChange={(e) => setUsernameOrEmail(e.target.value)}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter username or email"
                    />
                    <p className="mt-1 text-xs text-gray-500">You can login using your username or email</p>
                  </div>
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Password
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter your password"
                    />
                  </div>
                </>
              ) : !otpSent ? (
                <div>
                  <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => {
                      // Enforce 10-digit validation
                      const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10)
                      setPhoneNumber(digitsOnly)
                    }}
                    className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="9876543210"
                    maxLength={10}
                    pattern="[0-9]{10}"
                  />
                  <p className="mt-1 text-xs text-gray-500">Enter 10-digit phone number (digits only)</p>
                </div>
              ) : (
                <>
                  <div>
                    <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      value={phoneNumber}
                      disabled
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-200 rounded-lg shadow-sm bg-gray-50 text-gray-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
                      Enter OTP
                    </label>
                    <input
                      id="otp"
                      name="otp"
                      type="text"
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-lg tracking-widest"
                      placeholder="000000"
                      maxLength={6}
                    />
                    <p className="mt-1 text-xs text-gray-500">Enter the 6-digit OTP sent to your phone</p>
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 space-y-2">
              <button
                type="submit"
                disabled={
                  loading || 
                  (usePassword && (!usernameOrEmail || !password)) ||
                  (!usePassword && !otpSent && !phoneNumber) || 
                  (!usePassword && otpSent && otp.length !== 6)
                }
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading 
                  ? 'Processing...' 
                  : usePassword
                    ? 'Sign In'
                  : otpSent 
                    ? 'Verify OTP' 
                    : 'Send OTP'
                }
              </button>
              {otpSent && !usePassword && (
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false)
                    setOtp('')
                    setMessage('')
                  }}
                  className="w-full py-2 text-sm text-blue-600 hover:text-blue-700"
                >
                  Change Phone Number
                </button>
              )}
            </div>

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link href="/signup/patient" className="font-medium text-blue-600 hover:text-blue-500">
                  Sign up as patient
                </Link>
              </p>
              <p className="text-sm text-gray-600 mt-2">
                <Link href="/signin" className="font-medium text-blue-600 hover:text-blue-500">
                  Choose different role
                </Link>
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function PatientSigninPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <PatientSigninPageContent />
    </Suspense>
  )
}
