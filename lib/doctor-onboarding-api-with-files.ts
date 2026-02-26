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
  regno?: string
  gender?: string
  dob?: string
  age?: number
  photo?: string
  address_line1?: string
  address_line2?: string
  city?: string
  state?: string
  pincode?: string
  country?: string
  languages_spoken?: string[]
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
  post_mbbs_experience: string
  post_pg_experience?: string
  post_super_specialty_experience?: string
  current_primary_hospital: any // JSONB object
  other_affiliations?: any[] // JSONB array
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
  telemedicine_consent: boolean
  phi_consent: boolean
  marketing_consent: boolean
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
  other_certifications_url?: string[]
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

// File upload function (using centralized utility)
async function uploadFile(file: File, bucket: string, path: string): Promise<string | null> {
  try {
    const { uploadFile: uploadFileUtil } = await import('./file-upload')
    
    // doctor-photos is configured as public bucket
    const isPublic = bucket === 'doctor-photos' || bucket === 'patient-photos'
    
    console.log(`[uploadFile wrapper] Uploading to bucket "${bucket}" (public: ${isPublic})`)
    
    const result = await uploadFileUtil({
      bucket: bucket,
      path: path,
      file: file,
      maxSizeMB: bucket.includes('photo') ? 5 : 10,
      allowedTypes: bucket.includes('photo') 
        ? ['image/jpeg', 'image/png', 'image/jpg']
        : ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
      public: isPublic
    })
    
    if (result.success && result.url) {
      console.log(`[uploadFile wrapper] Upload successful: ${result.url}`)
      return result.url
    } else {
      console.error('[uploadFile wrapper] Upload error:', result.error)
      return null
    }
  } catch (error) {
    console.error('[uploadFile wrapper] File upload exception:', error)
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

// Update doctor record
export async function updateDoctor(docId: string, data: Partial<DoctorData>): Promise<{ data: any; error: any }> {
  return await supabase
    .from('doctor')
    .update(data)
    .eq('doc_id', docId)
    .select()
}

// Create medical registration record
export async function createMedicalRegistration(data: MedicalRegistrationData): Promise<{ data: any; error: any }> {
  console.log('Inserting into medical_registration with data:', data)
  const result = await supabase
    .from('medical_registration')
    .insert(data)
    .select()
  console.log('medical_registration insert result:', result)
  return result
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

// Complete doctor onboarding with file uploads
export async function completeDoctorOnboardingWithFiles(formData: any): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('Starting complete doctor onboarding with files...')
    
    // Check if user is authenticated
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    if (sessionError) {
      console.error('❌ Session error:', sessionError)
    }
    if (!session) {
      console.warn('⚠️ No active session found. File uploads may fail, but database operations will continue.')
    } else {
      console.log('✅ User authenticated:', session.user.email)
    }
    
    // Generate unique regno - combine registration number with timestamp to ensure uniqueness
    const regno = formData.registrationNumber 
      ? `${formData.registrationNumber}-${Date.now()}` 
      : `DOC-${Date.now()}`
    
    console.log('Generated unique regno:', regno)
    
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

    // 1. Find existing doctor by email
    console.log('🔍 Looking up doctor by email:', formData.email)
    const { data: existingDoctor, error: doctorError } = await supabase
      .from('doctor')
      .select('doc_id, email')
      .eq('email', formData.email)
      .single()

    console.log('🔍 Doctor lookup result:', { 
      hasData: !!existingDoctor, 
      hasError: !!doctorError,
      error: doctorError ? JSON.stringify(doctorError, null, 2) : null,
      doctor: existingDoctor
    })

    if (doctorError) {
      console.error('❌ Doctor lookup error:', JSON.stringify(doctorError, null, 2))
      return { 
        success: false, 
        error: `Doctor lookup failed: ${doctorError.message || 'Unknown error'}. Please ensure you have completed signup and the doctor record exists in the database.` 
      }
    }
    
    if (!existingDoctor) {
      console.error('❌ Doctor not found for email:', formData.email)
      return { 
        success: false, 
        error: `Doctor not found with email: ${formData.email}. Please complete signup first to create a doctor record.` 
      }
    }

    const docId = existingDoctor.doc_id
    console.log('✅ Doctor found with doc_id:', docId)

    // 2. Log what files we received from the form
    console.log('📁 Files received from form:', {
      photo: formData.photo ? (Array.isArray(formData.photo) ? `Array[${formData.photo.length}]` : 'File') : 'none',
      aadhaarDocument: formData.aadhaarDocument ? (Array.isArray(formData.aadhaarDocument) ? `Array[${formData.aadhaarDocument.length}]` : 'File') : 'none',
      registrationCertificate: formData.registrationCertificate ? (Array.isArray(formData.registrationCertificate) ? `Array[${formData.registrationCertificate.length}]` : 'File') : 'none',
      cancelledCheque: formData.cancelledCheque ? (Array.isArray(formData.cancelledCheque) ? `Array[${formData.cancelledCheque.length}]` : 'File') : 'none',
      qualifications_count: formData.qualifications?.length || 0,
      qualifications_with_certs: formData.qualifications?.filter((q: any) => q?.certificate).length || 0
    })

    // 2. Upload files - Handle both File and File[] from FileUpload component
    let photoUrl: string | null = null
    let aadhaarUrl: string | null = null
    let registrationCertificateUrl: string | null = null
    const qualificationCertUrls: string[] = [] // Will be populated when uploading qualification certificates

    // Helper function to extract first file from File or File[]
    const getFirstFile = (fileData: any): File | null => {
      if (!fileData) return null
      if (fileData instanceof File) return fileData
      if (Array.isArray(fileData) && fileData.length > 0 && fileData[0] instanceof File) {
        return fileData[0]
      }
      return null
    }

    // Helper function to extract all files from File or File[]
    const getAllFiles = (fileData: any): File[] => {
      if (!fileData) return []
      if (fileData instanceof File) return [fileData]
      if (Array.isArray(fileData)) {
        return fileData.filter((f): f is File => f instanceof File)
      }
      return []
    }

    // Upload photo (can be single File or File[])
    console.log('📤 Starting file uploads...')
    const photoFile = getFirstFile(formData.photo)
    if (photoFile) {
      console.log('📤 Uploading photo:', photoFile.name, 'Size:', photoFile.size, 'Type:', photoFile.type)
      try {
        const photoPath = `doctors/${docId}/photo_${Date.now()}.${photoFile.name.split('.').pop()}`
        console.log('📤 Photo upload path:', photoPath)
        console.log('⏳ Calling uploadFile...')
        
        // Add timeout to prevent hanging (reduced to 10 seconds for faster failure)
        const uploadPromise = uploadFile(photoFile, 'doctor-photos', photoPath)
        const timeoutPromise = new Promise<string | null>((_, reject) => 
          setTimeout(() => reject(new Error('Photo upload timeout after 10 seconds')), 10000)
        )
        
        photoUrl = await Promise.race([uploadPromise, timeoutPromise])
        if (photoUrl) {
          console.log('✅ Photo uploaded:', photoUrl)
        } else {
          console.warn('⚠️ Photo upload returned null - continuing without photo URL')
          photoUrl = null
        }
      } catch (error: any) {
        console.error('❌ Photo upload error:', error?.message || error)
        console.warn('⚠️ Continuing without photo upload - will save record without photo URL')
        console.warn('💡 Tip: Check if "doctor-photos" bucket exists in Supabase Storage and has proper RLS policies')
        // Continue with other uploads even if photo fails
        photoUrl = null
      }
    } else {
      console.log('ℹ️ No photo file provided')
    }

    // Upload Aadhaar document (check both aadhaarDocument and aadhaarFile fields)
    const aadhaarFile = getFirstFile(formData.aadhaarDocument || formData.aadhaarFile)
    if (aadhaarFile) {
      console.log('📤 Uploading Aadhaar document:', aadhaarFile.name)
      try {
        const aadhaarPath = `doctors/${docId}/aadhaar_${Date.now()}.${aadhaarFile.name.split('.').pop()}`
        const uploadPromise = uploadFile(aadhaarFile, 'doctor-documents', aadhaarPath)
        const timeoutPromise = new Promise<string | null>((_, reject) => 
          setTimeout(() => reject(new Error('Aadhaar upload timeout after 10 seconds')), 10000)
        )
        aadhaarUrl = await Promise.race([uploadPromise, timeoutPromise])
        if (aadhaarUrl) {
          console.log('✅ Aadhaar document uploaded:', aadhaarUrl)
        } else {
          console.warn('⚠️ Aadhaar upload returned null - continuing without Aadhaar URL')
          aadhaarUrl = null
        }
      } catch (error: any) {
        console.error('❌ Aadhaar upload error:', error?.message || error)
        console.warn('⚠️ Continuing without Aadhaar upload - will save record without Aadhaar URL')
        console.warn('💡 Tip: Check if "doctor-documents" bucket exists in Supabase Storage and has proper RLS policies')
        // Continue with other uploads
        aadhaarUrl = null
      }
    } else {
      console.log('ℹ️ No Aadhaar document provided')
    }

    // Upload registration certificate (can be array, take first file)
    const regCertFile = getFirstFile(formData.registrationCertificate)
    if (regCertFile) {
      console.log('📤 Uploading registration certificate:', regCertFile.name)
      try {
        const regPath = `doctors/${docId}/registration_${Date.now()}.${regCertFile.name.split('.').pop()}`
        const uploadPromise = uploadFile(regCertFile, 'doctor-documents', regPath)
        const timeoutPromise = new Promise<string | null>((_, reject) => 
          setTimeout(() => reject(new Error('Registration certificate upload timeout after 10 seconds')), 10000)
        )
        registrationCertificateUrl = await Promise.race([uploadPromise, timeoutPromise])
        if (registrationCertificateUrl) {
          console.log('✅ Registration certificate uploaded:', registrationCertificateUrl)
        } else {
          console.warn('⚠️ Registration certificate upload returned null - continuing without URL')
          registrationCertificateUrl = null
        }
      } catch (error: any) {
        console.error('❌ Registration certificate upload error:', error?.message || error)
        console.warn('⚠️ Continuing without registration certificate upload')
        registrationCertificateUrl = null
      }
    } else {
      console.log('ℹ️ No registration certificate provided')
    }

    // Upload additional documents (will be stored in documents table)
    let photoIdUrl: string | null = null
    let addressProofUrl: string | null = null
    let cancelledChequeUrl: string | null = null
    const otherCertificationsUrls: string[] = []

    // Upload photo ID (if provided)
    const photoIdFile = getFirstFile(formData.photoId || formData.photoID)
    if (photoIdFile) {
      try {
        const photoIdPath = `doctors/${docId}/photo_id_${Date.now()}.${photoIdFile.name.split('.').pop()}`
        const uploadPromise = uploadFile(photoIdFile, 'doctor-documents', photoIdPath)
        const timeoutPromise = new Promise<string | null>((_, reject) => 
          setTimeout(() => reject(new Error('Photo ID upload timeout after 10 seconds')), 10000)
        )
        photoIdUrl = await Promise.race([uploadPromise, timeoutPromise])
        if (photoIdUrl) {
          console.log('✅ Photo ID uploaded:', photoIdUrl)
        } else {
          console.warn('⚠️ Photo ID upload returned null')
          photoIdUrl = null
        }
      } catch (error: any) {
        console.error('❌ Photo ID upload error:', error?.message || error)
        console.warn('⚠️ Continuing without Photo ID upload')
        photoIdUrl = null
      }
    }

    // Upload address proof (if provided)
    const addressProofFile = getFirstFile(formData.addressProof || formData.address_proof)
    if (addressProofFile) {
      try {
        const addressProofPath = `doctors/${docId}/address_proof_${Date.now()}.${addressProofFile.name.split('.').pop()}`
        const uploadPromise = uploadFile(addressProofFile, 'doctor-documents', addressProofPath)
        const timeoutPromise = new Promise<string | null>((_, reject) => 
          setTimeout(() => reject(new Error('Address proof upload timeout after 10 seconds')), 10000)
        )
        addressProofUrl = await Promise.race([uploadPromise, timeoutPromise])
        if (addressProofUrl) {
          console.log('✅ Address proof uploaded:', addressProofUrl)
        } else {
          console.warn('⚠️ Address proof upload returned null')
          addressProofUrl = null
        }
      } catch (error: any) {
        console.error('❌ Address proof upload error:', error?.message || error)
        console.warn('⚠️ Continuing without Address proof upload')
        addressProofUrl = null
      }
    }

    // Upload cancelled cheque (if provided) - FileUpload returns File[]
    const cancelledChequeFile = getFirstFile(formData.cancelledCheque || formData.cancelled_cheque)
    if (cancelledChequeFile) {
      try {
        const chequePath = `doctors/${docId}/cancelled_cheque_${Date.now()}.${cancelledChequeFile.name.split('.').pop()}`
        const uploadPromise = uploadFile(cancelledChequeFile, 'doctor-documents', chequePath)
        const timeoutPromise = new Promise<string | null>((_, reject) => 
          setTimeout(() => reject(new Error('Cancelled cheque upload timeout after 10 seconds')), 10000)
        )
        cancelledChequeUrl = await Promise.race([uploadPromise, timeoutPromise])
        if (cancelledChequeUrl) {
          console.log('✅ Cancelled cheque uploaded:', cancelledChequeUrl)
        } else {
          console.warn('⚠️ Cancelled cheque upload returned null')
          cancelledChequeUrl = null
        }
      } catch (error: any) {
        console.error('❌ Cancelled cheque upload error:', error?.message || error)
        console.warn('⚠️ Continuing without Cancelled cheque upload')
        cancelledChequeUrl = null
      }
    } else {
      console.log('ℹ️ No cancelled cheque provided')
    }

    console.log('📋 File uploads completed. Summary:', {
      photo: photoUrl ? '✅' : '❌',
      aadhaar: aadhaarUrl ? '✅' : '❌',
      registration: registrationCertificateUrl ? '✅' : '❌',
      cancelledCheque: cancelledChequeUrl ? '✅' : '❌'
    })
    console.log('⚠️ Note: If uploads failed, continuing with database operations anyway.')
    console.log('📝 Proceeding with database operations (uploads are optional)...')

    // Upload other certifications (if provided)
    const otherCertFiles = getAllFiles(formData.otherCertifications || formData.other_certifications)
    for (let i = 0; i < otherCertFiles.length; i++) {
      const certFile = otherCertFiles[i]
      try {
        const certPath = `doctors/${docId}/other_cert_${i}_${Date.now()}.${certFile.name.split('.').pop()}`
        const uploadPromise = uploadFile(certFile, 'doctor-documents', certPath)
        const timeoutPromise = new Promise<string | null>((_, reject) => 
          setTimeout(() => reject(new Error(`Other certification ${i + 1} upload timeout after 10 seconds`)), 10000)
        )
        const certUrl = await Promise.race([uploadPromise, timeoutPromise])
        if (certUrl) {
          otherCertificationsUrls.push(certUrl)
          console.log(`✅ Other certification ${i + 1} uploaded:`, certUrl)
        } else {
          console.warn(`⚠️ Other certification ${i + 1} upload returned null - skipping`)
        }
      } catch (error: any) {
        console.error(`❌ Other certification ${i + 1} upload error:`, error?.message || error)
        console.warn(`⚠️ Continuing without other certification ${i + 1}`)
        // Continue with next file
      }
    }

    // 3. Update doctor record with onboarding data
    const doctorUpdateData: Partial<DoctorData> = {
      full_name: formData.fullName,
      regno: regno,
      gender: formData.gender ? formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1) : null,
      dob: formData.dateOfBirth ? formData.dateOfBirth.toISOString().split('T')[0] : null,
      age: formData.age || null,
      mobile_number: formData.mobileNumber ? formData.mobileNumber.replace(/\D/g, '').slice(0, 10) : null,
      email: formData.email,
      address_line1: formData.addressLine1,
      address_line2: formData.addressLine2 || null,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      country: formData.country,
      photo: photoUrl,
      languages_spoken: formData.languages || [],
      emergency_contact_name: formData.emergencyContactName || null,
      emergency_contact_relation: formData.emergencyContactRelation || null,
      emergency_contact_phone: formData.emergencyContactPhone || null,
      verified: true, // Mark as verified after onboarding
      active_status: true
    }

    console.log('📝 Step 3: Updating doctor record...')
    console.log('Updating doctor with data:', {
      doc_id: docId,
      full_name: doctorUpdateData.full_name,
      mobile_number: doctorUpdateData.mobile_number,
      photo: doctorUpdateData.photo,
      verified: doctorUpdateData.verified,
      active_status: doctorUpdateData.active_status
    })

    try {
    const { error: updateError } = await updateDoctor(docId, doctorUpdateData)
    if (updateError) {
        console.error('❌ Doctor update error:', JSON.stringify(updateError, null, 2))
        return { success: false, error: `Failed to update doctor record: ${updateError.message || 'Unknown error'}` }
      }
      console.log('✅ Doctor record updated successfully')
    } catch (error) {
      console.error('❌ Doctor update exception:', error)
      return { success: false, error: `Failed to update doctor record: ${(error as Error)?.message || 'Unknown error'}` }
    }

    // 4. Create medical registration
    console.log('📝 Step 4: Creating medical registration...')
    const medicalData: MedicalRegistrationData = {
      regno: regno,
      doc_id: docId,
      medical_council: formData.medicalCouncil,
      registration_number: formData.registrationNumber,
      registration_year: formData.registrationYear,
      registration_certificate_url: registrationCertificateUrl || undefined,
      primary_specialty: formData.primarySpecialty,
      subspecialties: formData.subspecialties || []
    }
    
    console.log('Creating medical registration with data:', {
      regno: medicalData.regno,
      doc_id: medicalData.doc_id,
      medical_council: medicalData.medical_council,
      registration_number: medicalData.registration_number,
      primary_specialty: medicalData.primary_specialty,
      subspecialties: medicalData.subspecialties
    })
    
    try {
    const { data: medicalRegResult, error: medicalError } = await createMedicalRegistration(medicalData)
    
    console.log('Medical registration response:', {
      hasError: !!medicalError,
      hasData: !!medicalRegResult,
        error: medicalError ? JSON.stringify(medicalError, null, 2) : null,
      result: medicalRegResult
    })
    
    if (medicalError) {
        console.error('❌ Medical registration error:', JSON.stringify(medicalError, null, 2))
      return { success: false, error: `Failed to create medical registration: ${medicalError.message || 'Unknown error'}` }
    }
    
    console.log('✅ Medical registration created successfully:', medicalRegResult)
    } catch (error) {
      console.error('❌ Medical registration exception:', error)
      return { success: false, error: `Failed to create medical registration: ${(error as Error)?.message || 'Unknown error'}` }
    }

    // 5. Upload qualification certificates and create education
    const qualifications = formData.qualifications || []
    
    // Upload all qualification certificates (qualificationCertUrls already declared above)
    console.log('📤 Uploading qualification certificates...')
    for (let i = 0; i < qualifications.length; i++) {
      const qual = qualifications[i]
      const certFiles = getAllFiles(qual?.certificate)
      
      for (const certFile of certFiles) {
        try {
          console.log(`📤 Uploading qualification ${i + 1} certificate:`, certFile.name)
          const certPath = `doctors/${docId}/qualification_${i}_${Date.now()}.${certFile.name.split('.').pop()}`
          const uploadPromise = uploadFile(certFile, 'doctor-documents', certPath)
          const timeoutPromise = new Promise<string | null>((_, reject) => 
            setTimeout(() => reject(new Error(`Qualification ${i + 1} certificate upload timeout after 10 seconds`)), 10000)
          )
          const certUrl = await Promise.race([uploadPromise, timeoutPromise])
          if (certUrl) {
            qualificationCertUrls.push(certUrl)
            console.log(`✅ Qualification ${i + 1} certificate uploaded:`, certUrl)
          } else {
            console.warn(`⚠️ Qualification ${i + 1} certificate upload returned null - skipping`)
          }
        } catch (error: any) {
          console.error(`❌ Qualification ${i + 1} certificate upload error:`, error?.message || error)
          console.warn(`⚠️ Continuing without qualification ${i + 1} certificate`)
          // Continue with next certificate
        }
      }
    }
    
    // Map qualifications array to education fields
    const firstQual = qualifications[0] || {}
    const secondQual = qualifications[1] || {}
    const thirdQual = qualifications[2] || {}
    
    const educationData: EducationData = {
      regno: regno,
      highest_qualification: formData.highestQualification || firstQual.degree,
      qualification_certificates_url: qualificationCertUrls, // Now populated with uploaded files
      medical_degree: firstQual.degree || '',
      medical_college: firstQual.college || '',
      university_board: firstQual.university || '',
      graduation_year: firstQual.year || '',
      postgraduate_degree: secondQual.degree || null,
      pg_college: secondQual.college || null,
      pg_university: secondQual.university || null,
      pg_year: secondQual.year || null,
      superspecialty_degree: thirdQual.degree || null,
      superspecialty_college: thirdQual.college || null,
      superspecialty_university: thirdQual.university || null,
      superspecialty_year: thirdQual.year || null,
      fellowships_url: [],
      additional_certifications: qualifications.length > 3 
        ? JSON.stringify(qualifications.slice(3)) 
        : null
    }
    
    console.log('📝 Step 5: Creating education record...')
    console.log('Creating education with certificates:', {
      regno: educationData.regno,
      certificate_count: qualificationCertUrls.length,
      certificates: qualificationCertUrls
    })
    try {
    const { error: educationError } = await createEducation(educationData)
    if (educationError) {
        console.error('❌ Education error:', JSON.stringify(educationError, null, 2))
        return { success: false, error: `Failed to create education record: ${educationError.message || 'Unknown error'}` }
      }
      console.log('✅ Education record created successfully')
    } catch (error) {
      console.error('❌ Education exception:', error)
      return { success: false, error: `Failed to create education record: ${(error as Error)?.message || 'Unknown error'}` }
    }

    // 6. Create professional experience
    const experienceData: ProfessionalExperienceData = {
      regno: regno,
      post_mbbs_experience: formData.postMBBSExperience,
      post_pg_experience: formData.postPGExperience || undefined,
      post_super_specialty_experience: formData.postSuperSpecialtyExperience || undefined,
      current_primary_hospital: formData.currentPrimaryHospital || {},
      other_affiliations: formData.otherAffiliations || [],
      disciplinary_declaration: formData.disciplinaryDeclaration,
      disciplinary_details: formData.disciplinaryDetails || ''
    }
    
    console.log('📝 Step 6: Creating professional experience...')
    try {
    const { error: experienceError } = await createProfessionalExperience(experienceData)
    if (experienceError) {
        console.error('❌ Experience error:', JSON.stringify(experienceError, null, 2))
        return { success: false, error: `Failed to create professional experience record: ${experienceError.message || 'Unknown error'}` }
      }
      console.log('✅ Professional experience created successfully')
    } catch (error) {
      console.error('❌ Experience exception:', error)
      return { success: false, error: `Failed to create professional experience record: ${(error as Error)?.message || 'Unknown error'}` }
    }

    // 7. Create practice setup
    console.log('📝 Step 7: Creating practice setup...')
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
    
    try {
    const { error: practiceError } = await createPracticeSetup(practiceData)
    if (practiceError) {
        console.error('❌ Practice setup error:', JSON.stringify(practiceError, null, 2))
        return { success: false, error: `Failed to create practice setup record: ${practiceError.message || 'Unknown error'}` }
      }
      console.log('✅ Practice setup created successfully')
    } catch (error) {
      console.error('❌ Practice setup exception:', error)
      return { success: false, error: `Failed to create practice setup record: ${(error as Error)?.message || 'Unknown error'}` }
    }

    // 8. Create KYC financial
    console.log('📝 Step 8: Creating KYC financial...')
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
      cancelled_cheque_url: cancelledChequeUrl || undefined,
      upi_id: formData.upiId || null
    }
    
    try {
    const { error: kycError } = await createKycFinancial(kycData)
    if (kycError) {
        console.error('❌ KYC error:', JSON.stringify(kycError, null, 2))
        return { success: false, error: `Failed to create KYC financial record: ${kycError.message || 'Unknown error'}` }
      }
      console.log('✅ KYC financial created successfully')
    } catch (error) {
      console.error('❌ KYC exception:', error)
      return { success: false, error: `Failed to create KYC financial record: ${(error as Error)?.message || 'Unknown error'}` }
    }

    // 9. Create compliance
    console.log('📝 Step 9: Creating compliance...')
    const complianceData: ComplianceData = {
      regno: regno,
      terms_consent: formData.termsConsent,
      telemedicine_consent: formData.telemedicineConsent || false,
      phi_consent: formData.phiConsent,
      marketing_consent: formData.marketingConsent || false
    }
    
    try {
    const { error: complianceError } = await createCompliance(complianceData)
    if (complianceError) {
        console.error('❌ Compliance error:', JSON.stringify(complianceError, null, 2))
        return { success: false, error: `Failed to create compliance record: ${complianceError.message || 'Unknown error'}` }
      }
      console.log('✅ Compliance created successfully')
    } catch (error) {
      console.error('❌ Compliance exception:', error)
      return { success: false, error: `Failed to create compliance record: ${(error as Error)?.message || 'Unknown error'}` }
    }

    // 10. Create public profile
    console.log('📝 Step 10: Creating public profile...')
    const profileData: PublicProfileData = {
      regno: regno,
      short_bio: formData.shortBio,
      detailed_bio: formData.detailedBio || '',
      services_offered: formData.servicesOffered,
      education_awards: formData.educationAwards || '',
      social_links: formData.socialLinks || ''
    }
    
    try {
    const { error: profileError } = await createPublicProfile(profileData)
    if (profileError) {
        console.error('❌ Profile error:', JSON.stringify(profileError, null, 2))
        return { success: false, error: `Failed to create public profile record: ${profileError.message || 'Unknown error'}` }
      }
      console.log('✅ Public profile created successfully')
    } catch (error) {
      console.error('❌ Profile exception:', error)
      return { success: false, error: `Failed to create public profile record: ${(error as Error)?.message || 'Unknown error'}` }
    }

    // 10.5. Create documents record (photo ID, address proof, other certifications)
    if (photoIdUrl || addressProofUrl || otherCertificationsUrls.length > 0) {
      const documentsData: DocumentsData = {
        regno: regno,
        photo_id_url: photoIdUrl || undefined,
        address_proof_url: addressProofUrl || undefined,
        other_certifications_url: otherCertificationsUrls.length > 0 ? otherCertificationsUrls : undefined
      }
      
      console.log('Creating documents record...', {
        regno: documentsData.regno,
        has_photo_id: !!documentsData.photo_id_url,
        has_address_proof: !!documentsData.address_proof_url,
        other_certs_count: documentsData.other_certifications_url?.length || 0
      })
      
      const { error: documentsError } = await createDocuments(documentsData)
      if (documentsError) {
        console.error('Documents error:', documentsError)
        // Don't fail onboarding if documents fail - just log it
        console.warn('Warning: Failed to create documents record, but continuing with onboarding')
      } else {
        console.log('✅ Documents record created successfully')
      }
    }

    // 11. Verify medical_registration exists before creating platform_access
    console.log('📝 Step 11: Creating platform access...')
    console.log('🔍 Verifying medical registration exists...')
    try {
      const { data: verifyReg, error: verifyError } = await supabase
        .from('medical_registration')
        .select('regno')
        .eq('regno', regno)
        .single()
      
      if (verifyError || !verifyReg) {
        console.error('❌ Medical registration verification failed:', verifyError)
        return { 
          success: false, 
          error: `Medical registration not found for regno: ${regno}. Cannot create platform access.` 
        }
      }
      console.log('✅ Medical registration verified')
      
      // Check if username already exists (ignore error if no record found - that's expected)
      console.log('🔍 Checking username availability...')
      const { data: existingUsername, error: usernameCheckError } = await supabase
        .from('platform_access')
        .select('username')
        .eq('username', formData.username)
        .maybeSingle()
      
      if (usernameCheckError && usernameCheckError.code !== 'PGRST116') {
        console.error('❌ Username check error:', usernameCheckError)
        return { 
          success: false, 
          error: `Failed to check username availability: ${usernameCheckError.message}` 
        }
      }
      
      if (existingUsername) {
        console.error('❌ Username already taken:', formData.username)
        return { 
          success: false, 
          error: `Username "${formData.username}" is already taken. Please choose a different username.` 
        }
      }
      console.log('✅ Username available')

    // 11. Create platform access (documents are handled in other sections)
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
    
      console.log('Creating platform access with data:', platformData)
      const { data: platformDataResult, error: platformError } = await createPlatformAccess(platformData)
    if (platformError) {
        console.error('❌ Platform access error:', JSON.stringify(platformError, null, 2))
        console.error('Error code:', platformError.code)
        console.error('Error message:', platformError.message)
        console.error('Error details:', platformError.details)
        console.error('Error hint:', platformError.hint)
        return { 
          success: false, 
          error: `Failed to create platform access record: ${platformError.message || 'Unknown error'}` 
        }
      }
      console.log('✅ Platform access created:', platformDataResult)
    } catch (error) {
      console.error('❌ Platform access exception:', error)
      return { 
        success: false, 
        error: `Failed to create platform access: ${(error as Error)?.message || 'Unknown error'}` 
      }
    }

    // Summary of uploaded files
    console.log('📋 Upload Summary:', {
      photo: photoUrl ? '✅ Uploaded' : '❌ Not provided',
      aadhaar: aadhaarUrl ? '✅ Uploaded' : '❌ Not provided',
      registration_certificate: registrationCertificateUrl ? '✅ Uploaded' : '❌ Not provided',
      qualification_certificates: qualificationCertUrls.length > 0 ? `✅ ${qualificationCertUrls.length} uploaded` : '❌ None provided',
      cancelled_cheque: cancelledChequeUrl ? '✅ Uploaded' : '❌ Not provided',
      photo_id: photoIdUrl ? '✅ Uploaded' : '❌ Not provided',
      address_proof: addressProofUrl ? '✅ Uploaded' : '❌ Not provided',
      other_certifications: otherCertificationsUrls.length > 0 ? `✅ ${otherCertificationsUrls.length} uploaded` : '❌ None provided'
    })

    console.log('✅ Doctor onboarding completed successfully!')
    return { success: true }

  } catch (error) {
    console.error('❌ Onboarding error:', error)
    console.error('❌ Error stack:', (error as Error)?.stack)
    console.error('❌ Error details:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2))
    return { 
      success: false, 
      error: `An unexpected error occurred during onboarding: ${(error as Error)?.message || 'Unknown error'}` 
    }
  }
}
