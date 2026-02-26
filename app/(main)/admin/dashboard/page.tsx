'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import {
  Users, Building, Stethoscope, BarChart3, Shield, 
  TrendingUp, Activity, AlertCircle, CheckCircle, Clock
} from 'lucide-react'

export default function AdminDashboardPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/admin/dashboard')) {
      router.replace('/')
    }
  }, [user, loading, dashboardPath, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/admin/dashboard') {
    return null
  }

  // Sample data
  const stats = [
    {
      title: 'Total Users',
      value: '12,847',
      change: '+12%',
      changeType: 'positive',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Hospitals',
      value: '342',
      change: '+8%',
      changeType: 'positive',
      icon: Building,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Doctors',
      value: '2,156',
      change: '+15%',
      changeType: 'positive',
      icon: Stethoscope,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Active Sessions',
      value: '1,234',
      change: '+5%',
      changeType: 'positive',
      icon: Activity,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ]

  const recentActivities = [
    {
      id: 1,
      type: 'user_registration',
      message: 'New patient registered: Sarah Johnson',
      time: '2 minutes ago',
      icon: Users,
      color: 'text-blue-600'
    },
    {
      id: 2,
      type: 'hospital_verification',
      message: 'Hospital "City Medical Center" verified',
      time: '15 minutes ago',
      icon: Building,
      color: 'text-green-600'
    },
    {
      id: 3,
      type: 'doctor_approval',
      message: 'Dr. Michael Chen approved for surgery',
      time: '1 hour ago',
      icon: Stethoscope,
      color: 'text-purple-600'
    },
    {
      id: 4,
      type: 'system_alert',
      message: 'High server load detected',
      time: '2 hours ago',
      icon: AlertCircle,
      color: 'text-red-600'
    }
  ]

  const systemHealth = [
    {
      name: 'Database',
      status: 'healthy',
      uptime: '99.9%',
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      name: 'API Services',
      status: 'healthy',
      uptime: '99.7%',
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      name: 'Authentication',
      status: 'warning',
      uptime: '98.2%',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      name: 'File Storage',
      status: 'healthy',
      uptime: '99.5%',
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    }
  ]

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">
            Welcome back, {user?.user_metadata?.full_name || 'Admin'}!
          </h1>
          <p className="text-gray-300">
            Here's your system overview and administrative controls.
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

          {/* System Health */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">System Health</h2>
            <div className="space-y-4">
              {systemHealth.map((service, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${service.bgColor}`}></div>
                    <span className="text-sm font-medium text-gray-900">{service.name}</span>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${service.color}`}>
                      {service.status.charAt(0).toUpperCase() + service.status.slice(1)}
                    </div>
                    <div className="text-xs text-gray-500">{service.uptime} uptime</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="flex items-center space-x-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors duration-200 group">
              <Users className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform duration-200" />
              <span className="font-medium text-blue-700">Manage Users</span>
            </button>
            <button className="flex items-center space-x-3 p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors duration-200 group">
              <Building className="w-5 h-5 text-green-600 group-hover:scale-110 transition-transform duration-200" />
              <span className="font-medium text-green-700">Hospital Settings</span>
            </button>
            <button className="flex items-center space-x-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors duration-200 group">
              <BarChart3 className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform duration-200" />
              <span className="font-medium text-purple-700">View Reports</span>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}