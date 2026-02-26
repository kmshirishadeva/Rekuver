import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

// Types for the modular database structure
export interface DoctorData {
  doc_id?: string
  full_name: string
  email: string
  mobile_number: string
  password?: string
  regno: string
  gender: string
  dob: string
  photo?: string
  address_line1: string
  address_line2?: string
  city: string
  state: string
  pincode: string
  country: string
  permanent_address_line1?: string
  permanent_address_line2?: string
  permanent_city?: string
  permanent_state?: string
  permanent_pincode?: string
  permanent_country?: string
  practice_address_line1?: string
  practice_address_line2?: string
  practice_city?: string
  practice_state?: string
  practice_pincode?: string
  practice_country?: string
  aadhaar_number?: string
  languages_spoken: string[]
  emergency_contact_name?: string
  emergency_contact_relation?: string
  emergency_contact_phone?: string
  role?: string
  active_status?: boolean
  verified?: boolean
}

export interface MedicalRegistrationData {
  regno: string
  doc_id: string
  medical_council: string
  registration_number: string
  registration_year: string
  registration_certificate_url?: string
  primary_specialty: string
  subspecialties: string[]
}

export interface EducationData {
  regno: string
  highest_qualification: string
  other_highest_qualification?: string
  qualifications: Array<{
    degree: string
    college: string
    university: string
    year: string
    certificate_url?: string
    certificate_type?: string
  }>
}

export interface ProfessionalExperienceData {
  regno: string
  years_of_experience: number
  current_hospital: string
  other_affiliations: any[]
  clinical_privileges: string[]
  disciplinary_declaration: string
  disciplinary_details?: string
}

export interface PracticeSetupData {
  regno: string
  consultation_modes: string[]
  opd_schedule: any[]
  teleconsult_slots?: string
  consultation_fee: number
  follow_up_fee?: number
  follow_up_window?: string
  cancellation_policy: string
}

export interface KycFinancialData {
  regno: string
  pan: string
  name_on_pan: string
  gstin?: string
  bank_account_holder: string
  account_number: string
  ifsc: string
  bank_name: string
  bank_branch: string
  cancelled_cheque_url?: string
  upi_id?: string
}

export interface ComplianceData {
  regno: string
  terms_consent: boolean
  telemedicine_consent?: boolean
  phi_consent: boolean
  marketing_consent?: boolean
}

export interface PublicProfileData {
  regno: string
  short_bio: string
  detailed_bio?: string
  services_offered: string
  education_awards?: string
  social_links?: string
}

export interface DocumentsData {
  regno: string
  photo_id_url?: string
  address_proof_url?: string
  other_certifications_url: string[]
}

export interface PlatformAccessData {
  regno: string
  preferred_display_name: string
  username: string
  two_factor_method: string
  verification_call_window: string
  authorized_signature: string
  signature_date: string
  signature_place: string
}

// Create doctor record
export async function createDoctor(data: DoctorData): Promise<{ data: any; error: any }> {
  return await supabase
    .from('doctor')
    .insert(data)
    .select()
}

// Create medical registration record
export async function createMedicalRegistration(data: MedicalRegistrationData): Promise<{ data: any; error: any }> {
  return await supabase
    .from('medical_registration')
    .insert(data)
    .select()
}

// Create education record
export async function createEducation(data: EducationData): Promise<{ data: any; error: any }> {
  try {
    console.log('🔍 Creating education record with data:', {
      regno: data.regno,
      highest_qualification: data.highest_qualification,
      qualifications_count: data.qualifications.length
    })

    // First, create the education record
    const { data: educationData, error: educationError } = await supabase
      .from('education')
      .insert({
        doctor_id: data.regno, // Using regno as doctor_id for now
        highest_qualification: data.highest_qualification,
        other_highest_qualification: data.other_highest_qualification || null
      })
      .select()

    if (educationError) {
      console.error('❌ Error creating education record:', educationError)
      return { data: null, error: educationError }
    }

    // Then, create individual qualification records
    const qualificationRecords = data.qualifications.map(qual => ({
      doctor_id: data.regno, // Using regno as doctor_id for now
      degree: qual.degree,
      college: qual.college,
      university: qual.university,
      year_of_completion: qual.year,
      certificate_url: qual.certificate_url || null,
      certificate_type: qual.certificate_type || null
    }))

    const { data: qualificationsData, error: qualificationsError } = await supabase
      .from('qualifications')
      .insert(qualificationRecords)
      .select()

    if (qualificationsError) {
      console.error('❌ Error creating qualification records:', qualificationsError)
      return { data: null, error: qualificationsError }
    }

    console.log('✅ Education and qualification records created successfully:', {
      education: educationData,
      qualifications: qualificationsData
    })
    
    return { 
      data: { 
        education: educationData, 
        qualifications: qualificationsData 
      }, 
      error: null 
    }
  } catch (error) {
    console.error('❌ Unexpected error in createEducation:', error)
    return { data: null, error }
  }
}

