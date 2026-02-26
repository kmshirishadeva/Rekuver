'use client'

import { Bell, Calendar, MessageSquare, FlaskConical, Shield, HelpCircle, ChevronDown, LogOut } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import { supabase } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export function PatientTopNav() {
  const [showDropdown, setShowDropdown] = useState(false)
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null)
  const [imageError, setImageError] = useState(false)
  const { user, signOut } = useSupabaseAuth()
  const router = useRouter()

  // Fetch patient profile photo
  useEffect(() => {
    const fetchProfilePhoto = async () => {
      if (!user?.id) return

      try {
        const { data, error } = await supabase
          .from('patient')
          .select('profile_photo_url')
          .eq('pid', user.id)
          .single()

        if (!error && data?.profile_photo_url) {
          setProfilePhotoUrl(data.profile_photo_url)
          setImageError(false) // Reset error state when new photo is loaded
        }
      } catch (error) {
        console.error('Error fetching profile photo:', error)
      }
    }

    fetchProfilePhoto()
  }, [user?.id])

  const actions = [
    { icon: Calendar, label: 'Book Appointment', href: '/patient/appointments', color: '#0047AB' },
    { icon: MessageSquare, label: 'Chat with Doctor', href: '/patient/consultations', color: '#0047AB' },
    { icon: FlaskConical, label: 'Lab Tests', href: '/patient/lab-tests', color: '#0047AB' },
    { icon: Shield, label: 'Insurance', href: '/patient/insurance', color: '#0047AB' },
    { icon: HelpCircle, label: 'Help', href: '/patient/help', color: '#0047AB' },
  ]

  const handleLogout = async () => {
    await signOut()
    setShowDropdown(false)
    router.push('/')
  }

  // Get user initials
  const getInitials = () => {
    if (!user) return 'U'
    const fullName = user.user_metadata?.full_name || user.email || 'User'
    const names = fullName.split(' ')
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase()
    }
    return fullName.substring(0, 2).toUpperCase()
  }

  return (
    <nav className="fixed top-0 right-0 left-64 bg-white h-16 border-b border-gray-200 z-40 shadow-sm">
      <div className="h-full px-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          {actions.map((action, index) => (
            <Link
              key={index}
              href={action.href}
              className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-[#E6F0FF] transition-all duration-200 group"
            >
              <action.icon className="w-4 h-4 text-[#0047AB] group-hover:scale-110 transition-transform" />
              <span className="text-sm text-gray-700">{action.label}</span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-xl hover:bg-[#E6F0FF] transition-all">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#0047AB] rounded-full"></span>
          </button>

          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-3 p-2 pr-3 rounded-xl hover:bg-[#E6F0FF] transition-all"
            >
              {profilePhotoUrl && !imageError ? (
                <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#0047AB] flex items-center justify-center bg-white relative">
                  <img
                    src={profilePhotoUrl}
                    alt="Profile"
                    className="w-full h-full object-cover rounded-full"
                    onError={() => setImageError(true)} // Fallback to initials on error
                  />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#A7D8FF] to-[#0047AB] flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">{getInitials()}</span>
                </div>
              )}
              <ChevronDown className="w-4 h-4 text-gray-600" />
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50">
                <Link 
                  href="/patient/settings" 
                  className="w-full px-4 py-3 text-left hover:bg-[#E6F0FF] transition-colors text-sm block"
                  onClick={() => setShowDropdown(false)}
                >
                  My Profile
                </Link>
                <Link 
                  href="/patient/settings" 
                  className="w-full px-4 py-3 text-left hover:bg-[#E6F0FF] transition-colors text-sm block"
                  onClick={() => setShowDropdown(false)}
                >
                  Settings
                </Link>
                <button 
                  onClick={handleLogout}
                  className="w-full px-4 py-3 text-left hover:bg-[#E6F0FF] transition-colors text-sm text-red-600"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

