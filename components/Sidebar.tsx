'use client'

import { ReactNode, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Calendar, 
  User, 
  MessageSquare, 
  Settings, 
  LogOut,
  Stethoscope,
  Users,
  Building,
  FileText,
  BarChart3,
  Search,
  Clock,
  Shield,
  HelpCircle,
  FlaskConical,
  Video,
  Star,
  CreditCard,
  BookOpen
} from 'lucide-react'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import { getUpcomingAppointmentsCount } from '@/lib/patient-appointments'

interface SidebarItem {
  name: string
  href: string
  icon: ReactNode
  badge?: string
}

interface SidebarProps {
  role: 'patient' | 'doctor' | 'hospital' | 'admin'
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname()
  const { user, signOut } = useSupabaseAuth()
  const [appointmentCount, setAppointmentCount] = useState<string | undefined>('0')

  // Fetch appointment count for patient role
  useEffect(() => {
    if (role === 'patient' && user?.id) {
      const fetchCount = async () => {
        const count = await getUpcomingAppointmentsCount(user.id)
        setAppointmentCount(count > 0 ? count.toString() : undefined)
      }
      fetchCount()
      
      // Refresh count when pathname changes (e.g., after booking/cancelling)
      const interval = setInterval(fetchCount, 30000) // Refresh every 30 seconds
      return () => clearInterval(interval)
    }
  }, [role, user?.id, pathname])

  const handleLogout = async () => {
    await signOut()
    window.location.href = '/'
  }

