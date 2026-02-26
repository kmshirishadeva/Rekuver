'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { supabase } from '@/lib/supabase/client'
import { toast } from '@/lib/sonner'
import { 
  User,
  Mail,
  Phone,
  MapPin,
  Award,
  Briefcase,
  Star,
  Edit,
  Save,
  X,
  Building2,
  GraduationCap,
  Clock,
  RefreshCw
} from 'lucide-react'

interface DoctorProfileData {
  name: string
  specialty: string
  subspecialties: string[]
  qualification: string
  experience: string
  email: string
  phone: string
  address: string
  licenseNumber: string
  registrationNumber: string
  bio: string
  achievements: string[]
  certifications: string[]
  servicesOffered: string[]
  languages: string[]
  gender?: string
  dob?: string
  age?: number
  education: Array<{
    degree: string
    institution: string
    university: string
    year: string
    type: 'medical' | 'postgraduate' | 'superspecialty'
    certificates?: string[]
  }>
  workHistory: Array<{
    position: string
    hospital: string
    period: string
    roleType?: string
    roleDesignation?: string
    clinicalPrivilege?: string
    privilegeValidTo?: string
    address?: string
  }>
  fellowships: string[]
  qualificationCertificates: string[]
  experienceBreakdown: {
    postMbbs: number
    postPg: number
    postSuperSpecialty: number
  }
  highestQualification: string
  currentPrimaryHospital: any
  photo_url?: string
  emergencyContactName?: string
  emergencyContactRelation?: string
  emergencyContactPhone?: string
}

interface DoctorStats {
  totalSurgeries: number
  revenue: number
  activePatients: number
  yearsExperience: number
}

