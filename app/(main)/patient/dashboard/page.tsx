'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { 
  Calendar, 
  Activity,
  FileText,
  TrendingUp
} from 'lucide-react'
import { AppointmentSummary } from '../components/AppointmentSummary'
import { UpcomingEvents } from '../components/UpcomingEvents'
import { HealthMetrics } from '../components/HealthMetrics'
import { QuickActions } from '../components/QuickActions'
import { RecentActivity } from '../components/RecentActivity'
import { HealthTips } from '../components/HealthTips'
import { RecentMedicalRecords } from '../components/RecentMedicalRecords'
import { LabTestsSummary } from '../components/LabTestsSummary'
import { getAppointmentStats } from '@/lib/patient-appointments'
import { getLabTestStats } from '@/lib/patient-lab-tests'
import { getMedicalRecordsStats } from '@/lib/patient-medical-records'

export default function PatientDashboardPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [stats, setStats] = useState({
    appointments: { upcoming: 0, completed: 0, total: 0 },
    labTests: { upcoming: 0, completed: 0, pendingReports: 0 },
    medicalRecords: { total: 0 }
  })
  const [statsLoading, setStatsLoading] = useState(true)

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/patient/dashboard')) {
      router.replace('/')
    }
  }, [user, loading, dashboardPath, router])

  useEffect(() => {
    const fetchStats = async () => {
      if (!user?.id) return

      setStatsLoading(true)
      try {
        // Fetch appointment stats
        const appointmentStats = await getAppointmentStats(user.id)
        
        // Fetch lab test stats
        const labTestStats = await getLabTestStats(user.id)
        
        // Fetch medical records stats
        const medicalRecordsStats = await getMedicalRecordsStats()

        setStats({
          appointments: appointmentStats || { upcoming: 0, completed: 0, total: 0 },
          labTests: labTestStats || { upcoming: 0, completed: 0, pendingReports: 0 },
          medicalRecords: medicalRecordsStats?.success && medicalRecordsStats.stats 
            ? { total: medicalRecordsStats.stats.total } 
            : { total: 0 }
        })
      } catch (error) {
        console.error('Error fetching stats:', error)
      } finally {
        setStatsLoading(false)
      }
    }

    if (user?.id) {
      fetchStats()
    }
  }, [user?.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/patient/dashboard') {
    return null
  }

  const currentHour = new Date().getHours()
  const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 18 ? 'Good Afternoon' : 'Good Evening'
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })

  const dashboardStats = [
    {
      icon: Calendar,
      label: 'Appointments',
      value: statsLoading ? '...' : stats.appointments.upcoming.toString(),
      subtext: stats.appointments.upcoming === 1 ? 'Upcoming' : 'Upcoming',
      color: '#0047AB',
      bgColor: '#E6F0FF',
      trend: stats.appointments.total > 0 ? `${Math.round((stats.appointments.completed / stats.appointments.total) * 100)}% completed` : 'No appointments',
    },
    {
      icon: Activity,
      label: 'Lab Tests',
      value: statsLoading ? '...' : stats.labTests.completed.toString(),
      subtext: stats.labTests.completed === 1 ? 'Completed' : 'Completed',
      color: '#10B981',
      bgColor: '#D1FAE5',
      trend: stats.labTests.pendingReports > 0 ? `${stats.labTests.pendingReports} reports ready` : 'All clear',
    },
    {
      icon: FileText,
      label: 'Medical Records',
      value: statsLoading ? '...' : stats.medicalRecords.total.toString(),
      subtext: stats.medicalRecords.total === 1 ? 'Document' : 'Documents',
      color: '#8B5CF6',
      bgColor: '#EDE9FE',
      trend: 'All records',
    },
    {
      icon: TrendingUp,
      label: 'Total Visits',
      value: statsLoading ? '...' : stats.appointments.total.toString(),
      subtext: 'All time',
      color: '#F59E0B',
      bgColor: '#FEF3C7',
      trend: `${stats.appointments.completed} completed`,
    },
  ]

  return (
    <DashboardLayout role="patient">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Hero Welcome Section */}
        <div className="bg-gradient-to-br from-[#0047AB] via-[#0052CC] to-[#0066FF] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl text-white mb-2 font-bold">{greeting}, {user?.user_metadata?.full_name?.split(' ')[0] || 'Patient'}! 👋</h1>
                <p className="text-lg text-white/80">Here's your health overview for today</p>
              </div>
              <div className="bg-white/20 backdrop-blur-md rounded-2xl px-5 py-3">
                <p className="text-sm text-white/70 mb-1">Today</p>
                <p className="text-white font-medium">{today}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {dashboardStats.map((stat, index) => (
                <div
                  key={index}
                  className="bg-white/10 backdrop-blur-md rounded-2xl p-5 hover:bg-white/15 transition-all cursor-pointer group border border-white/10"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                    >
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs px-2 py-1 bg-white/20 rounded-full text-white font-medium">
                      {stat.trend}
                    </span>
                  </div>
                  <p className="text-3xl text-white mb-1 font-bold">{stat.value}</p>
                  <p className="text-sm text-white/80 font-medium">{stat.label}</p>
                  <p className="text-xs text-white/60 mt-1">{stat.subtext}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2 spans */}
          <div className="lg:col-span-2 space-y-6">
            <AppointmentSummary />
            <UpcomingEvents />
            <HealthMetrics />
          </div>

          {/* Right Column - 1 span */}
          <div className="space-y-6">
            <QuickActions />
            <RecentMedicalRecords />
            <LabTestsSummary />
            <RecentActivity />
            <HealthTips />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