  // Role-specific sidebar items
  const getSidebarItems = (): SidebarItem[] => {
    switch (role) {
      case 'patient':
        return [
          { name: 'Dashboard', href: '/patient/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
          { name: 'Medical Records', href: '/patient/medical-records', icon: <FileText className="w-5 h-5" /> },
          { name: 'Appointments', href: '/patient/appointments', icon: <Calendar className="w-5 h-5" />, badge: appointmentCount },
          { name: 'Lab Tests', href: '/patient/lab-tests', icon: <FlaskConical className="w-5 h-5" /> },
          { name: 'Online Consultations', href: '/patient/consultations', icon: <Video className="w-5 h-5" /> },
          { name: 'Insurance', href: '/patient/insurance', icon: <Shield className="w-5 h-5" /> },
          { name: 'Reviews & Feedback', href: '/patient/reviews', icon: <Star className="w-5 h-5" /> },
          { name: 'Payments & Billing', href: '/patient/payments', icon: <CreditCard className="w-5 h-5" /> },
          { name: 'Health Tips', href: '/patient/health-tips', icon: <BookOpen className="w-5 h-5" /> },
          { name: 'Help & Support', href: '/patient/help', icon: <HelpCircle className="w-5 h-5" /> },
          { name: 'Settings', href: '/patient/settings', icon: <Settings className="w-5 h-5" /> },
        ]
      case 'doctor':
        return [
          { name: 'Dashboard', href: '/doctor/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
          { name: 'Analytics', href: '/doctor/analytics', icon: <BarChart3 className="w-5 h-5" /> },
          { name: 'Schedule', href: '/doctor/schedule', icon: <Calendar className="w-5 h-5" /> },
          { name: 'Patients', href: '/doctor/patients', icon: <Users className="w-5 h-5" /> },
          { name: 'Surgeries', href: '/doctor/surgery', icon: <Stethoscope className="w-5 h-5" /> },
          { name: 'Hospitals', href: '/doctor/hospitals', icon: <Building className="w-5 h-5" /> },
          { name: 'Profile', href: '/doctor/profile', icon: <User className="w-5 h-5" /> },
          { name: 'Settings', href: '/doctor/settings', icon: <Settings className="w-5 h-5" /> },
        ]
      case 'hospital':
        return [
          { name: 'Dashboard', href: '/hospital/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
          { name: 'Doctors', href: '/hospital/doctors', icon: <Users className="w-5 h-5" /> },
          { name: 'Appointments', href: '/hospital/appointments', icon: <Calendar className="w-5 h-5" />, badge: '8' },
          { name: 'Facilities', href: '/hospital/facilities', icon: <Building className="w-5 h-5" /> },
          { name: 'Reports', href: '/hospital/reports', icon: <BarChart3 className="w-5 h-5" /> },
          { name: 'Messages', href: '/hospital/messages', icon: <MessageSquare className="w-5 h-5" />, badge: '1' },
          { name: 'Profile', href: '/hospital/profile', icon: <Building className="w-5 h-5" /> },
          { name: 'Settings', href: '/hospital/settings', icon: <Settings className="w-5 h-5" /> },
        ]
      case 'admin':
        return [
          { name: 'Dashboard', href: '/admin/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
          { name: 'Users', href: '/admin/users', icon: <Users className="w-5 h-5" /> },
          { name: 'Hospitals', href: '/admin/hospitals', icon: <Building className="w-5 h-5" /> },
          { name: 'Doctors', href: '/admin/doctors', icon: <Stethoscope className="w-5 h-5" /> },
          { name: 'Reports', href: '/admin/reports', icon: <BarChart3 className="w-5 h-5" /> },
          { name: 'Settings', href: '/admin/settings', icon: <Settings className="w-5 h-5" /> },
        ]
      default:
        return []
    }
  }

  const sidebarItems = getSidebarItems()

  // Get user initials for patient profile
  const getInitials = () => {
    if (!user) return 'U'
    const fullName = user.user_metadata?.full_name || user.email || 'User'
    const names = fullName.split(' ')
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase()
    }
    return fullName.substring(0, 2).toUpperCase()
  }

  // Generate consistent patient ID from user UUID
  const getPatientId = () => {
    if (!user?.id) return 'PAT-0000'
    
    // Convert UUID to a consistent number by hashing it
    const uuid = user.id.replace(/-/g, '')
    let hash = 0
    for (let i = 0; i < uuid.length; i++) {
      const char = uuid.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32-bit integer
    }
    
    // Get year from user creation date or current year
    const year = user.created_at ? new Date(user.created_at).getFullYear() : new Date().getFullYear()
    
    // Generate consistent 4-digit number from hash (0-9999)
    const number = Math.abs(hash) % 10000
    
    return `PAT-${year}-${number.toString().padStart(4, '0')}`
  }

  const patientId = getPatientId()

  // If patient role, use new design
  if (role === 'patient') {
    return (
      <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 z-50 overflow-y-auto">
        <div className="p-6">
          <div className="mb-8">
            <Link href="/" className="block hover:opacity-80 transition-opacity">
              <h1 className="text-2xl text-[#0047AB] tracking-tight font-bold cursor-pointer">REKUVER</h1>
              <p className="text-xs text-gray-500 mt-1">Healthcare Portal</p>
            </Link>
          </div>

          <div className="bg-gradient-to-br from-[#E6F0FF] to-[#A7D8FF] rounded-2xl p-5 mb-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-sm">
                <span className="text-lg text-[#0047AB] font-semibold">{getInitials()}</span>
              </div>
              <div>
                <h3 className="text-gray-900 font-medium">{user?.user_metadata?.full_name || 'Patient'}</h3>
                <p className="text-xs text-gray-600">ID: {patientId}</p>
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-[#0047AB] text-white shadow-md'
                      : 'text-gray-700 hover:bg-[#E6F0FF]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`${isActive ? 'text-white' : 'text-[#0047AB]'}`}>
                      {item.icon}
                    </div>
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      isActive
                        ? 'bg-white text-[#0047AB]'
                        : 'bg-[#0047AB] text-white'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        </div>
      </aside>
    )
  }

  // For doctor role, use exact Figma design
  if (role === 'doctor') {
    return (
      <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white border-r border-gray-200 overflow-y-auto z-40">
        <nav className="p-4 space-y-1">
          {sidebarItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#E6F0FF] to-[#F0F8FF] text-[#0047AB] shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <div className={`${isActive ? 'text-[#0047AB]' : 'text-gray-500'}`}>
                  {item.icon}
                </div>
                <span className={isActive ? 'font-medium' : ''}>{item.name}</span>
              </Link>
            )
          })}
        </nav>
      </aside>
    )
  }

  // For other roles (hospital, admin), use existing design
  return (
    <div className="flex flex-col h-full bg-blue-950 text-white">
      {/* Logo */}
      <div className="flex items-center justify-center h-20 px-6 border-b border-blue-900">
        <Link href="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-700 rounded-lg flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold text-white">REKUVER</span>
            <span className="text-xs text-blue-300">Portal</span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {sidebarItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-blue-800 text-white shadow-sm'
                  : 'text-blue-200 hover:bg-blue-900 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-blue-300'}`}>
                  {item.icon}
                </div>
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="bg-red-600 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Copyright */}
      <div className="px-4 py-4 border-t border-blue-900">
        <p className="text-xs text-blue-400 text-center">
          © 2024 PROJECT REKUVER
        </p>
      </div>
    </div>
  )
}