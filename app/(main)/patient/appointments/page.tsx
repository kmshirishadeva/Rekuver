'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { 
  Calendar, 
  Video, 
  MapPin, 
  Phone, 
  Clock, 
  Plus, 
  Filter, 
  Search, 
  Loader2,
  X,
  Mail,
  Edit,
  Trash2,
  Eye,
  ChevronDown,
  CheckCircle,
  Star
} from 'lucide-react'
import {
  getPatientAppointments,
  getAppointmentStats,
  cancelAppointment,
  rescheduleAppointment,
  markAppointmentDone,
  getAppointmentReview,
  type Appointment
} from '@/lib/patient-appointments'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { toast } from '@/lib/sonner'
import { supabase } from '@/lib/supabase/client'
import { AppointmentBookingModal } from '@/components/AppointmentBookingModal'

export default function AppointmentsPage() {
  const { user, loading: authLoading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ upcoming: 0, completed: 0, total: 0 })
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showFilters, setShowFilters] = useState(false)
  
  // Modal states
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false)
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [contactModalOpen, setContactModalOpen] = useState(false)
  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  const [rebookModalOpen, setRebookModalOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [rebookAppointment, setRebookAppointment] = useState<Appointment | null>(null)
  
  // Reschedule form state
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleTime, setRescheduleTime] = useState('')
  const [rescheduleLoading, setRescheduleLoading] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)
  const [markDoneLoading, setMarkDoneLoading] = useState(false)
  
  // Review form state
  const [rating, setRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)

  useEffect(() => {
    if (!authLoading && (!user || dashboardPath !== '/patient/dashboard')) {
      router.replace('/')
    }
  }, [user, authLoading, dashboardPath, router])

  const fetchAppointments = async () => {
    if (!user?.id) return

    setLoading(true)
    const { data, error } = await getPatientAppointments(user.id)
    if (error) {
      console.error('Error fetching appointments:', error)
      toast('Failed to load appointments', 'error')
    } else if (data) {
      // Log first appointment to debug doctor and hospital data
      if (data.length > 0) {
        const firstApt = data[0]
        console.log('First appointment debug:', {
          appointmentId: firstApt.ap_no || firstApt.Ap_no,
          hasDocHosp: !!firstApt.doc_hosp,
          docHosp: firstApt.doc_hosp,
          doctor: firstApt.doc_hosp?.doctor,
          hospital: firstApt.doc_hosp?.hospital,
          doctorName: getDoctorName(firstApt),
          specialization: getSpecialization(firstApt),
          hospitalName: getHospitalName(firstApt),
          hospitalAddress: getHospitalAddress(firstApt)
        })
      }

      // Fetch reviews for completed appointments
      const appointmentsWithReviews = await Promise.all(
        data.map(async (apt) => {
          if (apt.status === 'completed') {
            const appointmentId = apt.ap_no || apt.Ap_no || ''
            if (appointmentId) {
              const { review } = await getAppointmentReview(appointmentId)
              return { ...apt, review: review || undefined }
            }
          }
          return apt
        })
      )
      setAppointments(appointmentsWithReviews)
      setFilteredAppointments(appointmentsWithReviews)
    }

    const statsData = await getAppointmentStats(user.id)
    if (statsData) {
      setStats(statsData)
    }

    setLoading(false)
  }

  useEffect(() => {
    if (user?.id) {
      fetchAppointments()
    }
  }, [user?.id])

  // Filter and sort appointments based on search and filters
  useEffect(() => {
    let filtered = [...appointments]

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(apt => {
        const doctorName = getDoctorName(apt).toLowerCase()
        const specialization = getSpecialization(apt).toLowerCase()
        const hospitalName = getHospitalName(apt).toLowerCase()
        return doctorName.includes(query) || 
               specialization.includes(query) || 
               hospitalName.includes(query)
      })
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(apt => apt.status === statusFilter)
    }

    // Sort appointments: upcoming ascending (earliest first), past descending (most recent first)
    const now = new Date()
    const upcoming = filtered.filter(
      apt => apt.status !== 'completed' && 
             apt.status !== 'cancelled' && 
             new Date(apt.appointment_datetime) >= now
    ).sort((a, b) => 
      new Date(a.appointment_datetime).getTime() - new Date(b.appointment_datetime).getTime()
    )

    const past = filtered.filter(
      apt => apt.status === 'completed' || 
             apt.status === 'cancelled' || 
             new Date(apt.appointment_datetime) < now
    ).sort((a, b) => 
      new Date(b.appointment_datetime).getTime() - new Date(a.appointment_datetime).getTime()
    )

    setFilteredAppointments([...upcoming, ...past])
  }, [searchQuery, statusFilter, appointments])

  // Refresh appointments when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && user?.id) {
        fetchAppointments()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [user?.id])

  const formatAppointmentDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy')
    } catch {
      return dateString
    }
  }

  const formatAppointmentTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'h:mm a')
    } catch {
      return dateString
    }
  }

  const formatFullDateTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'EEEE, MMMM d, yyyy at h:mm a')
    } catch {
      return dateString
    }
  }

  const getDoctorName = (appointment: Appointment) => {
    // Try multiple paths to get doctor name
    const doctor = appointment.doc_hosp?.doctor
    if (doctor) {
      // Try different possible field names
      const name = doctor.full_name || (doctor as any).fullName || (doctor as any).name || (doctor as any).Name
      if (name) {
        return name
      }
    }
    // Log for debugging
    console.warn('Doctor name not found for appointment:', appointment.ap_no || appointment.Ap_no, 'doctor data:', doctor)
    return 'Doctor'
  }

  const getSpecialization = (appointment: Appointment) => {
    // Try multiple paths to get specialization
    const doctor = appointment.doc_hosp?.doctor
    if (doctor) {
      // Try different possible field names
      const spec = doctor.specialization || (doctor as any).Specialization || (doctor as any).speciality || (doctor as any).Speciality
      if (spec) {
        return spec
      }
    }
    // Log for debugging
    console.warn('Specialization not found for appointment:', appointment.ap_no || appointment.Ap_no, 'doctor data:', doctor)
    return 'General Practice'
  }

  const getHospitalName = (appointment: Appointment) => {
    const hospital = appointment.doc_hosp?.hospital
    if (hospital?.name) {
      return hospital.name
    }
    return 'PiHealth Hospital'
  }

  const getHospitalAddress = (appointment: Appointment) => {
    const hospital = appointment.doc_hosp?.hospital
    const address = hospital?.address || hospital?.Address
    const city = hospital?.city
    if (address && city) {
      return `${address}, ${city}`
    } else if (address) {
      return address
    } else if (city) {
      return city
    }
    return 'Address not available'
  }

  const getAppointmentId = (appointment: Appointment) => {
    return appointment.ap_no || appointment.Ap_no || ''
  }

  const getDoctorId = (appointment: Appointment) => {
    return appointment.doc_hosp?.doc_id || appointment.doc_hosp?.Doc_id || ''
  }

  const handleCancel = async () => {
    if (!selectedAppointment || !user?.id) return

    setCancelLoading(true)
    const appointmentId = getAppointmentId(selectedAppointment)
    const result = await cancelAppointment(appointmentId, user.id)

    if (result.success) {
      toast('Appointment cancelled successfully', 'success')
      setCancelModalOpen(false)
      setSelectedAppointment(null)
      await fetchAppointments()
    } else {
      toast(result.error || 'Failed to cancel appointment', 'error')
    }

    setCancelLoading(false)
  }

  const handleReschedule = async () => {
    if (!selectedAppointment || !user?.id || !rescheduleDate || !rescheduleTime) {
      toast('Please select both date and time', 'error')
      return
    }

    setRescheduleLoading(true)
    const appointmentId = getAppointmentId(selectedAppointment)
    const newDatetime = new Date(`${rescheduleDate}T${rescheduleTime}`).toISOString()

    const result = await rescheduleAppointment(appointmentId, user.id, newDatetime)

    if (result.success) {
      toast('Appointment rescheduled successfully', 'success')
      setRescheduleModalOpen(false)
      setSelectedAppointment(null)
      setRescheduleDate('')
      setRescheduleTime('')
      await fetchAppointments()
    } else {
      toast(result.error || 'Failed to reschedule appointment', 'error')
    }

    setRescheduleLoading(false)
  }

  const handleContact = async (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setContactModalOpen(true)
  }

  const openCancelModal = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setCancelModalOpen(true)
  }

  const openRescheduleModal = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    // Pre-fill with current appointment date/time
    const aptDate = new Date(appointment.appointment_datetime)
    setRescheduleDate(aptDate.toISOString().split('T')[0])
    setRescheduleTime(aptDate.toTimeString().slice(0, 5))
    setRescheduleModalOpen(true)
  }

  const openDetailsModal = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setDetailsModalOpen(true)
  }

  const handleRebook = (appointment: Appointment) => {
    setRebookAppointment(appointment)
    setRebookModalOpen(true)
  }

  const handleMarkAsDone = async () => {
    if (!selectedAppointment || !user?.id) return

    setMarkDoneLoading(true)
    const appointmentId = getAppointmentId(selectedAppointment)
    const result = await markAppointmentDone(appointmentId, user.id)

    if (result.success) {
      toast('Appointment marked as completed', 'success')
      await fetchAppointments()
      // Open review modal after marking as done
      setReviewModalOpen(true)
    } else {
      toast(result.error || 'Failed to mark appointment as done', 'error')
      setMarkDoneLoading(false)
    }
  }

  const handleSubmitReview = async () => {
    if (!selectedAppointment || !user?.id || rating === 0) {
      toast('Please provide a rating', 'error')
      return
    }

    setReviewLoading(true)
    
    try {
      const appointmentId = getAppointmentId(selectedAppointment)
      
      // Validate appointment_id is UUID
      if (!appointmentId) {
        toast('Appointment ID not found', 'error')
        setReviewLoading(false)
        return
      }

      const reviewData = {
        appointment_id: appointmentId, // UUID from appointment.ap_no
        rating: rating,
        review_text: reviewText || null,
        updated_at: new Date().toISOString()
      }

      // Check if review already exists
      const { data: existingReview } = await supabase
        .from('doctor_reviews')
        .select('id')
        .eq('appointment_id', appointmentId)
        .maybeSingle()

      let error
      if (existingReview) {
        // Update existing review
        const { error: updateError } = await supabase
          .from('doctor_reviews')
          .update(reviewData)
          .eq('id', existingReview.id)
        error = updateError
      } else {
        // Insert new review
        const { error: insertError } = await supabase
          .from('doctor_reviews')
          .insert({
            ...reviewData,
            created_at: new Date().toISOString()
          })
        error = insertError
      }

      if (error) {
        // If table doesn't exist, show helpful message
        if (error.message?.includes('does not exist') || error.message?.includes('relation')) {
          console.log('Reviews table not found. Please run migration 034_create_doctor_reviews_table.sql')
          toast('Reviews feature not available. Please contact support.', 'error')
        } else {
          throw error
        }
      } else {
        toast(existingReview ? 'Review updated successfully!' : 'Thank you for your feedback!', 'success')
      }

      setReviewModalOpen(false)
      setSelectedAppointment(null)
      setRating(0)
      setReviewText('')
      await fetchAppointments()
    } catch (error: any) {
      console.error('Error submitting review:', error)
      toast(error.message || 'Failed to submit review', 'error')
    }

    setReviewLoading(false)
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[#0047AB] mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/patient/dashboard') {
    return null
  }

  const now = new Date()
  // Already sorted in useEffect, just separate them
  const upcomingAppointments = filteredAppointments.filter(
    (apt) =>
      apt.status !== 'completed' &&
      apt.status !== 'cancelled' &&
      new Date(apt.appointment_datetime) >= now
  )

  const pastAppointments = filteredAppointments.filter(
    (apt) =>
      apt.status === 'completed' ||
      apt.status === 'cancelled' ||
      new Date(apt.appointment_datetime) < now
  )

  // Get minimum date for reschedule (today)
  const today = new Date().toISOString().split('T')[0]
  const minTime = rescheduleDate === today
    ? `${String(new Date().getHours() + 1).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`
    : '00:00'

  return (
    <DashboardLayout role="patient">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-gray-900 mb-2 font-bold text-2xl">Appointments</h1>
            <p className="text-gray-600">Manage all your doctor appointments</p>
          </div>
          <Button
            onClick={() => router.push('/doctors')}
            className="flex items-center gap-2 bg-[#0047AB] text-white px-5 py-3 rounded-xl hover:bg-[#003380] transition-colors shadow-md font-medium"
          >
            <Plus className="w-5 h-5" />
            Book Appointment
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#E6F0FF] flex items-center justify-center">
                <Calendar className="w-6 h-6 text-[#0047AB]" />
              </div>
              <span className="text-2xl text-gray-900 font-bold">{stats.upcoming}</span>
            </div>
            <p className="text-sm text-gray-600">Upcoming</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#D1FAE5] flex items-center justify-center">
                <Video className="w-6 h-6 text-[#10B981]" />
              </div>
              <span className="text-2xl text-gray-900 font-bold">{stats.completed}</span>
            </div>
            <p className="text-sm text-gray-600">Completed</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#FEF3C7] flex items-center justify-center">
                <Clock className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <span className="text-2xl text-gray-900 font-bold">{stats.total}</span>
            </div>
            <p className="text-sm text-gray-600">Total Appointments</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by doctor name, specialization, or hospital..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
              />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors font-medium"
            >
              <Filter className="w-5 h-5 text-gray-600" />
              Filter
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>
          
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <Label htmlFor="status-filter" className="text-sm font-medium text-gray-700 mb-2 block">
                Filter by Status
              </Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-gray-900 mb-4 font-semibold text-xl">Upcoming Appointments</h2>
            <div className="space-y-4">
              {upcomingAppointments.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {searchQuery || statusFilter !== 'all' ? 'No appointments match your filters' : 'No upcoming appointments'}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {searchQuery || statusFilter !== 'all' 
                      ? 'Try adjusting your search or filters' 
                      : 'Book an appointment to get started'}
                  </p>
                  {(!searchQuery && statusFilter === 'all') && (
                    <Button
                      onClick={() => router.push('/doctors')}
                      className="bg-[#0047AB] hover:bg-[#003380] text-white"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Book Appointment
                    </Button>
                  )}
                </div>
              ) : (
                upcomingAppointments.map((appointment) => {
                  const doctorName = getDoctorName(appointment)
                  const specialization = getSpecialization(appointment)
                  const hospitalName = getHospitalName(appointment)
                  const appointmentDate = formatAppointmentDate(appointment.appointment_datetime)
                  const appointmentTime = formatAppointmentTime(appointment.appointment_datetime)

                return (
                  <div
                      key={getAppointmentId(appointment)}
                      onClick={() => openDetailsModal(appointment)}
                      className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-200 group cursor-pointer"
                  >
                    <div className="flex gap-4">
                      <div className="relative flex-shrink-0">
                          <div className="w-20 h-20 rounded-xl bg-[#E6F0FF] flex items-center justify-center">
                            <Calendar className="w-10 h-10 text-[#0047AB]" />
                          </div>
                          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg flex items-center justify-center shadow-md bg-[#10B981]">
                            <MapPin className="w-4 h-4 text-white" />
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                              <h3 className="text-gray-900 mb-1 font-semibold text-lg">{doctorName}</h3>
                              <p className="text-sm text-gray-600 font-medium">{specialization}</p>
                          </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {appointment.status}
                            </span>
                        </div>

                        <div className="space-y-2 mb-4">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin className="w-4 h-4 text-[#0047AB]" />
                              <span>{hospitalName}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4 text-[#0047AB]" />
                                <span>{appointmentDate}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Clock className="w-4 h-4 text-[#0047AB]" />
                                <span>{appointmentTime}</span>
                            </div>
                          </div>
                            {appointment.notes && (
                              <p className="text-sm text-gray-500 italic">{appointment.notes}</p>
                            )}
                        </div>

                          <div className="flex gap-3 flex-wrap" onClick={(e) => e.stopPropagation()}>
                            <button 
                              onClick={() => handleContact(appointment)}
                              className="flex-1 bg-[#0047AB] text-white px-4 py-2.5 rounded-xl hover:bg-[#003380] transition-colors flex items-center justify-center gap-2 shadow-sm font-medium min-w-[120px]"
                            >
                              <Phone className="w-4 h-4" />
                              Contact
                            </button>
                            {/* Show Mark as Done for any pending/confirmed appointment (can mark early) */}
                            {appointment.status !== 'completed' && 
                             appointment.status !== 'cancelled' && (
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setSelectedAppointment(appointment)
                                  handleMarkAsDone()
                                }}
                                disabled={markDoneLoading}
                                className="px-4 py-2.5 rounded-xl bg-green-600 text-white hover:bg-green-700 transition-colors text-sm font-medium flex items-center gap-2"
                              >
                                {markDoneLoading ? (
                                  <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Marking...
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle className="w-4 h-4" />
                                    Mark as Done
                                  </>
                                )}
                            </button>
                          )}
                            {/* Show Reschedule and Cancel only if not completed */}
                            {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
                              <>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    openRescheduleModal(appointment)
                                  }}
                                  className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors text-sm text-gray-700 font-medium flex items-center gap-2"
                                >
                                  <Edit className="w-4 h-4" />
                            Reschedule
                          </button>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    openCancelModal(appointment)
                                  }}
                                  className="px-4 py-2.5 rounded-xl border border-red-200 hover:bg-red-50 hover:border-red-300 transition-colors text-sm text-red-700 font-medium flex items-center gap-2"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Cancel
                                </button>
                              </>
                            )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
                })
              )}
            </div>
          </div>

          <div>
            <h2 className="text-gray-900 mb-4 font-semibold text-xl">Past Appointments</h2>
            <div className="space-y-4">
              {pastAppointments.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 shadow-sm">
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">
                    {searchQuery || statusFilter !== 'all' ? 'No past appointments match your filters' : 'No past appointments'}
                  </p>
                </div>
              ) : (
                pastAppointments.map((appointment) => {
                  const doctorName = getDoctorName(appointment)
                  const specialization = getSpecialization(appointment)
                  const hospitalName = getHospitalName(appointment)
                  const appointmentDate = formatAppointmentDate(appointment.appointment_datetime)
                  const appointmentTime = formatAppointmentTime(appointment.appointment_datetime)

                  return (
                    <div
                      key={getAppointmentId(appointment)}
                      onClick={() => openDetailsModal(appointment)}
                      className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center">
                      <Calendar className="w-7 h-7 text-gray-400" />
                    </div>
                    <div className="flex-1">
                          <h3 className="text-base text-gray-900 mb-1 font-semibold">{doctorName}</h3>
                          <p className="text-sm text-gray-600">{specialization} • {hospitalName}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                            <span>{appointmentDate}</span>
                        <span>•</span>
                            <span>{appointmentTime}</span>
                        <span>•</span>
                            <span className={`px-2 py-0.5 rounded ${
                              appointment.status === 'completed' ? 'bg-green-100 text-green-800' :
                              appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {appointment.status}
                            </span>
                            {appointment.status === 'completed' && appointment.review && (
                              <>
                        <span>•</span>
                                <span className="flex items-center gap-1 text-yellow-600">
                                  <Star className="w-3 h-3 fill-current" />
                                  <span>Reviewed</span>
                                </span>
                              </>
                            )}
                      </div>
                    </div>
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                          <button 
                            onClick={() => openDetailsModal(appointment)}
                            className="px-4 py-2 rounded-lg bg-[#E6F0FF] text-[#0047AB] text-sm hover:bg-[#A7D8FF] transition-colors font-medium flex items-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                        View Details
                      </button>
                          {appointment.status === 'completed' && (
                            <>
                              {appointment.review ? (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setSelectedAppointment(appointment)
                                    setRating(appointment.review!.rating)
                                    setReviewText(appointment.review!.review_text || '')
                                    setReviewModalOpen(true)
                                  }}
                                  className="px-4 py-2 rounded-lg bg-yellow-100 text-yellow-800 text-sm hover:bg-yellow-200 transition-colors font-medium flex items-center gap-2"
                                >
                                  <Star className="w-4 h-4 fill-current" />
                                  View/Edit Review
                                </button>
                              ) : (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setSelectedAppointment(appointment)
                                    setRating(0)
                                    setReviewText('')
                                    setReviewModalOpen(true)
                                  }}
                                  className="px-4 py-2 rounded-lg bg-green-100 text-green-800 text-sm hover:bg-green-200 transition-colors font-medium flex items-center gap-2"
                                >
                                  <Star className="w-4 h-4" />
                                  Add Review
                                </button>
                              )}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleRebook(appointment)
                                }}
                                className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-colors font-medium"
                              >
                        Rebook
                      </button>
                            </>
                          )}
                    </div>
                  </div>
                </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Appointment Modal */}
      <Dialog open={cancelModalOpen} onOpenChange={setCancelModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Appointment</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this appointment? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="py-4 space-y-2">
              <p className="text-sm text-gray-600">
                <strong>Doctor:</strong> {getDoctorName(selectedAppointment)}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Date:</strong> {formatFullDateTime(selectedAppointment.appointment_datetime)}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCancelModalOpen(false)
                setSelectedAppointment(null)
              }}
              disabled={cancelLoading}
            >
              Keep Appointment
            </Button>
            <Button
              onClick={handleCancel}
              disabled={cancelLoading}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {cancelLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Cancelling...
                </>
              ) : (
                'Cancel Appointment'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule Appointment Modal */}
      <Dialog open={rescheduleModalOpen} onOpenChange={setRescheduleModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Reschedule Appointment</DialogTitle>
            <DialogDescription>
              Select a new date and time for your appointment with {selectedAppointment ? getDoctorName(selectedAppointment) : 'the doctor'}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reschedule-date">Date</Label>
                <Input
                  id="reschedule-date"
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  min={today}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reschedule-time">Time</Label>
                <Input
                  id="reschedule-time"
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  min={rescheduleDate === today ? minTime : undefined}
                  required
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRescheduleModalOpen(false)
                setSelectedAppointment(null)
                setRescheduleDate('')
                setRescheduleTime('')
              }}
              disabled={rescheduleLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReschedule}
              disabled={rescheduleLoading || !rescheduleDate || !rescheduleTime}
              className="bg-[#0047AB] hover:bg-[#003380] text-white"
            >
              {rescheduleLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Rescheduling...
                </>
              ) : (
                'Reschedule'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Details Modal */}
      <Dialog open={detailsModalOpen} onOpenChange={setDetailsModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Appointment Details</DialogTitle>
            <DialogDescription>
              Complete information about your appointment with {selectedAppointment ? getDoctorName(selectedAppointment) : 'the doctor'}
            </DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="py-4 space-y-6">
              {/* Doctor Information Section */}
              <div className="bg-gradient-to-br from-[#E6F0FF] to-[#A7D8FF] rounded-xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-2xl font-bold text-[#0047AB] shadow-md">
                    {getDoctorName(selectedAppointment)[0]}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{getDoctorName(selectedAppointment)}</h3>
                    <p className="text-sm text-gray-700 font-medium">{getSpecialization(selectedAppointment)}</p>
                  </div>
                </div>
              </div>

              {/* Appointment Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Date</p>
                  <p className="text-base font-semibold text-gray-900">{formatAppointmentDate(selectedAppointment.appointment_datetime)}</p>
                  <p className="text-sm text-gray-600 mt-1">{format(new Date(selectedAppointment.appointment_datetime), 'EEEE, MMMM d, yyyy')}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Time Slot</p>
                  <p className="text-base font-semibold text-gray-900">{formatAppointmentTime(selectedAppointment.appointment_datetime)}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 md:col-span-2">
                  <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Venue / Hospital</p>
                  <p className="text-base font-semibold text-gray-900 mb-2">{getHospitalName(selectedAppointment)}</p>
                  <p className="text-sm text-gray-600 flex items-start gap-2">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#0047AB]" />
                    <span>{getHospitalAddress(selectedAppointment)}</span>
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Status</p>
                  <span className={`inline-block px-3 py-1.5 rounded-full text-sm font-medium ${
                    selectedAppointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    selectedAppointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                    selectedAppointment.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                    selectedAppointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {selectedAppointment.status.charAt(0).toUpperCase() + selectedAppointment.status.slice(1)}
                  </span>
                </div>
              </div>

              {/* Notes Section */}
              {selectedAppointment.notes && (
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="text-xs font-medium text-gray-700 mb-2 uppercase tracking-wide">Notes</p>
                  <p className="text-sm text-gray-800 leading-relaxed">{selectedAppointment.notes}</p>
                </div>
              )}

              {/* Review Section */}
              {selectedAppointment.status === 'completed' && selectedAppointment.review && (
                <div className="bg-yellow-50 rounded-lg p-5 border border-yellow-200">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Your Review</p>
                    <span className="text-xs text-gray-500">
                      {formatAppointmentDate(selectedAppointment.review.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-6 h-6 ${
                          star <= selectedAppointment.review!.rating
                            ? 'text-yellow-500 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="text-sm font-medium text-gray-700 ml-2">
                      {selectedAppointment.review.rating === 1 && 'Poor'}
                      {selectedAppointment.review.rating === 2 && 'Fair'}
                      {selectedAppointment.review.rating === 3 && 'Good'}
                      {selectedAppointment.review.rating === 4 && 'Very Good'}
                      {selectedAppointment.review.rating === 5 && 'Excellent'}
                    </span>
                  </div>
                  {selectedAppointment.review.review_text && (
                    <div className="bg-white rounded-lg p-3 border border-yellow-300">
                      <p className="text-sm text-gray-800 italic leading-relaxed">"{selectedAppointment.review.review_text}"</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setDetailsModalOpen(false)
                setSelectedAppointment(null)
              }}
            >
              Close
            </Button>
            {selectedAppointment && (
              <>
                {selectedAppointment.status === 'completed' && (
                  <Button
                    onClick={() => {
                      setDetailsModalOpen(false)
                      if (selectedAppointment.review) {
                        setRating(selectedAppointment.review.rating)
                        setReviewText(selectedAppointment.review.review_text || '')
                      } else {
                        setRating(0)
                        setReviewText('')
                      }
                      setReviewModalOpen(true)
                    }}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white"
                  >
                    <Star className="w-4 h-4 mr-2" />
                    {selectedAppointment.review ? 'Edit Review' : 'Add Review'}
                  </Button>
                )}
                {selectedAppointment.status === 'completed' && (
                  <Button
                    onClick={() => {
                      setDetailsModalOpen(false)
                      handleRebook(selectedAppointment)
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Rebook
                  </Button>
                )}
                <Button
                  onClick={() => {
                    setDetailsModalOpen(false)
                    handleContact(selectedAppointment)
                  }}
                  className="bg-[#0047AB] hover:bg-[#003380] text-white"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Contact Doctor
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Contact Doctor Modal */}
      <Dialog open={contactModalOpen} onOpenChange={setContactModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contact Doctor</DialogTitle>
            <DialogDescription>
              Get in touch with {selectedAppointment ? getDoctorName(selectedAppointment) : 'your doctor'}
            </DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="py-4 space-y-4">
              <div className="space-y-3">
                {selectedAppointment.doc_hosp?.doctor && (
                  <>
                    {(() => {
                      // Try to get doctor contact info from the appointment data
                      const doctor = selectedAppointment.doc_hosp.doctor as any
                      const phone = doctor.phone_number || doctor.phone
                      const email = doctor.email
                      
                      return (
                        <>
                          {phone && (
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                              <Phone className="w-5 h-5 text-[#0047AB]" />
                              <div>
                                <p className="text-sm font-medium text-gray-500">Phone</p>
                                <a 
                                  href={`tel:${phone}`}
                                  className="text-base text-[#0047AB] hover:underline"
                                >
                                  {phone}
                                </a>
                              </div>
                            </div>
                          )}
                          {email && (
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                              <Mail className="w-5 h-5 text-[#0047AB]" />
                              <div>
                                <p className="text-sm font-medium text-gray-500">Email</p>
                                <a 
                                  href={`mailto:${email}`}
                                  className="text-base text-[#0047AB] hover:underline"
                                >
                                  {email}
                                </a>
                              </div>
                            </div>
                          )}
                          {!phone && !email && (
                            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                              <p className="text-sm text-yellow-800">
                                Contact information not available. Please contact the hospital directly.
                              </p>
                            </div>
                          )}
                        </>
                      )
                    })()}
                  </>
                )}
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-800">
                    <strong>Hospital:</strong> {getHospitalName(selectedAppointment)}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    You can also contact the hospital reception for assistance.
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setContactModalOpen(false)
                setSelectedAppointment(null)
              }}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review & Feedback Modal */}
      <Dialog open={reviewModalOpen} onOpenChange={setReviewModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {selectedAppointment?.review ? 'Edit Review & Feedback' : 'Review & Feedback'}
            </DialogTitle>
            <DialogDescription>
              {selectedAppointment?.review 
                ? 'Update your review for ' + (selectedAppointment ? getDoctorName(selectedAppointment) : 'the doctor')
                : 'Share your experience with ' + (selectedAppointment ? getDoctorName(selectedAppointment) : 'the doctor')}
            </DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="py-4 space-y-4">
              <div>
                <Label htmlFor="rating" className="text-sm font-medium text-gray-700 mb-2 block">
                  Rating *
                </Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`p-2 rounded-lg transition-colors ${
                        rating >= star
                          ? 'bg-yellow-100 text-yellow-500'
                          : 'bg-gray-100 text-gray-300 hover:bg-gray-200'
                      }`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          rating >= star ? 'fill-current' : ''
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    {rating === 1 && 'Poor'}
                    {rating === 2 && 'Fair'}
                    {rating === 3 && 'Good'}
                    {rating === 4 && 'Very Good'}
                    {rating === 5 && 'Excellent'}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="review-text" className="text-sm font-medium text-gray-700 mb-2 block">
                  Your Feedback (Optional)
                </Label>
                <Textarea
                  id="review-text"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your experience with the doctor..."
                  rows={4}
                  className="resize-none"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setReviewModalOpen(false)
                setSelectedAppointment(null)
                setRating(0)
                setReviewText('')
                setMarkDoneLoading(false)
              }}
              disabled={reviewLoading}
            >
              Skip
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={reviewLoading || rating === 0}
              className="bg-[#0047AB] hover:bg-[#003380] text-white"
            >
              {reviewLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Review'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rebook Appointment Modal */}
      {rebookAppointment && (
        <AppointmentBookingModal
          open={rebookModalOpen}
          onOpenChange={(open) => {
            setRebookModalOpen(open)
            if (!open) {
              setRebookAppointment(null)
            }
          }}
          doctorId={getDoctorId(rebookAppointment)}
          doctorName={getDoctorName(rebookAppointment)}
          hospitals={rebookAppointment.doc_hosp?.hospital ? [{
            Hos_id: rebookAppointment.doc_hosp.hospital.hos_id || rebookAppointment.doc_hosp.hospital.Hos_id || '',
            name: rebookAppointment.doc_hosp.hospital.name,
            city: rebookAppointment.doc_hosp.hospital.city
          }] : []}
          hospitalId={rebookAppointment.doc_hosp?.hospital?.hos_id || rebookAppointment.doc_hosp?.hospital?.Hos_id || null}
          hospitalName={getHospitalName(rebookAppointment)}
          onSuccess={() => {
            fetchAppointments()
            setRebookModalOpen(false)
            setRebookAppointment(null)
            toast('Appointment rebooked successfully!', 'success')
          }}
        />
      )}
    </DashboardLayout>
  )
}
