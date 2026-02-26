/**
 * Doctors API utility
 * Handles fetching doctor information for public viewing
 */

import { supabase } from './supabase/client'

export interface Doctor {
  Doc_id: string
  full_name: string | null
  email: string | null
  phone_number: string | null
  specialization: string | null
  experience_years: number | null
  hospital_affiliation: string | null
  professional_registration_number: string | null
  bio: string | null
  photo_url?: string | null
  created_at: string
  // Education fields
  education?: {
    highest_qualification: string | null
    medical_degree: string | null
    medical_college: string | null
    university_board: string | null
    graduation_year: string | null
    postgraduate_degree: string | null
    pg_college: string | null
    pg_university: string | null
    pg_year: string | null
    superspecialty_degree: string | null
    superspecialty_college: string | null
    superspecialty_university: string | null
    superspecialty_year: string | null
    additional_certifications: string | null
  } | null
  // Experience fields
  experience?: {
    post_mbbs_experience: string | null
    post_pg_experience: string | null
    post_super_specialty_experience: string | null
    current_primary_hospital: any | null
    other_affiliations: any[] | null
  } | null
  // Additional fields
  languages_spoken?: string[] | string | null
  gender?: string | null
  dob?: string | null
  age?: number | null
  subspecialties?: string[] | null
}

export interface DoctorWithHospital extends Doctor {
  hospitals?: {
    Hos_id: string
    name: string | null
    city: string | null
  }[]
}

/**
 * Get all doctors (public view)
 */
