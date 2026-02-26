'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import { Upload, Copy } from 'lucide-react'

export default function PatientSignupPage() {
  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    country_code: '+91',
    phone_number: '',
    date_of_birth: '',
    age: '',
    gender: '',
    profile_photo: null as File | null,
    profile_photo_preview: '',
    permanent_address_same_as_current: false,
    present_address_line1: '',
    present_city: '',
    present_state: '',
    present_pincode: '',
    present_country: 'India',
    permanent_address_line1: '',
    permanent_city: '',
    permanent_state: '',
    permanent_pincode: '',
    permanent_country: 'India',
    emergency_contact_name: '',
    emergency_contact_relation: '',
    emergency_contact_phone: '',
    password: '',
    confirmPassword: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [pendingSignupData, setPendingSignupData] = useState<any>(null)
  const router = useRouter()
  const { user, dashboardPath } = useSupabaseAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Redirect to dashboard if user is already logged in and has a dashboard path
  useEffect(() => {
    if (user && dashboardPath) {
      console.log('Patient signup: Redirecting to dashboard:', dashboardPath)
      router.replace(dashboardPath)
    }
  }, [user, dashboardPath, router])

  // Calculate age from DOB
  useEffect(() => {
    if (formData.date_of_birth) {
      const birthDate = new Date(formData.date_of_birth)
      const today = new Date()
      let age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--
      }
      setFormData(prev => ({ ...prev, age: age.toString() }))
    }
  }, [formData.date_of_birth])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    
    if (type === 'checkbox') {
      setFormData(prev => {
        const newData = { ...prev, [name]: checked }
        // If checked, copy current address to permanent address
        if (name === 'permanent_address_same_as_current' && checked) {
          newData.permanent_address_line1 = prev.present_address_line1
          newData.permanent_city = prev.present_city
          newData.permanent_state = prev.present_state
          newData.permanent_pincode = prev.present_pincode
          newData.permanent_country = prev.present_country
        }
        return newData
      })
    } else {
      setFormData(prev => {
        let newData = { ...prev, [name]: value }
        
        // Enforce 10-digit phone number validation
        if (name === 'phone_number') {
          // Remove all non-digit characters and limit to 10 digits
          const digitsOnly = value.replace(/\D/g, '').slice(0, 10)
          newData = { ...prev, [name]: digitsOnly }
        }
        
        // If "same as current" is checked, update permanent address when current changes
        if (prev.permanent_address_same_as_current && name.startsWith('present_')) {
          const permanentField = name.replace('present_', 'permanent_') as keyof typeof newData
          if (permanentField in newData) {
            (newData as any)[permanentField] = value
          }
        }
        return newData
      })
    }
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setFormData(prev => ({
        ...prev,
        profile_photo: file,
        profile_photo_preview: URL.createObjectURL(file)
      }))
    }
  }


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // If OTP is already sent, verify it and complete signup
    if (otpSent && otp && pendingSignupData) {
      await handleOTPVerification()
      return
    }

    // Otherwise, send OTP (initial submission)
    setLoading(true)
    setError('')

    // Validation
    if (!formData.full_name || !formData.username || !formData.phone_number || !formData.date_of_birth) {
      setError('Please fill in all required fields')
      setLoading(false)
      return
    }

    // Phone number validation - must be exactly 10 digits
    const phoneDigits = formData.phone_number.replace(/\D/g, '')
    if (phoneDigits.length !== 10) {
      setError('Phone number must be exactly 10 digits')
      setLoading(false)
      return
    }

    // Password validation
    if (!formData.password || formData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      setLoading(false)
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    // Check if username already exists
    const { data: existingUsers, error: checkError } = await supabase
      .from('patient')
      .select('username')
      .eq('username', formData.username)
      .limit(1)

    if (checkError && checkError.code !== 'PGRST116') {
      // PGRST116 is "no rows returned" which is fine - means username is available
      console.error('Error checking username:', checkError)
    }

    if (existingUsers && existingUsers.length > 0) {
      setError('Username already exists. Please choose a different username.')
      setLoading(false)
      return
    }

    // Check if phone number already exists (using cleaned 10-digit number)
    // Reuse phoneDigits from validation above
    const { data: existingPhone, error: phoneCheckError } = await supabase
      .from('patient')
      .select('phone_number')
      .eq('phone_number', phoneDigits)
      .limit(1)

    if (phoneCheckError && phoneCheckError.code !== 'PGRST116') {
      console.error('Error checking phone:', phoneCheckError)
    }

    if (existingPhone && existingPhone.length > 0) {
      setError('Phone number already registered. Please use a different phone number.')
      setLoading(false)
      return
    }

    try {
      // Step 1: Upload profile photo if provided
      let profilePhotoUrl = null
      if (formData.profile_photo) {
        try {
          const { uploadFile } = await import('@/lib/file-upload')
          
          const fileExt = formData.profile_photo.name.split('.').pop()
          const fileName = `${formData.username}_${Date.now()}.${fileExt}`
          const filePath = `profile-photos/${fileName}`
          
          const uploadResult = await uploadFile({
            bucket: 'patient-photos',
            path: filePath,
            file: formData.profile_photo,
            maxSizeMB: 5,
            allowedTypes: ['image/jpeg', 'image/png', 'image/jpg'],
            public: true // Profile photos should be public
          })

          if (uploadResult.success && uploadResult.url) {
            profilePhotoUrl = uploadResult.url
          } else {
            console.error('Photo upload error:', uploadResult.error)
            // Continue without photo if upload fails
            setError(uploadResult.error || 'Failed to upload profile photo. Continuing without photo...')
          }
        } catch (error: any) {
          console.error('Error uploading profile photo:', error)
          // Continue without photo if upload fails
        }
      }

      // Step 2: Send OTP to phone number using Supabase phone authentication
      // Clean phone number to ensure only 10 digits
      const phoneDigits = formData.phone_number.replace(/\D/g, '').slice(0, 10)
      // Format phone number for Supabase with country code
      const formattedPhone = `${formData.country_code}${phoneDigits}`
      
      let otpError: any = null
      let otpData: any = null
      
      try {
        const result = await supabase.auth.signInWithOtp({
          phone: formattedPhone,
          options: {
            data: {
              full_name: formData.full_name,
              username: formData.username,
              role: 'patient'
            }
          }
        })
        otpData = result.data
        otpError = result.error
      } catch (err: any) {
        // Catch any unexpected errors
        otpError = err
        console.error('OTP request exception:', err)
      }

      if (otpError) {
        // Development mode: If SMS provider not configured, allow test OTP
        const errorMessage = otpError.message || ''
        const errorString = JSON.stringify(otpError).toLowerCase()
        const isSmsError = 
          errorMessage.includes('incorrect access_key') || 
          errorMessage.includes('Request not allowed') ||
          errorMessage.includes('access_key') ||
          errorString.includes('incorrect access_key') ||
          errorString.includes('request not allowed') ||
          otpError.status === 400 ||
          otpError.code === 'sms_provider_error'
        
        if (isSmsError) {
          console.warn('⚠️ SMS provider not configured - Switching to development/test mode')
          // Store that we're in test mode
          setPendingSignupData({
            formData,
            profilePhotoUrl,
            phoneNumber: formattedPhone,
            testMode: true // Flag for test mode
          })
          setOtpSent(true)
          setError('')
          setMessage('⚠️ DEVELOPMENT MODE: SMS not configured. Use test OTP: 123456')
          setLoading(false)
          return
        }
        
        console.error('OTP error (not SMS-related):', otpError)
        setError(`Failed to send OTP: ${errorMessage || 'Unknown error'}`)
        setLoading(false)
        return
      }

      // Store form data temporarily for OTP verification
      setPendingSignupData({
        formData,
        profilePhotoUrl,
        phoneNumber: formattedPhone
      })

      // Show OTP input - user will need to verify OTP
      setOtpSent(true)
      setError('')
      setMessage('OTP sent to your phone number. Please verify to complete registration.')
      setLoading(false)
    } catch (err) {
      console.error('Signup error:', err)
      setError('An unexpected error occurred. Please try again.')
      setLoading(false)
    }
  }

  const handleOTPVerification = async () => {
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP')
      return
    }

    setLoading(true)
    setError('')

    try {
      const { formData, profilePhotoUrl, phoneNumber, testMode } = pendingSignupData

      let authData: any = null
      let verifyError: any = null

      // If in test mode, skip OTP verification and create user directly
      if (testMode) {
        if (otp !== '123456') {
          setError('Test mode: Please use OTP 123456')
          setLoading(false)
          return
        }
        
        // In test mode, create auth user with phone but skip OTP verification
        // We'll create the patient record directly
        console.log('🧪 Test mode: Creating user without OTP verification')
        
        // Create a temporary user ID for test mode
        const tempUserId = crypto.randomUUID()
        authData = { user: { id: tempUserId } }
      } else {
        // Normal OTP verification
        const verifyResult = await supabase.auth.verifyOtp({
          phone: phoneNumber,
          token: otp,
          type: 'sms'
        })
        
        authData = verifyResult.data
        verifyError = verifyResult.error

        if (verifyError) {
          console.error('OTP verification error:', verifyError)
          setError(`OTP verification failed: ${verifyError.message}`)
          setLoading(false)
          return
        }

        if (!authData?.user) {
          setError('OTP verification failed. Please try again.')
          setLoading(false)
          return
        }
      }

      if (!authData.user) {
        setError('OTP verification failed. Please try again.')
        setLoading(false)
        return
      }

      // Step 3: Create patient record in database with all fields
      // Note: username and password fields are added by migration 018_add_username_password_patient.sql
      // If migration hasn't been run yet, these fields will cause errors
      
      // In test mode, we need to create the auth user first using email (since phone OTP not configured)
      let userId = authData.user.id
      if (testMode) {
        // Create auth user with email (generated from phone) 
        // In test mode, use a default password for easier authentication
        const phoneDigits = formData.phone_number.replace(/\D/g, '').slice(0, 10)
        const testEmail = `test.${phoneDigits}@test.rekuver.local`
        const testPassword = 'test123456' // Default password for test mode
        
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: testEmail,
          password: testPassword, // Use default test password for easier test mode signin
          options: {
            data: {
              full_name: formData.full_name,
              username: formData.username,
              role: 'patient',
              phone_number: formData.phone_number
            }
          }
        })
        
        if (signUpError && !signUpError.message?.includes('already registered') && !signUpError.message?.includes('User already registered')) {
          console.error('Error creating auth user in test mode:', signUpError)
          // Try to sign in instead (user might already exist)
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email: testEmail,
            password: testPassword // Use default test password
          })
          
          if (signInError) {
            console.error('Error signing in existing user in test mode:', signInError)
            setError('Failed to create account. Please try again.')
            setLoading(false)
            return
          }
          
          if (signInData?.user) {
            userId = signInData.user.id
          }
        } else if (signUpData?.user) {
          userId = signUpData.user.id
        }
      }
      
      // Hash password for storage in database (simple SHA-256 hash for now)
      // In production, use proper password hashing (bcrypt) on server side
      let hashedPassword = ''
      if (formData.password) {
        const encoder = new TextEncoder()
        const data = encoder.encode(formData.password)
        const hashBuffer = await crypto.subtle.digest('SHA-256', data)
        const hashArray = Array.from(new Uint8Array(hashBuffer))
        hashedPassword = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
      }
      
      // Clean phone number to ensure only 10 digits for storage
      const phoneDigits = formData.phone_number.replace(/\D/g, '').slice(0, 10)
      
      const patientData: any = {
        pid: userId,
        full_name: formData.full_name,
        phone_number: phoneDigits,
        country_code: formData.country_code || '+91',
        date_of_birth: formData.date_of_birth || null,
        age: formData.age ? parseInt(formData.age) : null,
        gender: formData.gender || null,
        profile_photo_url: profilePhotoUrl,
        present_address_line1: formData.present_address_line1 || null,
        present_city: formData.present_city || null,
        present_state: formData.present_state || null,
        present_pincode: formData.present_pincode || null,
        present_country: formData.present_country || 'India',
        permanent_address_line1: formData.permanent_address_line1 || null,
        permanent_city: formData.permanent_city || null,
        permanent_state: formData.permanent_state || null,
        permanent_pincode: formData.permanent_pincode || null,
        permanent_country: formData.permanent_country || 'India',
        emergency_contact_name: formData.emergency_contact_name || null,
        emergency_contact_relation: formData.emergency_contact_relation || null,
        emergency_contact_phone: formData.emergency_contact_phone || null
      }

      // Check if username and password columns exist by trying a test query
      const { error: usernameCheckError } = await supabase
        .from('patient')
        .select('username, password')
        .limit(0)
      
      // If no error (or error is not "column doesn't exist"), columns exist
      if (!usernameCheckError || usernameCheckError.code !== '42703') {
        patientData.username = formData.username
        // Store hashed password in database
        if (hashedPassword) {
          patientData.password = hashedPassword
        }
      } else {
        console.warn('Username/password columns may not exist - migration 018 may not have been run')
      }

      console.log('Inserting patient data:', patientData)
      
      const { data: insertedData, error: dbError } = await supabase
        .from('patient')
        .insert(patientData)
        .select()

      if (dbError) {
        console.error('Database error details:', {
          message: dbError.message,
          details: dbError.details,
          hint: dbError.hint,
          code: dbError.code,
          fullError: dbError
        })
        
        let errorMessage = 'Account created but failed to save profile.'
        if (dbError.message) {
          errorMessage += ` ${dbError.message}`
        } else if (dbError.code) {
          errorMessage += ` Error code: ${dbError.code}`
          if (dbError.code === '42703') {
            errorMessage += ' (Column may not exist - please run migration 018_add_username_password_patient.sql)'
          } else if (dbError.code === '23505') {
            errorMessage += ' (Duplicate entry - username or email already exists)'
          }
        }
        
        setError(errorMessage)
        setLoading(false)
        return
      }

      console.log('Patient inserted successfully:', insertedData)

      console.log('Patient account created successfully')
      
      // Update user metadata with role
      await supabase.auth.updateUser({
        data: { role: 'patient', username: formData.username }
      })
      
      // Clear pending signup data
      setPendingSignupData(null)
      setOtpSent(false)
      setOtp('')
      
      // Redirect to dashboard
      router.replace('/patient/dashboard')
      
    } catch (err) {
      console.error('Signup error:', err)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Rekuver</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-8">Patient Sign Up</h2>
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

            {otpSent && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Verify OTP</h4>
                <p className="text-sm text-gray-600 mb-3">Enter the 6-digit OTP sent to {formData.phone_number}</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false)
                      setOtp('')
                      setPendingSignupData(null)
                      setMessage('')
                    }}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            
            <div className={`space-y-6 ${otpSent ? 'opacity-50 pointer-events-none' : ''}`}>
              {/* Profile Photo - Moved to Top */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Photo</h3>
                <div className="flex items-center gap-4">
                  {formData.profile_photo_preview ? (
                    <img
                      src={formData.profile_photo_preview}
                      alt="Profile preview"
                      className="w-24 h-24 rounded-full object-cover border-2 border-gray-300"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gray-200 border-2 border-gray-300 flex items-center justify-center">
                      <Upload className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      id="profile_photo"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700"
                    >
                      Upload Photo
                    </button>
                    <p className="text-xs text-gray-500 mt-1">JPG, PNG up to 5MB</p>
                  </div>
                </div>
              </div>

              {/* Basic Information */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">
                      Full Name *
                    </label>
                    <input
                      id="full_name"
                      name="full_name"
                      type="text"
                      required
                      value={formData.full_name}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                      Username *
                    </label>
                    <input
                      id="username"
                      name="username"
                      type="text"
                      required
                      value={formData.username}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Choose a username"
                    />
                  </div>

                  <div>
                    <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700">
                      Phone Number *
                    </label>
                    <div className="flex gap-2">
                      <select
                        id="country_code"
                        name="country_code"
                        value={formData.country_code}
                        onChange={handleInputChange}
                        className="mt-1 block w-24 px-3 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="+91">+91 (IN)</option>
                        <option value="+1">+1 (US)</option>
                        <option value="+44">+44 (UK)</option>
                        <option value="+971">+971 (AE)</option>
                        <option value="+61">+61 (AU)</option>
                        <option value="+86">+86 (CN)</option>
                      </select>
                      <input
                        id="phone_number"
                        name="phone_number"
                        type="tel"
                        required
                        value={formData.phone_number}
                        onChange={handleInputChange}
                        className="mt-1 flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="9876543210"
                        maxLength={10}
                        pattern="[0-9]{10}"
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">Enter 10-digit phone number (digits only)</p>
                  </div>

                  <div>
                    <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700">
                      Date of Birth *
                    </label>
                    <input
                      id="date_of_birth"
                      name="date_of_birth"
                      type="date"
                      required
                      value={formData.date_of_birth}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="age" className="block text-sm font-medium text-gray-700">
                      Age (Auto-calculated)
                    </label>
                    <input
                      id="age"
                      name="age"
                      type="number"
                      readOnly
                      value={formData.age}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-200 rounded-lg shadow-sm bg-gray-50 text-gray-600"
                      placeholder="Will be calculated automatically"
                    />
                  </div>

                  <div>
                    <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                      Gender
                    </label>
                    <select
                      id="gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Current Address */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label htmlFor="present_address_line1" className="block text-sm font-medium text-gray-700">
                      Address Line 1
                    </label>
                    <input
                      id="present_address_line1"
                      name="present_address_line1"
                      type="text"
                      value={formData.present_address_line1}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Street address"
                    />
                  </div>
                  <div>
                    <label htmlFor="present_city" className="block text-sm font-medium text-gray-700">City</label>
                    <input
                      id="present_city"
                      name="present_city"
                      type="text"
                      value={formData.present_city}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="present_state" className="block text-sm font-medium text-gray-700">State</label>
                    <input
                      id="present_state"
                      name="present_state"
                      type="text"
                      value={formData.present_state}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="present_pincode" className="block text-sm font-medium text-gray-700">Pincode</label>
                    <input
                      id="present_pincode"
                      name="present_pincode"
                      type="text"
                      value={formData.present_pincode}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="present_country" className="block text-sm font-medium text-gray-700">Country</label>
                    <input
                      id="present_country"
                      name="present_country"
                      type="text"
                      value={formData.present_country}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Permanent Address */}
              <div className="border-b pb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Permanent Address</h3>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="permanent_address_same_as_current"
                      checked={formData.permanent_address_same_as_current}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <Copy className="w-4 h-4 text-gray-600" />
                    <span className="text-sm text-gray-700">Same as Current Address</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label htmlFor="permanent_address_line1" className="block text-sm font-medium text-gray-700">
                      Address Line 1
                    </label>
                    <input
                      id="permanent_address_line1"
                      name="permanent_address_line1"
                      type="text"
                      value={formData.permanent_address_line1}
                      onChange={handleInputChange}
                      disabled={formData.permanent_address_same_as_current}
                      className={`mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        formData.permanent_address_same_as_current ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                      placeholder="Street address"
                    />
                  </div>
                  <div>
                    <label htmlFor="permanent_city" className="block text-sm font-medium text-gray-700">City</label>
                    <input
                      id="permanent_city"
                      name="permanent_city"
                      type="text"
                      value={formData.permanent_city}
                      onChange={handleInputChange}
                      disabled={formData.permanent_address_same_as_current}
                      className={`mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        formData.permanent_address_same_as_current ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>
                  <div>
                    <label htmlFor="permanent_state" className="block text-sm font-medium text-gray-700">State</label>
                    <input
                      id="permanent_state"
                      name="permanent_state"
                      type="text"
                      value={formData.permanent_state}
                      onChange={handleInputChange}
                      disabled={formData.permanent_address_same_as_current}
                      className={`mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        formData.permanent_address_same_as_current ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>
                  <div>
                    <label htmlFor="permanent_pincode" className="block text-sm font-medium text-gray-700">Pincode</label>
                    <input
                      id="permanent_pincode"
                      name="permanent_pincode"
                      type="text"
                      value={formData.permanent_pincode}
                      onChange={handleInputChange}
                      disabled={formData.permanent_address_same_as_current}
                      className={`mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        formData.permanent_address_same_as_current ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>
                  <div>
                    <label htmlFor="permanent_country" className="block text-sm font-medium text-gray-700">Country</label>
                    <input
                      id="permanent_country"
                      name="permanent_country"
                      type="text"
                      value={formData.permanent_country}
                      onChange={handleInputChange}
                      disabled={formData.permanent_address_same_as_current}
                      className={`mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        formData.permanent_address_same_as_current ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Emergency Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="emergency_contact_name" className="block text-sm font-medium text-gray-700">
                      Contact Name
                    </label>
                    <input
                      id="emergency_contact_name"
                      name="emergency_contact_name"
                      type="text"
                      value={formData.emergency_contact_name}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="emergency_contact_relation" className="block text-sm font-medium text-gray-700">
                      Relation
                    </label>
                    <input
                      id="emergency_contact_relation"
                      name="emergency_contact_relation"
                      type="text"
                      value={formData.emergency_contact_relation}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., Father, Mother"
                    />
                  </div>
                  <div>
                    <label htmlFor="emergency_contact_phone" className="block text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <input
                      id="emergency_contact_phone"
                      name="emergency_contact_phone"
                      type="tel"
                      value={formData.emergency_contact_phone}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Password Section */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Password</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Password *
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      value={formData.password}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter your password"
                      minLength={6}
                    />
                    <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
                  </div>
                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                      Confirm Password *
                    </label>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      required
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Confirm your password"
                      minLength={6}
                    />
                  </div>
                </div>
              </div>

            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={loading || (otpSent && otp.length !== 6)}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading 
                  ? (otpSent ? 'Verifying OTP...' : 'Sending OTP...') 
                  : otpSent 
                    ? 'Verify OTP & Create Account' 
                    : 'Send OTP to Continue'
                }
              </button>
            </div>

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link href="/signin/patient" className="font-medium text-blue-600 hover:text-blue-500">
                  Sign in as patient
                </Link>
              </p>
              <p className="text-sm text-gray-600 mt-2">
                <Link href="/signup" className="font-medium text-blue-600 hover:text-blue-500">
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
