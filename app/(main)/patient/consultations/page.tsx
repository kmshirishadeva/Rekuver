'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Video, Calendar, Clock, MessageSquare, Star, Search, Filter, Phone, Mail, HelpCircle } from 'lucide-react'
import { ImageWithFallback } from '../components/ImageWithFallback'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { getAllDoctorsWithRatings, type Doctor } from '@/lib/doctors-api'

interface DoctorWithRating extends Doctor {
  averageRating: number
  totalReviews: number
  available: boolean
}

export default function OnlineConsultationsPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [doctors, setDoctors] = useState<DoctorWithRating[]>([])
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('All')

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/patient/dashboard')) {
      router.replace('/')
    }
  }, [user, loading, dashboardPath, router])

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true)
      try {
        const result = await getAllDoctorsWithRatings()
        if (result.success && result.doctors) {
          // Filter doctors available for online consultation
          const availableDoctors = result.doctors
            .filter((doc: any) => doc.available)
            .slice(0, 10) // Show top 10 available doctors
          setDoctors(availableDoctors as DoctorWithRating[])
        }
      } catch (error) {
        console.error('Error fetching doctors:', error)
      } finally {
        setLoadingDoctors(false)
      }
    }

    if (user?.id) {
      fetchDoctors()
    }
  }, [user?.id])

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

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch = searchQuery === '' || 
      doctor.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doctor.specialization?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesSpecialty = selectedSpecialty === 'All' || doctor.specialization === selectedSpecialty
    return matchesSearch && matchesSpecialty
  })

  const specializations = ['All', ...Array.from(new Set(doctors.map(d => d.specialization).filter(Boolean)))]

  const handleBookConsultation = (doctorId: string) => {
    router.push(`/doctors/${doctorId}?action=consultation`)
  }

  return (
    <DashboardLayout role="patient">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-gray-900 mb-2 font-bold text-2xl">Online Consultations</h1>
            <p className="text-gray-600">Connect with doctors virtually from the comfort of your home</p>
          </div>
          <div className="flex gap-3">
            <Link href="/patient/help">
              <Button variant="outline" className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                Help
              </Button>
            </Link>
            <Link href="/patient/appointments">
              <Button className="flex items-center gap-2 bg-[#0047AB] hover:bg-[#003380]">
                <Video className="w-5 h-5" />
                Book Consultation
              </Button>
            </Link>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search doctors by name or specialty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0047AB]"
              >
                {specializations.map((spec) => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-gradient-to-r from-[#0047AB] to-[#0052CC] rounded-2xl p-6 text-white mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Video className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-white mb-2 font-semibold text-lg">How Online Consultations Work</h3>
              <ul className="space-y-1 text-sm text-white/90">
                <li>• Book a consultation slot with your preferred doctor</li>
                <li>• Join the video call at the scheduled time</li>
                <li>• Get prescriptions and medical advice instantly</li>
                <li>• Access consultation history and prescriptions anytime</li>
              </ul>
            </div>
            <Link href="/patient/help">
              <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                Learn More
              </Button>
            </Link>
          </div>
        </div>

        <div>
          <h2 className="text-gray-900 mb-4 font-semibold text-xl">Available Doctors for Online Consultation</h2>
          
          {loadingDoctors ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB]"></div>
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
              <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-gray-900 mb-2 font-semibold">No doctors found</h3>
              <p className="text-gray-600 mb-4">Try adjusting your search criteria</p>
              <Link href="/patient/help">
                <Button variant="outline">Get Help</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doctor) => {
                const doctorId = doctor.Doc_id || (doctor as any).doc_id
                return (
                  <div
                    key={doctorId}
                    className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all group"
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <ImageWithFallback
                        src={doctor.photo_url || undefined}
                        alt={doctor.full_name || 'Doctor'}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="text-sm text-gray-900 mb-1 font-medium">{doctor.full_name || 'Dr. Unknown'}</h3>
                        <p className="text-xs text-gray-600">{doctor.specialization || 'General'}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                          <span className="text-xs text-gray-600">
                            {doctor.averageRating > 0 ? doctor.averageRating.toFixed(1) : 'N/A'}
                          </span>
                          <span className="text-xs text-gray-400">
                            • {doctor.totalReviews || 0} reviews
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#F5F7FA] rounded-xl p-3 mb-3 space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Available Now</span>
                        <span className="text-[#10B981] font-semibold">Online</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Experience</span>
                        <span className="text-gray-700 font-medium">
                          {doctor.experience_years || doctor.experience?.post_mbbs_experience || 0}+ years
                        </span>
                      </div>
                    </div>

                    <Button
                      onClick={() => handleBookConsultation(doctorId)}
                      className="w-full bg-[#0047AB] hover:bg-[#003380] text-white"
                    >
                      Book Consultation
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Support Section */}
        <div className="mt-8 bg-gradient-to-r from-[#E6F0FF] to-[#D1FAE5] rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-900 mb-2 font-semibold">Need Help with Online Consultations?</h3>
              <p className="text-sm text-gray-600">Our support team is here to assist you 24/7</p>
            </div>
            <div className="flex gap-3">
              <Link href="/patient/help">
                <Button variant="outline" className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4" />
                  Help Center
                </Button>
              </Link>
              <a href="tel:+911800123456">
                <Button className="flex items-center gap-2 bg-[#0047AB] hover:bg-[#003380]">
                  <Phone className="w-4 h-4" />
                  Call Support
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

