'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Shield, Building, Calendar, IndianRupee, FileText, CheckCircle, AlertCircle, Loader2, Plus, Edit2, X, Trash2 } from 'lucide-react'
import { getAllPatientInsurance, savePatientInsurance, deletePatientInsurance, PatientInsuranceData } from '@/lib/patient-insurance'

export default function InsurancePage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()

  const [insuranceData, setInsuranceData] = useState({
    provider: 'None',
    policyType: 'Individual',
    coverageAmount: '',
    validTill: '',
    tpaId: '',
  })

  const [editingInsuranceId, setEditingInsuranceId] = useState<string | null>(null)
  const [insuranceList, setInsuranceList] = useState<PatientInsuranceData[]>([])
  const [showForm, setShowForm] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [patientData, setPatientData] = useState<any>(null)
  const [expandedCard, setExpandedCard] = useState<string | null>(null)

  // Fetch insurance data and patient data
  useEffect(() => {
    if (!loading && user?.id) {
      fetchInsuranceData()
      fetchPatientData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user?.id])

  const fetchInsuranceData = async () => {
    if (!user?.id) return

    setIsLoading(true)
    try {
      const insurances = await getAllPatientInsurance(user.id)
      setInsuranceList(insurances)
      
      if (insurances.length === 0) {
        setShowForm(false) // Show empty state
      } else {
        setShowForm(false) // Show cards view
      }
    } catch (error) {
      console.error('Error fetching insurance data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchPatientData = async () => {
    if (!user?.id) return

    try {
      const { supabase } = await import('@/lib/supabase/client')
      const { data, error } = await supabase
        .from('patient')
        .select('full_name, pid, phone_number, email')
        .eq('pid', user.id)
        .single()

      if (!error && data) {
        setPatientData(data)
      }
    } catch (error) {
      console.error('Error fetching patient data:', error)
    }
  }

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/patient/dashboard')) {
      router.replace('/')
    }
  }, [user, loading, dashboardPath, router])

  const handleSave = async () => {
    if (!user?.id) return

    setIsSaving(true)
    setSaveMessage(null)

    try {
      const result = await savePatientInsurance(user.id, {
        ...insuranceData,
        insuranceId: editingInsuranceId || undefined,
      })

      if (result.success) {
        setSaveMessage({ 
          type: 'success', 
          message: editingInsuranceId 
            ? 'Insurance updated successfully!' 
            : 'Insurance added successfully!' 
        })
        // Refresh data
        await fetchInsuranceData()
        // Hide form and show cards
        setShowForm(false)
        setEditingInsuranceId(null)
        // Reset form
        setInsuranceData({
          provider: 'None',
          policyType: 'Individual',
          coverageAmount: '',
          validTill: '',
          tpaId: '',
        })
        
        // Clear message after 3 seconds
        setTimeout(() => {
          setSaveMessage(null)
        }, 3000)
      } else {
        setSaveMessage({ type: 'error', message: result.error || 'Failed to save insurance information' })
      }
    } catch (error) {
      console.error('Error saving insurance:', error)
      setSaveMessage({ type: 'error', message: 'An unexpected error occurred' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    // Reset form
    setInsuranceData({
      provider: 'None',
      policyType: 'Individual',
      coverageAmount: '',
      validTill: '',
      tpaId: '',
    })
    setEditingInsuranceId(null)
    setShowForm(false)
    setSaveMessage(null)
  }

  const handleAddNew = () => {
    setInsuranceData({
      provider: 'None',
      policyType: 'Individual',
      coverageAmount: '',
      validTill: '',
      tpaId: '',
    })
    setEditingInsuranceId(null)
    setShowForm(true)
    setSaveMessage(null)
  }

  const handleEdit = (insurance: PatientInsuranceData) => {
    if (insurance.insurance_id) {
      setEditingInsuranceId(insurance.insurance_id)
      setInsuranceData({
        provider: insurance.insurance_provider || '',
        policyType: insurance.policy_type || 'Individual',
        coverageAmount: insurance.estimated_coverage || '',
        validTill: insurance.valid_until || '',
        tpaId: insurance.tpa_name || '',
      })
      setShowForm(true)
      setSaveMessage(null)
    }
  }

  const handleDelete = async (insuranceId: string) => {
    if (!user?.id || !insuranceId) return
    if (!confirm('Are you sure you want to delete this insurance policy?')) return

    setIsDeleting(insuranceId)
    try {
      const result = await deletePatientInsurance(user.id, insuranceId)
      if (result.success) {
        setSaveMessage({ type: 'success', message: 'Insurance deleted successfully!' })
        await fetchInsuranceData()
        setTimeout(() => {
          setSaveMessage(null)
        }, 3000)
      } else {
        setSaveMessage({ type: 'error', message: result.error || 'Failed to delete insurance' })
      }
    } catch (error) {
      console.error('Error deleting insurance:', error)
      setSaveMessage({ type: 'error', message: 'An unexpected error occurred' })
    } finally {
      setIsDeleting(null)
    }
  }

  if (loading || isLoading) {
    return (
      <DashboardLayout role="patient">
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading insurance information...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!user || dashboardPath !== '/patient/dashboard') {
    return null
  }

  const policyTypes = ['Individual', 'Family', 'Corporate', 'Senior Citizen']

  return (
    <DashboardLayout role="patient">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-gray-900 font-bold text-2xl">Insurance Information</h1>
                {insuranceList.length > 0 && (
                  <span className="px-3 py-1 bg-[#0047AB] text-white text-sm font-medium rounded-full">
                    {insuranceList.length} {insuranceList.length === 1 ? 'Policy' : 'Policies'}
                  </span>
                )}
              </div>
              <p className="text-gray-600">Patient–Hospital Shared Coverage Details</p>
            </div>
            <div className="flex items-center gap-3">
              {patientData && (
                <div className="text-right mr-4">
                  <p className="text-sm text-gray-600">Patient</p>
                  <p className="text-sm text-gray-900 font-semibold">{patientData.full_name || 'Patient'}</p>
                  <p className="text-xs text-gray-500">ID: {patientData.pid?.slice(0, 8) || 'N/A'}...</p>
                </div>
              )}
              {!showForm && (
                <button
                  onClick={handleAddNew}
                  className="flex items-center gap-2 px-4 py-2 bg-[#0047AB] text-white rounded-xl hover:bg-[#003380] transition-colors shadow-md font-medium"
                >
                  <Plus className="w-5 h-5" />
                  Add Insurance
                </button>
              )}
            </div>
          </div>
          {saveMessage && (
            <div className={`mt-4 p-4 rounded-xl flex items-center gap-3 ${
              saveMessage.type === 'success' 
                ? 'bg-[#D1FAE5] border border-[#10B981]' 
                : 'bg-[#FEE2E2] border border-[#EF4444]'
            }`}>
              {saveMessage.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-[#10B981]" />
              ) : (
                <AlertCircle className="w-5 h-5 text-[#EF4444]" />
              )}
              <p className={`text-sm font-medium ${
                saveMessage.type === 'success' ? 'text-[#10B981]' : 'text-[#EF4444]'
              }`}>
                {saveMessage.message}
              </p>
            </div>
          )}
        </div>

        {/* Insurance Cards Grid */}
        {!showForm && insuranceList.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {insuranceList.map((insurance) => (
              <div
                key={insurance.insurance_id}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all relative"
              >
                {/* Action Buttons */}
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(insurance)}
                    className="p-2 hover:bg-[#E6F0FF] rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4 text-[#0047AB]" />
                  </button>
                  <button
                    onClick={() => insurance.insurance_id && handleDelete(insurance.insurance_id)}
                    disabled={isDeleting === insurance.insurance_id}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                    title="Delete"
                  >
                    {isDeleting === insurance.insurance_id ? (
                      <Loader2 className="w-4 h-4 text-red-500 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4 text-red-500" />
                    )}
                  </button>
                </div>

                {/* Card Content */}
                <div 
                  className="cursor-pointer"
                  onClick={() => setExpandedCard(expandedCard === insurance.insurance_id ? null : insurance.insurance_id || null)}
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#0047AB] to-[#0066FF] flex items-center justify-center shadow-md flex-shrink-0">
                      <Shield className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg text-gray-900 font-semibold mb-1 truncate">
                        {insurance.insurance_provider || 'Unknown Provider'}
                      </h3>
                      <p className="text-sm text-gray-600">{insurance.policy_type || 'Individual'} Policy</p>
                    </div>
                  </div>

                  {/* Key Info */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Coverage</p>
                        <p className="text-sm text-[#0047AB] font-semibold">
                          {insurance.estimated_coverage || 'Not specified'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Valid Until</p>
                        <p className="text-sm text-gray-900 font-medium">
                          {insurance.valid_until 
                            ? new Date(insurance.valid_until).toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })
                            : 'Not specified'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedCard === insurance.insurance_id && (
                    <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                      {insurance.tpa_name && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">TPA / Reference ID</p>
                          <p className="text-sm text-gray-900 font-mono font-medium">{insurance.tpa_name}</p>
                        </div>
                      )}
                      {insurance.policy_number && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Policy Number</p>
                          <p className="text-sm text-gray-900 font-medium">{insurance.policy_number}</p>
                        </div>
                      )}
                      {insurance.cashless_available && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-[#D1FAE5] rounded-lg">
                          <CheckCircle className="w-4 h-4 text-[#10B981]" />
                          <span className="text-xs text-[#10B981] font-medium">Cashless Treatment Available</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!showForm && insuranceList.length === 0 && (
          <div className="bg-white rounded-2xl p-12 border border-gray-100 shadow-sm text-center">
            <div className="w-20 h-20 rounded-full bg-[#E6F0FF] flex items-center justify-center mx-auto mb-4">
              <Shield className="w-10 h-10 text-[#0047AB]" />
            </div>
            <h3 className="text-lg text-gray-900 font-semibold mb-2">No Insurance Information</h3>
            <p className="text-sm text-gray-600 mb-6">Add your insurance details to get started</p>
            <button
              onClick={handleAddNew}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0047AB] text-white rounded-xl hover:bg-[#003380] transition-colors shadow-md font-medium"
            >
              <Plus className="w-5 h-5" />
              Add Insurance
            </button>
          </div>
        )}

        {/* Form View */}
        {showForm && (
          <>
        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0047AB] to-[#0066FF] flex items-center justify-center shadow-md">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-gray-900 mb-1 font-semibold">
                  {editingInsuranceId ? 'Edit Insurance Coverage' : 'Add Insurance Coverage'}
                </h2>
                <p className="text-sm text-gray-600">Essential policy information</p>
              </div>
            </div>
            <button
              onClick={handleCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Insurance Provider */}
            <div>
              <label className="block text-sm text-gray-700 mb-3 font-medium">
                Insurance Provider Name
              </label>
              <div className="relative">
                <Building className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={insuranceData.provider === 'None' ? '' : insuranceData.provider}
                  onChange={(e) =>
                    setInsuranceData({ ...insuranceData, provider: e.target.value || 'None' })
                  }
                  placeholder="Enter insurance provider name (e.g., Star Health Insurance, HDFC ERGO)"
                  className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent hover:border-[#0047AB] transition-colors"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2 ml-1">
                Enter the name of your insurance provider
              </p>
            </div>

            {/* Policy Type */}
            <div>
              <label className="block text-sm text-gray-700 mb-3 font-medium">
                Policy Type / Coverage Type
              </label>
              <div className="relative">
                <FileText className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={insuranceData.policyType}
                  onChange={(e) =>
                    setInsuranceData({ ...insuranceData, policyType: e.target.value })
                  }
                  className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent bg-white appearance-none cursor-pointer hover:border-[#0047AB] transition-colors"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.5rem center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '1.5em 1.5em',
                  }}
                >
                  {policyTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Coverage Amount */}
            <div>
              <label className="block text-sm text-gray-700 mb-3 font-medium">
                Coverage Amount (Approx.)
              </label>
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={insuranceData.coverageAmount}
                  onChange={(e) =>
                    setInsuranceData({ ...insuranceData, coverageAmount: e.target.value })
                  }
                  placeholder="e.g., ₹5,00,000"
                  className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent hover:border-[#0047AB] transition-colors"
                />
              </div>
            </div>

            {/* Policy Valid Till */}
            <div>
              <label className="block text-sm text-gray-700 mb-3 font-medium">
                Policy Valid Till
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={insuranceData.validTill}
                  onChange={(e) =>
                    setInsuranceData({ ...insuranceData, validTill: e.target.value })
                  }
                  className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent hover:border-[#0047AB] transition-colors"
                />
              </div>
            </div>

            {/* Hospital TPA ID */}
            <div>
              <label className="block text-sm text-gray-700 mb-3 font-medium">
                Hospital TPA ID / Claim Reference ID
              </label>
              <div className="relative">
                <Building className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={insuranceData.tpaId}
                  onChange={(e) =>
                    setInsuranceData({ ...insuranceData, tpaId: e.target.value })
                  }
                  placeholder="Auto-filled by hospital"
                  className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent bg-[#F5F7FA] hover:border-[#0047AB] transition-colors"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2 ml-1">
                This field is auto-filled by the hospital upon admission or claim processing
              </p>
            </div>
          </div>

          {/* Summary Card */}
          <div className="mt-8 p-6 rounded-xl bg-gradient-to-br from-[#E6F0FF] to-[#F5F7FA] border border-[#A7D8FF]/30">
            <h3 className="text-sm text-gray-700 mb-4 font-semibold">Summary</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Provider</p>
                <p className="text-sm text-gray-900 font-medium">{insuranceData.provider && insuranceData.provider !== 'None' ? insuranceData.provider : 'Not specified'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Coverage Type</p>
                <p className="text-sm text-gray-900 font-medium">{insuranceData.policyType}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Coverage Amount</p>
                <p className="text-sm text-[#0047AB] font-semibold">{insuranceData.coverageAmount || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Valid Until</p>
                <p className="text-sm text-gray-900 font-medium">
                  {insuranceData.validTill ? new Date(insuranceData.validTill).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  }) : 'Not specified'}
                </p>
              </div>
            </div>
            {insuranceData.tpaId && (
              <div className="mt-4 pt-4 border-t border-[#A7D8FF]/30">
                <p className="text-xs text-gray-500 mb-1">TPA / Reference ID</p>
                <p className="text-sm text-gray-900 font-mono font-medium">{insuranceData.tpaId}</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-8">
            <button 
              onClick={handleCancel}
              disabled={isSaving}
              className="flex-1 px-6 py-4 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors text-gray-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1 px-6 py-4 rounded-xl bg-[#0047AB] text-white hover:bg-[#003380] transition-colors shadow-md font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </div>

        {/* Information Note */}
        <div className="mt-6 bg-[#E6F0FF] rounded-xl p-5 border border-[#A7D8FF]/30">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#0047AB] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-gray-700 mb-1 font-semibold">Secure & Shared Information</p>
              <p className="text-xs text-gray-600 leading-relaxed">
                This insurance information is securely shared between you and your healthcare providers. 
                Please ensure all details are accurate for smooth claim processing and cashless treatments.
              </p>
            </div>
          </div>
        </div>
        </>
        )}
      </div>
    </DashboardLayout>
  )
}

