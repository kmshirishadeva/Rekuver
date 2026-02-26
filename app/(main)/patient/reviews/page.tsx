'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Star, ThumbsUp, MessageSquare, Calendar, Search, Filter, ChevronDown, Loader2, Edit, X } from 'lucide-react'
import { ImageWithFallback } from '../components/ImageWithFallback'
import {
  getPatientReviews,
  getPendingReviews,
  getReviewStats,
  updateReview,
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

export default function ReviewsFeedbackPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  
  const [reviews, setReviews] = useState<Array<{
    id: string
    appointment_id: string
    rating: number
    review_text: string | null
    created_at: string
    updated_at: string
    appointment: Appointment
  }>>([])
  const [pendingReviews, setPendingReviews] = useState<Appointment[]>([])
  const [stats, setStats] = useState({ averageRating: 0, totalReviews: 0, helpfulVotes: 0 })
  const [loadingData, setLoadingData] = useState(true)
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [ratingFilter, setRatingFilter] = useState<string>('all')
  const [showFilters, setShowFilters] = useState(false)
  const [filteredReviews, setFilteredReviews] = useState<typeof reviews>([])
  
  // Modal states
  const [editReviewModalOpen, setEditReviewModalOpen] = useState(false)
  const [writeReviewModalOpen, setWriteReviewModalOpen] = useState(false)
  const [selectedReview, setSelectedReview] = useState<typeof reviews[0] | null>(null)
  const [selectedPendingAppointment, setSelectedPendingAppointment] = useState<Appointment | null>(null)
  
  // Review form state
  const [rating, setRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/patient/dashboard')) {
      router.replace('/')
    }
  }, [user, loading, dashboardPath, router])

  useEffect(() => {
    if (user?.id) {
      fetchReviews()
    }
  }, [user?.id])

  // Filter reviews based on search and filters
  useEffect(() => {
    let filtered = [...reviews]

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(review => {
        const doctorName = getDoctorName(review.appointment).toLowerCase()
        const specialization = getSpecialization(review.appointment).toLowerCase()
        const reviewText = review.review_text?.toLowerCase() || ''
        return doctorName.includes(query) || 
               specialization.includes(query) ||
               reviewText.includes(query)
      })
    }

    // Rating filter
    if (ratingFilter !== 'all') {
      const filterRating = parseInt(ratingFilter)
      filtered = filtered.filter(review => review.rating === filterRating)
    }

    setFilteredReviews(filtered)
  }, [searchQuery, ratingFilter, reviews])

  const fetchReviews = async () => {
    if (!user?.id) return

    setLoadingData(true)
    try {
      // Fetch reviews
      const { data: reviewsData, error: reviewsError } = await getPatientReviews(user.id)
      if (reviewsError) {
        console.error('Error fetching reviews:', reviewsError)
        toast('Failed to load reviews', 'error')
      } else if (reviewsData) {
        setReviews(reviewsData)
      }

      // Fetch pending reviews
      const { data: pendingData, error: pendingError } = await getPendingReviews(user.id)
      if (pendingError) {
        console.error('Error fetching pending reviews:', pendingError)
      } else if (pendingData) {
        setPendingReviews(pendingData)
      }

      // Fetch stats
      const statsData = await getReviewStats(user.id)
      if (statsData) {
        setStats(statsData)
      }
    } catch (error) {
      console.error('Error fetching reviews data:', error)
      toast('Failed to load reviews', 'error')
    } finally {
      setLoadingData(false)
    }
  }

  const getDoctorName = (appointment: Appointment) => {
    const doctor = appointment.doc_hosp?.doctor
    if (doctor) {
      return doctor.full_name || (doctor as any).fullName || (doctor as any).name || 'Doctor'
    }
    return 'Doctor'
  }

  const getSpecialization = (appointment: Appointment) => {
    const doctor = appointment.doc_hosp?.doctor
    if (doctor) {
      return doctor.specialization || (doctor as any).Specialization || 'General Practice'
    }
    return 'General Practice'
  }

  const getHospitalName = (appointment: Appointment) => {
    const hospital = appointment.doc_hosp?.hospital
    if (hospital?.name) {
      return hospital.name
    }
    return 'PiHealth Hospital'
  }

  const formatReviewDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy')
    } catch {
      return dateString
    }
  }

  const renderStars = (rating: number, size: string = 'w-4 h-4') => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${
              star <= rating
                ? 'fill-[#F59E0B] text-[#F59E0B]'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  const handleEditReview = (review: typeof reviews[0]) => {
    setSelectedReview(review)
    setRating(review.rating)
    setReviewText(review.review_text || '')
    setEditReviewModalOpen(true)
  }

  const handleWriteReview = (appointment: Appointment) => {
    setSelectedPendingAppointment(appointment)
    setRating(0)
    setReviewText('')
    setWriteReviewModalOpen(true)
  }

  const handleSubmitReview = async (isEdit: boolean) => {
    if (!user?.id || rating === 0) {
      toast('Please provide a rating', 'error')
      return
    }

    setReviewLoading(true)
    
    try {
      const appointment = isEdit ? selectedReview?.appointment : selectedPendingAppointment
      if (!appointment) {
        toast('Appointment not found', 'error')
        setReviewLoading(false)
        return
      }

      const appointmentId = appointment.ap_no || appointment.Ap_no || ''
      if (!appointmentId) {
        toast('Appointment ID not found', 'error')
        setReviewLoading(false)
        return
      }

      if (isEdit && selectedReview) {
        // Update existing review
        const result = await updateReview(selectedReview.id, rating, reviewText, user.id)
        if (result.success) {
          toast('Review updated successfully!', 'success')
          setEditReviewModalOpen(false)
          setSelectedReview(null)
          await fetchReviews()
        } else {
          toast(result.error || 'Failed to update review', 'error')
        }
      } else {
        // Create new review
        const reviewData = {
          appointment_id: appointmentId,
          rating: rating,
          review_text: reviewText || null,
          created_at: new Date().toISOString(),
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
            .update({
              rating: reviewData.rating,
              review_text: reviewData.review_text,
              updated_at: reviewData.updated_at
            })
            .eq('id', existingReview.id)
          error = updateError
        } else {
          // Insert new review
          const { error: insertError } = await supabase
            .from('doctor_reviews')
            .insert(reviewData)
          error = insertError
        }

        if (error) {
          if (error.message?.includes('does not exist') || error.message?.includes('relation')) {
            toast('Reviews feature not available. Please contact support.', 'error')
          } else {
            throw error
          }
        } else {
          toast('Thank you for your feedback!', 'success')
          setWriteReviewModalOpen(false)
          setSelectedPendingAppointment(null)
          await fetchReviews()
        }
      }

      setRating(0)
      setReviewText('')
    } catch (error: any) {
      console.error('Error submitting review:', error)
      toast(error.message || 'Failed to submit review', 'error')
    }

    setReviewLoading(false)
  }

  if (loading || loadingData) {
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

  return (
    <DashboardLayout role="patient">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-gray-900 mb-2 font-bold text-2xl">Reviews & Feedback</h1>
            <p className="text-gray-600">Share your experiences and help others make informed decisions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#FEF3C7] flex items-center justify-center">
                <Star className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <span className="text-2xl text-gray-900 font-bold">
                {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '0.0'}
              </span>
            </div>
            <p className="text-sm text-gray-600">Average Rating Given</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#E6F0FF] flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-[#0047AB]" />
              </div>
              <span className="text-2xl text-gray-900 font-bold">{stats.totalReviews}</span>
            </div>
            <p className="text-sm text-gray-600">Total Reviews</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#D1FAE5] flex items-center justify-center">
                <ThumbsUp className="w-6 h-6 text-[#10B981]" />
              </div>
              <span className="text-2xl text-gray-900 font-bold">{stats.helpfulVotes}</span>
            </div>
            <p className="text-sm text-gray-600">Helpful Votes Received</p>
          </div>
        </div>

        {pendingReviews.length > 0 && (
          <div className="bg-gradient-to-br from-[#FEF3C7] to-[#FDE68A] rounded-2xl p-6 mb-6 border border-[#F59E0B]/20">
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-5 h-5 text-[#F59E0B]" />
              <h2 className="text-gray-900 font-semibold">Pending Reviews</h2>
            </div>
            <div className="space-y-4">
              {pendingReviews.map((appointment) => {
                const doctorName = getDoctorName(appointment)
                const specialization = getSpecialization(appointment)
                const appointmentDate = formatReviewDate(appointment.appointment_datetime)

                return (
                  <div
                    key={appointment.ap_no || appointment.Ap_no}
                    className="bg-white rounded-xl p-5 shadow-sm"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-xl bg-[#E6F0FF] flex items-center justify-center text-[#0047AB] font-bold text-lg">
                        {doctorName[0]}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-gray-900 mb-1 font-medium">{doctorName}</h3>
                        <p className="text-sm text-gray-600">{specialization}</p>
                        <p className="text-xs text-gray-500 mt-1">Consultation on {appointmentDate}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleWriteReview(appointment)}
                      className="w-full bg-[#0047AB] text-white px-4 py-2.5 rounded-xl hover:bg-[#003380] transition-colors font-medium"
                    >
                      Write Review
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mb-6">
          <div className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by doctor name, specialization, or review text..."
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
            <div className="pt-4 border-t border-gray-200">
              <Label htmlFor="rating-filter" className="text-sm font-medium text-gray-700 mb-2 block">
                Filter by Rating
              </Label>
              <Select value={ratingFilter} onValueChange={setRatingFilter}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All ratings" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ratings</SelectItem>
                  <SelectItem value="5">5 Stars</SelectItem>
                  <SelectItem value="4">4 Stars</SelectItem>
                  <SelectItem value="3">3 Stars</SelectItem>
                  <SelectItem value="2">2 Stars</SelectItem>
                  <SelectItem value="1">1 Star</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h2 className="text-gray-900 mb-6 font-semibold text-xl">My Reviews</h2>
          <div className="space-y-6">
            {filteredReviews.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {searchQuery || ratingFilter !== 'all' ? 'No reviews match your filters' : 'No reviews yet'}
                </h3>
                <p className="text-gray-600">
                  {searchQuery || ratingFilter !== 'all' 
                    ? 'Try adjusting your search or filters' 
                    : 'Complete an appointment and share your experience'}
                </p>
              </div>
            ) : (
              filteredReviews.map((review) => {
                const doctorName = getDoctorName(review.appointment)
                const specialization = getSpecialization(review.appointment)
                const reviewDate = formatReviewDate(review.created_at)

                return (
                  <div
                    key={review.id}
                    className="border border-gray-100 rounded-xl p-6 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 rounded-xl bg-[#E6F0FF] flex items-center justify-center text-[#0047AB] font-bold text-xl flex-shrink-0">
                        {doctorName[0]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-gray-900 mb-1 font-semibold">{doctorName}</h3>
                            <p className="text-sm text-gray-600">{specialization}</p>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Calendar className="w-4 h-4" />
                            {reviewDate}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 mb-3">
                          {renderStars(review.rating, 'w-5 h-5')}
                          <span className="text-sm text-gray-600 font-medium">{review.rating}.0</span>
                        </div>

                        {review.review_text && (
                          <p className="text-gray-700 mb-4 leading-relaxed">{review.review_text}</p>
                        )}

                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => handleEditReview(review)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F5F7FA] hover:bg-[#E6F0FF] transition-colors text-sm text-gray-700 font-medium"
                          >
                            <Edit className="w-4 h-4" />
                            Edit Review
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        <div className="mt-6 bg-[#E6F0FF] rounded-2xl p-6 border border-[#A7D8FF]">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#0047AB] flex items-center justify-center flex-shrink-0">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-gray-900 mb-2 font-semibold">Why Review Matters</h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                Your honest feedback helps other patients make informed decisions and enables doctors to improve their services. 
                Share your experiences to contribute to a better healthcare community.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Review Modal */}
      <Dialog open={editReviewModalOpen} onOpenChange={setEditReviewModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Review & Feedback</DialogTitle>
            <DialogDescription>
              Update your review for {selectedReview ? getDoctorName(selectedReview.appointment) : 'the doctor'}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <Label htmlFor="edit-rating" className="text-sm font-medium text-gray-700 mb-2 block">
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
              <Label htmlFor="edit-review-text" className="text-sm font-medium text-gray-700 mb-2 block">
                Your Feedback (Optional)
              </Label>
              <Textarea
                id="edit-review-text"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience with the doctor..."
                rows={4}
                className="resize-none"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditReviewModalOpen(false)
                setSelectedReview(null)
                setRating(0)
                setReviewText('')
              }}
              disabled={reviewLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleSubmitReview(true)}
              disabled={reviewLoading || rating === 0}
              className="bg-[#0047AB] hover:bg-[#003380] text-white"
            >
              {reviewLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Review'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Write Review Modal */}
      <Dialog open={writeReviewModalOpen} onOpenChange={setWriteReviewModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Review & Feedback</DialogTitle>
            <DialogDescription>
              Share your experience with {selectedPendingAppointment ? getDoctorName(selectedPendingAppointment) : 'the doctor'}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <Label htmlFor="write-rating" className="text-sm font-medium text-gray-700 mb-2 block">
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
              <Label htmlFor="write-review-text" className="text-sm font-medium text-gray-700 mb-2 block">
                Your Feedback (Optional)
              </Label>
              <Textarea
                id="write-review-text"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience with the doctor..."
                rows={4}
                className="resize-none"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setWriteReviewModalOpen(false)
                setSelectedPendingAppointment(null)
                setRating(0)
                setReviewText('')
              }}
              disabled={reviewLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleSubmitReview(false)}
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
    </DashboardLayout>
  )
}
