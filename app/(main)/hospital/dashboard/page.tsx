'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import {
  Users, Building, Calendar, BarChart3, MessageSquare, 
  TrendingUp, Activity, AlertCircle, CheckCircle, Clock,
  Stethoscope, DollarSign, FileText
} from 'lucide-react'

export default function HospitalDashboardPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/hospital/dashboard')) {
      router.replace('/')
    }
  }, [user, loading, dashboardPath, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading hospital dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/hospital/dashboard') {
    return null
  }

  // Sample data
  const stats = [
    {
      title: 'Total Patients',
      value: '2,847',
      change: '+8%',
      changeType: 'positive',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Active Doctors',
      value: '156',
      change: '+12%',
      changeType: 'positive',
      icon: Stethoscope,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Appointments Today',
      value: '89',
      change: '+5%',
      changeType: 'positive',
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Revenue (Monthly)',
      value: '$245K',
      change: '+15%',
      changeType: 'positive',
      icon: DollarSign,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ]

  const recentActivities = [
    {
      id: 1,
      type: 'appointment',
      message: 'New appointment scheduled: Dr. Smith - Cardiology',
      time: '5 minutes ago',
      icon: Calendar,
      color: 'text-blue-600'
    },
    {
      id: 2,
      type: 'doctor_join',
      message: 'Dr. Johnson joined the cardiology department',
      time: '1 hour ago',
      icon: Stethoscope,
      color: 'text-green-600'
    },
    {
      id: 3,
      type: 'patient_checkin',
      message: 'Patient Sarah Wilson checked in for surgery',
      time: '2 hours ago',
      icon: Users,
      color: 'text-purple-600'
    },
    {
      id: 4,
      type: 'facility_update',
      message: 'Operating Room 3 maintenance completed',
      time: '3 hours ago',
      icon: Building,
      color: 'text-orange-600'
    }
  ]

  const upcomingAppointments = [
    {
      id: 1,
      patient: 'John Doe',
      doctor: 'Dr. Smith',
      time: '9:00 AM',
      type: 'Consultation',
      status: 'confirmed'
    },
    {
      id: 2,
      patient: 'Jane Wilson',
      doctor: 'Dr. Johnson',
      time: '10:30 AM',
      type: 'Surgery',
      status: 'preparing'
    },
    {
      id: 3,
      patient: 'Mike Brown',
      doctor: 'Dr. Davis',
      time: '2:00 PM',
      type: 'Follow-up',
      status: 'confirmed'
    },
    {
      id: 4,
      patient: 'Sarah Lee',
      doctor: 'Dr. Wilson',
      time: '3:30 PM',
      type: 'Consultation',
      status: 'waiting'
    }
  ]

  return (
    <DashboardLayout role="hospital">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">
            Welcome back, {user?.user_metadata?.full_name || 'Hospital'}!
          </h1>
          <p className="text-purple-100">
            Here's your hospital management overview for today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <span className={`text-sm font-medium ${
                    stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                <p className="text-gray-600 text-sm">{stat.title}</p>
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activities */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activities</h2>
            <div className="space-y-4">
              {recentActivities.map((activity) => {
                const Icon = activity.icon
                return (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-4 h-4 ${activity.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Upcoming Appointments */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Appointments</h2>
            <div className="space-y-4">
              {upcomingAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{appointment.patient}</p>
                      <p className="text-xs text-gray-500">{appointment.doctor} • {appointment.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{appointment.time}</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'preparing' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {appointment.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <button className="flex items-center space-x-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors duration-200 group">
              <Users className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform duration-200" />
              <span className="font-medium text-blue-700">Manage Doctors</span>
            </button>
            <button className="flex items-center space-x-3 p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors duration-200 group">
              <Calendar className="w-5 h-5 text-green-600 group-hover:scale-110 transition-transform duration-200" />
              <span className="font-medium text-green-700">Schedule</span>
            </button>
            <button className="flex items-center space-x-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors duration-200 group">
              <BarChart3 className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform duration-200" />
              <span className="font-medium text-purple-700">Reports</span>
            </button>
            <button className="flex items-center space-x-3 p-4 bg-orange-50 hover:bg-orange-100 rounded-xl transition-colors duration-200 group">
              <Building className="w-5 h-5 text-orange-600 group-hover:scale-110 transition-transform duration-200" />
              <span className="font-medium text-orange-700">Facilities</span>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}