export async function getAllDoctors(): Promise<{
  success: boolean
  doctors?: Doctor[]
  error?: string
}> {
  try {
    // First, try to get doctors without join (in case join fails)
    const { data: doctorsData, error: doctorsError } = await supabase
      .from('doctor')
      .select('*')
      .order('full_name', { ascending: true })

    if (doctorsError) {
      console.error('Error fetching doctors:', doctorsError)
      return {
        success: false,
        error: doctorsError.message || 'Failed to fetch doctors'
      }
    }

    // Get all medical registrations (professional info)
    const { data: registrationsData } = await supabase
      .from('medical_registration')
      .select('regno, doc_id, primary_specialty, subspecialties')

    // Create maps for quick lookup
    const registrationMap = new Map(
      (registrationsData || []).map((reg: any) => [reg.doc_id || reg.Doc_id, reg])
    )
    const regnoMap = new Map(
      (registrationsData || []).map((reg: any) => [reg.regno, reg])
    )

    // Get all education records
    const regnos = Array.from(regnoMap.keys()).filter((r): r is string => !!r)
    const { data: educationData } = regnos.length > 0 ? await supabase
      .from('education')
      .select('regno, highest_qualification, medical_degree, medical_college, university_board, graduation_year, postgraduate_degree, pg_college, pg_university, pg_year, superspecialty_degree, superspecialty_college, superspecialty_university, superspecialty_year, additional_certifications')
      .in('regno', regnos) : { data: null, error: null }

    // Get all professional experience records
    const { data: experienceData } = regnos.length > 0 ? await supabase
      .from('professional_experience')
      .select('regno, post_mbbs_experience, post_pg_experience, post_super_specialty_experience, current_primary_hospital, other_affiliations')
      .in('regno', regnos) : { data: null, error: null }

    // Get all public profiles (for bio)
    const { data: profileData } = regnos.length > 0 ? await supabase
      .from('public_profile')
      .select('regno, short_bio, detailed_bio, services_offered, education_awards')
      .in('regno', regnos) : { data: null, error: null }

    // Create maps for education, experience, and profile
    const educationMap = new Map(
      (educationData || []).map((edu: any) => [edu.regno, edu])
    )
    const experienceMap = new Map(
      (experienceData || []).map((exp: any) => [exp.regno, exp])
    )
    const profileMap = new Map(
      (profileData || []).map((prof: any) => [prof.regno, prof])
    )

    // Merge doctors with all related data
    const doctors = (doctorsData || []).map((doctor: any) => {
      // Handle both Doc_id and doc_id (case sensitivity)
      const docId = doctor.Doc_id || doctor.doc_id
      const registration = docId ? registrationMap.get(docId) : null
      const regno = registration?.regno
      
      // Get related data
      const education = regno ? educationMap.get(regno) : null
      const experience = regno ? experienceMap.get(regno) : null
      const profile = regno ? profileMap.get(regno) : null

      // Calculate total experience years
      let totalExperience = 0
      if (experience) {
        const mbbsExp = parseInt(experience.post_mbbs_experience || '0', 10) || 0
        const pgExp = parseInt(experience.post_pg_experience || '0', 10) || 0
        const superExp = parseInt(experience.post_super_specialty_experience || '0', 10) || 0
        totalExperience = mbbsExp + pgExp + superExp
      }

      return {
        ...doctor,
        specialization: registration?.primary_specialty || null,
        subspecialties: registration?.subspecialties || null,
        experience_years: totalExperience || null,
        bio: profile?.detailed_bio || profile?.short_bio || null,
        photo_url: doctor.photo_url || doctor.photo || doctor.Photo || null,
        verified: doctor.verified !== false,
        education: education ? {
          highest_qualification: education.highest_qualification || null,
          medical_degree: education.medical_degree || null,
          medical_college: education.medical_college || null,
          university_board: education.university_board || null,
          graduation_year: education.graduation_year || null,
          postgraduate_degree: education.postgraduate_degree || null,
          pg_college: education.pg_college || null,
          pg_university: education.pg_university || null,
          pg_year: education.pg_year || null,
          superspecialty_degree: education.superspecialty_degree || null,
          superspecialty_college: education.superspecialty_college || null,
          superspecialty_university: education.superspecialty_university || null,
          superspecialty_year: education.superspecialty_year || null,
          additional_certifications: education.additional_certifications || null
        } : null,
        experience: experience ? {
          post_mbbs_experience: experience.post_mbbs_experience || null,
          post_pg_experience: experience.post_pg_experience || null,
          post_super_specialty_experience: experience.post_super_specialty_experience || null,
          current_primary_hospital: experience.current_primary_hospital || null,
          other_affiliations: experience.other_affiliations || null
        } : null,
        languages_spoken: doctor.languages_spoken || null,
        gender: doctor.gender || doctor.Gender || null,
        dob: doctor.dob || doctor.DOB || null,
        age: doctor.age || doctor.Age || null,
        professional_registration_number: registration?.registration_number || doctor.regno || null
      }
    })

    return {
      success: true,
      doctors
    }
  } catch (error: any) {
    console.error('Error getting doctors:', error)
    return {
      success: false,
      error: error?.message || 'Failed to fetch doctors'
    }
  }

}

/**
 * Get a single doctor by ID with comprehensive data
 */
