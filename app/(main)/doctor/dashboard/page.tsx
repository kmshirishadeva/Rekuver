'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  TrendingUp,
  Scissors,
  Users,
  Star,
  DollarSign,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  Activity
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { surgerySchedule } from '../components/surgeryData'

const incomeData = [
  { month: 'Jun', income: 650000 },
  { month: 'Jul', income: 720000 },
  { month: 'Aug', income: 680000 },
  { month: 'Sep', income: 780000 },
  { month: 'Oct', income: 820000 },
  { month: 'Nov', income: 845000 }
]

const recentActivity = [
  { id: 1, type: 'surgery', text: 'Completed bypass surgery for John Anderson', time: '2 hours ago', icon: CheckCircle, color: 'text-green-600' },
  { id: 2, type: 'message', text: 'New consultation request from Emily Rodriguez', time: '4 hours ago', icon: Activity, color: 'text-blue-600' },
  { id: 3, type: 'surgery', text: 'Surgery scheduled: Michael Chen - Angioplasty', time: '6 hours ago', icon: Calendar, color: 'text-purple-600' },
  { id: 4, type: 'alert', text: 'Pre-op checklist completed for David Martinez', time: '8 hours ago', icon: AlertCircle, color: 'text-orange-600' }
]

const notifications = [
  { id: 1, type: 'urgent', text: 'Pre-op assessment needed for tomorrow\'s surgery', time: '30 min ago', priority: 'high' },
  { id: 2, type: 'info', text: 'Lab results available for Michael Chen', time: '1 hour ago', priority: 'medium' },
  { id: 3, type: 'reminder', text: 'Staff meeting at 3:00 PM today', time: '2 hours ago', priority: 'low' },
  { id: 4, type: 'update', text: 'Surgery completion report submitted', time: '3 hours ago', priority: 'medium' }
]

