'use client'

import { Calendar, MessageSquare, FlaskConical, FileText, Video } from 'lucide-react'
import Link from 'next/link'

export function QuickActions() {
  const actions = [
    {
      icon: Calendar,
      label: 'Book Appointment',
      description: 'Schedule with a doctor',
      color: '#0047AB',
      bgColor: '#E6F0FF',
      href: '/patient/appointments',
    },
    {
      icon: Video,
      label: 'Video Consult',
      description: 'Instant consultation',
      color: '#10B981',
      bgColor: '#D1FAE5',
      href: '/patient/consultations',
    },
    {
      icon: FlaskConical,
      label: 'Book Lab Test',
      description: 'At-home sample',
      color: '#8B5CF6',
      bgColor: '#EDE9FE',
      href: '/patient/lab-tests',
    },
    {
      icon: FileText,
      label: 'Medical Records',
      description: 'View documents',
      color: '#EF4444',
      bgColor: '#FEE2E2',
      href: '/patient/medical-records',
    },
    {
      icon: MessageSquare,
      label: 'Ask a Question',
      description: 'Chat support',
      color: '#06B6D4',
      bgColor: '#CFFAFE',
      href: '/patient/consultations',
    },
  ]

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <h2 className="text-gray-900 mb-5 font-semibold">Quick Actions</h2>
      
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <Link
            key={index}
            href={action.href}
            className="p-4 rounded-xl border border-gray-100 hover:shadow-lg transition-all text-left group hover:scale-105"
            style={{ backgroundColor: action.bgColor }}
          >
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform"
              style={{ backgroundColor: action.color }}
            >
              <action.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-sm text-gray-900 mb-1 font-medium">{action.label}</p>
            <p className="text-xs text-gray-600">{action.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

