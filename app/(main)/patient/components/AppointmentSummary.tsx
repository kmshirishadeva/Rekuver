'use client'

import { useEffect, useState } from 'react'
import { Calendar, Clock, MapPin, User, ArrowRight, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import { getPatientAppointments, type Appointment } from '@/lib/patient-appointments'
import { format } from 'date-fns'

export function AppointmentSummary() {
  const { user } = useSupabaseAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!user?.id) return

      setLoading(true)
      const { data, error } = await getPatientAppointments(user.id)
      if (!error && data) {
        // Get upcoming appointments (next 7 days)
        const now = new Date()
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
        
        const upcoming = data
          .filter(apt => {
            const aptDate = new Date(apt.appointment_datetime)
            return aptDate >= now && aptDate <= nextWeek && 
                   apt.status !== 'completed' && 
                   apt.status !== 'cancelled'
          })
          .sort((a, b) => 
            new Date(a.appointment_datetime).getTime() - new Date(b.appointment_datetime).getTime()
          )
          .slice(0, 3) // Show only next 3 appointments

        setAppointments(upcoming)
      }
      setLoading(false)
    }

    fetchAppointments()
  }, [user?.id])

  const getDoctorName = (apt: Appointment) => {
    return apt.doc_hosp?.doctor?.full_name || 'Doctor'
  }

  const getSpecialization = (apt: Appointment) => {
    return apt.doc_hosp?.doctor?.specialization || ''
  }

  const getHospitalName = (apt: Appointment) => {
    return apt.doc_hosp?.hospital?.name || 'Hospital'
  }

  const getHospitalAddress = (apt: Appointment) => {
    return apt.doc_hosp?.hospital?.address || apt.doc_hosp?.hospital?.Address || apt.doc_hosp?.hospital?.city || ''
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-20 bg-gray-100 rounded"></div>
          <div className="h-20 bg-gray-100 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-1 font-semibold">Upcoming Appointments</h2>
          <p className="text-sm text-gray-600">Your next scheduled visits</p>
        </div>
        <Link 
          href="/patient/appointments" 
          className="text-sm text-[#0047AB] hover:underline font-medium flex items-center gap-1"
        >
          View All
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-[#E6F0FF] rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-[#0047AB]" />
          </div>
          <p className="text-gray-600 mb-2 font-medium">No upcoming appointments</p>
          <p className="text-sm text-gray-500 mb-4">Schedule your next visit with a doctor</p>
          <Link
            href="/patient/appointments"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0047AB] text-white rounded-lg hover:bg-[#0052CC] transition-colors text-sm font-medium"
          >
            <Calendar className="w-4 h-4" />
            Book Appointment
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((apt, index) => {
            const aptDate = new Date(apt.appointment_datetime)
            const isToday = aptDate.toDateString() === new Date().toDateString()
            const isTomorrow = aptDate.toDateString() === new Date(Date.now() + 86400000).toDateString()
            
            let dateLabel = format(aptDate, 'MMM d, yyyy')
            if (isToday) dateLabel = 'Today'
            else if (isTomorrow) dateLabel = 'Tomorrow'

            return (
              <div
                key={apt.ap_no || apt.Ap_no || index}
                className="group hover:shadow-md transition-all duration-200 rounded-xl border border-gray-100 overflow-hidden"
              >
                <div className="flex items-start gap-4 p-4">
                  {/* Status Indicator */}
                  <div className={`w-1 h-full rounded-full flex-shrink-0 ${
                    apt.status === 'confirmed' ? 'bg-[#10B981]' :
                    apt.status === 'pending' ? 'bg-[#F59E0B]' :
                    'bg-gray-300'
                  }`}></div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-gray-900 font-semibold">{getDoctorName(apt)}</h3>
                          {isToday && (
                            <span className="px-2 py-0.5 bg-[#FEE2E2] text-[#EF4444] text-xs rounded-full font-medium">
                              Today
                            </span>
                          )}
                          {isTomorrow && (
                            <span className="px-2 py-0.5 bg-[#FEF3C7] text-[#F59E0B] text-xs rounded-full font-medium">
                              Tomorrow
                            </span>
                          )}
                        </div>
                        {getSpecialization(apt) && (
                          <p className="text-sm text-gray-600 mb-2">{getSpecialization(apt)}</p>
                        )}
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full font-medium flex-shrink-0 ${
                        apt.status === 'confirmed' 
                          ? 'bg-[#D1FAE5] text-[#10B981]' 
                          : 'bg-[#FEF3C7] text-[#F59E0B]'
                      }`}>
                        {apt.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-[#0047AB]" />
                          <span>{dateLabel}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#0047AB]" />
                          <span>{format(aptDate, 'h:mm a')}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-1.5 text-xs text-gray-500">
                        <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-1">
                          {getHospitalName(apt)}
                          {getHospitalAddress(apt) && `, ${getHospitalAddress(apt)}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <Link
                    href="/patient/appointments"
                    className="px-4 py-2 rounded-xl text-sm transition-all opacity-0 group-hover:opacity-100 font-medium bg-[#E6F0FF] text-[#0047AB] hover:bg-[#0047AB] hover:text-white"
                  >
                    View
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Link 
        href="/patient/appointments"
        className="w-full mt-4 px-4 py-3 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors text-sm text-gray-700 block text-center font-medium"
      >
        {appointments.length > 0 ? 'View All Appointments' : 'Book Your First Appointment'}
      </Link>
    </div>
  )
}