export async function getDoctorById(doctorId: string): Promise<{
  success: boolean
  doctor?: Doctor & {
    averageRating: number
    totalReviews: number
    patientCount: number
    verified: boolean
    available: boolean
    hospitals?: Array<{ Hos_id: string; name: string | null; city: string | null }>
  }
  error?: string
}> {
  try {
    // Validate doctorId
    if (!doctorId || typeof doctorId !== 'string' || doctorId.trim() === '') {
      return {
        success: false,
        error: 'Invalid doctor ID'
      }
    }

    // Get doctor info - try doc_id first (lowercase, PostgreSQL convention)
    let doctor: any = null
    let doctorError: any = null
    
    // Try lowercase doc_id first (most common in PostgreSQL)
    const { data: doctorData, error: error1 } = await supabase
      .from('doctor')
      .select('*')
      .eq('doc_id', doctorId.trim())
      .single()
    
    // If column doesn't exist error, try Doc_id (capital D)
    if (error1 && (error1.message?.includes('does not exist') || error1.message?.includes('column'))) {
      const { data: doctorData2, error: error2 } = await supabase
        .from('doctor')
        .select('*')
        .eq('Doc_id', doctorId.trim())
        .single()
      
      doctor = doctorData2
      doctorError = error2
    } else {
      doctor = doctorData
      doctorError = error1
    }

    if (doctorError) {
      console.error('Error fetching doctor:', doctorError)
      return {
        success: false,
        error: doctorError.message || 'Failed to fetch doctor'
      }
    }

    if (!doctor) {
      return {
        success: false,
        error: 'Doctor not found'
      }
    }

    const docId = doctor.Doc_id || doctor.doc_id

    // Get medical registration
    const { data: registrationData } = await supabase
        .from('medical_registration')
      .select('regno, doc_id, primary_specialty, subspecialties, registration_number')
        .eq('doc_id', docId)
      .maybeSingle()

    const regno = registrationData?.regno

    // Get education, experience, and profile data
    const { data: educationData } = regno ? await supabase
      .from('education')
      .select('regno, highest_qualification, medical_degree, medical_college, university_board, graduation_year, postgraduate_degree, pg_college, pg_university, pg_year, superspecialty_degree, superspecialty_college, superspecialty_university, superspecialty_year, additional_certifications')
      .eq('regno', regno)
      .maybeSingle() : { data: null, error: null }

    const { data: experienceData } = regno ? await supabase
      .from('professional_experience')
      .select('regno, post_mbbs_experience, post_pg_experience, post_super_specialty_experience, current_primary_hospital, other_affiliations')
      .eq('regno', regno)
      .maybeSingle() : { data: null, error: null }

    const { data: profileData } = regno ? await supabase
      .from('public_profile')
      .select('regno, short_bio, detailed_bio, services_offered, education_awards')
      .eq('regno', regno)
      .maybeSingle() : { data: null, error: null }

    // Calculate total experience years
    let totalExperience = 0
    if (experienceData) {
      const mbbsExp = parseInt(experienceData.post_mbbs_experience || '0', 10) || 0
      const pgExp = parseInt(experienceData.post_pg_experience || '0', 10) || 0
      const superExp = parseInt(experienceData.post_super_specialty_experience || '0', 10) || 0
      totalExperience = mbbsExp + pgExp + superExp
    }

    // Get ratings
    const ratingsResult = docId ? await getDoctorRatings(docId) : { success: true, averageRating: 0, totalReviews: 0, reviews: [] }

    // Get hospitals
    const { data: docHosp } = await supabase
      .from('doc_hosp')
      .select(`
        doc_hos_id,
        Doc_Hos_id,
        hos_id,
        Hos_id,
        hospital:hos_id (
          hos_id,
          Hos_id,
          name,
          city,
          address,
          Address
        )
      `)
      .eq('doc_id', docId)

    const hospitals = (docHosp || [])
      .map((dh: any) => ({
        Hos_id: dh.hospital?.Hos_id || dh.hospital?.hos_id || dh.Hos_id || dh.hos_id,
        name: dh.hospital?.name || null,
        city: dh.hospital?.city || null,
        address: dh.hospital?.address || dh.hospital?.Address || null
      }))
      .filter((h: any) => h.Hos_id)

    // Get patient count
    let patientCount = 0
    if (docHosp && docHosp.length > 0) {
      const docHosIds = docHosp
        .map((dh: any) => dh.doc_hos_id || dh.Doc_Hos_id)
        .filter((id): id is string => !!id)

      if (docHosIds.length > 0) {
        const { data: appointments } = await supabase
          .from('appointment')
          .select('pid, Pid')
          .in('doc_hos_id', docHosIds)

        if (appointments && appointments.length > 0) {
          const uniquePatients = new Set(
            appointments
              .map((apt: any) => apt.pid || apt.Pid)
              .filter((pid): id is string => !!pid)
          )
          patientCount = uniquePatients.size
        }
      }
    }

    return {
      success: true,
      doctor: {
        ...doctor,
        specialization: registrationData?.primary_specialty || null,
        subspecialties: registrationData?.subspecialties || null,
        experience_years: totalExperience || null,
        bio: profileData?.detailed_bio || profileData?.short_bio || null,
        photo_url: doctor.photo_url || doctor.photo || doctor.Photo || null,
        verified: doctor.verified !== false,
        professional_registration_number: registrationData?.registration_number || doctor.regno || null,
        education: educationData ? {
          highest_qualification: educationData.highest_qualification || null,
          medical_degree: educationData.medical_degree || null,
          medical_college: educationData.medical_college || null,
          university_board: educationData.university_board || null,
          graduation_year: educationData.graduation_year || null,
          postgraduate_degree: educationData.postgraduate_degree || null,
          pg_college: educationData.pg_college || null,
          pg_university: educationData.pg_university || null,
          pg_year: educationData.pg_year || null,
          superspecialty_degree: educationData.superspecialty_degree || null,
          superspecialty_college: educationData.superspecialty_college || null,
          superspecialty_university: educationData.superspecialty_university || null,
          superspecialty_year: educationData.superspecialty_year || null,
          additional_certifications: educationData.additional_certifications || null
        } : null,
        experience: experienceData ? {
          post_mbbs_experience: experienceData.post_mbbs_experience || null,
          post_pg_experience: experienceData.post_pg_experience || null,
          post_super_specialty_experience: experienceData.post_super_specialty_experience || null,
          current_primary_hospital: experienceData.current_primary_hospital || null,
          other_affiliations: experienceData.other_affiliations || null
        } : null,
        averageRating: ratingsResult.averageRating || 0,
        totalReviews: ratingsResult.totalReviews || 0,
        patientCount,
        available: true,
        hospitals: hospitals.length > 0 ? hospitals : undefined
      }
    }
  } catch (error: any) {
    console.error('Error getting doctor:', error)
    return {
      success: false,
      error: error?.message || 'Failed to fetch doctor'
    }
  }
}

