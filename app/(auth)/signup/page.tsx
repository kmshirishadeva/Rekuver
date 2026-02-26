'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import { 
  User, 
  Stethoscope, 
  Building, 
  ArrowRight, 
  CheckCircle,
  Shield
} from 'lucide-react'

const roleOptions = [
  {
    id: 'patient',
    title: 'Patient',
    description: 'Find the best doctors and hospitals for your medical needs',
    icon: User,
    color: 'from-blue-500 to-blue-600',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    features: [
      'Compare surgery costs',
      'Find verified doctors',
      'Book appointments',
      'Track medical records'
    ],
    href: '/signup/patient'
  },
  {
    id: 'doctor',
    title: 'Doctor',
    description: 'Join our network of verified medical professionals',
    icon: Stethoscope,
    color: 'from-green-500 to-green-600',
    bgColor: 'bg-green-50',
    textColor: 'text-green-700',
    features: [
      'Manage appointments',
      'Connect with patients',
      'Track surgery outcomes',
      'Access medical tools'
    ],
    href: '/signup/doctor'
  },
  {
    id: 'hospital',
    title: 'Hospital',
    description: 'Partner with us to provide quality healthcare services',
    icon: Building,
    color: 'from-purple-500 to-purple-600',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-700',
    features: [
      'Manage facilities',
      'Track patient flow',
      'Generate reports',
      'Connect with doctors'
    ],
    href: '/signup/hospital'
  }
]

export default function SignupPage() {
  const { user, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [selectedRole, setSelectedRole] = useState<string | null>(null)

  // Redirect if already logged in
  useEffect(() => {
    if (user && dashboardPath) {
      console.log('Signup page: Redirecting to dashboard:', dashboardPath)
      router.replace(dashboardPath)
    }
  }, [user, dashboardPath, router])

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">R</span>
              </div>
              <span className="text-xl font-semibold text-gray-900">Rekuver</span>
            </Link>
            <Link
              href="/signin"
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
            >
              Already have an account? Sign In
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            Choose Your <span className="text-blue-600">Role</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Join Rekuver as a patient, doctor, or hospital partner. Each role has unique features tailored to your needs.
          </p>
          <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium">
            <Shield className="w-4 h-4" />
            <span>Secure & Verified Platform</span>
          </div>
        </div>

        {/* Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {roleOptions.map((role) => {
            const Icon = role.icon
            const isSelected = selectedRole === role.id
            
            return (
              <div
                key={role.id}
                className={`relative bg-white rounded-2xl p-8 shadow-lg border-2 transition-all duration-300 cursor-pointer group hover:shadow-2xl hover:-translate-y-2 ${
                  isSelected 
                    ? 'border-blue-500 shadow-blue-100' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleRoleSelect(role.id)}
              >
                {/* Selection indicator */}
                {isSelected && (
                  <div className="absolute top-4 right-4">
                    <CheckCircle className="w-6 h-6 text-blue-600" />
                  </div>
                )}

                {/* Icon */}
                <div className={`w-16 h-16 ${role.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`w-8 h-8 ${role.textColor}`} />
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors duration-300">
                  {role.title}
                </h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  {role.description}
                </p>

                {/* Features */}
                <ul className="space-y-3 mb-8">
                  {role.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-700">
                      <div className={`w-2 h-2 bg-gradient-to-r ${role.color} rounded-full mr-3 flex-shrink-0`}></div>
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <Link
                  href={role.href}
                  className={`w-full flex items-center justify-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 transform group-hover:scale-105 ${
                    isSelected
                      ? `bg-gradient-to-r ${role.color} text-white shadow-lg`
                      : `bg-gray-100 text-gray-700 hover:bg-gray-200`
                  }`}
                >
                  <span>Get Started as {role.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )
          })}
        </div>

        {/* Admin Login Section */}
        <div className="bg-gray-50 rounded-2xl p-8 text-center">
          <div className="max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Administrative Access
            </h3>
            <p className="text-gray-600 mb-6">
              Are you an administrator? Use the dedicated admin login to access system management tools.
            </p>
            <Link
              href="/admin/signin"
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors duration-200"
            >
              <Shield className="w-4 h-4" />
              <span>Admin Login</span>
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500">
          <p>
            By continuing, you agree to our{' '}
            <Link href="/terms" className="text-blue-600 hover:text-blue-700">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-blue-600 hover:text-blue-700">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}