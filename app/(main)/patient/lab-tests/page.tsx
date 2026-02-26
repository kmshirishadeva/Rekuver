'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { FlaskConical, Calendar, MapPin, Download, Clock, CheckCircle, AlertCircle, X, Upload, Home, Building2, Trash2, Loader2 } from 'lucide-react'
import { 
  getPatientLabTests, 
  getLabTestStats, 
  bookLabTest, 
  rescheduleLabTest, 
  cancelLabTest,
  getLabTestReportUrl,
  getLabTestById,
  type LabTest 
} from '@/lib/patient-lab-tests'

// Component to display prescription image with authenticated access
function PrescriptionImageViewer({ prescriptionUrl }: { prescriptionUrl: string }) {
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const loadImage = async () => {
      try {
        // Extract bucket and path from URL
        let bucket = 'patient-documents'
        let path = ''

        try {
          const url = new URL(prescriptionUrl)
          const pathParts = url.pathname.split('/storage/v1/object/public/')
          
          if (pathParts.length >= 2) {
            const rest = pathParts[1]
            const parts = rest.split('/')
            bucket = parts[0]
            path = parts.slice(1).join('/')
          } else {
            const match = prescriptionUrl.match(/\/public\/([^/]+)\/(.+)$/)
            if (match) {
              bucket = match[1]
              path = match[2]
            }
          }
        } catch {
          const match = prescriptionUrl.match(/\/public\/([^/]+)\/(.+)$/)
          if (match) {
            bucket = match[1]
            path = match[2]
          }
        }

        if (!path) {
          setError(true)
          setLoading(false)
          return
        }

        // Get authenticated URL using Supabase client
        const { supabase } = await import('@/lib/supabase/client')
        const { data, error: downloadError } = await supabase.storage
          .from(bucket)
          .download(path)

        if (downloadError) {
          console.error('Error loading prescription:', downloadError)
          setError(true)
          setLoading(false)
          return
        }

        // Create object URL from blob
        const url = URL.createObjectURL(data)
        setImageUrl(url)
        setLoading(false)
      } catch (err) {
        console.error('Error loading prescription image:', err)
        setError(true)
        setLoading(false)
      }
    }

    loadImage()

    // Cleanup function
    return () => {
      // Cleanup will be handled when imageUrl changes or component unmounts
    }
  }, [prescriptionUrl])

  // Cleanup imageUrl when component unmounts or imageUrl changes
  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl)
      }
    }
  }, [imageUrl])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#0047AB]" />
      </div>
    )
  }

  if (error || !imageUrl) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 mb-2">Unable to load prescription image</p>
        <p className="text-xs text-gray-400">The file may require authentication to view</p>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center">
      <img
        src={imageUrl}
        alt="Prescription"
        className="max-w-full h-auto rounded-lg shadow-sm max-h-96 object-contain"
        onError={() => {
          setError(true)
          if (imageUrl) {
            URL.revokeObjectURL(imageUrl)
            setImageUrl(null)
          }
        }}
      />
    </div>
  )
}