/**
 * Search doctors by name, specialization, or city
 */
export async function searchDoctors(query: string): Promise<{
  success: boolean
  doctors?: Doctor[]
  error?: string
}> {
  try {
    const searchQuery = query.toLowerCase().trim()
    
    if (!searchQuery) {
      return getAllDoctors()
    }

    // Search in doctor table
    const { data: doctorsData, error: doctorsError } = await supabase
      .from('doctor')
      .select('*')
      .or(`full_name.ilike.%${searchQuery}%`)
      .order('full_name', { ascending: true })

    if (doctorsError) {
      console.error('Error searching doctors:', doctorsError)
      return {
        success: false,
        error: doctorsError.message || 'Failed to search doctors'
      }
    }

    // Get all medical registrations for matching
    const { data: registrationsData } = await supabase
      .from('medical_registration')
      .select('regno, doc_id, primary_specialty, subspecialties')

    const registrationMap = new Map(
      (registrationsData || []).map((reg: any) => [reg.doc_id || reg.Doc_id, reg])
    )
    const regnoMap = new Map(
      (registrationsData || []).map((reg: any) => [reg.regno, reg])
    )

    // Get related data (same as getAllDoctors)
    const regnos = Array.from(regnoMap.keys()).filter((r): r is string => !!r)
    const { data: educationData } = regnos.length > 0 ? await supabase
      .from('education')
      .select('regno, highest_qualification, medical_degree, medical_college, university_board, graduation_year, postgraduate_degree, pg_college, pg_university, pg_year, superspecialty_degree, superspecialty_college, superspecialty_university, superspecialty_year, additional_certifications')
      .in('regno', regnos) : { data: null, error: null }

    const { data: experienceData } = regnos.length > 0 ? await supabase
      .from('professional_experience')
      .select('regno, post_mbbs_experience, post_pg_experience, post_super_specialty_experience, current_primary_hospital, other_affiliations')
      .in('regno', regnos) : { data: null, error: null }

    const { data: profileData } = regnos.length > 0 ? await supabase
      .from('public_profile')
      .select('regno, short_bio, detailed_bio, services_offered, education_awards')
      .in('regno', regnos) : { data: null, error: null }

    const educationMap = new Map(
      (educationData || []).map((edu: any) => [edu.regno, edu])
    )
    const experienceMap = new Map(
      (experienceData || []).map((exp: any) => [exp.regno, exp])
    )
    const profileMap = new Map(
      (profileData || []).map((prof: any) => [prof.regno, prof])
    )

    // Map the data and filter by specialization if needed
    const doctors = (doctorsData || [])
      .map((doctor: any) => {
        // Handle both Doc_id and doc_id (case sensitivity)
        const docId = doctor.Doc_id || doctor.doc_id
        const registration = docId ? registrationMap.get(docId) : null
        const regno = registration?.regno
        
        const education = regno ? educationMap.get(regno) : null
        const experience = regno ? experienceMap.get(regno) : null
        const profile = regno ? profileMap.get(regno) : null

        let totalExperience = 0
        if (experience) {
          const mbbsExp = parseInt(experience.post_mbbs_experience || '0', 10) || 0
          const pgExp = parseInt(experience.post_pg_experience || '0', 10) || 0
          const superExp = parseInt(experience.post_super_specialty_experience || '0', 10) || 0
          totalExperience = mbbsExp + pgExp + superExp
        }

        return {
          ...doctor,
          specialization: registration?.primary_specialty || null,
          subspecialties: registration?.subspecialties || null,
          experience_years: totalExperience || null,
          bio: profile?.detailed_bio || profile?.short_bio || null,
          photo_url: doctor.photo_url || doctor.photo || doctor.Photo || null,
          verified: doctor.verified !== false,
          education: education ? {
            highest_qualification: education.highest_qualification || null,
            medical_degree: education.medical_degree || null,
            medical_college: education.medical_college || null,
            university_board: education.university_board || null,
            graduation_year: education.graduation_year || null,
            postgraduate_degree: education.postgraduate_degree || null,
            pg_college: education.pg_college || null,
            pg_university: education.pg_university || null,
            pg_year: education.pg_year || null,
            superspecialty_degree: education.superspecialty_degree || null,
            superspecialty_college: education.superspecialty_college || null,
            superspecialty_university: education.superspecialty_university || null,
            superspecialty_year: education.superspecialty_year || null,
            additional_certifications: education.additional_certifications || null
          } : null,
          experience: experience ? {
            post_mbbs_experience: experience.post_mbbs_experience || null,
            post_pg_experience: experience.post_pg_experience || null,
            post_super_specialty_experience: experience.post_super_specialty_experience || null,
            current_primary_hospital: experience.current_primary_hospital || null,
            other_affiliations: experience.other_affiliations || null
          } : null,
          languages_spoken: doctor.languages_spoken || null,
          gender: doctor.gender || doctor.Gender || null,
          dob: doctor.dob || doctor.DOB || null,
          age: doctor.age || doctor.Age || null,
          professional_registration_number: registration?.registration_number || doctor.regno || null
        }
      })
      .filter((doctor: Doctor) => {
        const nameMatch = doctor.full_name?.toLowerCase().includes(searchQuery) || false
        const spec = doctor.specialization?.toLowerCase() || ''
        const specMatch = spec.includes(searchQuery)
        return nameMatch || specMatch
      })

    return {
      success: true,
      doctors
    }
  } catch (error: any) {
    console.error('Error searching doctors:', error)
    return {
      success: false,
      error: error?.message || 'Failed to search doctors'
    }
  }
}

