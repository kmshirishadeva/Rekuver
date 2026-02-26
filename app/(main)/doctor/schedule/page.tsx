'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Filter,
  AlertCircle
} from 'lucide-react'
import { surgerySchedule } from '../components/surgeryData'

export default function SchedulePage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('list')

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

  const selectedDateStr = selectedDate.toISOString().split('T')[0]
  const todaySchedule = surgerySchedule.filter(s => s.date === selectedDateStr)

  const upcomingSurgeries = surgerySchedule.filter(s => s.status === 'Scheduled').sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  )

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'High': return 'bg-red-100 text-red-700 border-red-200'
      case 'Moderate': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'Low': return 'bg-green-100 text-green-700 border-green-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Scheduled': return 'default'
      case 'Completed': return 'secondary'
      case 'Cancelled': return 'outline'
      default: return 'default'
    }
  }

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Surgery Schedule</h1>
            <p className="text-gray-500 mt-1">Manage your surgery appointments and calendar</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setViewMode(viewMode === 'calendar' ? 'list' : 'calendar')}>
              <CalendarIcon className="w-4 h-4 mr-2" />
              {viewMode === 'calendar' ? 'List View' : 'Calendar View'}
            </Button>
            <Button className="bg-gradient-to-r from-[#0047AB] to-[#0066CC] hover:opacity-90">
              Schedule Surgery
            </Button>
          </div>
        </div>

        {viewMode === 'calendar' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <Card className="lg:col-span-1 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Date</h2>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-xl border"
              />
              <div className="mt-6 space-y-2">
                <h3 className="text-sm font-medium text-gray-700">Legend</h3>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="text-gray-600">Scheduled</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-gray-600">Completed</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-gray-600">Cancelled</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Selected Day Schedule */}
            <Card className="lg:col-span-2 p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Schedule for {selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h2>
                <p className="text-sm text-gray-500 mt-1">{todaySchedule.length} surgeries scheduled</p>
              </div>
              {todaySchedule.length > 0 ? (
                <div className="space-y-4">
                  {todaySchedule.map((surgery) => (
                    <div key={surgery.id} className="p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-4">
                        <Avatar className="w-12 h-12 border-2 border-white">
                          <AvatarImage src={surgery.avatar} />
                          <AvatarFallback>{surgery.patient.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium text-gray-900">{surgery.patient}</p>
                              <p className="text-sm text-gray-500">{surgery.type}</p>
                            </div>
                            <Badge variant={getStatusColor(surgery.status)}>
                              {surgery.status}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                              <Clock className="w-4 h-4" />
                              <span>{surgery.time} • {surgery.duration}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <MapPin className="w-4 h-4" />
                              <span>{surgery.hospital}</span>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center gap-2">
                            <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getRiskColor(surgery.risk)}`}>
                              {surgery.risk} Risk
                            </span>
                            <Button size="sm" variant="outline">View Details</Button>
                            <Button size="sm" className="bg-gradient-to-r from-[#0047AB] to-[#0066CC]">
                              Start Pre-Op
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No surgeries scheduled for this date</p>
                </div>
              )}
            </Card>
          </div>
        ) : (
          /* List View */
          <div className="space-y-6">
            {/* Upcoming Surgeries */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Upcoming Surgeries</h2>
                  <p className="text-sm text-gray-500 mt-1">{upcomingSurgeries.length} scheduled procedures</p>
                </div>
                <Button variant="outline">
                  <Filter className="w-4 h-4 mr-2" />
                  Filter
                </Button>
              </div>
              <div className="space-y-4">
                {upcomingSurgeries.map((surgery) => (
                  <div key={surgery.id} className="p-5 rounded-xl border border-gray-200 hover:shadow-md transition-all">
                    <div className="flex items-start gap-4">
                      <Avatar className="w-14 h-14 border-2 border-white">
                        <AvatarImage src={surgery.avatar} />
                        <AvatarFallback>{surgery.patient.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="font-medium text-gray-900 text-lg">{surgery.patient}</p>
                            <p className="text-gray-500">{surgery.type}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-lg text-sm font-medium border ${getRiskColor(surgery.risk)}`}>
                              {surgery.risk} Risk
                            </span>
                            <Badge variant={getStatusColor(surgery.status)}>
                              {surgery.status}
                            </Badge>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div className="flex items-center gap-2 text-gray-600">
                            <CalendarIcon className="w-4 h-4" />
                            <span className="text-sm">{new Date(surgery.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm">{surgery.time} • {surgery.duration}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span className="text-sm">{surgery.hospital}</span>
                          </div>
                        </div>
                        {surgery.risk === 'High' && (
                          <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-100 mb-3">
                            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5" />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-red-900">High Risk Procedure</p>
                              <p className="text-xs text-red-700 mt-0.5">Ensure all pre-operative assessments are completed</p>
                            </div>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">View Details</Button>
                          <Button size="sm" variant="outline">Contact Patient</Button>
                          <Button size="sm" className="bg-gradient-to-r from-[#0047AB] to-[#0066CC]">
                            Start Pre-Op
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Past Surgeries */}
            <Card className="p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Recent History</h2>
                <p className="text-sm text-gray-500 mt-1">Completed and cancelled surgeries</p>
              </div>
              <div className="space-y-4">
                {surgerySchedule.filter(s => s.status !== 'Scheduled').map((surgery) => (
                  <div key={surgery.id} className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                    <div className="flex items-start gap-4">
                      <Avatar className="w-12 h-12 border-2 border-white">
                        <AvatarImage src={surgery.avatar} />
                        <AvatarFallback>{surgery.patient.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium text-gray-900">{surgery.patient}</p>
                            <p className="text-sm text-gray-500">{surgery.type}</p>
                          </div>
                          <Badge variant={getStatusColor(surgery.status)}>
                            {surgery.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <CalendarIcon className="w-4 h-4" />
                            {new Date(surgery.date).toLocaleDateString()}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {surgery.time}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {surgery.hospital}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