// Create professional experience record
export async function createProfessionalExperience(data: ProfessionalExperienceData): Promise<{ data: any; error: any }> {
  return await supabase
    .from('professional_experience')
    .insert(data)
    .select()
}

// Create practice setup record
export async function createPracticeSetup(data: PracticeSetupData): Promise<{ data: any; error: any }> {
  return await supabase
    .from('practice_setup')
    .insert(data)
    .select()
}

// Create KYC financial record
export async function createKycFinancial(data: KycFinancialData): Promise<{ data: any; error: any }> {
  return await supabase
    .from('kyc_financial')
    .insert(data)
    .select()
}

// Create compliance record
export async function createCompliance(data: ComplianceData): Promise<{ data: any; error: any }> {
  return await supabase
    .from('compliance')
    .insert(data)
    .select()
}

// Create public profile record
export async function createPublicProfile(data: PublicProfileData): Promise<{ data: any; error: any }> {
  return await supabase
    .from('public_profile')
    .insert(data)
    .select()
}

// Create documents record
export async function createDocuments(data: DocumentsData): Promise<{ data: any; error: any }> {
  return await supabase
    .from('documents')
    .insert(data)
    .select()
}

// Create platform access record
export async function createPlatformAccess(data: PlatformAccessData): Promise<{ data: any; error: any }> {
  return await supabase
    .from('platform_access')
    .insert(data)
    .select()
}