/**
 * Filter doctors by specialization
 */
export async function getDoctorsBySpecialization(specialization: string): Promise<{
  success: boolean
  doctors?: Doctor[]
  error?: string
}> {
  try {
    // Get all doctors
    const { data: doctorsData, error: doctorsError } = await supabase
      .from('doctor')
      .select('*')
      .order('full_name', { ascending: true })

    if (doctorsError) {
      console.error('Error filtering doctors:', doctorsError)
      return {
        success: false,
        error: doctorsError.message || 'Failed to filter doctors'
      }
    }

    // Get all medical registrations
    const { data: registrationsData } = await supabase
      .from('medical_registration')
      .select('regno, doc_id, primary_specialty, subspecialties')

    const registrationMap = new Map(
      (registrationsData || []).map((reg: any) => [reg.doc_id || reg.Doc_id, reg])
    )
    const regnoMap = new Map(
      (registrationsData || []).map((reg: any) => [reg.regno, reg])
    )

    // Get related data
    const regnos = Array.from(regnoMap.keys()).filter((r): r is string => !!r)
    const { data: educationData } = regnos.length > 0 ? await supabase
      .from('education')
      .select('regno, highest_qualification, medical_degree, medical_college, university_board, graduation_year, postgraduate_degree, pg_college, pg_university, pg_year, superspecialty_degree, superspecialty_college, superspecialty_university, superspecialty_year, additional_certifications')
      .in('regno', regnos) : { data: null, error: null }

    const { data: experienceData } = regnos.length > 0 ? await supabase
      .from('professional_experience')
      .select('regno, post_mbbs_experience, post_pg_experience, post_super_specialty_experience, current_primary_hospital, other_affiliations')
      .in('regno', regnos) : { data: null, error: null }

    const { data: profileData } = regnos.length > 0 ? await supabase
      .from('public_profile')
      .select('regno, short_bio, detailed_bio, services_offered, education_awards')
      .in('regno', regnos) : { data: null, error: null }

    const educationMap = new Map(
      (educationData || []).map((edu: any) => [edu.regno, edu])
    )
    const experienceMap = new Map(
      (experienceData || []).map((exp: any) => [exp.regno, exp])
    )
    const profileMap = new Map(
      (profileData || []).map((prof: any) => [prof.regno, prof])
    )

    // Map and filter by specialization
    const doctors = (doctorsData || [])
      .map((doctor: any) => {
        // Handle both Doc_id and doc_id (case sensitivity)
        const docId = doctor.Doc_id || doctor.doc_id
        const registration = docId ? registrationMap.get(docId) : null
        const regno = registration?.regno
        
        const education = regno ? educationMap.get(regno) : null
        const experience = regno ? experienceMap.get(regno) : null
        const profile = regno ? profileMap.get(regno) : null

        let totalExperience = 0
        if (experience) {
          const mbbsExp = parseInt(experience.post_mbbs_experience || '0', 10) || 0
          const pgExp = parseInt(experience.post_pg_experience || '0', 10) || 0
          const superExp = parseInt(experience.post_super_specialty_experience || '0', 10) || 0
          totalExperience = mbbsExp + pgExp + superExp
        }

        return {
          ...doctor,
          specialization: registration?.primary_specialty || null,
          subspecialties: registration?.subspecialties || null,
          experience_years: totalExperience || null,
          bio: profile?.detailed_bio || profile?.short_bio || null,
          photo_url: doctor.photo_url || doctor.photo || doctor.Photo || null,
          verified: doctor.verified !== false,
          education: education ? {
            highest_qualification: education.highest_qualification || null,
            medical_degree: education.medical_degree || null,
            medical_college: education.medical_college || null,
            university_board: education.university_board || null,
            graduation_year: education.graduation_year || null,
            postgraduate_degree: education.postgraduate_degree || null,
            pg_college: education.pg_college || null,
            pg_university: education.pg_university || null,
            pg_year: education.pg_year || null,
            superspecialty_degree: education.superspecialty_degree || null,
            superspecialty_college: education.superspecialty_college || null,
            superspecialty_university: education.superspecialty_university || null,
            superspecialty_year: education.superspecialty_year || null,
            additional_certifications: education.additional_certifications || null
          } : null,
          experience: experience ? {
            post_mbbs_experience: experience.post_mbbs_experience || null,
            post_pg_experience: experience.post_pg_experience || null,
            post_super_specialty_experience: experience.post_super_specialty_experience || null,
            current_primary_hospital: experience.current_primary_hospital || null,
            other_affiliations: experience.other_affiliations || null
          } : null,
          languages_spoken: doctor.languages_spoken || null,
          gender: doctor.gender || doctor.Gender || null,
          dob: doctor.dob || doctor.DOB || null,
          age: doctor.age || doctor.Age || null,
          professional_registration_number: registration?.registration_number || doctor.regno || null
        }
      })
      .filter((doctor: Doctor) => {
        const spec = doctor.specialization || ''
        return spec === specialization || spec.toLowerCase() === specialization.toLowerCase()
      })

    return {
      success: true,
      doctors
    }
  } catch (error: any) {
    console.error('Error filtering doctors:', error)
    return {
      success: false,
      error: error?.message || 'Failed to filter doctors'
    }
  }
}

