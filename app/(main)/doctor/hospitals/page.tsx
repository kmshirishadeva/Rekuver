'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Building2,
  MapPin,
  Phone,
  Mail,
  Users,
  Scissors,
  Clock,
  Star,
  ExternalLink
} from 'lucide-react'
import { ImageWithFallback } from '@/app/(main)/patient/components/ImageWithFallback'

const hospitals = [
  {
    id: 1,
    name: 'City General Hospital',
    address: '123 Medical Center Drive, Downtown',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    phone: '+1 (212) 555-0100',
    email: 'info@citygeneralhospital.com',
    website: 'www.citygeneralhospital.com',
    surgeries: 45,
    patients: 128,
    rating: 4.8,
    departments: ['Cardiology', 'Emergency', 'ICU', 'Surgery'],
    operatingRooms: 8,
    availability: 'High',
    image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400&h=300&fit=crop'
  },
  {
    id: 2,
    name: 'Memorial Medical Center',
    address: '456 Healthcare Boulevard, Midtown',
    city: 'New York',
    state: 'NY',
    zip: '10022',
    phone: '+1 (212) 555-0200',
    email: 'contact@memorialmedical.com',
    website: 'www.memorialmedical.com',
    surgeries: 38,
    patients: 95,
    rating: 4.7,
    departments: ['Cardiology', 'Neurology', 'Orthopedics', 'Surgery'],
    operatingRooms: 6,
    availability: 'Medium',
    image: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=400&h=300&fit=crop'
  },
  {
    id: 3,
    name: "St. Mary's Hospital",
    address: '789 Healing Way, Uptown',
    city: 'New York',
    state: 'NY',
    zip: '10033',
    phone: '+1 (212) 555-0300',
    email: 'admin@stmaryshospital.com',
    website: 'www.stmaryshospital.com',
    surgeries: 32,
    patients: 87,
    rating: 4.9,
    departments: ['Cardiology', 'Pediatrics', 'Surgery', 'Oncology'],
    operatingRooms: 7,
    availability: 'High',
    image: 'https://images.unsplash.com/photo-1632833239869-a37e3a5806d2?w=400&h=300&fit=crop'
  },
  {
    id: 4,
    name: 'Riverside Medical Institute',
    address: '321 River Road, Westside',
    city: 'New York',
    state: 'NY',
    zip: '10025',
    phone: '+1 (212) 555-0400',
    email: 'info@riversidemedical.com',
    website: 'www.riversidemedical.com',
    surgeries: 28,
    patients: 72,
    rating: 4.6,
    departments: ['Cardiology', 'Emergency', 'Surgery'],
    operatingRooms: 5,
    availability: 'Low',
    image: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=400&h=300&fit=crop'
  }
]

export default function HospitalsPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/doctor/dashboard')) {
      if (dashboardPath === '/doctor/onboarding') {
        router.replace('/doctor/onboarding')
      } else {
        router.replace('/')
      }
    }
  }, [user, loading, dashboardPath, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/doctor/dashboard') {
    return null
  }

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'High': return 'bg-green-100 text-green-700 border-green-200'
      case 'Medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'Low': return 'bg-red-100 text-red-700 border-red-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const totalStats = {
    hospitals: hospitals.length,
    totalSurgeries: hospitals.reduce((acc, h) => acc + h.surgeries, 0),
    totalPatients: hospitals.reduce((acc, h) => acc + h.patients, 0),
    avgRating: (hospitals.reduce((acc, h) => acc + h.rating, 0) / hospitals.length).toFixed(1)
  }

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Hospital Network</h1>
            <p className="text-gray-500 mt-1">Manage your affiliated hospitals and facilities</p>
          </div>
          <Button className="bg-gradient-to-r from-[#0047AB] to-[#0066CC] hover:opacity-90">
            <Building2 className="w-4 h-4 mr-2" />
            Add Hospital
          </Button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-500">Total Hospitals</h3>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900">{totalStats.hospitals}</p>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-500">Total Surgeries</h3>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                <Scissors className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900">{totalStats.totalSurgeries}</p>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-500">Total Patients</h3>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900">{totalStats.totalPatients}</p>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-500">Avg. Rating</h3>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center">
                <Star className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-gray-900">{totalStats.avgRating}</p>
          </Card>
        </div>

        {/* Hospitals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {hospitals.map((hospital) => (
            <Card key={hospital.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                  <ImageWithFallback
                    src={hospital.image}
                    alt={hospital.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">{hospital.name}</h3>
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm font-medium text-gray-900">{hospital.rating}</span>
                      </div>
                    </div>
                    <Badge className={getAvailabilityColor(hospital.availability)}>
                      {hospital.availability} Availability
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                    <MapPin className="w-4 h-4" />
                    <span>{hospital.address}, {hospital.city}, {hospital.state} {hospital.zip}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-gray-500 mb-1">Surgeries</p>
                  <p className="text-lg font-semibold text-gray-900">{hospital.surgeries}</p>
                </div>
                <div className="p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-gray-500 mb-1">Patients</p>
                  <p className="text-lg font-semibold text-gray-900">{hospital.patients}</p>
                </div>
                <div className="p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-gray-500 mb-1">Operating Rooms</p>
                  <p className="text-lg font-semibold text-gray-900">{hospital.operatingRooms}</p>
                </div>
                <div className="p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-gray-500 mb-1">Departments</p>
                  <p className="text-lg font-semibold text-gray-900">{hospital.departments.length}</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-2">Departments</p>
                <div className="flex flex-wrap gap-2">
                  {hospital.departments.map((dept, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {dept}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{hospital.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span>{hospital.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <ExternalLink className="w-4 h-4" />
                  <span>{hospital.website}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1">
                  View Details
                </Button>
                <Button className="flex-1 bg-gradient-to-r from-[#0047AB] to-[#0066CC] hover:opacity-90">
                  Schedule Surgery
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

