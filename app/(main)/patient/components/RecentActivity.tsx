'use client'

import { Calendar, FileText, Pill, Video, FlaskConical, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export function RecentActivity() {
  const activities = [
    {
      icon: FlaskConical,
      title: 'Blood Test Completed',
      time: '2 hours ago',
      color: '#10B981',
      bgColor: '#D1FAE5',
    },
    {
      icon: Video,
      title: 'Video Call with Dr. Sarah',
      time: 'Yesterday',
      color: '#0047AB',
      bgColor: '#E6F0FF',
    },
    {
      icon: Pill,
      title: 'Medicine Order Delivered',
      time: '2 days ago',
      color: '#F59E0B',
      bgColor: '#FEF3C7',
    },
    {
      icon: FileText,
      title: 'Lab Report Uploaded',
      time: '3 days ago',
      color: '#8B5CF6',
      bgColor: '#EDE9FE',
    },
    {
      icon: Calendar,
      title: 'Appointment Scheduled',
      time: '4 days ago',
      color: '#EF4444',
      bgColor: '#FEE2E2',
    },
  ]

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-gray-900 font-semibold">Recent Activity</h2>
        <Link href="/patient/activity" className="text-xs text-[#0047AB] hover:underline font-medium">
          View All
        </Link>
      </div>

      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div
            key={index}
            className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#F5F7FA] transition-colors cursor-pointer group"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"
              style={{ backgroundColor: activity.bgColor }}
            >
              <activity.icon className="w-5 h-5" style={{ color: activity.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900 mb-1 font-medium">{activity.title}</p>
              <p className="text-xs text-gray-500">{activity.time}</p>
            </div>
            <CheckCircle className="w-4 h-4 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        ))}
      </div>
    </div>
  )
}

