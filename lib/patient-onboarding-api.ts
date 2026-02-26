import { supabase } from './supabase/client'

export interface PatientOnboardingData {
  // Identity & Contact
  fullName: string
  gender: string
  dateOfBirth: string
  age: number
  bloodGroup: string
  height: string
  weight: string
  bmi: string
  mobileNumber: string
  email: string
  profilePhoto?: File | null
  addressLine1: string
  city: string
  state: string
  pincode: string
  country: string
  permanentAddressLine1: string
  permanentCity: string
  permanentState: string
  permanentPincode: string
  permanentCountry: string
  emergencyContactName: string
  emergencyContactRelation: string
  emergencyContactPhone: string

  // Medical Information
  chronicConditions?: string[]
  currentMedications?: string
  allergies?: string
  allergyType?: string
  smokingStatus?: string
  alcoholConsumption?: string
  exerciseFrequency?: string
  dietType?: string
  sleepDuration?: string
  familyHistory?: Array<{
    name: string
    relation: string
    disease: string
  }>

  // Surgeries & Reports
  surgeries?: Array<{
    procedure: string
    date: string
    hospital: string
    doctor: string
    notes: string
  }>
  medicalReports?: File[]

  // Insurance & Financial
  hasInsurance?: boolean
  insuranceProvider?: string
  policyNumber?: string
  policyHolderName?: string
  groupNumber?: string
  validUntil?: string
  insuranceCard?: File
  cashlessAvailable?: boolean
  tpaName?: string
  estimatedCoverage?: string
  hasCoPay?: boolean
  coPayPercentage?: string
}

// TEMPORARILY DISABLED: Onboarding DB integration will be re-enabled during subscription flow
// All database operations are commented out to prevent DB inserts/updates
export async function completePatientOnboarding(data: PatientOnboardingData) {
  try {
    // NOTE: This function is temporarily disabled. No database operations will be performed.
    // Onboarding DB integration will be added back during subscription flow implementation.
    
    console.log('⚠️ Patient onboarding submission disabled (DB operations commented out)')
    console.log('📋 Onboarding data received (not saved to DB):', {
      hasData: !!data,
      fullName: data.fullName,
      email: data.email
    })

    // COMMENTED OUT: User authentication check
    // const userId = (await supabase.auth.getUser()).data.user?.id
    // if (!userId) {
    //   return { success: false, error: 'User not authenticated' }
    // }

    // COMMENTED OUT: Profile photo upload
    // let profilePhotoUrl = null
    // if (data.profilePhoto) {
    //   const fileName = `profile_${userId}_${Date.now()}`
    //   const { data: uploadData, error: uploadError } = await supabase.storage
    //     .from('patient-photos')
    //     .upload(fileName, data.profilePhoto, {
    //       cacheControl: '3600',
    //       upsert: false
    //     })

    //   if (uploadError) {
    //     console.error('Profile photo upload error:', uploadError)
    //   } else {
    //     const { data: { publicUrl } } = supabase.storage
    //       .from('patient-photos')
    //       .getPublicUrl(fileName)
    //     profilePhotoUrl = publicUrl
    //   }
    // }

    // COMMENTED OUT: Create patient record
    // const { data: patientData, error: patientError } = await supabase
    //   .from('patient')
    //   .insert({
    //     pid: userId,
    //     full_name: data.fullName,
    //     gender: data.gender,
    //     date_of_birth: data.dateOfBirth,
    //     age: data.age,
    //     email: data.email,
    //     phone_number: data.mobileNumber ? data.mobileNumber.replace(/\D/g, '').slice(0, 10) : null,
    //     country_code: data.countryCode || '+91',
    //     blood_group: data.bloodGroup,
    //     height_cm: data.height ? parseInt(data.height) : null,
    //     weight_kg: data.weight ? parseInt(data.weight) : null,
    //     bmi: data.bmi ? parseFloat(data.bmi) : null,
    //     profile_photo_url: profilePhotoUrl,
    //     address: data.addressLine1,
    //     present_address_line1: data.addressLine1,
    //     present_city: data.city,
    //     present_state: data.state,
    //     present_pincode: data.pincode,
    //     present_country: data.country,
    //     permanent_address_line1: data.permanentAddressLine1,
    //     permanent_city: data.permanentCity,
    //     permanent_state: data.permanentState,
    //     permanent_pincode: data.permanentPincode,
    //     permanent_country: data.permanentCountry,
    //     emergency_contact_name: data.emergencyContactName,
    //     emergency_contact_relation: data.emergencyContactRelation,
    //     emergency_contact_phone: data.emergencyContactPhone,
    //     created_at: new Date().toISOString()
    //   })
    //   .select()
    //   .single()

    // if (patientError) {
    //   console.error('Patient creation error:', patientError)
    //   return { success: false, error: patientError.message }
    // }

    // COMMENTED OUT: Create medical information record
    // if (data.chronicConditions || data.currentMedications || data.allergies) {
    //   await supabase.from('patient_medical_info').insert({
    //     pid: userId,
    //     chronic_conditions: data.chronicConditions || [],
    //     current_medications: data.currentMedications,
    //     allergies: data.allergies,
    //     allergy_type: data.allergyType,
    //     smoking_status: data.smokingStatus,
    //     alcohol_consumption: data.alcoholConsumption,
    //     exercise_frequency: data.exerciseFrequency,
    //     diet_type: data.dietType,
    //     sleep_duration: data.sleepDuration ? parseFloat(data.sleepDuration) : null
    //   })
    // }

    // COMMENTED OUT: Create family history records
    // if (data.familyHistory && data.familyHistory.length > 0) {
    //   await supabase.from('patient_family_history').insert(
    //     data.familyHistory.map(member => ({
    //       pid: userId,
    //       member_name: member.name,
    //       relation: member.relation,
    //       disease: member.disease
    //     }))
    //   )
    // }

    // COMMENTED OUT: Create surgery records
    // if (data.surgeries && data.surgeries.length > 0) {
    //   await supabase.from('patient_surgeries').insert(
    //     data.surgeries.map(surgery => ({
    //       pid: userId,
    //       procedure_name: surgery.procedure,
    //       surgery_date: surgery.date,
    //       hospital_name: surgery.hospital,
    //       doctor_name: surgery.doctor,
    //       notes: surgery.notes
    //     }))
    //   )
    // }

    // COMMENTED OUT: Create insurance record
    // if (data.hasInsurance) {
    //   await supabase.from('patient_insurance').insert({
    //     pid: userId,
    //     has_insurance: data.hasInsurance,
    //     insurance_provider: data.insuranceProvider,
    //     policy_number: data.policyNumber,
    //     policy_holder_name: data.policyHolderName,
    //     group_number: data.groupNumber,
    //     valid_until: data.validUntil,
    //     cashless_available: data.cashlessAvailable,
    //     tpa_name: data.tpaName,
    //     estimated_coverage: data.estimatedCoverage,
    //     has_co_pay: data.hasCoPay,
    //     co_pay_percentage: data.coPayPercentage
    //   })
    // }

    // Return success without DB operations (UI flow continues)
    return { success: true, data: null }
  } catch (error) {
    console.error('Onboarding error:', error)
    return { success: false, error: 'Failed to complete onboarding' }
  }
}

