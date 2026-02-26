'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { FileText, Download, Eye, Upload, Search, Filter, X, Loader2, Trash2 } from 'lucide-react'
import {
  getMedicalRecords,
  createMedicalRecord,
  deleteMedicalRecord,
  getMedicalRecordUrl,
  downloadMedicalRecord,
  getMedicalRecordsStats,
  formatFileSize,
  MEDICAL_RECORD_CATEGORIES,
  type MedicalRecord,
  type CreateMedicalRecordInput,
  type MedicalRecordCategory
} from '@/lib/patient-medical-records'
import { toast } from '@/lib/sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export default function MedicalRecordsPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [filteredRecords, setFilteredRecords] = useState<MedicalRecord[]>([])
  const [loadingRecords, setLoadingRecords] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [selectedCategory, setSelectedCategory] = useState<string>('All Records')
  const [stats, setStats] = useState({
    total: 0,
    byType: {} as Record<string, number>,
    byCategory: {} as Record<string, number>,
  })
  
  // Upload dialog state
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadForm, setUploadForm] = useState<CreateMedicalRecordInput>({
    title: '',
    type: 'Prescriptions',
    subcategory: '',
    file: null as any,
    doctor_name: '',
    notes: '',
    record_date: new Date().toISOString().split('T')[0],
  })

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/patient/dashboard')) {
      router.replace('/')
    }
  }, [user, loading, dashboardPath, router])

  const fetchRecords = async () => {
    setLoadingRecords(true)
    const result = await getMedicalRecords()
    if (result.success && result.records) {
      setRecords(result.records)
      setFilteredRecords(result.records)
    } else {
      toast(result.error || 'Failed to load medical records', 'error')
    }
    setLoadingRecords(false)
  }

  const fetchStats = async () => {
    const result = await getMedicalRecordsStats()
    if (result.success && result.stats) {
      setStats(result.stats)
    }
  }

  const filterRecords = useCallback(() => {
    let filtered = [...records]

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (record) =>
          record.title.toLowerCase().includes(query) ||
          record.doctor_name?.toLowerCase().includes(query) ||
          record.subcategory?.toLowerCase().includes(query) ||
          record.type.toLowerCase().includes(query)
      )
    }

    // Apply type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter((record) => record.type === typeFilter)
    }

    // Apply subcategory filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(
        (record) => (record.subcategory || 'Uncategorized') === categoryFilter
      )
    }

    setFilteredRecords(filtered)
  }, [records, searchQuery, typeFilter, categoryFilter])

  // Fetch records on mount
  useEffect(() => {
    if (user && dashboardPath === '/patient/dashboard') {
      fetchRecords()
      fetchStats()
    }
  }, [user, dashboardPath])

  // Filter records when search, type, or category changes
  useEffect(() => {
    filterRecords()
  }, [filterRecords])

  const handleCategoryClick = (categoryName: string) => {
    setSelectedCategory(categoryName)
    if (categoryName === 'All Records') {
      setCategoryFilter('all')
      setTypeFilter('all')
    } else {
      setTypeFilter(categoryName)
      setCategoryFilter('all')
    }
  }

  const handleUpload = async () => {
    if (!uploadForm.file) {
      toast('Please select a file to upload', 'error')
      return
    }
    if (!uploadForm.title.trim()) {
      toast('Please enter a title for the record', 'error')
      return
    }

    setUploading(true)
    try {
      const result = await createMedicalRecord(uploadForm)
      if (result.success) {
        toast('Medical record uploaded successfully', 'success')
        setUploadDialogOpen(false)
        setUploadForm({
          title: '',
          type: 'Prescriptions',
          subcategory: '',
          file: null as any,
          doctor_name: '',
          notes: '',
          record_date: new Date().toISOString().split('T')[0],
        })
        fetchRecords()
        fetchStats()
      } else {
        toast(result.error || 'Failed to upload medical record', 'error')
      }
    } catch (error: any) {
      toast(error?.message || 'Failed to upload medical record', 'error')
    } finally {
      setUploading(false)
    }
  }

  const handleView = async (recordId: string) => {
    const result = await getMedicalRecordUrl(recordId, 3600)
    if (result.success && result.url) {
      window.open(result.url, '_blank')
    } else {
      toast(result.error || 'Failed to open record', 'error')
    }
  }

  const handleDownload = async (record: MedicalRecord) => {
    const result = await downloadMedicalRecord(record.id)
    if (result.success && result.blob) {
      const url = window.URL.createObjectURL(result.blob)
      const a = document.createElement('a')
      a.href = url
      a.download = result.fileName || record.file_name
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast('File downloaded successfully', 'success')
    } else {
      toast(result.error || 'Failed to download file', 'error')
    }
  }

  const handleDelete = async (recordId: string) => {
    if (!confirm('Are you sure you want to delete this medical record? This action cannot be undone.')) {
      return
    }

    const result = await deleteMedicalRecord(recordId)
    if (result.success) {
      toast('Medical record deleted successfully', 'success')
      fetchRecords()
      fetchStats()
    } else {
      toast(result.error || 'Failed to delete medical record', 'error')
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    } catch {
      return dateString
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/patient/dashboard') {
    return null
  }

  const categories = [
    {
      name: 'All Records',
      count: stats.total,
      color: '#0047AB',
      type: 'all',
    },
    {
      name: 'Prescriptions',
      count: stats.byType['Prescriptions'] || 0,
      color: '#F59E0B',
      type: 'Prescriptions',
    },
    {
      name: 'Lab Reports',
      count: stats.byType['Lab Reports'] || 0,
      color: '#10B981',
      type: 'Lab Reports',
    },
    {
      name: 'Imaging Reports',
      count: stats.byType['Imaging Reports'] || 0,
      color: '#8B5CF6',
      type: 'Imaging Reports',
    },
    {
      name: 'Diagnostics',
      count: stats.byType['Diagnostics'] || 0,
      color: '#EF4444',
      type: 'Diagnostics',
    },
    {
      name: 'Visit / Hospital Records',
      count: stats.byType['Visit / Hospital Records'] || 0,
      color: '#06B6D4',
      type: 'Visit / Hospital Records',
    },
  ]

  return (
    <DashboardLayout role="patient">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-gray-900 mb-2 font-bold text-2xl">Medical Records</h1>
            <p className="text-gray-600">Access and manage all your medical documents</p>
          </div>
          <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2 bg-[#0047AB] text-white px-5 py-3 rounded-xl hover:bg-[#003380] transition-colors shadow-md font-medium">
            <Upload className="w-5 h-5" />
            Upload Record
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Upload Medical Record</DialogTitle>
                <DialogDescription>
                  Upload a new medical document. Supported formats: PDF, Images, Word documents.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                    placeholder="e.g., Annual Health Checkup Report"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="type">Category *</Label>
                    <Select
                      value={uploadForm.type}
                      onValueChange={(value) => {
                        setUploadForm({ 
                          ...uploadForm, 
                          type: value,
                          subcategory: '' // Reset subcategory when category changes
                        })
                      }}
                    >
                      <SelectTrigger id="type">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(MEDICAL_RECORD_CATEGORIES).map((category) => (
                          <SelectItem key={category} value={category}>
                            {MEDICAL_RECORD_CATEGORIES[category as MedicalRecordCategory].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subcategory">Subcategory *</Label>
                    <Select
                      value={uploadForm.subcategory || ''}
                      onValueChange={(value) => setUploadForm({ ...uploadForm, subcategory: value })}
                      disabled={!uploadForm.type}
                    >
                      <SelectTrigger id="subcategory">
                        <SelectValue placeholder="Select subcategory" />
                      </SelectTrigger>
                      <SelectContent>
                        {uploadForm.type && MEDICAL_RECORD_CATEGORIES[uploadForm.type as MedicalRecordCategory]?.subcategories.map((subcat) => (
                          <SelectItem key={subcat} value={subcat}>
                            {subcat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="doctor_name">Doctor Name</Label>
                    <Input
                      id="doctor_name"
                      value={uploadForm.doctor_name || ''}
                      onChange={(e) => setUploadForm({ ...uploadForm, doctor_name: e.target.value })}
                      placeholder="e.g., Dr. Sarah Mitchell"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="record_date">Record Date</Label>
                    <Input
                      id="record_date"
                      type="date"
                      value={uploadForm.record_date || ''}
                      onChange={(e) => setUploadForm({ ...uploadForm, record_date: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="file">File *</Label>
                  <Input
                    id="file"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        setUploadForm({ ...uploadForm, file })
                      }
                    }}
                  />
                  {uploadForm.file && (
                    <p className="text-sm text-gray-500">
                      Selected: {uploadForm.file.name} ({formatFileSize(uploadForm.file.size)})
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={uploadForm.notes || ''}
                    onChange={(e) => setUploadForm({ ...uploadForm, notes: e.target.value })}
                    placeholder="Additional notes about this record..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setUploadDialogOpen(false)}
                  disabled={uploading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={uploading || !uploadForm.file || !uploadForm.title.trim() || !uploadForm.subcategory}
                  className="bg-[#0047AB] hover:bg-[#003380]"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          {categories.map((category, index) => (
            <button
              key={index}
              onClick={() => handleCategoryClick(category.name)}
              className={`bg-white rounded-2xl p-4 border transition-all text-left group ${
                selectedCategory === category.name
                  ? 'border-[#0047AB] shadow-md'
                  : 'border-gray-100 shadow-sm hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <FileText className="w-5 h-5" style={{ color: category.color }} />
                <span className="text-2xl text-gray-900 font-bold">{category.count}</span>
              </div>
              <p className="text-sm text-gray-700 font-medium">{category.name}</p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search medical records..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[200px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {Object.keys(MEDICAL_RECORD_CATEGORIES).map((category) => (
                  <SelectItem key={category} value={category}>
                    {MEDICAL_RECORD_CATEGORIES[category as MedicalRecordCategory].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {loadingRecords ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-[#0047AB] mx-auto mb-4" />
              <p className="text-gray-600">Loading medical records...</p>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 font-medium mb-2">
                {records.length === 0
                  ? 'No medical records yet'
                  : 'No records match your search criteria'}
              </p>
              <p className="text-gray-500 text-sm mb-4">
                {records.length === 0
                  ? 'Upload your first medical record to get started'
                  : 'Try adjusting your search or filters'}
              </p>
              {records.length === 0 && (
                <Button
                  onClick={() => setUploadDialogOpen(true)}
                  className="bg-[#0047AB] hover:bg-[#003380]"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Your First Record
                </Button>
              )}
            </div>
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F5F7FA]">
                <tr>
                  <th className="px-6 py-4 text-left text-sm text-gray-600 font-medium">Document Name</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600 font-medium">Type</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600 font-medium">Date</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600 font-medium">Doctor</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600 font-medium">Size</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                  {filteredRecords.map((record, index) => (
                  <tr
                    key={record.id}
                    className={`border-t border-gray-100 hover:bg-[#F5F7FA] transition-colors ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#E6F0FF] flex items-center justify-center">
                          <FileText className="w-5 h-5 text-[#0047AB]" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-900 font-medium">{record.title}</p>
                          <p className="text-xs text-gray-500">{record.subcategory || record.type || 'Uncategorized'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="px-3 py-1 rounded-full text-xs bg-[#E6F0FF] text-[#0047AB] font-medium w-fit">
                          {record.type}
                        </span>
                        {record.subcategory && (
                          <span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600 w-fit">
                            {record.subcategory}
                          </span>
                        )}
                      </div>
                    </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDate(record.record_date)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {record.doctor_name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatFileSize(record.file_size)}
                      </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleView(record.id)}
                            className="p-2 rounded-lg hover:bg-[#E6F0FF] transition-colors"
                            title="View record"
                          >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                          <button
                            onClick={() => handleDownload(record)}
                            className="p-2 rounded-lg hover:bg-[#E6F0FF] transition-colors"
                            title="Download record"
                          >
                          <Download className="w-4 h-4 text-gray-600" />
                        </button>
                          <button
                            onClick={() => handleDelete(record.id)}
                            className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                            title="Delete record"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

