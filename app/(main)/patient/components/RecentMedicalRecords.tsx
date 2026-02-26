'use client'

import { useEffect, useState } from 'react'
import { FileText, Download, Calendar, User, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { getMedicalRecords, type MedicalRecord } from '@/lib/patient-medical-records'
import { format } from 'date-fns'

export function RecentMedicalRecords() {
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchRecords = async () => {
      setLoading(true)
      const result = await getMedicalRecords()
      if (result.success && result.records) {
        // Get most recent 3 records
        setRecords(result.records.slice(0, 3))
      }
      setLoading(false)
    }

    fetchRecords()
  }, [])

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return '📄'
    if (fileType.includes('image')) return '🖼️'
    return '📋'
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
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
          <h2 className="text-gray-900 mb-1 font-semibold">Recent Medical Records</h2>
          <p className="text-sm text-gray-600">Your latest documents</p>
        </div>
        <Link 
          href="/patient/medical-records" 
          className="text-sm text-[#0047AB] hover:underline font-medium flex items-center gap-1"
        >
          View All
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {records.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-[#E6F0FF] rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-[#0047AB]" />
          </div>
          <p className="text-gray-600 mb-2 font-medium">No medical records yet</p>
          <p className="text-sm text-gray-500 mb-4">Upload your medical documents to keep them organized</p>
          <Link
            href="/patient/medical-records"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0047AB] text-white rounded-lg hover:bg-[#0052CC] transition-colors text-sm font-medium"
          >
            <FileText className="w-4 h-4" />
            Upload Record
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((record) => (
            <div
              key={record.id}
              className="group hover:shadow-md transition-all duration-200 rounded-xl border border-gray-100 p-4 cursor-pointer"
              onClick={() => window.location.href = '/patient/medical-records'}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#E6F0FF] flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">{getFileIcon(record.file_type)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-gray-900 font-medium mb-1 truncate">{record.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="px-2 py-0.5 bg-gray-100 rounded-full">{record.type}</span>
                    {record.record_date && (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{format(new Date(record.record_date), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                    {record.doctor_name && (
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        <span className="truncate">{record.doctor_name}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{formatFileSize(record.file_size)}</p>
                </div>
                <Download className="w-4 h-4 text-gray-400 group-hover:text-[#0047AB] transition-colors flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}

      <Link 
        href="/patient/medical-records"
        className="w-full mt-4 px-4 py-3 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors text-sm text-gray-700 block text-center font-medium"
      >
        {records.length > 0 ? 'View All Records' : 'Upload Your First Record'}
      </Link>
    </div>
  )
}