// Complete doctor onboarding - creates all records in sequence (NO FILE UPLOADS)
export async function completeDoctorOnboardingNoFiles(formData: any): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('Starting complete doctor onboarding (no files)...')
    
    // Generate unique regno if not provided
    const regno = formData.registrationNumber || `DOC${Date.now()}`
    
    console.log('Using regno:', regno)
    console.log('🔍 Registration number from form:', formData.registrationNumber)
    
    // Validate required fields
    if (!formData.medicalCouncil) {
      return { success: false, error: 'Medical council is required' }
    }
    if (!formData.registrationNumber) {
      return { success: false, error: 'Registration number is required' }
    }
    if (!formData.registrationYear) {
      return { success: false, error: 'Registration year is required' }
    }
    if (!formData.primarySpecialty) {
      return { success: false, error: 'Primary specialty is required' }
    }
    
    // Check if regno already exists
    console.log('🔍 Checking if regno already exists...')
    const { data: existingRegno, error: regnoCheckError } = await supabase
      .from('medical_registration')
      .select('regno')
      .eq('regno', regno)
      .single()
    
    if (existingRegno) {
      return { success: false, error: `Registration number ${regno} already exists` }
    }
    
    if (regnoCheckError && regnoCheckError.code !== 'PGRST116') { // PGRST116 is "not found" error
      console.error('Error checking regno:', regnoCheckError)
      return { success: false, error: 'Error checking registration number' }
    }
    
    console.log('✅ Registration number is available')
    console.log('🔍 Form data received:', {
      fullName: formData.fullName,
      email: formData.email,
      mobileNumber: formData.mobileNumber,
      gender: formData.gender,
      dateOfBirth: formData.dateOfBirth,
      medicalCouncil: formData.medicalCouncil,
      registrationNumber: formData.registrationNumber,
      registrationYear: formData.registrationYear,
      primarySpecialty: formData.primarySpecialty,
      subspecialties: formData.subspecialties
    })
    
    // 1. First, find the existing doctor record by email
    console.log('🔍 Looking for existing doctor record...')
    const { data: existingDoctor, error: findError } = await supabase
      .from('doctor')
      .select('doc_id, email')
      .eq('email', formData.email)
      .single()
    
    if (findError) {
      console.error('❌ Could not find existing doctor record:', findError.message)
      return { success: false, error: 'Could not find existing doctor record. Please sign up first.' }
    }
    
    console.log('✅ Found existing doctor record:', existingDoctor.doc_id)
    
    // 2. Update the existing doctor record with additional information
    const doctorUpdateData = {
      full_name: formData.fullName,
      mobile_number: formData.mobileNumber ? formData.mobileNumber.replace(/\D/g, '').slice(0, 10) : null,
      regno: regno,
      gender: formData.gender ? formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1) : null,
      dob: formData.dateOfBirth.toISOString().split('T')[0],
      photo: null, // No file upload
      address_line1: formData.addressLine1,
      address_line2: formData.addressLine2 || null,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      country: formData.country,
      permanent_address_line1: formData.permanentAddress || null,
      permanent_address_line2: null,
      permanent_city: null,
      permanent_state: null,
      permanent_pincode: null,
      permanent_country: null,
      practice_address_line1: formData.practiceAddress || null,
      practice_address_line2: null,
      practice_city: null,
      practice_state: null,
      practice_pincode: null,
      practice_country: null,
      aadhaar_number: formData.aadhaarNumber || null,
      languages_spoken: formData.languages || ['English'],
      emergency_contact_name: formData.emergencyContactName || '',
      emergency_contact_relation: formData.emergencyContactRelation || '',
      emergency_contact_phone: formData.emergencyContactPhone || '',
      role: 'doctor',
      active_status: true,
      verified: true
    }
    
    console.log('🔍 Updating doctor with data:', {
      gender: doctorUpdateData.gender,
      mobile_number: doctorUpdateData.mobile_number,
      full_name: doctorUpdateData.full_name,
      verified: doctorUpdateData.verified,
      role: doctorUpdateData.role,
      active_status: doctorUpdateData.active_status
    })
    
    const { data: doctorResult, error: doctorError } = await supabase
      .from('doctor')
      .update(doctorUpdateData)
      .eq('doc_id', existingDoctor.doc_id)
      .select()
      .single()
    
    if (doctorError) {
      console.error('Doctor update error:', doctorError)
      console.error('Doctor data being updated:', doctorUpdateData)
      return { success: false, error: `Failed to update doctor record: ${doctorError.message}` }
    }
    
    console.log('Doctor updated successfully:', doctorResult)
    const docId = doctorResult.doc_id
    
    // 3. Create medical registration
    const medicalRegData: MedicalRegistrationData = {
      regno: regno,
      doc_id: docId,
      medical_council: formData.medicalCouncil,
      registration_number: formData.registrationNumber,
      registration_year: formData.registrationYear,
      registration_certificate_url: null, // No file upload
      primary_specialty: formData.primarySpecialty,
      subspecialties: formData.subspecialties || []
    }
    
    console.log('🔍 Medical registration data being created:', {
      regno: medicalRegData.regno,
      doc_id: medicalRegData.doc_id,
      medical_council: medicalRegData.medical_council,
      registration_number: medicalRegData.registration_number,
      primary_specialty: medicalRegData.primary_specialty
    })
    console.log('Creating medical registration...')
    const { error: medicalRegError } = await createMedicalRegistration(medicalRegData)
    if (medicalRegError) {
      console.error('Medical registration error:', medicalRegError)
      console.error('Medical registration error details:', {
        message: medicalRegError.message,
        details: medicalRegError.details,
        hint: medicalRegError.hint,
        code: medicalRegError.code
      })
      console.error('Medical registration data being inserted:', medicalRegData)
      return { success: false, error: 'Failed to create medical registration' }
    }
    
    // 4. Create education record
    const educationData: EducationData = {
      regno: regno,
      highest_qualification: formData.highestQualification,
      other_highest_qualification: formData.otherHighestQualification || null,
      qualifications: formData.qualifications.map(qual => ({
        degree: qual.degree,
        college: qual.college,
        university: qual.university,
        year: qual.year,
        certificate_url: null, // No file uploads for now
        certificate_type: null
      }))
    }
    
    console.log('🔍 Education data being created:', {
      regno: educationData.regno,
      highest_qualification: educationData.highest_qualification,
      other_highest_qualification: educationData.other_highest_qualification,
      qualifications_count: educationData.qualifications.length
    })
    console.log('Creating education...')
    const { error: educationError } = await createEducation(educationData)
    if (educationError) {
      console.error('Education error:', educationError)
      return { success: false, error: 'Failed to create education record' }
    }
    
    // 5. Create professional experience
    const experienceData: ProfessionalExperienceData = {
      regno: regno,
      years_of_experience: parseInt(formData.yearsOfExperience),
      current_hospital: formData.currentHospital,
      other_affiliations: formData.otherAffiliations || [],
      clinical_privileges: formData.clinicalPrivileges || ['General Practice'],
      disciplinary_declaration: formData.disciplinaryDeclaration,
      disciplinary_details: formData.disciplinaryDetails || ''
    }
    
    console.log('Creating professional experience...')
    const { error: experienceError } = await createProfessionalExperience(experienceData)
    if (experienceError) {
      console.error('Experience error:', experienceError)
      return { success: false, error: 'Failed to create professional experience record' }
    }
    
    // 6. Create practice setup
    const practiceData: PracticeSetupData = {
      regno: regno,
      consultation_modes: formData.consultationModes || ['In-person'],
      opd_schedule: formData.opdSchedule || [{ day: 'Monday', startTime: '09:00', endTime: '17:00' }],
      teleconsult_slots: formData.teleconsultSlots || '',
      consultation_fee: parseFloat(formData.consultationFee),
      follow_up_fee: formData.followUpFee ? parseFloat(formData.followUpFee) : undefined,
      follow_up_window: formData.followUpWindow || '',
      cancellation_policy: formData.cancellationPolicy
    }
    
    console.log('Creating practice setup...')
    const { error: practiceError } = await createPracticeSetup(practiceData)
    if (practiceError) {
      console.error('Practice setup error:', practiceError)
      return { success: false, error: 'Failed to create practice setup record' }
    }
    
    // 7. Create KYC financial
    const kycData: KycFinancialData = {
      regno: regno,
      pan: formData.pan,
      name_on_pan: formData.nameOnPan,
      gstin: formData.gstin || '',
      bank_account_holder: formData.bankAccountHolder,
      account_number: formData.accountNumber,
      ifsc: formData.ifsc,
      bank_name: formData.bankName,
      bank_branch: formData.bankBranch,
      cancelled_cheque_url: null, // No file upload
      upi_id: formData.upiId || null
    }
    
    console.log('Creating KYC financial...')
    const { error: kycError } = await createKycFinancial(kycData)
    if (kycError) {
      console.error('KYC error:', kycError)
      return { success: false, error: 'Failed to create KYC financial record' }
    }
    
    // 8. Create compliance
    const complianceData: ComplianceData = {
      regno: regno,
      terms_consent: formData.termsConsent,
      telemedicine_consent: formData.telemedicineConsent || false,
      phi_consent: formData.phiConsent,
      marketing_consent: formData.marketingConsent || false
    }
    
    console.log('Creating compliance...')
    const { error: complianceError } = await createCompliance(complianceData)
    if (complianceError) {
      console.error('Compliance error:', complianceError)
      return { success: false, error: 'Failed to create compliance record' }
    }
    
    // 9. Create public profile
    const profileData: PublicProfileData = {
      regno: regno,
      short_bio: formData.shortBio,
      detailed_bio: formData.detailedBio || '',
      services_offered: formData.servicesOffered,
      education_awards: formData.educationAwards || '',
      social_links: formData.socialLinks || ''
    }
    
    console.log('Creating public profile...')
    const { error: profileError } = await createPublicProfile(profileData)
    if (profileError) {
      console.error('Public profile error:', profileError)
      return { success: false, error: 'Failed to create public profile record' }
    }
    
    // 10. Create documents
    const documentsData: DocumentsData = {
      regno: regno,
      photo_id_url: null, // No file upload
      address_proof_url: null, // No file upload
      other_certifications_url: [] // No file uploads
    }
    
    console.log('Creating documents...')
    const { error: documentsError } = await createDocuments(documentsData)
    if (documentsError) {
      console.error('Documents error:', documentsError)
      return { success: false, error: 'Failed to create documents record' }
    }
    
    // 11. Create platform access
    const platformData: PlatformAccessData = {
      regno: regno,
      preferred_display_name: formData.preferredDisplayName,
      username: formData.username,
      two_factor_method: formData.twoFactorMethod,
      verification_call_window: formData.verificationCallWindow,
      authorized_signature: formData.authorizedSignature,
      signature_date: formData.signatureDate,
      signature_place: formData.signaturePlace
    }
    
    console.log('Creating platform access...')
    const { error: platformError } = await createPlatformAccess(platformData)
    if (platformError) {
      console.error('Platform access error:', platformError)
      return { success: false, error: 'Failed to create platform access record' }
    }
    
    console.log('All records created successfully!')
    return { success: true }
    
  } catch (error) {
    console.error('Complete onboarding error:', error)
    return { success: false, error: 'An unexpected error occurred during onboarding' }
  }
}