/**
 * Get all unique specializations
 */
export async function getAllSpecializations(): Promise<{
  success: boolean
  specializations?: string[]
  error?: string
}> {
  try {
    // Fetch from medical_registration table directly
    const { data, error } = await supabase
      .from('medical_registration')
      .select('primary_specialty')

    if (error) {
      console.error('Error fetching specializations:', error)
      console.error('Error details:', JSON.stringify(error, null, 2))
      
      // Fallback: try to get from doctors and registrations separately
      const { data: doctorData } = await supabase
        .from('doctor')
        .select('Doc_id, doc_id')
      
      const docIds = (doctorData || [])
        .map((d: any) => d.Doc_id || d.doc_id)
        .filter((id): id is string => Boolean(id))

      if (docIds.length > 0) {
        const { data: registrationData } = await supabase
          .from('medical_registration')
          .select('primary_specialty')
          .in('doc_id', docIds)

        const specializations = Array.from(
          new Set(
            (registrationData || [])
              .map((r: any) => r.primary_specialty)
              .filter((spec): spec is string => Boolean(spec) && spec.trim() !== '')
          )
        ) as string[]

        return {
          success: true,
          specializations: specializations.sort()
        }
      }

      return {
        success: false,
        error: error.message || 'Failed to fetch specializations'
      }
    }

    // Extract unique specializations from medical_registration
    const specializations = Array.from(
      new Set(
        data
          ?.map((r: any) => r.primary_specialty)
          .filter((spec): spec is string => Boolean(spec) && spec.trim() !== '')
      )
    ) as string[]

    return {
      success: true,
      specializations: specializations.sort()
    }
  } catch (error: any) {
    console.error('Error getting specializations:', error)
    console.error('Error details:', JSON.stringify(error, null, 2))
    return {
      success: false,
      error: error?.message || 'Failed to fetch specializations'
    }
  }
}