export default function ProfilePage() {
  const { user, loading: authLoading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<DoctorProfileData>({
    name: '',
    specialty: '',
    subspecialties: [],
    qualification: '',
    experience: '',
    email: '',
    phone: '',
    address: '',
    licenseNumber: '',
    registrationNumber: '',
    bio: '',
    achievements: [],
    certifications: [],
    servicesOffered: [],
    languages: [],
    education: [],
    workHistory: [],
    fellowships: [],
    qualificationCertificates: [],
        experienceBreakdown: {
          postMbbs: 0,
          postPg: 0,
          postSuperSpecialty: 0
        },
        highestQualification: '',
        currentPrimaryHospital: null,
        emergencyContactName: '',
        emergencyContactRelation: '',
        emergencyContactPhone: ''
      })
  const [stats, setStats] = useState<DoctorStats>({
    totalSurgeries: 0,
    revenue: 0,
    activePatients: 0,
    yearsExperience: 0
  })

  useEffect(() => {
    if (!authLoading && (!user || dashboardPath !== '/doctor/dashboard')) {
      if (dashboardPath === '/doctor/onboarding') {
        router.replace('/doctor/onboarding')
      } else {
        router.replace('/')
      }
    }
  }, [user, authLoading, dashboardPath, router])

  useEffect(() => {
    if (user?.id) {
      fetchDoctorProfile()
    }
  }, [user?.id])

  const fetchDoctorProfile = async () => {
    if (!user?.id) {
      console.error('No user ID available')
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      console.log('🔍 Starting doctor profile fetch...')
      console.log('User ID:', user.id)
      console.log('User Email:', user.email)

      // STEP 1: Find doctor record - try multiple methods
      let doctorData: any = null
      let docId: string | null = null
      let regno: string | null = null

      // Method 1: Try by doc_id (lowercase) matching user.id
      const { data: docById1, error: err1 } = await supabase
        .from('doctor')
        .select('*')
        .eq('doc_id', user.id)
        .maybeSingle()
      
      if (!err1 && docById1) {
        doctorData = docById1
        docId = docById1.doc_id
        regno = docById1.regno
        console.log('✅ Found doctor by doc_id (lowercase):', { docId, regno })
      }

      // Method 2: Try by Doc_id (uppercase) matching user.id
      if (!doctorData) {
        const { data: docById2, error: err2 } = await supabase
          .from('doctor')
          .select('*')
          .eq('Doc_id', user.id)
          .maybeSingle()
        
        if (!err2 && docById2) {
          doctorData = docById2
          docId = docById2.Doc_id || docById2.doc_id
          regno = docById2.regno || docById2.RegNo
          console.log('✅ Found doctor by Doc_id (uppercase):', { docId, regno })
        }
      }

      // Method 3: Try by email (lowercase)
      if (!doctorData && user.email) {
        const { data: docByEmail1, error: err3 } = await supabase
          .from('doctor')
          .select('*')
          .eq('email', user.email)
          .maybeSingle()
        
        if (!err3 && docByEmail1) {
          doctorData = docByEmail1
          docId = docByEmail1.doc_id || docByEmail1.Doc_id
          regno = docByEmail1.regno || docByEmail1.RegNo
          console.log('✅ Found doctor by email (lowercase):', { docId, regno })
        }
      }

      // Method 4: Try by Email (uppercase)
      if (!doctorData && user.email) {
        const { data: docByEmail2, error: err4 } = await supabase
          .from('doctor')
          .select('*')
          .eq('Email', user.email)
          .maybeSingle()
        
        if (!err4 && docByEmail2) {
          doctorData = docByEmail2
          docId = docByEmail2.Doc_id || docByEmail2.doc_id
          regno = docByEmail2.regno || docByEmail2.RegNo
          console.log('✅ Found doctor by Email (uppercase):', { docId, regno })
        }
      }

      if (!doctorData) {
        console.error('❌ Doctor not found in database')
        console.error('User ID:', user.id)
        console.error('User Email:', user.email)
        toast('Doctor profile not found. Please complete your doctor onboarding first.', 'error')
        setLoading(false)
        return
      }

      console.log('📋 Doctor Data Retrieved:', {
        docId,
        regno,
        fullName: doctorData.full_name,
        email: doctorData.email
      })

      // STEP 2: Get regno from medical_registration if not in doctor table
      if (!regno && docId) {
        const { data: regData, error: regError } = await supabase
          .from('medical_registration')
          .select('regno, doc_id, Doc_id')
          .or(`doc_id.eq.${docId},Doc_id.eq.${docId}`)
          .maybeSingle()
        
        if (!regError && regData) {
          regno = regData.regno
          console.log('✅ Found regno from medical_registration:', regno)
        } else {
          console.warn('⚠️ No regno found in medical_registration:', regError)
        }
      }

      // STEP 3: Fetch all data in parallel using docId and regno
      const fetchPromises: Promise<any>[] = []

      // Medical registration (if we have docId)
      if (docId) {
        fetchPromises.push(
          (async () => {
            try {
              // Try lowercase doc_id first
              let result = await supabase
                .from('medical_registration')
                .select('*')
                .eq('doc_id', docId)
                .maybeSingle()
              
              // If no result and error, try uppercase Doc_id
              if (result.error || !result.data) {
                result = await supabase
                  .from('medical_registration')
                  .select('*')
                  .eq('Doc_id', docId)
                  .maybeSingle()
              }
              
              if (result.error) {
                // Only log if error has meaningful content (check if error object has any enumerable properties)
                const errorKeys = Object.keys(result.error || {})
                if (errorKeys.length > 0 && (result.error.message || result.error.code || result.error.details || result.error.hint)) {
                  console.error('Medical registration query error:', {
                    message: result.error.message,
                    details: result.error.details,
                    hint: result.error.hint,
                    code: result.error.code
                  })
                }
              }
              
              return { type: 'registration', ...result }
            } catch (err: any) {
              console.error('Exception fetching medical_registration:', err)
              return { type: 'registration', error: err, data: null }
            }
          })()
        )
      }

      // Doc_hosp (if we have docId)
      if (docId) {
        fetchPromises.push(
          (async () => {
            try {
              // Try lowercase doc_id first
              let result = await supabase
                .from('doc_hosp')
                .select(`
                  doc_hos_id,
                  Doc_Hos_id,
                  doc_id,
                  Doc_id,
                  hos_id,
                  Hos_id,
                  created_at,
                  hospital:hos_id(
                    name,
                    city,
                    address,
                    Address,
                    phone_number,
                    email
                  )
                `)
                .eq('doc_id', docId)
                .order('created_at', { ascending: false })
              
              // If no result and error, try uppercase Doc_id
              if (result.error || !result.data || result.data.length === 0) {
                result = await supabase
                  .from('doc_hosp')
                  .select(`
                    doc_hos_id,
                    Doc_Hos_id,
                    doc_id,
                    Doc_id,
                    hos_id,
                    Hos_id,
                    created_at,
                    hospital:hos_id(
                      name,
                      city,
                      address,
                      Address,
                      phone_number,
                      email
                    )
                  `)
                  .eq('Doc_id', docId)
                  .order('created_at', { ascending: false })
              }
              
              if (result.error) {
                // Only log if error has meaningful content (check if error object has any enumerable properties)
                const errorKeys = Object.keys(result.error || {})
                if (errorKeys.length > 0 && (result.error.message || result.error.code || result.error.details || result.error.hint)) {
                  console.error('Doc_hosp query error:', {
                    message: result.error.message,
                    details: result.error.details,
                    hint: result.error.hint,
                    code: result.error.code
                  })
                }
              }
              
              return { type: 'doc_hosp', ...result }
            } catch (err: any) {
              console.error('Exception fetching doc_hosp:', err)
              return { type: 'doc_hosp', error: err, data: null }
            }
          })()
        )
      }

      // Education, Experience, Profile (if we have regno)
      if (regno) {
        fetchPromises.push(
          (async () => {
            const result = await supabase
              .from('education')
              .select('*')
              .eq('regno', regno)
              .maybeSingle()
            return { type: 'education', ...result }
          })()
        )
        fetchPromises.push(
          (async () => {
            const result = await supabase
              .from('professional_experience')
              .select('*')
              .eq('regno', regno)
              .maybeSingle()
            return { type: 'experience', ...result }
          })()
        )
        fetchPromises.push(
          (async () => {
            const result = await supabase
              .from('public_profile')
              .select('*')
              .eq('regno', regno)
              .maybeSingle()
            return { type: 'profile', ...result }
          })()
        )
      }

      // Execute all fetches in parallel
      const fetchResults = await Promise.all(fetchPromises)
      
      // Parse results
      let registrationData: any = null
      let docHospData: any = null
      let educationData: any = null
      let experienceData: any = null
      let profileData: any = null

      fetchResults.forEach(result => {
        if (result.type === 'registration') {
          if (!result.error && result.data) {
            registrationData = result.data
            // Update regno if found here
            if (result.data?.regno && !regno) {
              regno = result.data.regno
              console.log('✅ Updated regno from medical_registration:', regno)
            }
          } else if (result.error) {
            // Only log if error has meaningful content (check if error object has any enumerable properties)
            const errorKeys = Object.keys(result.error || {})
            if (errorKeys.length > 0 && (result.error?.message || result.error?.code || result.error?.details || result.error?.hint)) {
              console.error(`❌ Error fetching registration:`, {
                message: result.error?.message || 'Unknown error',
                details: result.error?.details || '',
                hint: result.error?.hint || '',
                code: result.error?.code || ''
              })
            }
          }
        } else if (result.type === 'doc_hosp') {
          if (!result.error && result.data) {
            docHospData = result.data
          } else if (result.error) {
            // Only log if error has meaningful content (check if error object has any enumerable properties)
            const errorKeys = Object.keys(result.error || {})
            if (errorKeys.length > 0 && (result.error?.message || result.error?.code || result.error?.details || result.error?.hint)) {
              console.error(`❌ Error fetching doc_hosp:`, {
                message: result.error?.message || 'Unknown error',
                details: result.error?.details || '',
                hint: result.error?.hint || '',
                code: result.error?.code || ''
              })
            }
          }
        } else if (result.type === 'education') {
          if (!result.error && result.data) {
            educationData = result.data
          } else if (result.error) {
            console.error(`❌ Error fetching education:`, {
              message: result.error?.message || 'Unknown error',
              details: result.error?.details || '',
              hint: result.error?.hint || '',
              code: result.error?.code || ''
            })
          }
        } else if (result.type === 'experience') {
          if (!result.error && result.data) {
            experienceData = result.data
          } else if (result.error) {
            console.error(`❌ Error fetching experience:`, {
              message: result.error?.message || 'Unknown error',
              details: result.error?.details || '',
              hint: result.error?.hint || '',
              code: result.error?.code || ''
            })
          }
        } else if (result.type === 'profile') {
          if (!result.error && result.data) {
            profileData = result.data
          } else if (result.error) {
            console.error(`❌ Error fetching profile:`, {
              message: result.error?.message || 'Unknown error',
              details: result.error?.details || '',
              hint: result.error?.hint || '',
              code: result.error?.code || ''
            })
          }
        }
      })

      console.log('📊 Fetched Data Summary:', {
        registration: !!registrationData,
        docHosp: !!docHospData,
        education: !!educationData,
        experience: !!experienceData,
        profile: !!profileData,
        regno
      })

      // If we still don't have regno but have registration data, try to get it
      if (!regno && registrationData?.regno) {
        regno = registrationData.regno
      }

      // If we have regno but didn't fetch education/experience/profile, fetch them now
      if (regno && (!educationData || !experienceData || !profileData)) {
        console.log('🔄 Fetching missing regno-dependent data with regno:', regno)
        const [eduResult, expResult, profResult] = await Promise.all([
          supabase.from('education').select('*').eq('regno', regno).maybeSingle(),
          supabase.from('professional_experience').select('*').eq('regno', regno).maybeSingle(),
          supabase.from('public_profile').select('*').eq('regno', regno).maybeSingle()
        ])
        
        if (!eduResult.error) educationData = eduResult.data
        if (!expResult.error) experienceData = expResult.data
        if (!profResult.error) profileData = profResult.data
        
        console.log('📊 Re-fetched Data:', {
          education: !!educationData,
          experience: !!experienceData,
          profile: !!profileData
        })
      }

      // Get subspecialties
      const subspecialties = registrationData?.subspecialties 
        ? (Array.isArray(registrationData.subspecialties) 
            ? registrationData.subspecialties 
            : typeof registrationData.subspecialties === 'string'
              ? registrationData.subspecialties.split(',').map(s => s.trim()).filter(Boolean)
              : [])
        : []

      // Get languages spoken
      const languages = doctorData.languages_spoken
        ? (Array.isArray(doctorData.languages_spoken)
            ? doctorData.languages_spoken
            : typeof doctorData.languages_spoken === 'string'
              ? doctorData.languages_spoken.split(',').map(l => l.trim()).filter(Boolean)
              : [])
        : []

      // Get services offered from public_profile
      const servicesOffered = profileData?.services_offered
        ? (Array.isArray(profileData.services_offered)
            ? profileData.services_offered
            : typeof profileData.services_offered === 'string'
              ? profileData.services_offered.split(',').map(s => s.trim()).filter(Boolean)
              : [])
        : []

      // Get other affiliations from professional_experience
      const otherAffiliations = experienceData?.other_affiliations
        ? (Array.isArray(experienceData.other_affiliations)
            ? experienceData.other_affiliations
            : [])
        : []

      // Calculate experience years with detailed breakdown
      let totalExperience = 0
      let experienceBreakdown = {
        postMbbs: 0,
        postPg: 0,
        postSuperSpecialty: 0
      }
      
      if (experienceData) {
        experienceBreakdown.postMbbs = parseInt(experienceData.post_mbbs_experience || '0', 10) || 0
        experienceBreakdown.postPg = parseInt(experienceData.post_pg_experience || '0', 10) || 0
        experienceBreakdown.postSuperSpecialty = parseInt(experienceData.post_super_specialty_experience || '0', 10) || 0
        totalExperience = experienceBreakdown.postMbbs + experienceBreakdown.postPg + experienceBreakdown.postSuperSpecialty
      }

      // Parse current primary hospital (JSONB)
      let currentPrimaryHospital: any = null
      if (experienceData?.current_primary_hospital) {
        try {
          currentPrimaryHospital = typeof experienceData.current_primary_hospital === 'string'
            ? JSON.parse(experienceData.current_primary_hospital)
            : experienceData.current_primary_hospital
        } catch (e) {
          currentPrimaryHospital = { name: experienceData.current_primary_hospital }
        }
      }

      // Build comprehensive education array with all details
      const education: Array<{
        degree: string
        institution: string
        university: string
        year: string
        type: 'medical' | 'postgraduate' | 'superspecialty'
        certificates?: string[]
      }> = []
      
      if (educationData) {
        // Super Specialty (highest level)
        if (educationData.superspecialty_degree) {
          education.push({
            degree: educationData.superspecialty_degree,
            institution: educationData.superspecialty_college || '',
            university: educationData.superspecialty_university || '',
            year: educationData.superspecialty_year || '',
            type: 'superspecialty',
            certificates: Array.isArray(educationData.qualification_certificates_url) 
              ? educationData.qualification_certificates_url 
              : []
          })
        }
        
        // Postgraduate
        if (educationData.postgraduate_degree) {
          education.push({
            degree: educationData.postgraduate_degree,
            institution: educationData.pg_college || '',
            university: educationData.pg_university || '',
            year: educationData.pg_year || '',
            type: 'postgraduate',
            certificates: Array.isArray(educationData.qualification_certificates_url) 
              ? educationData.qualification_certificates_url 
              : []
          })
        }
        
        // Medical Degree (MBBS)
        if (educationData.medical_degree) {
          education.push({
            degree: educationData.medical_degree,
            institution: educationData.medical_college || '',
            university: educationData.university_board || '',
            year: educationData.graduation_year || '',
            type: 'medical',
            certificates: Array.isArray(educationData.qualification_certificates_url) 
              ? educationData.qualification_certificates_url 
              : []
          })
        }
      }

      // Get highest qualification
      const highestQualification = educationData?.highest_qualification || ''

      // Get fellowships
      const fellowships = educationData?.fellowships_url 
        ? (Array.isArray(educationData.fellowships_url) 
            ? educationData.fellowships_url 
            : [])
        : []

      // Get qualification certificates
      const qualificationCertificates = educationData?.qualification_certificates_url
        ? (Array.isArray(educationData.qualification_certificates_url)
            ? educationData.qualification_certificates_url
            : [])
        : []

      // Build comprehensive work history from doc_hosp and professional_experience
      const workHistory: Array<{
        position: string
        hospital: string
        period: string
        roleType?: string
        roleDesignation?: string
        clinicalPrivilege?: string
        privilegeValidTo?: string
        address?: string
      }> = []
      
      // Add current primary hospital from experience (with full details)
      if (currentPrimaryHospital) {
        const hospitalName = currentPrimaryHospital.name || 'Current Hospital'
        const roleType = currentPrimaryHospital.roleType || ''
        const roleDesignation = currentPrimaryHospital.roleDesignation || ''
        const clinicalPrivilege = currentPrimaryHospital.clinicalPrivilege || ''
        const privilegeValidTo = currentPrimaryHospital.privilegeValidTo || ''
        
        workHistory.push({
          position: roleDesignation || 'Current Position',
          hospital: hospitalName,
          period: 'Present',
          roleType: roleType,
          roleDesignation: roleDesignation,
          clinicalPrivilege: clinicalPrivilege,
          privilegeValidTo: privilegeValidTo
        })
      }

      // Add hospital affiliations from doc_hosp
      if (docHospData && docHospData.length > 0) {
        docHospData.forEach((dh: any) => {
          const hospitalName = dh.hospital?.name || 'Hospital'
          const hospitalCity = dh.hospital?.city || ''
          const hospitalAddress = dh.hospital?.address || dh.hospital?.Address || ''
          const hospitalLabel = hospitalCity ? `${hospitalName}, ${hospitalCity}` : hospitalName
          const joinDate = dh.created_at ? new Date(dh.created_at).getFullYear() : null
          
          // Only add if not already in list (avoid duplicates)
          if (!workHistory.some(wh => wh.hospital === hospitalLabel)) {
            workHistory.push({
              position: 'Affiliated Doctor',
              hospital: hospitalLabel + (hospitalAddress ? ` - ${hospitalAddress}` : ''),
              period: joinDate ? `Since ${joinDate}` : 'Present'
            })
          }
        })
      }

      // Add other affiliations from professional_experience (parse JSONB properly)
      let parsedOtherAffiliations: any[] = []
      if (experienceData?.other_affiliations) {
        try {
          if (typeof experienceData.other_affiliations === 'string') {
            parsedOtherAffiliations = JSON.parse(experienceData.other_affiliations)
          } else if (Array.isArray(experienceData.other_affiliations)) {
            parsedOtherAffiliations = experienceData.other_affiliations
          } else if (typeof experienceData.other_affiliations === 'object') {
            parsedOtherAffiliations = [experienceData.other_affiliations]
          }
        } catch (e) {
          console.error('Error parsing other_affiliations:', e)
          console.error('Raw other_affiliations:', experienceData.other_affiliations)
          parsedOtherAffiliations = []
        }
      }

      if (parsedOtherAffiliations.length > 0) {
        parsedOtherAffiliations.forEach((affiliation: any) => {
          const affName = affiliation?.name || affiliation?.hospital || 'Affiliation'
          const roleType = affiliation?.roleType || ''
          const roleDesignation = affiliation?.roleDesignation || ''
          const clinicalPrivilege = affiliation?.clinicalPrivilege || ''
          const privilegeValidTo = affiliation?.privilegeValidTo || ''
          
          workHistory.push({
            position: roleDesignation || 'Other Affiliation',
            hospital: affName,
            period: privilegeValidTo ? `Until ${privilegeValidTo}` : 'Present',
            roleType: roleType,
            roleDesignation: roleDesignation,
            clinicalPrivilege: clinicalPrivilege,
            privilegeValidTo: privilegeValidTo
          })
        })
      }

      // Build comprehensive achievements and certifications
      const achievements: string[] = []
      const certifications: string[] = []
      
      // Additional certifications from education
      if (educationData?.additional_certifications) {
        const certs = typeof educationData.additional_certifications === 'string' 
          ? educationData.additional_certifications.split(',').map(c => c.trim()).filter(Boolean)
          : []
        certifications.push(...certs)
        achievements.push(...certs)
      }
      
      // Education awards from public profile
      if (profileData?.education_awards) {
        const awards = typeof profileData.education_awards === 'string'
          ? profileData.education_awards.split(',').map(a => a.trim()).filter(Boolean)
          : []
        achievements.push(...awards)
      }
      
      // Add highest qualification as achievement
      if (highestQualification) {
        achievements.push(`Highest Qualification: ${highestQualification}`)
      }
      
      if (achievements.length === 0) {
        achievements.push('Board Certified', 'Verified Professional')
      }

      // Get comprehensive qualification string
      const qualificationParts: string[] = []
      if (educationData?.medical_degree) qualificationParts.push(educationData.medical_degree)
      if (educationData?.postgraduate_degree) qualificationParts.push(educationData.postgraduate_degree)
      if (educationData?.superspecialty_degree) qualificationParts.push(educationData.superspecialty_degree)
      
      // Add highest qualification if available
      if (highestQualification && !qualificationParts.includes(highestQualification)) {
        qualificationParts.unshift(highestQualification)
      }

      // Get address
      const addressParts: string[] = []
      if (doctorData.address_line1) addressParts.push(doctorData.address_line1)
      if (doctorData.address_line2) addressParts.push(doctorData.address_line2)
      if (doctorData.city) addressParts.push(doctorData.city)
      if (doctorData.state) addressParts.push(doctorData.state)
      if (doctorData.pincode) addressParts.push(doctorData.pincode)

      // Set comprehensive profile data
      setProfile({
        name: doctorData.full_name || user.user_metadata?.full_name || 'Dr. Unknown',
        specialty: registrationData?.primary_specialty || 'General',
        subspecialties: subspecialties,
        qualification: qualificationParts.join(', ') || 'MBBS',
        experience: totalExperience > 0 ? `${totalExperience} years` : '0 years',
        email: doctorData.email || user.email || '',
        phone: doctorData.mobile_number || doctorData.phone_number || '',
        address: addressParts.join(', ') || 'Not provided',
        licenseNumber: doctorData.regno || registrationData?.regno || 'N/A',
        registrationNumber: registrationData?.registration_number || 'N/A',
        bio: profileData?.detailed_bio || profileData?.short_bio || 'No bio available',
        achievements: achievements,
        certifications: certifications,
        servicesOffered: servicesOffered,
        languages: languages,
        gender: doctorData.gender || doctorData.Gender || undefined,
        dob: doctorData.dob || doctorData.DOB || doctorData.dob || undefined,
        age: doctorData.age || doctorData.Age || undefined,
        education: education.length > 0 ? education : [],
        workHistory: workHistory.length > 0 ? workHistory : [],
        fellowships: fellowships,
        qualificationCertificates: qualificationCertificates,
        experienceBreakdown: experienceBreakdown,
        highestQualification: highestQualification,
        currentPrimaryHospital: currentPrimaryHospital,
        photo_url: doctorData.photo || doctorData.photo_url || doctorData.Photo
      })

      // Stop loading here - show profile immediately
      setLoading(false)

      // OPTIMIZATION: Load stats asynchronously (non-blocking)
      // This allows the page to render faster while stats load in background
      const loadStats = async () => {
        const postMbbsExperience = experienceBreakdown.postMbbs
        const docHosIds = (docHospData || []).map(dh => dh.doc_hos_id || dh.Doc_Hos_id).filter(Boolean)
        
        if (docHosIds.length === 0) {
          setStats({
            totalSurgeries: 0,
            revenue: 0,
            activePatients: 0,
            yearsExperience: postMbbsExperience
          })
          return
        }

        // OPTIMIZATION: Try both column names in parallel
        const [aptResult1, aptResult2] = await Promise.all([
          supabase
            .from('appointment')
            .select('ap_no, Ap_no, pid, Pid, status, appointment_datetime')
            .in('doc_hos_id', docHosIds),
          supabase
            .from('appointment')
            .select('ap_no, Ap_no, pid, Pid, status, appointment_datetime')
            .in('Doc_Hos_id', docHosIds)
        ])

        const appointments = aptResult1.data || aptResult2.data || []
        const appointmentIds = appointments.map(apt => apt.ap_no || apt.Ap_no).filter(Boolean)

        // OPTIMIZATION: Calculate active patients from appointments (no extra query needed)
        const activePatientIds = new Set(
          appointments
            .filter(apt => apt.status === 'pending' || apt.status === 'confirmed')
            .map(apt => apt.pid || apt.Pid)
            .filter(Boolean)
        )
        const activePatients = activePatientIds.size

        // Get surgery procedures count and calculate revenue (only if we have appointments)
        let totalSurgeries = 0
        let revenue = 0

        if (appointmentIds.length > 0) {
          const { data: surgeryProcedures } = await supabase
            .from('surgery_procedure')
            .select('pro_id, Pro_id, ap_no, Ap_no, sug_doc_hos_id, Sug_Doc_Hos_id')
            .in('ap_no', appointmentIds)

          totalSurgeries = surgeryProcedures?.length || 0

          // Calculate revenue from surgery procedures
          if (totalSurgeries > 0 && surgeryProcedures) {
            const sugDocHosIds = surgeryProcedures
              .map(sp => sp.sug_doc_hos_id || sp.Sug_Doc_Hos_id)
              .filter(Boolean)
            
            if (sugDocHosIds.length > 0) {
              const { data: sugDocHosData } = await supabase
                .from('sug_doc_hos')
                .select('price, Price')
                .in('sug_doc_hos_id', sugDocHosIds)
              
              if (sugDocHosData) {
                revenue = sugDocHosData.reduce((sum: number, item: any) => {
                  const price = parseFloat(item.price || item.Price || '0')
                  return sum + (isNaN(price) ? 0 : price)
                }, 0)
              }
            }
          }
        }

        setStats({
          totalSurgeries,
          revenue,
          activePatients,
          yearsExperience: postMbbsExperience
        })
      }

      // Load stats in background (non-blocking)
      loadStats().catch(err => {
        console.error('Error loading stats:', err)
        // Set default stats on error
        setStats({
          totalSurgeries: 0,
          revenue: 0,
          activePatients: 0,
          yearsExperience: experienceBreakdown.postMbbs
        })
      })

    } catch (error) {
      console.error('Error fetching doctor profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!user?.id) return

    setSaving(true)
    try {
      // Update doctor basic info
      const { error: doctorError } = await supabase
        .from('doctor')
        .update({
          full_name: profile.name,
          email: profile.email,
          mobile_number: profile.phone,
          updated_at: new Date().toISOString()
        })
        .eq('doc_id', user.id)

      if (doctorError) {
        console.error('Error updating doctor:', doctorError)
        toast('Failed to save profile. Please try again.', 'error')
        setSaving(false)
        return
      }

      // Update public profile bio if regno exists
      const { data: registrationData } = await supabase
        .from('medical_registration')
        .select('regno')
        .eq('doc_id', user.id)
        .maybeSingle()

      if (registrationData?.regno) {
        await supabase
          .from('public_profile')
          .upsert({
            regno: registrationData.regno,
            short_bio: profile.bio,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'regno'
          })
      }

      setIsEditing(false)
      toast('Profile updated successfully!', 'success')
      // Refresh profile data
      await fetchDoctorProfile()
    } catch (error) {
      console.error('Error saving profile:', error)
      toast('Failed to save profile. Please try again.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (authLoading || loading) {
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

  const statsCards = [
    { label: 'Total Surgeries', value: stats.totalSurgeries.toLocaleString(), icon: Briefcase, color: 'from-blue-500 to-blue-600' },
    { label: 'Revenue', value: `₹${stats.revenue.toLocaleString()}`, icon: Star, color: 'from-green-500 to-green-600' },
    { label: 'Active Patients', value: stats.activePatients.toLocaleString(), icon: User, color: 'from-purple-500 to-purple-600' },
    { label: 'Years Experience', value: `${stats.yearsExperience}+`, icon: Award, color: 'from-yellow-500 to-yellow-600' }
  ]

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Doctor Profile</h1>
            <p className="text-gray-500 mt-1">Manage your professional information</p>
          </div>
          {!isEditing ? (
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={() => fetchDoctorProfile()}
                disabled={loading}
                title="Refresh Profile Data"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button 
                onClick={() => setIsEditing(true)}
                className="bg-gradient-to-r from-[#0047AB] to-[#0066CC] hover:opacity-90"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button 
                onClick={handleSave}
                disabled={saving}
                className="bg-gradient-to-r from-[#0047AB] to-[#0066CC] hover:opacity-90"
              >
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)} disabled={saving}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          )}
        </div>

        {/* Profile Header Card */}
        <Card className="p-8">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex flex-col items-center">
              <Avatar className="w-32 h-32 border-4 border-[#E6F0FF]">
                <AvatarImage src={profile.photo_url} />
                <AvatarFallback className="bg-gradient-to-br from-[#0047AB] to-[#0066CC] text-white text-2xl">
                  {profile.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'DR'}
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <Button variant="outline" size="sm" className="mt-4">
                  Change Photo
                </Button>
              )}
            </div>
            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Full Name</Label>
                      <Input 
                        value={profile.name}
                        onChange={(e) => setProfile({...profile, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Specialty</Label>
                      <Input 
                        value={profile.specialty}
                        onChange={(e) => setProfile({...profile, specialty: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Qualification</Label>
                    <Input 
                      value={profile.qualification}
                      onChange={(e) => setProfile({...profile, qualification: e.target.value})}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-4">{profile.name}</h2>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="secondary">
                      License: {profile.licenseNumber}
                    </Badge>
                    {profile.gender && (
                      <Badge variant="outline">
                        {profile.gender}
                      </Badge>
                    )}
                    {profile.age && (
                      <Badge variant="outline">
                        Age: {profile.age}
                      </Badge>
                    )}
                  </div>
                  {profile.experienceBreakdown && profile.experienceBreakdown.postMbbs > 0 && (
                    <p className="text-gray-700 mb-4">{profile.experienceBreakdown.postMbbs} years experience</p>
                  )}
                  {profile.qualification && (
                    <p className="text-gray-700 mb-4">{profile.qualification}</p>
                  )}
                </>
              )}
            </div>
          </div>
        </Card>

        {/* Professional Bio */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Professional Bio</h2>
          {isEditing ? (
            <Textarea 
              value={profile.bio}
              onChange={(e) => setProfile({...profile, bio: e.target.value})}
              rows={10}
              className="resize-none"
            />
          ) : (
            <p className="text-gray-600 text-sm leading-relaxed">{profile.bio}</p>
          )}
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {statsCards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Card key={index} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <h3 className="text-gray-500 mb-1 text-sm">{stat.label}</h3>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </Card>
            )
          })}
        </div>

        {/* Experience Breakdown */}
        {profile.experienceBreakdown && (profile.experienceBreakdown.postMbbs > 0 || profile.experienceBreakdown.postPg > 0 || profile.experienceBreakdown.postSuperSpecialty > 0) && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Experience Breakdown</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {profile.experienceBreakdown.postMbbs > 0 && (
                <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-white border border-blue-200">
                  <p className="text-sm text-gray-500 mb-1">Post-MBBS Experience</p>
                  <p className="text-2xl font-semibold text-gray-900">{profile.experienceBreakdown.postMbbs} years</p>
                </div>
              )}
              {profile.experienceBreakdown.postPg > 0 && (
                <div className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-white border border-green-200">
                  <p className="text-sm text-gray-500 mb-1">Post-PG Experience</p>
                  <p className="text-2xl font-semibold text-gray-900">{profile.experienceBreakdown.postPg} years</p>
                </div>
              )}
              {profile.experienceBreakdown.postSuperSpecialty > 0 && (
                <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-white border border-purple-200">
                  <p className="text-sm text-gray-500 mb-1">Post-Super Specialty Experience</p>
                  <p className="text-2xl font-semibold text-gray-900">{profile.experienceBreakdown.postSuperSpecialty} years</p>
                </div>
              )}
            </div>
          </Card>
        )}


        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Education */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Education & Qualifications</h2>
            {profile.highestQualification && (
              <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200">
                <p className="text-sm text-gray-600">Highest Qualification</p>
                <p className="font-semibold text-gray-900">{profile.highestQualification}</p>
              </div>
            )}
            <div className="space-y-4">
              {profile.education.length > 0 ? (
                profile.education.map((edu, index) => (
                  <div key={index} className="flex gap-4 p-4 rounded-xl bg-gradient-to-br from-gray-50 to-white border border-gray-200">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0 ${
                      edu.type === 'superspecialty' ? 'from-purple-500 to-purple-600' :
                      edu.type === 'postgraduate' ? 'from-green-500 to-green-600' :
                      'from-[#0047AB] to-[#0066CC]'
                    }`}>
                      <GraduationCap className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{edu.degree}</p>
                          <p className="text-sm text-gray-600 mt-1">{edu.institution}</p>
                          {edu.university && (
                            <p className="text-xs text-gray-500 mt-1">University: {edu.university}</p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">Year: {edu.year}</p>
                        </div>
                        <Badge variant="outline" className="ml-2">
                          {edu.type === 'superspecialty' ? 'Super Specialty' :
                           edu.type === 'postgraduate' ? 'Postgraduate' : 'Medical'}
                        </Badge>
                      </div>
                      {edu.certificates && edu.certificates.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">Certificates: {edu.certificates.length} file(s)</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No education information available</p>
              )}
            </div>
            {profile.fellowships.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Fellowships</h3>
                <div className="space-y-2">
                  {profile.fellowships.map((fellowship, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-3 rounded-lg bg-purple-50 border border-purple-200">
                      <Award className="w-4 h-4 text-purple-600" />
                      <span className="text-sm text-gray-900">{fellowship}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Work History & Affiliations */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Work History & Affiliations</h2>
            <div className="space-y-4">
              {profile.workHistory.length > 0 ? (
                profile.workHistory.map((work, index) => (
                  <div key={index} className="flex gap-4 p-4 rounded-xl bg-gradient-to-br from-gray-50 to-white border border-gray-200">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0 ${
                      work.position === 'Current Position' ? 'from-green-500 to-green-600' :
                      work.roleType === 'Affiliation' ? 'from-blue-500 to-blue-600' :
                      'from-purple-500 to-purple-600'
                    }`}>
                      <Building2 className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{work.position}</p>
                          <p className="text-sm text-gray-600 mt-1">{work.hospital}</p>
                          {work.address && (
                            <p className="text-xs text-gray-500 mt-1">{work.address}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 ml-2">
                          <Clock className="w-3 h-3 text-gray-500" />
                          <p className="text-xs text-gray-500">{work.period}</p>
                        </div>
                      </div>
                      {(work.roleType || work.roleDesignation || work.clinicalPrivilege) && (
                        <div className="mt-2 pt-2 border-t border-gray-200 space-y-1">
                          {work.roleType && (
                            <p className="text-xs text-gray-600">
                              <span className="font-medium">Role Type:</span> {work.roleType}
                            </p>
                          )}
                          {work.roleDesignation && (
                            <p className="text-xs text-gray-600">
                              <span className="font-medium">Designation:</span> {work.roleDesignation}
                            </p>
                          )}
                          {work.clinicalPrivilege && (
                            <p className="text-xs text-gray-600">
                              <span className="font-medium">Clinical Privilege:</span> {work.clinicalPrivilege}
                            </p>
                          )}
                          {work.privilegeValidTo && (
                            <p className="text-xs text-gray-500">
                              Valid until: {work.privilegeValidTo}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No work history available</p>
              )}
            </div>
          </Card>
        </div>

        {/* Services Offered */}
        {profile.servicesOffered.length > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Services Offered</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {profile.servicesOffered.map((service, index) => (
                <div key={index} className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-blue-50 to-white border border-blue-200">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-gray-900 font-medium">{service}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Certifications */}
        {profile.certifications.length > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Certifications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {profile.certifications.map((cert, index) => (
                <div key={index} className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-white border border-indigo-200">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                    <Award className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-gray-900 font-medium">{cert}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Achievements */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Achievements & Awards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profile.achievements.length > 0 ? (
              profile.achievements.map((achievement, index) => (
                <div key={index} className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-yellow-50 to-white border border-yellow-200">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center flex-shrink-0">
                    <Award className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-gray-900 font-medium">{achievement}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No achievements listed</p>
            )}
          </div>
        </Card>

        {/* Contact Information - At the end */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Contact Information</h2>
          {isEditing ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input 
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({...profile, email: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input 
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({...profile, phone: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input 
                  value={profile.address}
                  onChange={(e) => setProfile({...profile, address: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Languages Spoken</Label>
                <Input 
                  value={profile.languages.join(', ')}
                  onChange={(e) => setProfile({...profile, languages: e.target.value.split(',').map(l => l.trim()).filter(Boolean)})}
                  placeholder="English, Hindi, Telugu"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Emergency Contact Name</Label>
                  <Input 
                    value={profile.emergencyContactName || ''}
                    onChange={(e) => setProfile({...profile, emergencyContactName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Relation</Label>
                  <Input 
                    value={profile.emergencyContactRelation || ''}
                    onChange={(e) => setProfile({...profile, emergencyContactRelation: e.target.value})}
                    placeholder="Spouse, Parent, etc."
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Emergency Contact Phone</Label>
                <Input 
                  type="tel"
                  value={profile.emergencyContactPhone || ''}
                  onChange={(e) => setProfile({...profile, emergencyContactPhone: e.target.value})}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50">
                <Mail className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="text-gray-900">{profile.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50">
                <Phone className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="text-gray-900">{profile.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50">
                <MapPin className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="text-gray-900">{profile.address}</p>
                </div>
              </div>
              {profile.languages.length > 0 && (
                <div className="p-4 rounded-xl bg-gray-50">
                  <p className="text-sm text-gray-500 mb-2">Languages Spoken</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.languages.map((lang, idx) => (
                      <Badge key={idx} variant="outline" className="bg-green-50 text-green-700">
                        {lang}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {(profile.emergencyContactName || profile.emergencyContactPhone) && (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                  <p className="text-sm font-semibold text-gray-900 mb-3">Emergency Contact</p>
                  <div className="space-y-2">
                    {profile.emergencyContactName && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">{profile.emergencyContactName}</span>
                          {profile.emergencyContactRelation && (
                            <span className="text-gray-500"> ({profile.emergencyContactRelation})</span>
                          )}
                        </p>
                      </div>
                    )}
                    {profile.emergencyContactPhone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <p className="text-sm text-gray-700">{profile.emergencyContactPhone}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  )
}
