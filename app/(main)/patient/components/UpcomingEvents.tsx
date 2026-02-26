'use client'

import { useEffect, useState } from 'react'
import { Calendar, Video, FlaskConical, Pill, Clock, MapPin } from 'lucide-react'
import Link from 'next/link'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import { getPatientAppointments, type Appointment } from '@/lib/patient-appointments'
import { getPatientLabTests, type LabTest } from '@/lib/patient-lab-tests'
import { format } from 'date-fns'

interface Event {
  type: 'appointment' | 'lab' | 'medicine'
  icon: typeof Calendar
  title: string
  subtitle: string
  date: string
  time: string
  location: string
  color: string
  bgColor: string
  urgent: boolean
  href: string
}

export function UpcomingEvents() {
  const { user } = useSupabaseAuth()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEvents = async () => {
      if (!user?.id) return

      setLoading(true)
      const allEvents: Event[] = []

      try {
        // Fetch appointments
        const { data: appointments, error: aptError } = await getPatientAppointments(user.id)
        if (!aptError && appointments) {
          const now = new Date()
          const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

          appointments
            .filter(apt => {
              const aptDate = new Date(apt.appointment_datetime)
              return aptDate >= now && aptDate <= nextWeek && 
                     apt.status !== 'completed' && 
                     apt.status !== 'cancelled'
            })
            .sort((a, b) => 
              new Date(a.appointment_datetime).getTime() - new Date(b.appointment_datetime).getTime()
            )
            .slice(0, 2)
            .forEach(apt => {
              const aptDate = new Date(apt.appointment_datetime)
              const doctorName = apt.doc_hosp?.doctor?.full_name || 'Doctor'
              const specialization = apt.doc_hosp?.doctor?.specialization || ''
              const hospitalName = apt.doc_hosp?.hospital?.name || 'Hospital'
              const hospitalCity = apt.doc_hosp?.hospital?.city || ''

              allEvents.push({
                type: 'appointment',
                icon: MapPin,
                title: `Appointment with ${doctorName}`,
                subtitle: specialization || hospitalName,
                date: format(aptDate, 'MMM d, yyyy'),
                time: format(aptDate, 'h:mm a'),
                location: hospitalCity ? `${hospitalName}, ${hospitalCity}` : hospitalName,
                color: '#0047AB',
                bgColor: '#E6F0FF',
                urgent: aptDate.toDateString() === now.toDateString(),
                href: '/patient/appointments',
              })
            })
        }

        // Fetch lab tests
        const { data: labTests, error: labError } = await getPatientLabTests(user.id)
        if (!labError && labTests) {
          const now = new Date()

          labTests
            .filter(test => {
              const testDate = new Date(test.test_date)
              return testDate >= now && 
                     ['scheduled', 'rescheduled', 'sample_collected'].includes(test.status)
            })
            .sort((a, b) => 
              new Date(a.test_date).getTime() - new Date(b.test_date).getTime()
            )
            .slice(0, 2)
            .forEach(test => {
              const testDate = new Date(test.test_date)
              const testNames = test.test_names.length > 0 
                ? test.test_names.slice(0, 2).join(', ') + (test.test_names.length > 2 ? ` +${test.test_names.length - 2} more` : '')
                : 'Lab Test'

              allEvents.push({
                type: 'lab',
                icon: FlaskConical,
                title: testNames,
                subtitle: test.preferred_lab,
                date: format(testDate, 'MMM d, yyyy'),
                time: test.test_mode === 'home' ? 'Home Collection' : '9:00 AM',
                location: test.test_mode === 'home' 
                  ? (test.collection_address || 'Home')
                  : (test.lab_address || test.preferred_lab),
                color: '#10B981',
                bgColor: '#D1FAE5',
                urgent: false,
                href: '/patient/lab-tests',
              })
            })
        }

        // Sort all events by date
        allEvents.sort((a, b) => {
          const dateA = new Date(`${a.date} ${a.time}`)
          const dateB = new Date(`${b.date} ${b.time}`)
          return dateA.getTime() - dateB.getTime()
        })

        setEvents(allEvents.slice(0, 4)) // Show max 4 events
      } catch (error) {
        console.error('Error fetching events:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [user?.id])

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
          <h2 className="text-gray-900 mb-1 font-semibold">Upcoming Events</h2>
          <p className="text-sm text-gray-600">Your schedule for the next 7 days</p>
        </div>
        <Link href="/patient/appointments" className="text-sm text-[#0047AB] hover:underline font-medium">
          View Calendar
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-[#E6F0FF] rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-[#0047AB]" />
          </div>
          <p className="text-gray-600 mb-2 font-medium">No upcoming events</p>
          <p className="text-sm text-gray-500">You have no appointments or lab tests scheduled</p>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((event, index) => (
          <div
            key={index}
            className="group hover:shadow-md transition-all duration-200 rounded-xl border border-gray-100 overflow-hidden"
          >
            <div className="flex items-start gap-4 p-4">
              {/* Icon */}
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"
                style={{ backgroundColor: event.bgColor }}
              >
                <event.icon className="w-6 h-6" style={{ color: event.color }} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-gray-900 mb-1 font-medium">{event.title}</h3>
                    <p className="text-sm text-gray-600 truncate">{event.subtitle}</p>
                  </div>
                  {event.urgent && (
                    <span className="px-2 py-1 bg-[#FEE2E2] text-[#EF4444] text-xs rounded-full flex-shrink-0 font-medium">
                      Urgent
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" style={{ color: event.color }} />
                    <span>{event.date}</span>
                  </div>
                  {event.time && (
                    <>
                      <span className="text-gray-300">•</span>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" style={{ color: event.color }} />
                        <span>{event.time}</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                  <MapPin className="w-3 h-3" />
                  <span>{event.location}</span>
                </div>
              </div>

              {/* Action Button */}
              <Link
                href={event.href}
                className="px-4 py-2 rounded-xl text-sm transition-all opacity-0 group-hover:opacity-100 font-medium"
                style={{
                  backgroundColor: event.bgColor,
                  color: event.color,
                }}
              >
                View Details
              </Link>
            </div>
          </div>
          ))}
        </div>
      )}

      <Link 
        href="/patient/appointments"
        className="w-full mt-4 px-4 py-3 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors text-sm text-gray-700 block text-center font-medium"
      >
        View All Events
      </Link>
    </div>
  )
}