/**
 * Get doctor ratings and reviews from doctor_reviews table
 */
export async function getDoctorRatings(doctorId: string): Promise<{
  success: boolean
  averageRating?: number
  totalReviews?: number
  reviews?: Array<{
    id: string
    rating: number
    review_text: string | null
    created_at: string
  }>
  error?: string
}> {
  try {
    // Get all appointments for this doctor via doc_hosp
    const { data: docHospData } = await supabase
      .from('doc_hosp')
      .select('doc_hos_id')
      .eq('doc_id', doctorId)

    if (!docHospData || docHospData.length === 0) {
      return {
        success: true,
        averageRating: 0,
        totalReviews: 0,
        reviews: []
      }
    }

    const docHosIds = docHospData.map(dh => dh.doc_hos_id || (dh as any).Doc_Hos_id).filter((id): id is string => !!id)

    if (docHosIds.length === 0) {
      return {
        success: true,
        averageRating: 0,
        totalReviews: 0,
        reviews: []
      }
    }

    // Get all appointments for these doc_hos_ids
    const { data: appointments } = await supabase
      .from('appointment')
      .select('ap_no, Ap_no')
      .in('doc_hos_id', docHosIds)

    if (!appointments || appointments.length === 0) {
      return {
        success: true,
        averageRating: 0,
        totalReviews: 0,
        reviews: []
      }
    }

    const appointmentIds = appointments
      .map(apt => apt.ap_no || apt.Ap_no)
      .filter((id): id is string => !!id)

    if (appointmentIds.length === 0) {
      return {
        success: true,
        averageRating: 0,
        totalReviews: 0,
        reviews: []
      }
    }

    // Get all reviews for these appointments
    const { data: reviews, error: reviewsError } = await supabase
      .from('doctor_reviews')
      .select('id, rating, review_text, created_at')
      .in('appointment_id', appointmentIds)
      .order('created_at', { ascending: false })

    if (reviewsError) {
      // If table doesn't exist, return empty
      if (reviewsError.message?.includes('does not exist') || reviewsError.message?.includes('relation')) {
        return {
          success: true,
          averageRating: 0,
          totalReviews: 0,
          reviews: []
        }
      }
      console.error('Error fetching doctor ratings:', reviewsError)
      return {
        success: false,
        error: reviewsError.message
      }
    }

    const reviewsList = reviews || []
    const totalReviews = reviewsList.length
    const averageRating = totalReviews > 0
      ? reviewsList.reduce((sum, r) => sum + r.rating, 0) / totalReviews
      : 0

    return {
      success: true,
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews,
      reviews: reviewsList
    }
  } catch (error: unknown) {
    console.error('Unexpected error fetching doctor ratings:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch doctor ratings'
    }
  }
}

