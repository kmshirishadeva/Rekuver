'use client'

import { useEffect, useState } from 'react'
import { FlaskConical, Calendar, CheckCircle2, Clock, AlertCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import { getPatientLabTests, type LabTest } from '@/lib/patient-lab-tests'
import { format } from 'date-fns'

export function LabTestsSummary() {
  const { user } = useSupabaseAuth()
  const [labTests, setLabTests] = useState<LabTest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLabTests = async () => {
      if (!user?.id) return

      setLoading(true)
      const { data, error } = await getPatientLabTests(user.id)
      if (!error && data) {
        // Get recent tests (last 5)
        const recent = data
          .sort((a, b) => 
            new Date(b.test_date).getTime() - new Date(a.test_date).getTime()
          )
          .slice(0, 3)
        setLabTests(recent)
      }
      setLoading(false)
    }

    fetchLabTests()
  }, [user?.id])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return { bg: '#D1FAE5', text: '#10B981', icon: CheckCircle2 }
      case 'report_ready':
        return { bg: '#DBEAFE', text: '#2563EB', icon: CheckCircle2 }
      case 'scheduled':
      case 'rescheduled':
        return { bg: '#FEF3C7', text: '#F59E0B', icon: Clock }
      case 'sample_collected':
        return { bg: '#EDE9FE', text: '#8B5CF6', icon: Clock }
      case 'cancelled':
        return { bg: '#FEE2E2', text: '#EF4444', icon: AlertCircle }
      default:
        return { bg: '#F3F4F6', text: '#6B7280', icon: Clock }
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Completed'
      case 'report_ready': return 'Report Ready'
      case 'scheduled': return 'Scheduled'
      case 'rescheduled': return 'Rescheduled'
      case 'sample_collected': return 'Sample Collected'
      case 'cancelled': return 'Cancelled'
      default: return status
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-16 bg-gray-100 rounded"></div>
          <div className="h-16 bg-gray-100 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-1 font-semibold">Recent Lab Tests</h2>
          <p className="text-sm text-gray-600">Your latest test results</p>
        </div>
        <Link 
          href="/patient/lab-tests" 
          className="text-sm text-[#0047AB] hover:underline font-medium flex items-center gap-1"
        >
          View All
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {labTests.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-[#E6F0FF] rounded-full flex items-center justify-center mx-auto mb-4">
            <FlaskConical className="w-8 h-8 text-[#0047AB]" />
          </div>
          <p className="text-gray-600 mb-2 font-medium">No lab tests yet</p>
          <p className="text-sm text-gray-500 mb-4">Book your first lab test to get started</p>
          <Link
            href="/patient/lab-tests"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0047AB] text-white rounded-lg hover:bg-[#0052CC] transition-colors text-sm font-medium"
          >
            <FlaskConical className="w-4 h-4" />
            Book Lab Test
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {labTests.map((test) => {
            const statusInfo = getStatusColor(test.status)
            const StatusIcon = statusInfo.icon
            const testDate = new Date(test.test_date)
            const isToday = testDate.toDateString() === new Date().toDateString()
            const isPast = testDate < new Date()

            return (
              <div
                key={test.lab_test_id}
                className="group hover:shadow-md transition-all duration-200 rounded-xl border border-gray-100 p-4 cursor-pointer"
                onClick={() => window.location.href = '/patient/lab-tests'}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0`} style={{ backgroundColor: statusInfo.bg }}>
                    <StatusIcon className="w-5 h-5" style={{ color: statusInfo.text }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-gray-900 font-medium mb-1">
                          {test.test_names.length > 0 
                            ? test.test_names.slice(0, 2).join(', ') + (test.test_names.length > 2 ? ` +${test.test_names.length - 2} more` : '')
                            : 'Lab Test'}
                        </h3>
                        <p className="text-xs text-gray-500 mb-1">{test.preferred_lab}</p>
                      </div>
                      <span 
                        className="px-2 py-1 text-xs rounded-full font-medium flex-shrink-0"
                        style={{ 
                          backgroundColor: statusInfo.bg, 
                          color: statusInfo.text 
                        }}
                      >
                        {getStatusLabel(test.status)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>
                          {isToday ? 'Today' : format(testDate, 'MMM d, yyyy')}
                          {isPast && test.status !== 'completed' && ' (Past)'}
                        </span>
                      </div>
                      {test.test_mode && (
                        <span className="px-2 py-0.5 bg-gray-100 rounded-full">
                          {test.test_mode === 'home' ? '🏠 Home' : '🏥 In-Lab'}
                        </span>
                      )}
                    </div>
                    {test.result_status && (
                      <div className="mt-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          test.result_status === 'Normal' 
                            ? 'bg-[#D1FAE5] text-[#10B981]'
                            : test.result_status === 'Abnormal' || test.result_status === 'High' || test.result_status === 'Low'
                            ? 'bg-[#FEE2E2] text-[#EF4444]'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          Result: {test.result_status}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Link 
        href="/patient/lab-tests"
        className="w-full mt-4 px-4 py-3 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors text-sm text-gray-700 block text-center font-medium"
      >
        {labTests.length > 0 ? 'View All Lab Tests' : 'Book Your First Lab Test'}
      </Link>
    </div>
  )
}

