'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  Stethoscope, 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff,
  CheckCircle,
  AlertCircle,
  ArrowRight
} from 'lucide-react'

export default function DoctorSignupPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [formData, setFormData] = useState({
    fullName: '',
    regno: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: ''
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError('') // Clear error when user starts typing
  }

  const validateForm = () => {
    const { fullName, regno, email, phoneNumber, password, confirmPassword } = formData

    // Check required fields
    if (!fullName.trim()) {
      setError('Full name is required')
      return false
    }

    if (!regno.trim()) {
      setError('Government registration number is required')
      return false
    }

    if (!email.trim()) {
      setError('Email address is required')
      return false
    }

    if (!phoneNumber.trim()) {
      setError('Phone number is required')
      return false
    }

    if (!password) {
      setError('Password is required')
      return false
    }

    if (!confirmPassword) {
      setError('Please confirm your password')
      return false
    }

    // Validate email format
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address')
      return false
    }

    // Validate phone format (exactly 10 digits for Indian numbers)
    const cleanPhone = phoneNumber.replace(/\D/g, '')
    if (cleanPhone.length !== 10) {
      setError('Phone number must be exactly 10 digits (e.g., 9876543210)')
      return false
    }

    // Validate password length
    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return false
    }

    // Check password confirmation
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return false
    }

    return true
  }

  const checkUniqueness = async () => {
    try {
      const { supabase } = await import('@/lib/supabase/client')
      
      // Check email uniqueness
      const { data: emailCheck } = await supabase
        .from('doctor')
        .select('email')
        .eq('email', formData.email)
        .maybeSingle()

      if (emailCheck) {
        setError('Email address is already registered')
        return false
      }

      // Check regno uniqueness
      const { data: regnoCheck } = await supabase
        .from('doctor')
        .select('regno')
        .eq('regno', formData.regno)
        .maybeSingle()

      if (regnoCheck) {
        setError('Registration number is already in use')
        return false
      }

      return true
    } catch (err) {
      console.error('Error checking uniqueness:', err)
      setError('Unable to verify uniqueness. Please try again.')
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!validateForm()) return
    
    setIsSubmitting(true)
    
    try {
      const { supabase } = await import('@/lib/supabase/client')
      
      // Check if Supabase is properly configured
      if (supabase.supabaseUrl === 'https://placeholder.supabase.co') {
        setError('Supabase is not configured. Please check your environment variables.')
        setIsSubmitting(false)
        return
      }

      // Check uniqueness
      if (!(await checkUniqueness())) {
        setIsSubmitting(false)
        return
      }

      console.log('Creating doctor account for:', formData.email)

      // Clean phone number to meet database constraint (exactly 10 digits)
      const cleanPhoneNumber = formData.phoneNumber.replace(/\D/g, '').slice(0, 10)
      if (cleanPhoneNumber.length !== 10) {
        throw new Error('Phone number must be exactly 10 digits')
      }

      // First, let's check if the doctor table exists and has the right structure
      const { data: tableCheck, error: tableError } = await supabase
        .from('doctor')
        .select('doc_id, full_name, regno, email, mobile_number, password, created_at, gender, dob, age, photo, languages_spoken, address_line1, city, state, pincode, country, verified')
        .limit(1)

      if (tableError) {
        console.error('Table structure error details:', {
          message: tableError.message,
          details: tableError.details,
          hint: tableError.hint,
          code: tableError.code
        })
        
        // Provide helpful error message based on the error type
        let errorMessage = 'Database error occurred'
        if (tableError.message?.includes('relation "doctor" does not exist')) {
          errorMessage = 'Doctor table does not exist. Please run the database migration first.'
        } else if (tableError.message?.includes('column') && tableError.message?.includes('does not exist')) {
          errorMessage = 'Doctor table structure is incorrect. Please run the database migration.'
        } else {
          errorMessage = `Database error: ${tableError.message || 'Unknown error occurred'}`
        }
        
        throw new Error(errorMessage)
      }

      // Create doctor record in database (without regno first, due to foreign key constraint)
      const { data: doctorData, error: doctorError } = await supabase
        .from('doctor')
        .insert([{
          full_name: formData.fullName,
          email: formData.email,
          mobile_number: cleanPhoneNumber,
          password: formData.password, // In production, this should be hashed
          role: 'doctor',
          active_status: true,
          verified: false
        }])
        .select()
        .single()

      if (doctorError) {
        console.error('Doctor creation error details:', {
          message: doctorError.message,
          details: doctorError.details,
          hint: doctorError.hint,
          code: doctorError.code
        })
        throw new Error(`Database error: ${doctorError.message || 'Unknown error occurred'}`)
      }

      console.log('Doctor record created:', doctorData)

      // Update doctor record with regno (no foreign key constraint in new structure)
      const { error: regnoError } = await supabase
        .from('doctor')
        .update({ regno: formData.regno })
        .eq('doc_id', doctorData.doc_id)

      if (regnoError) {
        console.error('Regno update error:', regnoError)
        throw new Error(`Failed to update registration number: ${regnoError.message}`)
      }

      console.log('Registration number saved successfully')

      // Store signup data for onboarding (including regno)
      localStorage.setItem('doctor_signup_data', JSON.stringify({
        doctor_id: doctorData.doc_id,
        email: formData.email,
        full_name: formData.fullName,
        regno: formData.regno,
        mobile_number: cleanPhoneNumber
      }))

      // Create Supabase auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            role: 'doctor',
            full_name: formData.fullName,
            regno: formData.regno,
            mobile_number: cleanPhoneNumber,
            doctor_id: doctorData.doc_id
          }
        }
      })

      if (authError) {
        console.error('Auth creation error details:', {
          message: authError.message,
          details: authError.details,
          hint: authError.hint,
          code: authError.code
        })
        
        // If auth fails but doctor record was created, we should clean up
        if (doctorData?.doc_id) {
          try {
            await supabase.from('doctor').delete().eq('doc_id', doctorData.doc_id)
            console.log('Cleaned up doctor record after auth failure')
          } catch (cleanupError) {
            console.error('Failed to cleanup doctor record:', cleanupError)
          }
        }
        
        // Provide more specific error messages
        let errorMessage = 'Authentication error occurred'
        if (authError.message?.includes('refresh token')) {
          errorMessage = 'Session error. Please try signing up again.'
        } else if (authError.message?.includes('email')) {
          errorMessage = 'Email is already registered. Please use a different email or try signing in.'
        } else if (authError.message?.includes('password')) {
          errorMessage = 'Password does not meet requirements. Please use a stronger password.'
        } else {
          errorMessage = `Authentication error: ${authError.message || 'Failed to create user account'}`
        }
        
        throw new Error(errorMessage)
      }

      console.log('Auth user created:', authData)

      // Wait a moment for the session to be established
      await new Promise(resolve => setTimeout(resolve, 1000))

      setSuccess(true)
      
      // Redirect to onboarding after a short delay
      setTimeout(() => {
        router.push('/doctor/onboarding')
      }, 2000)

    } catch (err) {
      console.error('Signup error:', err)
      setError(err instanceof Error ? err.message : 'An error occurred during signup')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Account Created Successfully!</h2>
            <p className="text-gray-600 mb-6">
              Welcome to Rekuver! Please complete your professional profile to access your dashboard.
            </p>
            <div className="animate-pulse">
              <p className="text-sm text-gray-500">Redirecting to onboarding...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">R</span>
              </div>
              <span className="text-xl font-semibold text-gray-900">Rekuver</span>
            </Link>
            <Link
              href="/signin"
              className="text-gray-700 hover:text-green-600 font-medium transition-colors duration-200"
            >
              Already have an account? Sign In
            </Link>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto h-16 w-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-6">
              <Stethoscope className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">
              Join as a <span className="text-green-600">Doctor</span>
            </h2>
            <p className="mt-2 text-gray-600">
              Create your account to start connecting with patients
            </p>
          </div>

          {/* Form */}
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              {/* Full Name */}
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Dr. John Smith"
                  />
                </div>
              </div>

              {/* Government Registration Number */}
              <div>
                <label htmlFor="regno" className="block text-sm font-medium text-gray-700 mb-2">
                  Government Registration Number *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Stethoscope className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="regno"
                    name="regno"
                    type="text"
                    required
                    value={formData.regno}
                    onChange={(e) => handleInputChange('regno', e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="MD123456"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="doctor@example.com"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    required
                    value={formData.phoneNumber}
                    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="9876543210"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
                <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                <span className="text-red-700">{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Doctor Account
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </button>
            </div>

            {/* Terms */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                By creating an account, you agree to our{' '}
                <Link href="/terms" className="text-green-600 hover:text-green-700">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="text-green-600 hover:text-green-700">
                  Privacy Policy
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}