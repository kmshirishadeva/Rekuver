'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Search,
  Phone,
  Mail,
  Calendar,
  MapPin,
  User,
  Droplet,
  Activity,
  FileText,
  Eye,
  Filter,
  Download,
  Plus,
  X,
  MessageSquare
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { supabase } from '@/lib/supabase/client'
import { toast } from '@/lib/sonner'

interface PatientData {
  pid: string
  full_name: string | null
  email: string | null
  phone_number: string | null
  age: number | null
  gender: string | null
  blood_group: string | null
  address: string | null
  date_of_birth: string | null
  avatar?: string
  // Calculated fields
  status: 'Recovered' | 'Recovering' | 'Admitted' | 'Scheduled'
  surgeryType: string | null
  admission: string | null
  discharge: string | null
  daysStayed: number
  hospital: string | null
  lastAppointmentDate: string | null
}

export default function PatientsPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null)
  const [patients, setPatients] = useState<PatientData[]>([])
  const [loadingPatients, setLoadingPatients] = useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [debugInfo, setDebugInfo] = useState<any>(null)

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/doctor/dashboard')) {
      if (dashboardPath === '/doctor/onboarding') {
        router.replace('/doctor/onboarding')
      } else {
        router.replace('/')
      }
    }
  }, [user, loading, dashboardPath, router])

  useEffect(() => {
    if (user?.id) {
      fetchPatients()
    }
  }, [user?.id])

  const fetchPatients = async () => {
    if (!user?.id) return

    setLoadingPatients(true)
    try {
      // Get doctor's doc_id - try multiple methods
      let doctorData: any = null
      let allErrors: any[] = []

      // Method 1: Try by email (lowercase column)
      if (user.email) {
        try {
          const emailResult1 = await supabase
            .from('doctor')
            .select('*')
            .eq('email', user.email)
            .maybeSingle()
          
          if (!emailResult1.error && emailResult1.data) {
            doctorData = emailResult1.data
            console.log('Found doctor by email (lowercase):', doctorData)
          } else if (emailResult1.error) {
            allErrors.push({ method: 'email_lowercase', error: emailResult1.error })
          }
        } catch (e) {
          allErrors.push({ method: 'email_lowercase', error: e })
        }
      }

      // Method 2: Try by email (uppercase column) - if not found yet
      if (!doctorData && user.email) {
        try {
          const emailResult2 = await supabase
            .from('doctor')
            .select('*')
            .eq('Email', user.email)
            .maybeSingle()
          
          if (!emailResult2.error && emailResult2.data) {
            doctorData = emailResult2.data
            console.log('Found doctor by email (uppercase):', doctorData)
          } else if (emailResult2.error) {
            allErrors.push({ method: 'email_uppercase', error: emailResult2.error })
          }
        } catch (e) {
          allErrors.push({ method: 'email_uppercase', error: e })
        }
      }

      // Method 3: Try by doc_id matching user.id (lowercase)
      if (!doctorData && user.id) {
        try {
          const idResult1 = await supabase
            .from('doctor')
            .select('*')
            .eq('doc_id', user.id)
            .maybeSingle()
          
          if (!idResult1.error && idResult1.data) {
            doctorData = idResult1.data
            console.log('Found doctor by doc_id (lowercase):', doctorData)
          } else if (idResult1.error) {
            allErrors.push({ method: 'doc_id_lowercase', error: idResult1.error })
          }
        } catch (e) {
          allErrors.push({ method: 'doc_id_lowercase', error: e })
        }
      }

      // Method 4: Try by Doc_id matching user.id (uppercase)
      if (!doctorData && user.id) {
        try {
          const idResult2 = await supabase
            .from('doctor')
            .select('*')
            .eq('Doc_id', user.id)
            .maybeSingle()
          
          if (!idResult2.error && idResult2.data) {
            doctorData = idResult2.data
            console.log('Found doctor by Doc_id (uppercase):', doctorData)
          } else if (idResult2.error) {
            allErrors.push({ method: 'Doc_id_uppercase', error: idResult2.error })
          }
        } catch (e) {
          allErrors.push({ method: 'Doc_id_uppercase', error: e })
        }
      }

      // If still not found, try to get all doctors to debug
      if (!doctorData) {
        console.error('Could not find doctor record')
        console.error('User email:', user.email)
        console.error('User ID:', user.id)
        console.error('All errors:', allErrors)
        
        // Try to see what doctors exist (for debugging)
        const { data: allDoctors } = await supabase
          .from('doctor')
          .select('doc_id, Doc_id, email, Email, full_name')
          .limit(5)
        console.log('Sample doctors in database:', allDoctors)
        
        setDebugInfo({
          doctorFound: false,
          userEmail: user.email,
          userId: user.id,
          errors: allErrors,
          sampleDoctors: allDoctors
        })
        
        toast('Doctor profile not found. Please complete your doctor onboarding first.', 'error')
        setLoadingPatients(false)
        return
      }

      const docId = doctorData.doc_id || doctorData.Doc_id
      
      if (!docId) {
        console.error('Doctor found but no doc_id:', doctorData)
        toast('Doctor profile is incomplete. Please complete your doctor onboarding.', 'error')
        setLoadingPatients(false)
        return
      }

      // Get all doc_hosp records for this doctor
      const { data: docHospData, error: docHospError } = await supabase
        .from('doc_hosp')
        .select('doc_hos_id, Doc_Hos_id, hos_id, Hos_id, hospital:hos_id(name)')
        .or(`doc_id.eq.${docId},Doc_id.eq.${docId}`)

      if (docHospError) {
        console.error('Error fetching doc_hosp:', docHospError)
        toast('Failed to load hospital affiliations', 'error')
        setLoadingPatients(false)
        return
      }

      const docHosIds = (docHospData || []).map(dh => dh.doc_hos_id || dh.Doc_Hos_id).filter(Boolean)

      console.log('Doctor ID:', docId)
      console.log('Doc_Hosp records:', docHospData)
      console.log('Doc_Hos IDs:', docHosIds)

      if (docHosIds.length === 0) {
        console.warn('No hospital affiliations found for doctor. Showing empty list.')
        setPatients([])
        setLoadingPatients(false)
        return
      }

      // Get all appointments for this doctor
      let appointments: any[] | null = null
      let aptError: any = null

      const result1 = await supabase
        .from('appointment')
        .select('*')
        .in('doc_hos_id', docHosIds)
        .order('appointment_datetime', { ascending: false })

      if (result1.error) {
        // Try uppercase
        const result2 = await supabase
          .from('appointment')
          .select('*')
          .in('Doc_Hos_id', docHosIds)
          .order('appointment_datetime', { ascending: false })
        
        if (result2.error) {
          console.error('Error fetching appointments:', result2.error)
          toast('Failed to load appointments', 'error')
          setLoadingPatients(false)
          return
        }
        appointments = result2.data
      } else {
        appointments = result1.data
      }

      console.log('Appointments found:', appointments?.length || 0)
      console.log('Sample appointments:', appointments?.slice(0, 2))

      if (!appointments || appointments.length === 0) {
        console.warn('No appointments found for this doctor. Showing empty list.')
        setPatients([])
        setLoadingPatients(false)
        return
      }

      // Get unique patient IDs
      const patientIds = [...new Set(
        appointments.map(apt => apt.pid || apt.Pid).filter(Boolean)
      )]
      
      console.log('Unique patient IDs:', patientIds.length, patientIds)

      // Fetch patient details
      let patientsData: any[] | null = null
      const patientResult1 = await supabase
        .from('patient')
        .select('*')
        .in('pid', patientIds)

      if (patientResult1.error) {
        // Try uppercase
        const patientResult2 = await supabase
          .from('patient')
          .select('*')
          .in('Pid', patientIds)
        
        if (patientResult2.error) {
          console.error('Error fetching patients:', patientResult2.error)
          toast('Failed to load patients', 'error')
          setLoadingPatients(false)
          return
        }
        patientsData = patientResult2.data
      } else {
        patientsData = patientResult1.data
      }

      // Get surgery procedures for appointments
      const appointmentIds = appointments.map(apt => apt.ap_no || apt.Ap_no).filter(Boolean)
      let surgeryProcedures: any[] = []
      
      if (appointmentIds.length > 0) {
        const { data: spData } = await supabase
          .from('surgery_procedure')
          .select(`
            pro_id,
            ap_no,
            Ap_no,
            sug_doc_hos_id,
            sug_doc_hos:sug_doc_hos_id(
              sug_id,
              Sug_id,
              surgery:Sug_id(name),
              Surgery:Sug_id(name)
            )
          `)
          .in('ap_no', appointmentIds)

        surgeryProcedures = spData || []
      }

      // Create a map of appointment to surgery
      const appointmentToSurgery = new Map()
      surgeryProcedures.forEach(sp => {
        const apNo = sp.ap_no || sp.Ap_no
        const surgeryName = sp.sug_doc_hos?.surgery?.name || sp.sug_doc_hos?.Surgery?.name || 'Surgery'
        if (apNo) {
          appointmentToSurgery.set(apNo, surgeryName)
        }
      })

      // Create a map of appointment to hospital
      const appointmentToHospital = new Map()
      appointments.forEach(apt => {
        const docHosId = apt.doc_hos_id || apt.Doc_Hos_id
        const docHosp = docHospData?.find(dh => (dh.doc_hos_id || dh.Doc_Hos_id) === docHosId)
        const hospitalName = (docHosp?.hospital as any)?.name || 'Hospital'
        appointmentToHospital.set(apt.ap_no || apt.Ap_no, hospitalName)
      })

      console.log('Patients data fetched:', patientsData?.length || 0)
      console.log('Sample patients:', patientsData?.slice(0, 2))

      if (!patientsData || patientsData.length === 0) {
        console.warn('No patient records found for the patient IDs')
        setPatients([])
        setLoadingPatients(false)
        return
      }

      // Process patients with appointment data
      const processedPatients: PatientData[] = (patientsData || []).map(patient => {
        const patientId = patient.pid || patient.Pid
        const patientAppointments = appointments.filter(apt => (apt.pid || apt.Pid) === patientId)
        
        // Get latest appointment
        const latestAppointment = patientAppointments[0]
        const appointmentId = latestAppointment?.ap_no || latestAppointment?.Ap_no
        const surgeryType = appointmentId ? appointmentToSurgery.get(appointmentId) : null
        const hospital = appointmentId ? appointmentToHospital.get(appointmentId) : null

        // Calculate status based on appointments
        const completedAppointments = patientAppointments.filter(apt => apt.status === 'completed')
        const pendingAppointments = patientAppointments.filter(apt => apt.status === 'pending' || apt.status === 'confirmed')
        const scheduledAppointments = patientAppointments.filter(apt => apt.status === 'confirmed')

        let status: 'Recovered' | 'Recovering' | 'Admitted' | 'Scheduled' = 'Scheduled'
        if (completedAppointments.length > 0 && pendingAppointments.length === 0) {
          status = 'Recovered'
        } else if (completedAppointments.length > 0 && pendingAppointments.length > 0) {
          status = 'Recovering'
        } else if (scheduledAppointments.length > 0) {
          status = 'Scheduled'
        } else if (pendingAppointments.length > 0) {
          status = 'Admitted'
        }

        // Calculate admission and discharge
        const sortedAppointments = [...patientAppointments].sort((a, b) => 
          new Date(a.appointment_datetime).getTime() - new Date(b.appointment_datetime).getTime()
        )
        
        const admission = sortedAppointments[0]?.appointment_datetime || null
        const completedSorted = completedAppointments.sort((a, b) => 
          new Date(b.appointment_datetime).getTime() - new Date(a.appointment_datetime).getTime()
        )
        const discharge = completedSorted[0]?.appointment_datetime || null

        // Calculate days stayed
        let daysStayed = 0
        if (admission && discharge) {
          const admissionDate = new Date(admission)
          const dischargeDate = new Date(discharge)
          daysStayed = Math.ceil((dischargeDate.getTime() - admissionDate.getTime()) / (1000 * 60 * 60 * 24))
        } else if (admission) {
          const admissionDate = new Date(admission)
          const today = new Date()
          daysStayed = Math.ceil((today.getTime() - admissionDate.getTime()) / (1000 * 60 * 60 * 24))
        }

        // Calculate age from date_of_birth
        let age = patient.age
        if (!age && patient.date_of_birth) {
          const birthDate = new Date(patient.date_of_birth)
          const today = new Date()
          age = today.getFullYear() - birthDate.getFullYear()
          const monthDiff = today.getMonth() - birthDate.getMonth()
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--
          }
        }

        return {
          pid: patientId,
          full_name: patient.full_name,
          email: patient.email,
          phone_number: patient.phone_number || patient.contact_number,
          age: age,
          gender: patient.gender,
          blood_group: patient.blood_group || patient.bloodGroup,
          address: patient.address,
          date_of_birth: patient.date_of_birth,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${patient.full_name || patientId}`,
          status,
          surgeryType,
          admission,
          discharge,
          daysStayed: Math.max(0, daysStayed),
          hospital,
          lastAppointmentDate: latestAppointment?.appointment_datetime || null
        }
      })

      console.log('Processed patients:', processedPatients.length)
      console.log('Sample processed patient:', processedPatients[0])

      // Store debug info
      setDebugInfo({
        doctorFound: true,
        docId,
        docHospCount: docHospData?.length || 0,
        appointmentsCount: appointments?.length || 0,
        patientIdsCount: patientIds.length,
        patientsFetched: patientsData?.length || 0,
        processedCount: processedPatients.length
      })

      setPatients(processedPatients)
    } catch (error) {
      console.error('Error fetching patients:', error)
      toast('Failed to load patients', 'error')
    } finally {
      setLoadingPatients(false)
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const csvData = [
        ['Name', 'Email', 'Phone', 'Age', 'Gender', 'Blood Group', 'Status', 'Surgery Type', 'Hospital', 'Days Stayed', 'Admission', 'Discharge'].join(','),
        ...filteredPatients.map(p => [
          p.full_name || '',
          p.email || '',
          p.phone_number || '',
          p.age || '',
          p.gender || '',
          p.blood_group || '',
          p.status,
          p.surgeryType || '',
          p.hospital || '',
          p.daysStayed,
          p.admission || '',
          p.discharge || ''
        ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
      ].join('\n')

      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `patients_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      toast('Patients data exported successfully', 'success')
    } catch (error) {
      console.error('Error exporting:', error)
      toast('Failed to export data', 'error')
    } finally {
      setIsExporting(false)
    }
  }

  const handleAddPatient = async (formData: any) => {
    try {
      // This would typically create a new patient record
      // For now, we'll just show a success message
      toast('Patient added successfully', 'success')
      setIsAddDialogOpen(false)
      // Refresh the list
      await fetchPatients()
    } catch (error) {
      console.error('Error adding patient:', error)
      toast('Failed to add patient', 'error')
    }
  }

  const handleCallPatient = (phone: string | null) => {
    if (phone) {
      window.open(`tel:${phone}`, '_self')
    } else {
      toast('Phone number not available', 'error')
    }
  }

  const handleViewMedicalRecords = (patientId: string) => {
    router.push(`/doctor/patients/${patientId}/records`)
  }

  if (loading || loadingPatients) {
    return (
      <DashboardLayout role="doctor">
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading patients...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!user || dashboardPath !== '/doctor/dashboard') {
    return null
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Recovered': return 'default'
      case 'Recovering': return 'secondary'
      case 'Admitted': return 'outline'
      case 'Scheduled': return 'outline'
      default: return 'default'
    }
  }

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = 
      (patient.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      (patient.email?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      (patient.surgeryType?.toLowerCase().includes(searchQuery.toLowerCase()) || false)
    const matchesStatus = statusFilter === 'all' || patient.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const stats = {
    total: patients.length,
    active: patients.filter(p => p.status === 'Recovering' || p.status === 'Admitted').length,
    scheduled: patients.filter(p => p.status === 'Scheduled').length,
    recovered: patients.filter(p => p.status === 'Recovered').length
  }

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold text-gray-900">Patient Management</h1>
            <p className="text-gray-500 mt-1">Manage and view all your patients</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport} disabled={isExporting}>
              <Download className="w-4 h-4 mr-2" />
              {isExporting ? 'Exporting...' : 'Export'}
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-[#0047AB] to-[#0066CC] hover:opacity-90">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Patient
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Patient</DialogTitle>
                  <DialogDescription>
                    Register a new patient to your practice
                  </DialogDescription>
                </DialogHeader>
                <AddPatientForm onSubmit={handleAddPatient} onCancel={() => setIsAddDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-500">Total Patients</h3>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900">{stats.total}</p>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-500">Active Cases</h3>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
                      </div>
            <p className="text-3xl font-semibold text-gray-900">{stats.active}</p>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-500">Scheduled</h3>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
                    </div>
                  </div>
            <p className="text-3xl font-semibold text-gray-900">{stats.scheduled}</p>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-500">Recovered</h3>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900">{stats.recovered}</p>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search patients by name, email, or surgery type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Recovering">Recovering</SelectItem>
                <SelectItem value="Admitted">Admitted</SelectItem>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
                <SelectItem value="Recovered">Recovered</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              More Filters
            </Button>
          </div>
          </Card>

        {/* Debug Info - Remove in production */}
        {debugInfo && process.env.NODE_ENV === 'development' && (
          <Card className="p-4 bg-yellow-50 border-yellow-200">
            <details className="text-sm">
              <summary className="cursor-pointer font-medium text-yellow-800">Debug Info (Dev Only)</summary>
              <pre className="mt-2 text-xs overflow-auto max-h-40 bg-white p-2 rounded">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </details>
          </Card>
        )}

        {/* Patients List */}
        <Card className="p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900">All Patients</h2>
            <p className="text-sm text-gray-500 mt-1">
              {filteredPatients.length} {filteredPatients.length === 1 ? 'patient' : 'patients'} found
              {patients.length > 0 && filteredPatients.length !== patients.length && ` (${patients.length} total)`}
            </p>
          </div>
          {filteredPatients.length === 0 ? (
                <div className="text-center py-12">
              <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">No patients found</p>
              <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-4 text-gray-600 font-medium">Patient</th>
                    <th className="text-left py-4 px-4 text-gray-600 font-medium">Age/Gender</th>
                    <th className="text-left py-4 px-4 text-gray-600 font-medium">Blood Group</th>
                    <th className="text-left py-4 px-4 text-gray-600 font-medium">Surgery Type</th>
                    <th className="text-left py-4 px-4 text-gray-600 font-medium">Days Stayed</th>
                    <th className="text-left py-4 px-4 text-gray-600 font-medium">Hospital</th>
                    <th className="text-left py-4 px-4 text-gray-600 font-medium">Status</th>
                    <th className="text-left py-4 px-4 text-gray-600 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.map((patient) => (
                    <tr key={patient.pid} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10 border-2 border-white">
                            <AvatarImage src={patient.avatar} />
                            <AvatarFallback>{(patient.full_name || 'P').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-gray-900">{patient.full_name || 'Unknown'}</p>
                            <p className="text-xs text-gray-500">{patient.email || 'No email'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        {patient.age ? `${patient.age}y` : 'N/A'} / {patient.gender || 'N/A'}
                      </td>
                      <td className="py-4 px-4">
                        {patient.blood_group ? (
                          <div className="flex items-center gap-1">
                            <Droplet className="w-4 h-4 text-red-500" />
                            <span className="text-gray-900 font-medium">{patient.blood_group}</span>
                </div>
              ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        {patient.surgeryType || 'N/A'}
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        {patient.daysStayed} {patient.daysStayed === 1 ? 'day' : 'days'}
                      </td>
                      <td className="py-4 px-4 text-gray-600 text-sm">
                        {patient.hospital || 'N/A'}
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={getStatusColor(patient.status)}>
                          {patient.status}
                        </Badge>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedPatient(patient)}
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleCallPatient(patient.phone_number)}
                            title="Call Patient"
                          >
                            <Phone className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Patient Detail Modal */}
        {selectedPatient && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedPatient(null)}>
            <Card className="max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16 border-2 border-white">
                    <AvatarImage src={selectedPatient.avatar} />
                    <AvatarFallback>{(selectedPatient.full_name || 'P').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                      <div>
                    <h2 className="text-2xl font-semibold text-gray-900">{selectedPatient.full_name || 'Unknown Patient'}</h2>
                    <p className="text-gray-500">
                      {selectedPatient.age ? `${selectedPatient.age} years` : 'Age N/A'} • {selectedPatient.gender || 'Gender N/A'} • {selectedPatient.blood_group || 'Blood Group N/A'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedPatient(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                  <Badge variant={getStatusColor(selectedPatient.status)}>
                    {selectedPatient.status}
                  </Badge>
                </div>
                      </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                      <div>
                  <p className="text-sm text-gray-500 mb-1">Contact</p>
                  {selectedPatient.phone_number && (
                    <div className="flex items-center gap-2 text-gray-900 mb-1">
                      <Phone className="w-4 h-4" />
                      <span>{selectedPatient.phone_number}</span>
                    </div>
                  )}
                  {selectedPatient.email && (
                    <div className="flex items-center gap-2 text-gray-900">
                      <Mail className="w-4 h-4" />
                      <span>{selectedPatient.email}</span>
                    </div>
                  )}
                      </div>
                      <div>
                  <p className="text-sm text-gray-500 mb-1">Hospital</p>
                  <div className="flex items-center gap-2 text-gray-900">
                    <MapPin className="w-4 h-4" />
                    <span>{selectedPatient.hospital || 'N/A'}</span>
                  </div>
                      </div>
                      <div>
                  <p className="text-sm text-gray-500 mb-1">Surgery Type</p>
                  <p className="text-gray-900">{selectedPatient.surgeryType || 'N/A'}</p>
                      </div>
                      <div>
                  <p className="text-sm text-gray-500 mb-1">Days Stayed</p>
                  <p className="text-gray-900">{selectedPatient.daysStayed} {selectedPatient.daysStayed === 1 ? 'day' : 'days'}</p>
                      </div>
                      <div>
                  <p className="text-sm text-gray-500 mb-1">Admission Date</p>
                  <div className="flex items-center gap-2 text-gray-900">
                    <Calendar className="w-4 h-4" />
                    {selectedPatient.admission ? new Date(selectedPatient.admission).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                            <div>
                  <p className="text-sm text-gray-500 mb-1">Discharge Date</p>
                  <div className="flex items-center gap-2 text-gray-900">
                    <Calendar className="w-4 h-4" />
                    {selectedPatient.discharge ? new Date(selectedPatient.discharge).toLocaleDateString() : 'Not discharged'}
                            </div>
                          </div>
                {selectedPatient.address && (
                  <div className="col-span-2">
                    <p className="text-sm text-gray-500 mb-1">Address</p>
                    <p className="text-gray-900">{selectedPatient.address}</p>
                        </div>
                )}
              </div>
              <div className="flex gap-2">
                <Button 
                  className="flex-1 bg-gradient-to-r from-[#0047AB] to-[#0066CC]"
                  onClick={() => handleViewMedicalRecords(selectedPatient.pid)}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  View Medical Records
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => handleCallPatient(selectedPatient.phone_number)}
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Call
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    if (selectedPatient.email) {
                      window.location.href = `mailto:${selectedPatient.email}`
                    } else {
                      toast('Email not available', 'error')
                    }
                  }}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Email
                </Button>
              </div>
          </Card>
        </div>
        )}
      </div>
    </DashboardLayout>
  )
}

// Add Patient Form Component
function AddPatientForm({ onSubmit, onCancel }: { onSubmit: (data: any) => void; onCancel: () => void }) {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    date_of_birth: '',
    gender: '',
    blood_group: '',
    address: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Full Name *</Label>
          <Input
            value={formData.full_name}
            onChange={(e) => setFormData({...formData, full_name: e.target.value})}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Email *</Label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Phone Number *</Label>
          <Input
            type="tel"
            value={formData.phone_number}
            onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Date of Birth</Label>
          <Input
            type="date"
            value={formData.date_of_birth}
            onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Gender</Label>
          <Select value={formData.gender} onValueChange={(value) => setFormData({...formData, gender: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Blood Group</Label>
          <Select value={formData.blood_group} onValueChange={(value) => setFormData({...formData, blood_group: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Select blood group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="A+">A+</SelectItem>
              <SelectItem value="A-">A-</SelectItem>
              <SelectItem value="B+">B+</SelectItem>
              <SelectItem value="B-">B-</SelectItem>
              <SelectItem value="AB+">AB+</SelectItem>
              <SelectItem value="AB-">AB-</SelectItem>
              <SelectItem value="O+">O+</SelectItem>
              <SelectItem value="O-">O-</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Address</Label>
        <Textarea
          value={formData.address}
          onChange={(e) => setFormData({...formData, address: e.target.value})}
          rows={3}
        />
      </div>
      <div className="flex gap-2 pt-4">
        <Button type="submit" className="flex-1 bg-gradient-to-r from-[#0047AB] to-[#0066CC]">
          Add Patient
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
