'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  CheckCircle2, 
  ChevronDown, 
  Award, 
  TrendingUp, 
  Stethoscope, 
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ImageWithFallback } from '@/app/(main)/patient/components/ImageWithFallback'
import { 
  getAllDoctorsWithRatings, 
  getAllSpecializations, 
  searchDoctors,
  getDoctorsBySpecialization,
  type Doctor 
} from '@/lib/doctors-api'

interface DoctorWithRatings extends Doctor {
  averageRating: number
  totalReviews: number
  patientCount: number
  verified: boolean
  available: boolean
  hospitals?: Array<{ Hos_id: string; name: string | null; city: string | null }>
}

export default function DoctorsPage() {
  const router = useRouter()
  const [doctors, setDoctors] = useState<DoctorWithRatings[]>([])
  const [filteredDoctors, setFilteredDoctors] = useState<DoctorWithRatings[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('All Specialties')
  const [selectedLocation, setSelectedLocation] = useState('All Locations')
  const [selectedAvailability, setSelectedAvailability] = useState('All')
  const [sortBy, setSortBy] = useState('rating')
  const [showFilters, setShowFilters] = useState(false)
  const [specializations, setSpecializations] = useState<string[]>([])
  const [cities, setCities] = useState<string[]>([])

  const fetchDoctors = async () => {
    setLoading(true)
    try {
      const result = await getAllDoctorsWithRatings()
    if (result.success && result.doctors) {
        setDoctors(result.doctors as DoctorWithRatings[])
        setFilteredDoctors(result.doctors as DoctorWithRatings[])
        
        // Extract unique cities from hospitals
        const allCities = new Set<string>()
        result.doctors.forEach(doctor => {
          doctor.hospitals?.forEach(hospital => {
            if (hospital.city) {
              allCities.add(hospital.city)
            }
          })
        })
        setCities(['All Locations', ...Array.from(allCities).sort()])
      }
    } catch (error) {
      console.error('Error fetching doctors:', error)
    } finally {
    setLoading(false)
    }
  }

  const fetchSpecializations = useCallback(async () => {
    const result = await getAllSpecializations()
    if (result.success && result.specializations) {
      setSpecializations(['All Specialties', ...result.specializations])
    }
  }, [])

  useEffect(() => {
    fetchDoctors()
    fetchSpecializations()
  }, [fetchSpecializations])

  useEffect(() => {
    let filtered = [...doctors]

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(doctor => {
        const nameMatch = doctor.full_name?.toLowerCase().includes(query) || false
        const specMatch = doctor.specialization?.toLowerCase().includes(query) || false
        const hospitalMatch = doctor.hospitals?.some(h => 
          h.name?.toLowerCase().includes(query) || h.city?.toLowerCase().includes(query)
        ) || false
        return nameMatch || specMatch || hospitalMatch
      })
    }

    // Apply specialty filter
    if (selectedSpecialty !== 'All Specialties') {
      filtered = filtered.filter(doctor => 
        doctor.specialization === selectedSpecialty
      )
    }

    // Apply location filter
    if (selectedLocation !== 'All Locations') {
      filtered = filtered.filter(doctor =>
        doctor.hospitals?.some(h => h.city === selectedLocation)
      )
    }

    // Apply availability filter
    if (selectedAvailability === 'Available') {
      filtered = filtered.filter(doctor => doctor.available)
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'rating') {
        return b.averageRating - a.averageRating
      }
      if (sortBy === 'experience') {
        const aExp = a.experience_years || 0
        const bExp = b.experience_years || 0
        return bExp - aExp
      }
      return 0
    })

    setFilteredDoctors(filtered)
  }, [doctors, searchQuery, selectedSpecialty, selectedLocation, selectedAvailability, sortBy])


  const renderStars = (rating: number, size: string = 'w-4 h-4') => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${
              star <= Math.round(rating)
                ? 'fill-[#F59E0B] text-[#F59E0B]'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-800 via-blue-600 to-cyan-400">
        <div className="relative z-10 py-16 md:py-20 px-6 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl text-white mb-4 font-bold">
            Best Doctors in Hyderabad
          </h1>
          <p className="text-lg md:text-xl text-white/95 max-w-3xl mx-auto">
            Connect with verified healthcare specialists. Expert care, whenever you need it.
          </p>
        </div>
      </div>

      {/* Department Filter Section - Scrollable */}
      <div className="bg-cyan-400 py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex gap-3 overflow-x-auto pb-2 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <button
              onClick={() => setSelectedSpecialty('All Specialties')}
              className={`px-6 py-3 rounded-lg font-medium text-white transition-all whitespace-nowrap flex-shrink-0 ${
                selectedSpecialty === 'All Specialties'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-blue-700 hover:bg-blue-800'
              }`}
            >
              All Departments
            </button>
            {specializations
              .filter(spec => spec !== 'All Specialties')
              .map((specialty) => (
                <button
                  key={specialty}
                  onClick={() => setSelectedSpecialty(specialty)}
                  className={`px-6 py-3 rounded-lg font-medium text-white transition-all whitespace-nowrap flex-shrink-0 ${
                    selectedSpecialty === specialty
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-blue-700 hover:bg-blue-800'
                  }`}
                >
                  {specialty}
                </button>
              ))}
          </div>
        </div>
        </div>

      {/* Search Section */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
              <Input
                type="text"
                placeholder="Search by doctor name or specialty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-14 pr-6 py-6 rounded-xl bg-white border-2 border-gray-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all shadow-sm"
              />
            </div>
          </div>
          </div>
        </div>

      <div className="max-w-7xl mx-auto px-6 py-12">


      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-8 flex items-center justify-between animate-in fade-in duration-700 delay-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Search Results</p>
              <p className="text-gray-900">
                <span className="text-blue-600">{filteredDoctors.length}</span> verified doctors found
              </p>
            </div>
          </div>
        </div>

        {/* Doctors Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-20 animate-in fade-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-blue-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Search className="w-12 h-12 text-blue-600" />
            </div>
            <h3 className="text-3xl text-gray-900 mb-3">No doctors found</h3>
            <p className="text-gray-600 mb-8 text-lg">Try adjusting your search filters to find more results</p>
            <Button
              onClick={() => {
                setSearchQuery('')
                setSelectedSpecialty('All Specialties')
                setSelectedLocation('All Locations')
                setSelectedAvailability('All')
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-2xl px-8 py-6 shadow-lg shadow-blue-600/30"
            >
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
            {filteredDoctors.map((doctor, index) => {
                const doctorId = doctor.Doc_id || (doctor as any).doc_id
                const primaryHospital = doctor.hospitals?.[0]
                const location = primaryHospital 
                  ? `${primaryHospital.name || ''}${primaryHospital.city ? `, ${primaryHospital.city}` : ''}`.trim()
                  : doctor.hospital_affiliation || 'Location not specified'

                // Build simplified qualifications string (e.g., "MBBS, MD-Dermatology")
                const extractDegreeAbbreviation = (degreeText: string): string => {
                  if (!degreeText) return ''
                  // Extract the abbreviation before the first dash or comma
                  const match = degreeText.match(/^([A-Z]+(?:\s*-\s*[A-Z]+)?)/)
                  return match ? match[1].trim() : degreeText.split(/[-\s,]/)[0].trim()
                }

                const qualifications: string[] = []
                if (doctor.education?.medical_degree) {
                  const mbbs = extractDegreeAbbreviation(doctor.education.medical_degree)
                  if (mbbs) qualifications.push(mbbs)
                }
                if (doctor.education?.postgraduate_degree) {
                  const pg = extractDegreeAbbreviation(doctor.education.postgraduate_degree)
                  if (pg) {
                    if (doctor.specialization) {
                      qualifications.push(`${pg}-${doctor.specialization}`)
                    } else {
                      qualifications.push(pg)
                    }
                  }
                }
                if (doctor.education?.superspecialty_degree) {
                  const superSpec = extractDegreeAbbreviation(doctor.education.superspecialty_degree)
                  if (superSpec) qualifications.push(superSpec)
                }
                const qualificationsText = qualifications.length > 0 ? qualifications.join(', ') : null

                // Get additional qualifications/certifications for bullet points
                const additionalQuals: string[] = []
                if (doctor.education?.additional_certifications) {
                  additionalQuals.push(doctor.education.additional_certifications)
                }
                if (doctor.specialization && doctor.education?.postgraduate_degree) {
                  additionalQuals.push(`Board Certified ${doctor.specialization}`)
                }

              return (
                <div
                  key={doctorId || `doctor-${index}`}
                    className="group relative cursor-pointer animate-in fade-in slide-in-from-bottom-4 duration-500 hover:-translate-y-2 transition-transform"
                    style={{ animationDelay: `${index * 50}ms` }}
                    onClick={() => router.push(`/doctors/${doctorId}`)}
                  >
                    <div className="bg-white rounded-3xl overflow-hidden shadow-lg shadow-gray-200/50 border border-gray-200/70 hover:shadow-2xl hover:shadow-blue-500/10 hover:border-blue-300/50 transition-all duration-500">
                      {/* Doctor Image */}
                      <div className="relative h-80 bg-gradient-to-br from-blue-50 to-cyan-50 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10" />
                        {doctor.photo_url || (doctor as any).photo ? (
                          <ImageWithFallback
                            src={doctor.photo_url || (doctor as any).photo}
                        alt={doctor.full_name || 'Doctor'}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-cyan-100">
                            <div className="w-32 h-32 rounded-full bg-blue-600 flex items-center justify-center shadow-lg">
                              <span className="text-6xl text-white font-bold">
                                {doctor.full_name?.[0]?.toUpperCase() || 'D'}
                              </span>
                            </div>
                          </div>
                        )}
                        
                        {/* Available Badge - Top Right */}
                        {doctor.available && (
                          <div className="absolute top-5 right-5 z-20">
                            <Badge className="bg-emerald-500 text-white border-0 px-4 py-1.5 rounded-full shadow-lg">
                              Available
                            </Badge>
                  </div>
                        )}

                        {/* Verified Badge - Bottom Left */}
                        {doctor.verified && (
                          <div className="absolute bottom-5 left-5 z-20 flex items-center gap-2 bg-white/95 backdrop-blur-sm px-4 py-2.5 rounded-full shadow-lg">
                            <CheckCircle2 className="w-4 h-4 text-blue-600" />
                            <span className="text-sm text-gray-800 font-medium">Verified</span>
                      </div>
                    )}
                  </div>

                      {/* Doctor Info */}
                      <div className="p-7">
                        {/* Name */}
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{doctor.full_name || 'Dr. Unknown'}</h3>
                        
                        {/* Qualifications */}
                        {qualificationsText && (
                          <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                            {qualificationsText}
                          </p>
                        )}
                        
                        {/* If no qualifications text, show registration number */}
                        {!qualificationsText && doctor.professional_registration_number && (
                          <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                            Reg: {doctor.professional_registration_number}
                  </p>
                )}

                        {/* Specialty Badge */}
                        {doctor.specialization && (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-0 rounded-full px-4 py-1.5 mb-4">
                            {doctor.specialization}
                          </Badge>
                        )}

                        {/* Stats - Ratings and Experience Side by Side */}
                        <div className="grid grid-cols-2 gap-4 mb-5 pb-5 border-b border-gray-100">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-yellow-50 rounded-xl flex items-center justify-center flex-shrink-0">
                              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                            </div>
                            <div>
                              <p className="text-lg font-semibold text-gray-900">
                                {doctor.averageRating > 0 ? doctor.averageRating.toFixed(1) : 'N/A'}
                              </p>
                              <p className="text-xs text-gray-500">{doctor.totalReviews} reviews</p>
                            </div>
                          </div>
                          {doctor.experience?.post_mbbs_experience ? (
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                                <Award className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="text-lg font-semibold text-gray-900">
                                  {doctor.experience.post_mbbs_experience}+
                                </p>
                                <p className="text-xs text-gray-500">Post-MBBS Experience</p>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                                <Award className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="text-lg font-semibold text-gray-900">0+</p>
                                <p className="text-xs text-gray-500">Post-MBBS Experience</p>
                              </div>
                  </div>
                )}
                        </div>

                        {/* Location */}
                        <div className="flex items-start gap-3 mb-5">
                          <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-gray-700 leading-relaxed">{location}</p>
                        </div>

                        {/* Qualifications as Bullet Points */}
                        {additionalQuals.length > 0 && (
                          <div className="space-y-2">
                            {additionalQuals.map((qual, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                                <p className="text-sm text-gray-600 leading-relaxed">{qual}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                </div>
              </div>
              )
            })}
          </div>
        )}
      </div>

      </div>
    </div>
  )
}