/**
 * Get all doctors with ratings and reviews
 */
export async function getAllDoctorsWithRatings(): Promise<{
  success: boolean
  doctors?: Array<Doctor & {
    averageRating: number
    totalReviews: number
    patientCount: number
    verified: boolean
    available: boolean
    hospitals?: Array<{ Hos_id: string; name: string | null; city: string | null }>
  }>
  error?: string
}> {
  try {
    // Get all doctors
    const result = await getAllDoctors()
    if (!result.success || !result.doctors) {
      return result as any
    }

    // Get all doctor IDs
    const doctorIds = result.doctors
      .map(d => d.Doc_id || (d as any).doc_id)
      .filter((id): id is string => !!id)

    // Get ratings and patient counts for all doctors
    const doctorsWithRatings = await Promise.all(
      result.doctors.map(async (doctor) => {
        const docId = doctor.Doc_id || (doctor as any).doc_id
        const ratingsResult = docId ? await getDoctorRatings(docId) : { success: true, averageRating: 0, totalReviews: 0, reviews: [] }
        
        // Get hospitals for this doctor
        const { data: docHosp } = await supabase
          .from('doc_hosp')
          .select(`
            doc_hos_id,
            Doc_Hos_id,
            hos_id,
            Hos_id,
            hospital:hos_id (
              hos_id,
              Hos_id,
              name,
              city
            )
          `)
          .eq('doc_id', docId)

        const hospitals = (docHosp || [])
          .map((dh: any) => ({
            Hos_id: dh.hospital?.Hos_id || dh.hospital?.hos_id || dh.Hos_id || dh.hos_id,
            name: dh.hospital?.name || null,
            city: dh.hospital?.city || null
          }))
          .filter((h: any) => h.Hos_id)

        // Get patient count from appointments
        let patientCount = 0
        if (docHosp && docHosp.length > 0) {
          const docHosIds = docHosp
            .map((dh: any) => dh.doc_hos_id || dh.Doc_Hos_id)
            .filter((id): id is string => !!id)

          if (docHosIds.length > 0) {
            const { data: appointments } = await supabase
              .from('appointment')
              .select('pid, Pid')
              .in('doc_hos_id', docHosIds)

            if (appointments && appointments.length > 0) {
              // Count unique patients
              const uniquePatients = new Set(
                appointments
                  .map((apt: any) => apt.pid || apt.Pid)
                  .filter((pid): pid is string => !!pid)
              )
              patientCount = uniquePatients.size
            }
          }
        }

        return {
          ...doctor,
          averageRating: ratingsResult.averageRating || 0,
          totalReviews: ratingsResult.totalReviews || 0,
          patientCount,
          verified: doctor.verified !== false, // Default to verified if not explicitly false
          available: true, // Default to available
          hospitals: hospitals.length > 0 ? hospitals : undefined
        }
      })
    )

    return {
      success: true,
      doctors: doctorsWithRatings
    }
  } catch (error: unknown) {
    console.error('Error getting doctors with ratings:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch doctors with ratings'
    }
  }
}