export default function DoctorDashboardPage() {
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
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/doctor/dashboard') {
    return null
  }

  const stats = [
    {
      icon: Scissors,
      label: 'Surgeries',
      value: '12',
      subtext: 'This month',
      color: '#0047AB',
      bgColor: '#E6F0FF',
      trend: '+8%',
    },
    {
      icon: Users,
      label: 'Active Patients',
      value: '234',
      subtext: 'Total patients',
      color: '#10B981',
      bgColor: '#D1FAE5',
      trend: '+12%',
    },
    {
      icon: DollarSign,
      label: 'Monthly Revenue',
      value: '₹8.45L',
      subtext: 'This month',
      color: '#EF4444',
      bgColor: '#FEE2E2',
      trend: '+15%',
    },
    {
      icon: Star,
      label: 'Satisfaction',
      value: '4.8/5',
      subtext: 'Patient rating',
      color: '#8B5CF6',
      bgColor: '#EDE9FE',
      trend: '+0.3',
    },
  ]

  // Get today's appointments from shared surgery schedule
  const today = new Date().toISOString().split('T')[0]
  const todaysAppointments = surgerySchedule
    .filter(s => s.date === today && s.status === 'Scheduled')
    .map(s => ({
      id: s.id,
      patient: s.patient,
      type: s.type,
      time: s.time,
      status: 'Confirmed',
      avatar: s.avatar
    }))

  const currentHour = new Date().getHours()
  const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 18 ? 'Good Afternoon' : 'Good Evening'
  const doctorName = user?.user_metadata?.full_name?.split(' ')[0] || 'Dr. Mitchell'

  return (
    <DashboardLayout role="doctor">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Hero Welcome Section */}
        <div className="bg-gradient-to-br from-[#0047AB] via-[#0052CC] to-[#0066FF] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl text-white mb-2">{greeting}, {doctorName}! 👋</h1>
                <p className="text-lg text-white/80">Here's your practice overview for today</p>
              </div>
              <div className="bg-white/20 backdrop-blur-md rounded-2xl px-5 py-3">
                <p className="text-sm text-white/70 mb-1">Today</p>
                <p className="text-white">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {stats.map((stat, index) => {
                const Icon = stat.icon
                return (
                  <div
                    key={index}
                    className="bg-white/10 backdrop-blur-md rounded-2xl p-5 hover:bg-white/15 transition-all cursor-pointer group border border-white/10"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                        style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                      >
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs px-2 py-1 bg-white/20 rounded-full text-white">
                        {stat.trend}
                      </span>
                    </div>
                    <p className="text-3xl text-white mb-1">{stat.value}</p>
                    <p className="text-sm text-white/80">{stat.label}</p>
                    <p className="text-xs text-white/60 mt-1">{stat.subtext}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2 spans */}
          <div className="lg:col-span-2 space-y-6">
            {/* Revenue Overview */}
            <Card className="p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Revenue Overview</h2>
                <p className="text-sm text-gray-500 mt-1">Your earnings breakdown for this month</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center justify-center">
                  <div className="relative w-64 h-64">
                    <svg className="transform -rotate-90 w-64 h-64">
                      <circle
                        cx="128"
                        cy="128"
                        r="100"
                        stroke="#E5E7EB"
                        strokeWidth="20"
                        fill="none"
                      />
                      <circle
                        cx="128"
                        cy="128"
                        r="100"
                        stroke="#10B981"
                        strokeWidth="20"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 100}`}
                        strokeDashoffset={`${2 * Math.PI * 100 * (1 - 0.845)}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <DollarSign className="w-8 h-8 text-[#10B981] mb-2" />
                      <div className="text-4xl font-semibold text-gray-900">₹8.45L</div>
                      <div className="text-sm text-gray-500 mt-1">This Month</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Surgeries</span>
                      <span className="text-sm font-medium text-gray-900">₹6.2L (73%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-[#0047AB] to-[#0066FF] h-2 rounded-full" style={{ width: '73%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Consultations</span>
                      <span className="text-sm font-medium text-gray-900">₹1.5L (18%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-[#10B981] to-[#059669] h-2 rounded-full" style={{ width: '18%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Follow-ups</span>
                      <span className="text-sm font-medium text-gray-900">₹0.55L (7%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] h-2 rounded-full" style={{ width: '7%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Emergency</span>
                      <span className="text-sm font-medium text-gray-900">₹0.2L (2%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] h-2 rounded-full" style={{ width: '2%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 p-4 bg-gradient-to-r from-[#D1FAE5] to-[#ECFDF5] rounded-xl border border-green-100">
                <p className="text-sm text-[#059669]">
                  <TrendingUp className="w-4 h-4 inline mr-2" />
                  Excellent! Your revenue is up 15.3% compared to last month. Keep up the great work.
                </p>
              </div>
            </Card>

            {/* Today's Appointments */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Today's Appointments</h2>
                  <p className="text-sm text-gray-500 mt-1">{todaysAppointments.length} appointments scheduled</p>
                </div>
                <Button className="bg-gradient-to-r from-[#0047AB] to-[#0066CC] hover:opacity-90">
                  View Calendar
                </Button>
              </div>
              <div className="space-y-4">
                {todaysAppointments.length > 0 ? (
                  todaysAppointments.map((appointment) => (
                    <div key={appointment.id} className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-br from-gray-50 to-white hover:shadow-md transition-all cursor-pointer border border-gray-100">
                      <Avatar className="w-12 h-12 border-2 border-white">
                        <AvatarImage src={appointment.avatar} />
                        <AvatarFallback>{appointment.patient.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{appointment.patient}</p>
                        <p className="text-sm text-gray-500">{appointment.type}</p>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock className="w-4 h-4" />
                        {appointment.time}
                      </div>
                      <Badge variant={appointment.status === 'Confirmed' ? 'default' : 'secondary'}>
                        {appointment.status}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>No appointments scheduled for today</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Monthly Income Tracker */}
            <Card className="p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Monthly Income Tracker</h2>
                <p className="text-sm text-gray-500 mt-1">Last 6 months income trend</p>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={incomeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="month" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip 
                    formatter={(value: number) => `₹${value.toLocaleString()}`}
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #E5E7EB',
                      borderRadius: '12px',
                      padding: '12px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="income" 
                    stroke="#0047AB" 
                    strokeWidth={3}
                    dot={{ fill: '#0047AB', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Right Column - 1 span */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                <button className="p-4 rounded-2xl bg-gradient-to-br from-[#E6F0FF] to-[#F0F8FF] hover:shadow-md transition-all group border border-blue-100">
                  <div className="w-12 h-12 rounded-xl bg-[#0047AB] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-gray-900">Schedule</p>
                  <p className="text-xs text-gray-500 mt-1">View calendar</p>
                </button>
                <button className="p-4 rounded-2xl bg-gradient-to-br from-[#D1FAE5] to-[#ECFDF5] hover:shadow-md transition-all group border border-green-100">
                  <div className="w-12 h-12 rounded-xl bg-[#10B981] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-gray-900">Patients</p>
                  <p className="text-xs text-gray-500 mt-1">View all</p>
                </button>
                <button className="p-4 rounded-2xl bg-gradient-to-br from-[#FEF3C7] to-[#FEF9E7] hover:shadow-md transition-all group border border-yellow-100">
                  <div className="w-12 h-12 rounded-xl bg-[#F59E0B] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Scissors className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-gray-900">Surgeries</p>
                  <p className="text-xs text-gray-500 mt-1">Manage</p>
                </button>
                <button className="p-4 rounded-2xl bg-gradient-to-br from-[#E0E7FF] to-[#EEF2FF] hover:shadow-md transition-all group border border-indigo-100">
                  <div className="w-12 h-12 rounded-xl bg-[#6366F1] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Activity className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-sm font-medium text-gray-900">Analytics</p>
                  <p className="text-xs text-gray-500 mt-1">View reports</p>
                </button>
              </div>
            </Card>

            {/* Notifications */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Notifications</h2>
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div key={notification.id} className={`p-3 rounded-xl border-l-4 ${
                    notification.priority === 'high' ? 'bg-red-50 border-red-500' :
                    notification.priority === 'medium' ? 'bg-blue-50 border-blue-500' :
                    'bg-gray-50 border-gray-300'
                  }`}>
                    <p className="text-sm text-gray-900 mb-1">{notification.text}</p>
                    <p className="text-xs text-gray-500">{notification.time}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recent Activity */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
              <div className="space-y-4">
                {recentActivity.map((activity) => {
                  const Icon = activity.icon
                  return (
                    <div key={activity.id} className="flex gap-3">
                      <div className={`w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`w-4 h-4 ${activity.color}`} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">{activity.text}</p>
                        <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
