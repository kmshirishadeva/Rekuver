'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import Link from 'next/link'
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  CheckCircle, 
  AlertCircle,
  ArrowRight,
  FileText
} from 'lucide-react'

export default function DoctorSignupPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    regno: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: ''
  })

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      setError('Full name is required')
      return false
    }
    if (!formData.regno.trim()) {
      setError('Registration number is required')
      return false
    }
    if (!formData.email.trim()) {
      setError('Email is required')
      return false
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address')
      return false
    }
    if (!formData.phoneNumber.trim()) {
      setError('Phone number is required')
      return false
    }
    if (!formData.password) {
      setError('Password is required')
      return false
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!validateForm()) return
    
    setIsSubmitting(true)
    
    try {
      console.log('Creating doctor account for:', formData.email)

      // Check if email already exists
      const { data: existingDoctor, error: checkError } = await supabase
        .from('doctor')
        .select('email')
        .eq('email', formData.email)
        .maybeSingle()

      if (checkError) {
        console.error('Email check error:', checkError)
        throw new Error('Database error occurred. Please try again.')
      }

      if (existingDoctor) {
        throw new Error('Email is already registered. Please use a different email or try signing in.')
      }

      // Check if regno already exists
      const { data: existingRegno, error: regnoCheckError } = await supabase
        .from('doctor')
        .select('regno')
        .eq('regno', formData.regno)
        .maybeSingle()

      if (regnoCheckError) {
        console.error('Regno check error:', regnoCheckError)
        throw new Error('Database error occurred. Please try again.')
      }

      if (existingRegno) {
        throw new Error('Registration number is already in use. Please use a different registration number.')
      }

      // Create doctor record in database
      const { data: doctorData, error: doctorError } = await supabase
        .from('doctor')
        .insert([{
          full_name: formData.fullName,
          regno: formData.regno,
          email: formData.email,
          phone_number: formData.phoneNumber,
          password: formData.password, // In production, this should be hashed
          created_at: new Date().toISOString()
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

      // Store doctor info in localStorage for onboarding
      localStorage.setItem('doctor_signup_data', JSON.stringify({
        doctor_id: doctorData.Doc_id,
        email: formData.email,
        full_name: formData.fullName,
        regno: formData.regno,
        phone_number: formData.phoneNumber
      }))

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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="max-w-md w-full space-y-8 p-8">
          <div className="text-center">
            <CheckCircle className="mx-auto h-16 w-16 text-green-600 mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Account Created!</h1>
            <p className="text-gray-600 mb-8">
              Your doctor account has been created successfully. You will be redirected to the onboarding page shortly.
            </p>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Rekuver</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-8">Doctor Sign Up</h2>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="bg-white rounded-lg shadow-lg p-8">
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded flex items-center">
                <AlertCircle className="h-5 w-5 mr-2" />
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                  <User className="inline h-4 w-4 mr-1" />
                  Full Name
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter your full name"
                />
              </div>
              
              <div>
                <label htmlFor="regno" className="block text-sm font-medium text-gray-700 mb-1">
                  <FileText className="inline h-4 w-4 mr-1" />
                  Government Registration Number
                </label>
                <input
                  id="regno"
                  name="regno"
                  type="text"
                  required
                  value={formData.regno}
                  onChange={(e) => setFormData(prev => ({ ...prev, regno: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter your registration number"
                />
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  <Mail className="inline h-4 w-4 mr-1" />
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter your email address"
                />
              </div>
              
              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-1">
                  <Phone className="inline h-4 w-4 mr-1" />
                  Phone Number
                </label>
                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  required
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter your phone number"
                />
              </div>
              
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  <Lock className="inline h-4 w-4 mr-1" />
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter your password"
                />
              </div>
              
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  <Lock className="inline h-4 w-4 mr-1" />
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Confirm your password"
                />
              </div>
            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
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

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link href="/signin/doctor" className="font-medium text-green-600 hover:text-green-500">
                  Sign in as doctor
                </Link>
              </p>
              <p className="text-sm text-gray-600 mt-2">
                <Link href="/signup" className="font-medium text-green-600 hover:text-green-500">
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
