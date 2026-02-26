'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { 
  Calendar, 
  Video, 
  MapPin, 
  Phone, 
  Clock, 
  Plus, 
  Filter, 
  Search,
  CheckCircle
} from 'lucide-react'
import { ImageWithFallback } from '@/app/(main)/patient/components/ImageWithFallback'

export default function AppointmentsPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/doctor/dashboard')) {
      if (dashboardPath === '/doctor/onboarding') {
        router.replace('/doctor/onboarding')
      } else {
        router.replace('/')
      }
    }
  }, [user, loading, dashboardPath, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/doctor/dashboard') {
    return null
  }

  const upcomingAppointments = [
    {
      id: 1,
      patientName: 'Sarah Mitchell',
      specialization: 'Cardiac Patient',
      hospital: 'Apollo Heart Institute',
      date: 'Nov 5, 2025',
      time: '10:30 AM',
      type: 'Video Consultation',
      image: 'https://images.unsplash.com/photo-1685022036532-ea7e3b114578?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmZW1hbGUlMjBkb2N0b3IlMjBwaHlzaWNpYW58ZW58MXx8fHwxNzYyMDk2MDgwfDA&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      id: 2,
      patientName: 'Michael Chen',
      specialization: 'General Consultation',
      hospital: 'Max Healthcare Center',
      date: 'Nov 8, 2025',
      time: '2:00 PM',
      type: 'In-Person Visit',
      image: 'https://images.unsplash.com/photo-1666886573230-2b730505f298?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N0b3IlMjBtZWRpY2FsJTIwcHJvZmVzc2lvbmFsfGVufDF8fHx8MTc2MjA2MDQ2N3ww&ixlib=rb-4.1.0&q=80&w=1080',
    },
  ]

  const pastAppointments = [
    {
      id: 1,
      patientName: 'Priya Sharma',
      specialization: 'Dermatology',
      hospital: 'Fortis Hospital',
      date: 'Oct 28, 2025',
      time: '11:00 AM',
      type: 'Video Consultation',
      status: 'Completed',
      image: 'https://images.unsplash.com/photo-1685022036532-ea7e3b114578?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmZW1hbGUlMjBkb2N0b3IlMjBwaHlzaWNpYW58ZW58MXx8fHwxNzYyMDk2MDgwfDA&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      id: 2,
      patientName: 'Robert Lee',
      specialization: 'Orthopedic',
      hospital: 'Apollo Hospital',
      date: 'Oct 15, 2025',
      time: '3:00 PM',
      type: 'In-Person Visit',
      status: 'Completed',
      image: 'https://images.unsplash.com/photo-1666886573230-2b730505f298?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N0b3IlMjBtZWRpY2FsJTIwcHJvZmVzc2lvbmFsfGVufDF8fHx8MTc2MjA2MDQ2N3ww&ixlib=rb-4.1.0&q=80&w=1080',
    },
  ]

  return (
    <DashboardLayout role="doctor">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-gray-900 mb-2">Appointments</h1>
            <p className="text-gray-600">Manage all your patient appointments</p>
          </div>
          <button className="flex items-center gap-2 bg-[#0047AB] text-white px-5 py-3 rounded-xl hover:bg-[#003380] transition-colors shadow-md">
            <Plus className="w-5 h-5" />
            Book Appointment
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#E6F0FF] flex items-center justify-center">
                <Calendar className="w-6 h-6 text-[#0047AB]" />
              </div>
              <span className="text-2xl text-gray-900">2</span>
            </div>
            <p className="text-sm text-gray-600">Upcoming</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#D1FAE5] flex items-center justify-center">
                <Video className="w-6 h-6 text-[#10B981]" />
              </div>
              <span className="text-2xl text-gray-900">8</span>
            </div>
            <p className="text-sm text-gray-600">Completed</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#FEF3C7] flex items-center justify-center">
                <Clock className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <span className="text-2xl text-gray-900">15</span>
            </div>
            <p className="text-sm text-gray-600">Total This Year</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search appointments..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
              />
            </div>
            <button className="flex items-center gap-2 px-5 py-3 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors">
              <Filter className="w-5 h-5 text-gray-600" />
              Filter
            </button>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-gray-900 mb-4">Upcoming Appointments</h2>
            <div className="space-y-4">
              {upcomingAppointments.map((appointment) => {
                const isVideo = appointment.type === 'Video Consultation'
                return (
                  <div
                    key={appointment.id}
                    className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-200 group"
                  >
                    <div className="flex gap-4">
                      <div className="relative flex-shrink-0">
                        <ImageWithFallback
                          src={appointment.image}
                          alt={appointment.patientName}
                          className="w-20 h-20 rounded-xl object-cover"
                        />
                        <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-lg flex items-center justify-center shadow-md ${
                          isVideo ? 'bg-[#0047AB]' : 'bg-[#10B981]'
                        }`}>
                          {isVideo ? (
                            <Video className="w-4 h-4 text-white" />
                          ) : (
                            <MapPin className="w-4 h-4 text-white" />
                          )}
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-gray-900 mb-1">{appointment.patientName}</h3>
                            <p className="text-sm text-gray-600">{appointment.specialization}</p>
                          </div>
                        </div>

                        <div className="space-y-2 mb-4">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin className="w-4 h-4 text-[#0047AB]" />
                            <span>{appointment.hospital}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4 text-[#0047AB]" />
                              <span>{appointment.date}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Clock className="w-4 h-4 text-[#0047AB]" />
                              <span>{appointment.time}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          {isVideo ? (
                            <button className="flex-1 bg-[#0047AB] text-white px-4 py-2.5 rounded-xl hover:bg-[#003380] transition-colors flex items-center justify-center gap-2 shadow-sm">
                              <Video className="w-4 h-4" />
                              Join Call
                            </button>
                          ) : (
                            <button className="flex-1 bg-[#0047AB] text-white px-4 py-2.5 rounded-xl hover:bg-[#003380] transition-colors flex items-center justify-center gap-2 shadow-sm">
                              <Phone className="w-4 h-4" />
                              Contact
                            </button>
                          )}
                          <button className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors text-sm text-gray-700">
                            Reschedule
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div>
            <h2 className="text-gray-900 mb-4">Past Appointments</h2>
            <div className="space-y-4">
              {pastAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center">
                      <Calendar className="w-7 h-7 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm text-gray-900 mb-1">{appointment.patientName}</h3>
                      <p className="text-xs text-gray-600">{appointment.specialization} • {appointment.hospital}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span>{appointment.date}</span>
                        <span>•</span>
                        <span>{appointment.time}</span>
                        <span>•</span>
                        <span>{appointment.type}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="px-4 py-2 rounded-lg bg-[#E6F0FF] text-[#0047AB] text-sm hover:bg-[#A7D8FF] transition-colors">
                        View Details
                      </button>
                      <button className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors">
                        Rebook
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