export default function LabTestsPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()

  // State
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [selectedTests, setSelectedTests] = useState<string[]>([])
  const [currentTest, setCurrentTest] = useState('')
  const [formData, setFormData] = useState({
    preferredLab: '',
    testDate: '',
    address: '',
    labAddress: '',
    prescription: null as File | null,
    testMode: 'in-lab' as 'in-lab' | 'home',
    paymentMode: '',
  })
  const [labTests, setLabTests] = useState<LabTest[]>([])
  const [stats, setStats] = useState({ upcoming: 0, completed: 0, pendingReports: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [reschedulingId, setReschedulingId] = useState<string | null>(null)
  const [viewingDetails, setViewingDetails] = useState<string | null>(null)
  const [detailedTest, setDetailedTest] = useState<LabTest | null>(null)
  const [loadingDetails, setLoadingDetails] = useState(false)

  // Test types and labs
  const testTypes = [
    'Complete Blood Count (CBC)',
    'Thyroid Function Test',
    'Lipid Profile',
    'Blood Sugar (Fasting)',
    'Blood Sugar (PP)',
    'HbA1c',
    'Liver Function Test (LFT)',
    'Kidney Function Test (KFT)',
    'Vitamin D Test',
    'Vitamin B12 Test',
    'Urine Routine',
    'Stool Test',
    'ECG',
    'X-Ray',
    'Ultrasound',
    'Hemoglobin Test',
    'Iron Profile',
    'Calcium Test',
    'ESR Test',
    'CRP Test',
  ]

  const labs = [
    'Apollo Diagnostics',
    'Max Lab',
    'SRL Diagnostics',
    'Dr. Lal PathLabs',
    'Thyrocare',
    'Metropolis Healthcare',
    'Vijaya Diagnostics',
  ]

  const paymentModes = [
    'Online Payment',
    'Pay at Lab',
    'Insurance Covered',
  ]

  // Fetch lab tests on mount
  useEffect(() => {
    if (!loading && user?.id && dashboardPath === '/patient/dashboard') {
      fetchLabTests()
    }
  }, [loading, user?.id, dashboardPath])

  const fetchLabTests = async () => {
    if (!user?.id) return
    
    setIsLoading(true)
    try {
      const [testsResult, statsResult] = await Promise.all([
        getPatientLabTests(user.id),
        getLabTestStats(user.id)
      ])

      if (testsResult.data) {
        setLabTests(testsResult.data)
      }

      if (statsResult) {
        setStats(statsResult)
      }
    } catch (error) {
      console.error('Error fetching lab tests:', error)
      setMessage({ type: 'error', text: 'Failed to load lab tests' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddTest = () => {
    if (currentTest && !selectedTests.includes(currentTest)) {
      setSelectedTests([...selectedTests, currentTest])
      setCurrentTest('')
    }
  }

  const handleRemoveTest = (testToRemove: string) => {
    setSelectedTests(selectedTests.filter(test => test !== testToRemove))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setMessage({ type: 'error', text: 'File size must be less than 5MB' })
        return
      }
      setFormData({ ...formData, prescription: file })
    }
  }

  const isFormValid = () => {
    return (
      selectedTests.length > 0 &&
      formData.preferredLab &&
      formData.testDate &&
      formData.paymentMode &&
      (formData.testMode === 'in-lab' || (formData.testMode === 'home' && formData.address))
    )
  }

  const handleConfirmBooking = async () => {
    if (!isFormValid() || !user?.id) return

    setIsSubmitting(true)
    setMessage(null)

    try {
      const bookingData = {
        testNames: selectedTests,
        preferredLab: formData.preferredLab,
        testDate: formData.testDate,
        testMode: formData.testMode,
        labAddress: formData.labAddress || undefined,
        collectionAddress: formData.testMode === 'home' ? formData.address : undefined,
        prescriptionFile: formData.prescription || undefined,
        paymentMode: formData.paymentMode as 'Online Payment' | 'Pay at Lab' | 'Insurance Covered',
      }

      const result = await bookLabTest(user.id, bookingData)

      if (result.success) {
        setMessage({ type: 'success', text: 'Lab test booking confirmed successfully!' })
        setShowBookingForm(false)
        // Reset form
        setSelectedTests([])
        setCurrentTest('')
        setFormData({
          preferredLab: '',
          testDate: '',
          address: '',
          labAddress: '',
          prescription: null,
          testMode: 'in-lab',
          paymentMode: '',
        })
        // Refresh data
        await fetchLabTests()
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to book lab test' })
      }
    } catch (error: any) {
      console.error('Error booking lab test:', error)
      setMessage({ type: 'error', text: error?.message || 'An unexpected error occurred' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    setShowBookingForm(false)
    setSelectedTests([])
    setCurrentTest('')
    setFormData({
      preferredLab: '',
      testDate: '',
      address: '',
      labAddress: '',
      prescription: null,
      testMode: 'in-lab',
      paymentMode: '',
    })
    setMessage(null)
  }

  const handleReschedule = async (testId: string, newDate: string) => {
    if (!user?.id) return

    setReschedulingId(testId)
    try {
      const result = await rescheduleLabTest(testId, user.id, newDate)

      if (result.success) {
        setMessage({ type: 'success', text: 'Lab test rescheduled successfully!' })
        await fetchLabTests()
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to reschedule lab test' })
      }
    } catch (error: any) {
      console.error('Error rescheduling lab test:', error)
      setMessage({ type: 'error', text: error?.message || 'An unexpected error occurred' })
    } finally {
      setReschedulingId(null)
    }
  }

  const handleDownloadReport = async (testId: string) => {
    if (!user?.id) return

    try {
      const { url, error } = await getLabTestReportUrl(testId, user.id)

      if (error) {
        setMessage({ type: 'error', text: error })
        return
      }

      if (url) {
        window.open(url, '_blank')
      } else {
        setMessage({ type: 'error', text: 'Report not available yet' })
      }
    } catch (error: any) {
      console.error('Error downloading report:', error)
      setMessage({ type: 'error', text: 'Failed to download report' })
    }
  }

  const handleDownloadPrescription = async (prescriptionUrl: string) => {
    try {
      // Extract bucket and path from URL
      // Supabase public URL format: https://[project].supabase.co/storage/v1/object/public/[bucket]/[path]
      let bucket = 'patient-documents' // Default bucket
      let path = ''

      try {
        const url = new URL(prescriptionUrl)
        const pathParts = url.pathname.split('/storage/v1/object/public/')
        
        if (pathParts.length >= 2) {
          const rest = pathParts[1]
          const parts = rest.split('/')
          bucket = parts[0]
          path = parts.slice(1).join('/')
        } else {
          // Try alternative format
          const pathMatch = prescriptionUrl.match(/\/storage\/v1\/object\/public\/([^/]+)\/(.+)/)
          if (pathMatch) {
            bucket = pathMatch[1]
            path = pathMatch[2]
          } else {
            // If we can't parse, try to extract from the full URL
            const match = prescriptionUrl.match(/\/public\/([^/]+)\/(.+)$/)
            if (match) {
              bucket = match[1]
              path = match[2]
            }
          }
        }
      } catch (urlError) {
        // If URL parsing fails, try regex extraction
        const match = prescriptionUrl.match(/\/public\/([^/]+)\/(.+)$/)
        if (match) {
          bucket = match[1]
          path = match[2]
        } else {
          console.error('Could not parse prescription URL:', prescriptionUrl)
          setMessage({ type: 'error', text: 'Invalid prescription URL format' })
          return
        }
      }

      if (!path) {
        setMessage({ type: 'error', text: 'Could not extract file path from URL' })
        return
      }

      await downloadFileFromStorage(bucket, path)
    } catch (error: any) {
      console.error('Error downloading prescription:', error)
      setMessage({ type: 'error', text: error?.message || 'Failed to download prescription' })
    }
  }

  const downloadFileFromStorage = async (bucket: string, path: string) => {
    const { supabase } = await import('@/lib/supabase/client')
    
    try {
      setMessage({ type: 'success', text: 'Downloading prescription...' })
      
      const { data, error } = await supabase.storage
        .from(bucket)
        .download(path)

      if (error) {
        console.error('Error downloading file:', error)
        setMessage({ type: 'error', text: error.message || 'Failed to download file. Make sure storage policies are set up correctly.' })
        return
      }

      // Create a blob URL and trigger download
      const blobUrl = window.URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = path.split('/').pop() || 'prescription'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
      
      setMessage({ type: 'success', text: 'Prescription downloaded successfully!' })
      setTimeout(() => setMessage(null), 3000)
    } catch (error: any) {
      console.error('Error in downloadFileFromStorage:', error)
      setMessage({ type: 'error', text: error?.message || 'Failed to download file' })
    }
  }

  const handleViewDetails = async (testId: string) => {
    if (!user?.id) return

    setViewingDetails(testId)
    setLoadingDetails(true)
    try {
      const { data, error } = await getLabTestById(testId, user.id)
      if (error) {
        setMessage({ type: 'error', text: error })
        setViewingDetails(null)
      } else {
        setDetailedTest(data)
      }
    } catch (error: any) {
      console.error('Error fetching test details:', error)
      setMessage({ type: 'error', text: 'Failed to load test details' })
      setViewingDetails(null)
    } finally {
      setLoadingDetails(false)
    }
  }

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/patient/dashboard')) {
      router.replace('/')
    }
  }, [user, loading, dashboardPath, router])

  if (loading || isLoading) {
    return (
      <DashboardLayout role="patient">
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading lab tests...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!user || dashboardPath !== '/patient/dashboard') {
    return null
  }

  // Filter tests by status
  // Auto-complete tests that have passed their date (this is handled in the API, but we also filter here)
  const today = new Date().toISOString().split('T')[0]
  const upcomingTests = labTests.filter(test => {
    const testDate = test.test_date
    // If test date is in the past and status is not completed, it will be auto-completed by the API
    // But for display, we show it as upcoming if status is still scheduled/rescheduled
    return ['scheduled', 'rescheduled', 'sample_collected'].includes(test.status)
  })
  const completedTests = labTests.filter(test => test.status === 'completed')

  // Popular tests (mock data for now)
  const popularTests = [
    { name: 'Complete Blood Count', price: '₹400', duration: '6 hours' },
    { name: 'Lipid Profile', price: '₹800', duration: '12 hours' },
    { name: 'Thyroid Profile', price: '₹600', duration: '24 hours' },
    { name: 'Liver Function Test', price: '₹700', duration: '12 hours' },
  ]

  if (showBookingForm) {
    return (
      <DashboardLayout role="patient">
        <div className="max-w-4xl mx-auto">
          {/* Message Banner */}
          {message && (
            <div className={`mb-6 p-4 rounded-xl flex items-center justify-between gap-3 ${
              message.type === 'success' 
                ? 'bg-[#D1FAE5] border border-[#10B981]' 
                : 'bg-[#FEE2E2] border border-[#EF4444]'
            }`}>
              <p className={`text-sm font-medium ${
                message.type === 'success' ? 'text-[#10B981]' : 'text-[#EF4444]'
              }`}>
                {message.text}
              </p>
              <button
                onClick={() => setMessage(null)}
                className="p-1 hover:bg-black/10 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          )}

          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0047AB] to-[#0066FF] flex items-center justify-center shadow-md">
                  <FlaskConical className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-gray-900 mb-1 font-bold text-xl">Book Lab Test</h1>
                  <p className="text-sm text-gray-600">Schedule diagnostic tests at your preferred lab</p>
                </div>
              </div>
              <button
                onClick={handleCancel}
                disabled={isSubmitting}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
                title="Close"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Select Tests */}
              <div>
                <label className="block text-sm text-gray-700 mb-3 font-medium">
                  Select Tests <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <FlaskConical className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />
                    <select
                      value={currentTest}
                      onChange={(e) => setCurrentTest(e.target.value)}
                      className="w-full pl-12 pr-10 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent bg-white appearance-none cursor-pointer hover:border-[#0047AB] transition-colors"
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                        backgroundPosition: 'right 0.75rem center',
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: '1.5em 1.5em',
                      }}
                    >
                      <option value="">Select a test to add</option>
                      {testTypes.map((test) => (
                        <option 
                          key={test} 
                          value={test}
                          disabled={selectedTests.includes(test)}
                        >
                          {test}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={handleAddTest}
                    disabled={!currentTest || isSubmitting}
                    className={`px-6 py-4 rounded-xl transition-colors shadow-sm ${
                      currentTest && !isSubmitting
                        ? 'bg-[#0047AB] text-white hover:bg-[#003380] cursor-pointer'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Selected Tests */}
              {selectedTests.length > 0 && (
                <div className="bg-[#E6F0FF] rounded-xl p-5 border border-[#A7D8FF]/30">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm text-gray-700 font-medium">Selected Tests ({selectedTests.length})</h3>
                    <span className="text-xs text-gray-500">Click × to remove</span>
                  </div>
                  <div className="space-y-2">
                    {selectedTests.map((test, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-white rounded-lg p-3 shadow-sm group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#0047AB] flex items-center justify-center">
                            <FlaskConical className="w-4 h-4 text-white" />
                          </div>
                          <span className="text-sm text-gray-900">{test}</span>
                        </div>
                        <button
                          onClick={() => handleRemoveTest(test)}
                          disabled={isSubmitting}
                          className="p-1.5 rounded-lg hover:bg-[#FEE2E2] transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50"
                          title="Remove test"
                        >
                          <Trash2 className="w-4 h-4 text-[#EF4444]" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Preferred Lab */}
              <div>
                <label className="block text-sm text-gray-700 mb-3 font-medium">
                  Preferred Lab <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />
                  <select
                    value={formData.preferredLab}
                    onChange={(e) => setFormData({ ...formData, preferredLab: e.target.value })}
                    disabled={isSubmitting}
                    className="w-full pl-12 pr-10 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent bg-white appearance-none cursor-pointer hover:border-[#0047AB] transition-colors disabled:opacity-50"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: 'right 0.75rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                    }}
                  >
                    <option value="">Select Lab</option>
                    {labs.map((lab) => (
                      <option key={lab} value={lab}>
                        {lab}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date of Test */}
              <div>
                <label className="block text-sm text-gray-700 mb-3 font-medium">
                  Date of Test <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />
                  <input
                    type="date"
                    value={formData.testDate}
                    onChange={(e) => setFormData({ ...formData, testDate: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    disabled={isSubmitting}
                    className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent hover:border-[#0047AB] transition-colors relative z-20 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Test Mode */}
              <div>
                <label className="block text-sm text-gray-700 mb-3 font-medium">
                  Test Mode <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label
                    className={`relative flex items-center gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all ${
                      formData.testMode === 'in-lab'
                        ? 'border-[#0047AB] bg-[#E6F0FF]'
                        : 'border-gray-200 bg-white hover:border-[#0047AB]/50'
                    } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <input
                      type="radio"
                      name="testMode"
                      value="in-lab"
                      checked={formData.testMode === 'in-lab'}
                      onChange={(e) => setFormData({ ...formData, testMode: e.target.value as 'in-lab' | 'home' })}
                      disabled={isSubmitting}
                      className="w-5 h-5 text-[#0047AB] focus:ring-[#0047AB]"
                    />
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        formData.testMode === 'in-lab' ? 'bg-[#0047AB]' : 'bg-gray-100'
                      }`}>
                        <Building2 className={`w-5 h-5 ${
                          formData.testMode === 'in-lab' ? 'text-white' : 'text-gray-600'
                        }`} />
                      </div>
                      <div>
                        <p className="text-sm text-gray-900 font-medium">In-Lab Visit</p>
                        <p className="text-xs text-gray-500">Visit lab for test</p>
                      </div>
                    </div>
                  </label>

                  <label
                    className={`relative flex items-center gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all ${
                      formData.testMode === 'home'
                        ? 'border-[#0047AB] bg-[#E6F0FF]'
                        : 'border-gray-200 bg-white hover:border-[#0047AB]/50'
                    } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <input
                      type="radio"
                      name="testMode"
                      value="home"
                      checked={formData.testMode === 'home'}
                      onChange={(e) => setFormData({ ...formData, testMode: e.target.value as 'in-lab' | 'home' })}
                      disabled={isSubmitting}
                      className="w-5 h-5 text-[#0047AB] focus:ring-[#0047AB]"
                    />
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        formData.testMode === 'home' ? 'bg-[#0047AB]' : 'bg-gray-100'
                      }`}>
                        <Home className={`w-5 h-5 ${
                          formData.testMode === 'home' ? 'text-white' : 'text-gray-600'
                        }`} />
                      </div>
                      <div>
                        <p className="text-sm text-gray-900 font-medium">Home Collection</p>
                        <p className="text-xs text-gray-500">Sample collected at home</p>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Address for Sample Collection (shown only if Home Collection is selected) */}
              {formData.testMode === 'home' && (
                <div>
                  <label className="block text-sm text-gray-700 mb-3 font-medium">
                    Address for Sample Collection <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                    <textarea
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Enter your complete address for home sample collection"
                      rows={3}
                      disabled={isSubmitting}
                      className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent hover:border-[#0047AB] transition-colors resize-none disabled:opacity-50"
                    />
                  </div>
                </div>
              )}

              {/* Lab Address for In-Lab visits */}
              {formData.testMode === 'in-lab' && (
                <div>
                  <label className="block text-sm text-gray-700 mb-3 font-medium">
                    Lab Address <span className="text-gray-400 text-xs">(Optional)</span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                    <textarea
                      value={formData.labAddress}
                      onChange={(e) => setFormData({ ...formData, labAddress: e.target.value })}
                      placeholder="Enter lab address (optional)"
                      rows={2}
                      disabled={isSubmitting}
                      className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent hover:border-[#0047AB] transition-colors resize-none disabled:opacity-50"
                    />
                  </div>
                </div>
              )}

              {/* Upload Doctor's Prescription */}
              <div>
                <label className="block text-sm text-gray-700 mb-3 font-medium">
                  Upload Doctor's Prescription <span className="text-gray-400 text-xs">(Optional)</span>
                </label>
                <div className="relative">
                  <input
                    type="file"
                    id="prescription-upload"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileUpload}
                    disabled={isSubmitting}
                    className="hidden"
                  />
                  <label
                    htmlFor="prescription-upload"
                    className={`flex items-center justify-center gap-3 w-full px-4 py-5 rounded-xl border-2 border-dashed border-gray-300 transition-colors cursor-pointer bg-[#F5F7FA] hover:bg-[#E6F0FF] ${
                      isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:border-[#0047AB]'
                    }`}
                  >
                    <Upload className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {formData.prescription ? formData.prescription.name : 'Click to upload prescription (PDF, JPG, PNG - Max 5MB)'}
                    </span>
                  </label>
                </div>
              </div>

              {/* Payment Mode */}
              <div>
                <label className="block text-sm text-gray-700 mb-3 font-medium">
                  Payment Mode <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={formData.paymentMode}
                    onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                    disabled={isSubmitting}
                    className="w-full px-4 pr-10 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent bg-white appearance-none cursor-pointer hover:border-[#0047AB] transition-colors disabled:opacity-50"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: 'right 0.75rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                    }}
                  >
                    <option value="">Select Payment Mode</option>
                    {paymentModes.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Summary Preview */}
              {isFormValid() && (
                <div className="mt-8 p-6 rounded-xl bg-gradient-to-br from-[#E6F0FF] to-[#F5F7FA] border border-[#A7D8FF]/30">
                  <h3 className="text-sm text-gray-700 mb-4 font-medium">Booking Summary</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-2">Tests Selected ({selectedTests.length})</p>
                      <div className="space-y-1">
                        {selectedTests.map((test, index) => (
                          <p key={index} className="text-sm text-gray-900">• {test}</p>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#A7D8FF]/30">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Lab</p>
                        <p className="text-sm text-gray-900 font-medium">{formData.preferredLab}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Date</p>
                        <p className="text-sm text-gray-900 font-medium">
                          {new Date(formData.testDate).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Test Mode</p>
                        <p className="text-sm text-gray-900 font-medium">
                          {formData.testMode === 'in-lab' ? 'In-Lab Visit' : 'Home Sample Collection'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Payment</p>
                        <p className="text-sm text-gray-900 font-medium">{formData.paymentMode}</p>
                      </div>
                    </div>
                    {formData.testMode === 'home' && formData.address && (
                      <div className="pt-4 border-t border-[#A7D8FF]/30">
                        <p className="text-xs text-gray-500 mb-1">Collection Address</p>
                        <p className="text-sm text-gray-900">{formData.address}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 mt-8">
                <button
                  onClick={handleCancel}
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-4 rounded-xl border border-gray-200 hover:bg-[#F5F7FA] transition-colors text-gray-700 font-medium disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmBooking}
                  disabled={!isFormValid() || isSubmitting}
                  className={`flex-1 px-6 py-4 rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 font-medium ${
                    isFormValid() && !isSubmitting
                      ? 'bg-[#0047AB] text-white hover:bg-[#003380] cursor-pointer'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Booking...
                    </>
                  ) : (
                    'Confirm Booking'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="patient">
      <div className="max-w-7xl mx-auto">
        {/* Message Banner */}
        {message && (
          <div className={`mb-6 p-4 rounded-xl flex items-center justify-between gap-3 ${
            message.type === 'success' 
              ? 'bg-[#D1FAE5] border border-[#10B981]' 
              : 'bg-[#FEE2E2] border border-[#EF4444]'
          }`}>
            <p className={`text-sm font-medium ${
              message.type === 'success' ? 'text-[#10B981]' : 'text-[#EF4444]'
            }`}>
              {message.text}
            </p>
            <button
              onClick={() => setMessage(null)}
              className="p-1 hover:bg-black/10 rounded-lg transition-colors"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-gray-900 mb-2 font-bold text-2xl">Lab Tests</h1>
            <p className="text-gray-600">Schedule and track your laboratory tests</p>
          </div>
          <button
            onClick={() => setShowBookingForm(true)}
            className="bg-[#0047AB] text-white px-5 py-3 rounded-xl hover:bg-[#003380] transition-colors shadow-md font-medium"
          >
            Book Lab Test
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#E6F0FF] flex items-center justify-center">
                <Clock className="w-6 h-6 text-[#0047AB]" />
              </div>
              <span className="text-2xl text-gray-900 font-bold">{stats.upcoming}</span>
            </div>
            <p className="text-sm text-gray-600">Upcoming Tests</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#D1FAE5] flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-[#10B981]" />
              </div>
              <span className="text-2xl text-gray-900 font-bold">{stats.completed}</span>
            </div>
            <p className="text-sm text-gray-600">Completed Tests</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#FEF3C7] flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <span className="text-2xl text-gray-900 font-bold">{stats.pendingReports}</span>
            </div>
            <p className="text-sm text-gray-600">Pending Reports</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming Tests */}
            <div>
              <h2 className="text-gray-900 mb-4 font-semibold text-xl">Upcoming Tests</h2>
              {upcomingTests.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm text-center">
                  <FlaskConical className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No upcoming tests scheduled</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingTests.map((test) => (
                    <div
                      key={test.lab_test_id}
                      className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-[#E6F0FF] flex items-center justify-center flex-shrink-0">
                          <FlaskConical className="w-6 h-6 text-[#0047AB]" />
                        </div>
                        <div className="flex-1">
                          <div className="mb-2">
                            <h3 className="text-gray-900 font-semibold mb-1">
                              {test.test_names.join(', ')}
                            </h3>
                            <div className="space-y-2 mb-4">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <MapPin className="w-4 h-4 text-[#0047AB]" />
                                {test.preferred_lab} {test.lab_address && `- ${test.lab_address}`}
                                {test.collection_address && `- ${test.collection_address}`}
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <Calendar className="w-4 h-4 text-[#0047AB]" />
                                  {new Date(test.test_date).toLocaleDateString('en-GB', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  test.status === 'completed' ? 'bg-[#D1FAE5] text-[#10B981]' :
                                  test.status === 'scheduled' ? 'bg-[#E6F0FF] text-[#0047AB]' :
                                  test.status === 'rescheduled' ? 'bg-[#FEF3C7] text-[#F59E0B]' :
                                  'bg-[#D1FAE5] text-[#10B981]'
                                }`}>
                                  {test.status === 'completed' ? 'COMPLETED' : test.status.replace('_', ' ').toUpperCase()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <button 
                              onClick={() => handleViewDetails(test.lab_test_id)}
                              className="px-4 py-2 bg-[#0047AB] text-white rounded-xl hover:bg-[#003380] transition-colors text-sm font-medium"
                            >
                              View Details
                            </button>
                            <button 
                              onClick={() => {
                                const newDate = prompt('Enter new date (YYYY-MM-DD):')
                                if (newDate) {
                                  handleReschedule(test.lab_test_id, newDate)
                                }
                              }}
                              disabled={reschedulingId === test.lab_test_id}
                              className="px-4 py-2 border border-gray-200 rounded-xl hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors text-sm text-gray-700 font-medium disabled:opacity-50"
                            >
                              {reschedulingId === test.lab_test_id ? 'Rescheduling...' : 'Reschedule'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Test Results */}
            <div>
              <h2 className="text-gray-900 mb-4 font-semibold text-xl">Recent Test Results</h2>
              {completedTests.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm text-center">
                  <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No completed tests yet</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="divide-y divide-gray-100">
                    {completedTests.map((test) => (
                      <div
                        key={test.lab_test_id}
                        className="p-6 hover:bg-[#F5F7FA] transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-[#D1FAE5] flex items-center justify-center">
                              <CheckCircle className="w-5 h-5 text-[#10B981]" />
                            </div>
                            <div>
                              <h3 className="text-sm text-gray-900 mb-1 font-medium">
                                {test.test_names.join(', ')}
                              </h3>
                              <p className="text-xs text-gray-500">
                                {test.preferred_lab} • {new Date(test.test_date).toLocaleDateString('en-GB', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            {test.result_status && (
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                test.result_status === 'Normal'
                                  ? 'bg-[#D1FAE5] text-[#10B981]'
                                  : 'bg-[#FEF3C7] text-[#F59E0B]'
                              }`}>
                                {test.result_status}
                              </span>
                            )}
                            <button 
                              onClick={() => handleDownloadReport(test.lab_test_id)}
                              className="p-2 rounded-lg hover:bg-[#E6F0FF] transition-colors"
                              title="Download Report"
                            >
                              <Download className="w-5 h-5 text-gray-600" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Popular Tests Sidebar */}
          <div>
            <h2 className="text-gray-900 mb-4 font-semibold text-xl">Popular Tests</h2>
            <div className="space-y-4">
              {popularTests.map((test, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                  onClick={() => {
                    setCurrentTest(test.name)
                    setShowBookingForm(true)
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-sm text-gray-900 flex-1 font-medium">{test.name}</h3>
                    <p className="text-[#0047AB] font-semibold">{test.price}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500">Reports in {test.duration}</p>
                    <button className="text-xs text-[#0047AB] opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                      Book Now →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* View Details Modal */}
        {viewingDetails && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Lab Test Details</h2>
                <button
                  onClick={() => {
                    setViewingDetails(null)
                    setDetailedTest(null)
                  }}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="p-6">
                {loadingDetails ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-[#0047AB]" />
                  </div>
                ) : detailedTest ? (
                  <div className="space-y-6">
                    {/* Test Names */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2">Tests</h3>
                      <div className="bg-[#E6F0FF] rounded-xl p-4 border border-[#A7D8FF]/30">
                        <ul className="space-y-2">
                          {detailedTest.test_names.map((name, index) => (
                            <li key={index} className="flex items-center gap-2 text-gray-900">
                              <FlaskConical className="w-4 h-4 text-[#0047AB]" />
                              <span>{name}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Lab Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Lab</h3>
                        <div className="flex items-center gap-2 text-gray-900">
                          <Building2 className="w-4 h-4 text-[#0047AB]" />
                          <span>{detailedTest.preferred_lab}</span>
                        </div>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Date</h3>
                        <div className="flex items-center gap-2 text-gray-900">
                          <Calendar className="w-4 h-4 text-[#0047AB]" />
                          <span>
                            {new Date(detailedTest.test_date).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                              weekday: 'long'
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Test Mode */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2">Test Mode</h3>
                      <div className="flex items-center gap-2">
                        {detailedTest.test_mode === 'in-lab' ? (
                          <>
                            <Building2 className="w-4 h-4 text-[#0047AB]" />
                            <span className="text-gray-900">In-Lab Visit</span>
                            {detailedTest.lab_address && (
                              <div className="ml-4 text-sm text-gray-600">
                                <MapPin className="w-4 h-4 inline mr-1" />
                                {detailedTest.lab_address}
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            <Home className="w-4 h-4 text-[#0047AB]" />
                            <span className="text-gray-900">Home Collection</span>
                            {detailedTest.collection_address && (
                              <div className="ml-4 text-sm text-gray-600">
                                <MapPin className="w-4 h-4 inline mr-1" />
                                {detailedTest.collection_address}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Payment Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Payment Mode</h3>
                        <span className="text-gray-900">{detailedTest.payment_mode}</span>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Payment Status</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          detailedTest.payment_status === 'paid' 
                            ? 'bg-[#D1FAE5] text-[#10B981]'
                            : detailedTest.payment_status === 'pending'
                            ? 'bg-[#FEF3C7] text-[#F59E0B]'
                            : 'bg-[#FEE2E2] text-[#EF4444]'
                        }`}>
                          {detailedTest.payment_status.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Status */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2">Status</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        detailedTest.status === 'completed' ? 'bg-[#D1FAE5] text-[#10B981]' :
                        detailedTest.status === 'scheduled' ? 'bg-[#E6F0FF] text-[#0047AB]' :
                        detailedTest.status === 'rescheduled' ? 'bg-[#FEF3C7] text-[#F59E0B]' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {detailedTest.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>

                    {/* Prescription Image */}
                    {detailedTest.prescription_url && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Prescription</h3>
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                          <PrescriptionImageViewer prescriptionUrl={detailedTest.prescription_url} />
                          <div className="mt-3 text-center">
                            <button
                              onClick={() => handleDownloadPrescription(detailedTest.prescription_url!)}
                              className="text-sm text-[#0047AB] hover:underline inline-flex items-center gap-1"
                            >
                              <Download className="w-4 h-4" />
                              Download Prescription
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Result Status */}
                    {detailedTest.result_status && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Result</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          detailedTest.result_status === 'Normal'
                            ? 'bg-[#D1FAE5] text-[#10B981]'
                            : 'bg-[#FEF3C7] text-[#F59E0B]'
                        }`}>
                          {detailedTest.result_status}
                        </span>
                      </div>
                    )}

                    {/* Report Download */}
                    {detailedTest.report_url && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Report</h3>
                        <button
                          onClick={() => handleDownloadReport(detailedTest.lab_test_id)}
                          className="flex items-center gap-2 px-4 py-2 bg-[#0047AB] text-white rounded-xl hover:bg-[#003380] transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          Download Report
                        </button>
                      </div>
                    )}

                    {/* Timestamps */}
                    <div className="pt-4 border-t border-gray-200 text-xs text-gray-500 space-y-1">
                      <p>Booked: {new Date(detailedTest.created_at).toLocaleString()}</p>
                      {detailedTest.completed_at && (
                        <p>Completed: {new Date(detailedTest.completed_at).toLocaleString()}</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-600">Failed to load test details</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
