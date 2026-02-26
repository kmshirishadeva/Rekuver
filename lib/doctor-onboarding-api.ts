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
  qualification_certificates_url: string[]
  medical_degree: string
  medical_college: string
  university_board: string
  graduation_year: string
  postgraduate_degree?: string
  pg_college?: string
  pg_university?: string
  pg_year?: string
  superspecialty_degree?: string
  superspecialty_college?: string
  superspecialty_university?: string
  superspecialty_year?: string
  fellowships_url: string[]
  additional_certifications?: string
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

// Upload file to Supabase Storage (using centralized utility)
export async function uploadFile(file: File, bucket: string, fileName: string): Promise<string | null> {
  try {
    const { uploadFile: uploadFileUtil } = await import('./file-upload')
    
    const isPublic = bucket === 'doctor-photos' || bucket === 'patient-photos'
    
    const result = await uploadFileUtil({
      bucket: bucket,
      path: fileName,
      file: file,
      maxSizeMB: bucket.includes('photo') ? 5 : 10,
      allowedTypes: bucket.includes('photo') 
        ? ['image/jpeg', 'image/png', 'image/jpg']
        : ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
      public: isPublic
    })
    
    if (result.success && result.url) {
      return result.url
    } else {
      console.error('Upload error:', result.error)
      return null
    }
  } catch (error) {
    console.error('Upload error:', error)
    return null
  }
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
  return await supabase
    .from('education')
    .insert(data)
    .select()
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

// Complete doctor onboarding - creates all records in sequence
export async function completeDoctorOnboarding(formData: any): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('Starting complete doctor onboarding...')
    
    // Generate unique regno if not provided
    const regno = formData.registrationNumber || `DOC${Date.now()}`
    
    // Upload files first
    const uploadedFiles: Record<string, string> = {}
    
    // Upload photo
    if (formData.photo && formData.photo.length > 0) {
      const file = formData.photo[0]
      const fileExt = file.name.split('.').pop()
      const fileName = `doctor-photo-${Date.now()}.${fileExt}`
      const photoUrl = await uploadFile(file, 'doctor-photos', fileName)
      if (photoUrl) uploadedFiles.photo = photoUrl
    }
    
    // Upload registration certificate
    if (formData.registrationCertificate && formData.registrationCertificate.length > 0) {
      const file = formData.registrationCertificate[0]
      const fileExt = file.name.split('.').pop()
      const fileName = `registration-cert-${Date.now()}.${fileExt}`
      const certUrl = await uploadFile(file, 'doctor-documents', fileName)
      if (certUrl) uploadedFiles.registrationCertificate = certUrl
    }
    
    // Upload qualification certificates
    if (formData.qualificationCertificates && formData.qualificationCertificates.length > 0) {
      const certUrls: string[] = []
      for (let i = 0; i < formData.qualificationCertificates.length; i++) {
        const file = formData.qualificationCertificates[i]
        const fileExt = file.name.split('.').pop()
        const fileName = `qualification-cert-${Date.now()}-${i}.${fileExt}`
        const certUrl = await uploadFile(file, 'doctor-documents', fileName)
        if (certUrl) certUrls.push(certUrl)
      }
      uploadedFiles.qualificationCertificates = certUrls
    }
    
    // Upload cancelled cheque
    if (formData.cancelledCheque && formData.cancelledCheque.length > 0) {
      const file = formData.cancelledCheque[0]
      const fileExt = file.name.split('.').pop()
      const fileName = `cancelled-cheque-${Date.now()}.${fileExt}`
      const chequeUrl = await uploadFile(file, 'doctor-documents', fileName)
      if (chequeUrl) uploadedFiles.cancelledCheque = chequeUrl
    }
    
    // Upload photo ID
    if (formData.photoId && formData.photoId.length > 0) {
      const file = formData.photoId[0]
      const fileExt = file.name.split('.').pop()
      const fileName = `photo-id-${Date.now()}.${fileExt}`
      const photoIdUrl = await uploadFile(file, 'doctor-documents', fileName)
      if (photoIdUrl) uploadedFiles.photoId = photoIdUrl
    }
    
    // Upload address proof
    if (formData.addressProof && formData.addressProof.length > 0) {
      const file = formData.addressProof[0]
      const fileExt = file.name.split('.').pop()
      const fileName = `address-proof-${Date.now()}.${fileExt}`
      const addressProofUrl = await uploadFile(file, 'doctor-documents', fileName)
      if (addressProofUrl) uploadedFiles.addressProof = addressProofUrl
    }
    
    // Upload other certifications
    if (formData.otherCertifications && formData.otherCertifications.length > 0) {
      const certUrls: string[] = []
      for (let i = 0; i < formData.otherCertifications.length; i++) {
        const file = formData.otherCertifications[i]
        const fileExt = file.name.split('.').pop()
        const fileName = `other-cert-${Date.now()}-${i}.${fileExt}`
        const certUrl = await uploadFile(file, 'doctor-documents', fileName)
        if (certUrl) certUrls.push(certUrl)
      }
      uploadedFiles.otherCertifications = certUrls
    }
    
    console.log('Files uploaded:', uploadedFiles)
    
    // 1. Create doctor record first
    const doctorData: DoctorData = {
      full_name: formData.fullName,
      email: formData.email,
      mobile_number: formData.mobileNumber,
      regno: regno,
      gender: formData.gender,
      dob: formData.dateOfBirth.toISOString().split('T')[0],
      photo: uploadedFiles.photo || '',
      address_line1: formData.addressLine1,
      address_line2: formData.addressLine2 || '',
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      country: formData.country,
      languages_spoken: formData.languages || [],
      emergency_contact_name: formData.emergencyContactName || '',
      emergency_contact_relation: formData.emergencyContactRelation || '',
      emergency_contact_phone: formData.emergencyContactPhone || '',
      role: 'doctor',
      active_status: true,
      verified: false
    }
    
    const { data: doctorResult, error: doctorError } = await createDoctor(doctorData)
    if (doctorError) {
      console.error('Doctor creation error:', doctorError)
      console.error('Doctor data being inserted:', doctorData)
      return { success: false, error: `Failed to create doctor record: ${doctorError.message}` }
    }
    
    console.log('Doctor created:', doctorResult)
    const docId = doctorResult[0].doc_id
    
    // 2. Create medical registration
    const medicalRegData: MedicalRegistrationData = {
      regno: regno,
      doc_id: docId,
      medical_council: formData.medicalCouncil,
      registration_number: formData.registrationNumber,
      registration_year: formData.registrationYear,
      registration_certificate_url: uploadedFiles.registrationCertificate || '',
      primary_specialty: formData.primarySpecialty,
      subspecialties: formData.subspecialties || []
    }
    
    const { error: medicalRegError } = await createMedicalRegistration(medicalRegData)
    if (medicalRegError) {
      console.error('Medical registration error:', medicalRegError)
      return { success: false, error: 'Failed to create medical registration' }
    }
    
    // 3. Create education record
    const educationData: EducationData = {
      regno: regno,
      highest_qualification: formData.highestQualification,
      qualification_certificates_url: uploadedFiles.qualificationCertificates || [],
      medical_degree: formData.medicalDegree,
      medical_college: formData.medicalCollege,
      university_board: formData.universityBoard,
      graduation_year: formData.graduationYear,
      postgraduate_degree: formData.postgraduateDegree || '',
      pg_college: formData.pgCollege || '',
      pg_university: formData.pgUniversity || '',
      pg_year: formData.pgYear || '',
      superspecialty_degree: formData.superspecialtyDegree || '',
      superspecialty_college: formData.superspecialtyCollege || '',
      superspecialty_university: formData.superspecialtyUniversity || '',
      superspecialty_year: formData.superspecialtyYear || '',
      fellowships_url: [],
      additional_certifications: formData.additionalCertifications || ''
    }
    
    const { error: educationError } = await createEducation(educationData)
    if (educationError) {
      console.error('Education error:', educationError)
      return { success: false, error: 'Failed to create education record' }
    }
    
    // 4. Create professional experience
    const experienceData: ProfessionalExperienceData = {
      regno: regno,
      years_of_experience: parseInt(formData.yearsOfExperience),
      current_hospital: formData.currentHospital,
      other_affiliations: formData.otherAffiliations || [],
      clinical_privileges: formData.clinicalPrivileges || [],
      disciplinary_declaration: formData.disciplinaryDeclaration,
      disciplinary_details: formData.disciplinaryDetails || ''
    }
    
    const { error: experienceError } = await createProfessionalExperience(experienceData)
    if (experienceError) {
      console.error('Experience error:', experienceError)
      return { success: false, error: 'Failed to create professional experience record' }
    }
    
    // 5. Create practice setup
    const practiceData: PracticeSetupData = {
      regno: regno,
      consultation_modes: formData.consultationModes || [],
      opd_schedule: formData.opdSchedule || [],
      teleconsult_slots: formData.teleconsultSlots || '',
      consultation_fee: parseFloat(formData.consultationFee),
      follow_up_fee: formData.followUpFee ? parseFloat(formData.followUpFee) : undefined,
      follow_up_window: formData.followUpWindow || '',
      cancellation_policy: formData.cancellationPolicy
    }
    
    const { error: practiceError } = await createPracticeSetup(practiceData)
    if (practiceError) {
      console.error('Practice setup error:', practiceError)
      return { success: false, error: 'Failed to create practice setup record' }
    }
    
    // 6. Create KYC financial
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
      cancelled_cheque_url: uploadedFiles.cancelledCheque || '',
      upi_id: formData.upiId || ''
    }
    
    const { error: kycError } = await createKycFinancial(kycData)
    if (kycError) {
      console.error('KYC error:', kycError)
      return { success: false, error: 'Failed to create KYC financial record' }
    }
    
    // 7. Create compliance
    const complianceData: ComplianceData = {
      regno: regno,
      terms_consent: formData.termsConsent,
      telemedicine_consent: formData.telemedicineConsent || false,
      phi_consent: formData.phiConsent,
      marketing_consent: formData.marketingConsent || false
    }
    
    const { error: complianceError } = await createCompliance(complianceData)
    if (complianceError) {
      console.error('Compliance error:', complianceError)
      return { success: false, error: 'Failed to create compliance record' }
    }
    
    // 8. Create public profile
    const profileData: PublicProfileData = {
      regno: regno,
      short_bio: formData.shortBio,
      detailed_bio: formData.detailedBio || '',
      services_offered: formData.servicesOffered,
      education_awards: formData.educationAwards || '',
      social_links: formData.socialLinks || ''
    }
    
    const { error: profileError } = await createPublicProfile(profileData)
    if (profileError) {
      console.error('Public profile error:', profileError)
      return { success: false, error: 'Failed to create public profile record' }
    }
    
    // 9. Create documents
    const documentsData: DocumentsData = {
      regno: regno,
      photo_id_url: uploadedFiles.photoId || '',
      address_proof_url: uploadedFiles.addressProof || '',
      other_certifications_url: uploadedFiles.otherCertifications || []
    }
    
    const { error: documentsError } = await createDocuments(documentsData)
    if (documentsError) {
      console.error('Documents error:', documentsError)
      return { success: false, error: 'Failed to create documents record' }
    }
    
    // 10. Create platform access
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
