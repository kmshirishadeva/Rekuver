import { supabase } from './supabase/client'

export interface PatientInsuranceData {
  insurance_id?: string
  insurance_provider: string | null
  policy_number: string | null
  policy_holder_name: string | null
  valid_until: string | null
  estimated_coverage: string | null
  tpa_name: string | null
  has_insurance: boolean
  cashless_available: boolean
  policy_type?: string | null // For policy type/coverage type
}

// Get all insurance records for a patient
export async function getAllPatientInsurance(patientId: string): Promise<PatientInsuranceData[]> {
  try {
    const { data, error } = await supabase
      .from('patient_insurance')
      .select('*')
      .eq('pid', patientId)
      .eq('has_insurance', true)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching insurance:', error)
      return []
    }

    if (!data || data.length === 0) {
      return []
    }

    return data.map((item) => ({
      insurance_id: item.insurance_id,
      insurance_provider: item.insurance_provider || null,
      policy_number: item.policy_number || null,
      policy_holder_name: item.policy_holder_name || null,
      valid_until: item.valid_until || null,
      estimated_coverage: item.estimated_coverage || null,
      tpa_name: item.tpa_name || null,
      has_insurance: item.has_insurance ?? true,
      cashless_available: item.cashless_available ?? false,
      policy_type: item.policy_type || null,
    }))
  } catch (error) {
    console.error('Unexpected error fetching insurance:', error)
    return []
  }
}

// Get single insurance record (for backward compatibility)
export async function getPatientInsurance(patientId: string): Promise<PatientInsuranceData | null> {
  const insurances = await getAllPatientInsurance(patientId)
  return insurances.length > 0 ? insurances[0] : null
}

// Save or update insurance (if insuranceId provided, updates; otherwise creates new)
export async function savePatientInsurance(
  patientId: string,
  insuranceData: {
    provider: string
    policyType: string
    coverageAmount: string
    validTill: string
    tpaId: string
    insuranceId?: string // Optional: if provided, updates existing record
  }
): Promise<{ success: boolean; error?: string; insuranceId?: string }> {
  try {
    const insuranceDataToSave = {
      pid: patientId,
      insurance_provider: insuranceData.provider && insuranceData.provider !== 'None' && insuranceData.provider.trim() !== '' 
        ? insuranceData.provider.trim() 
        : null,
      policy_type: insuranceData.policyType || null,
      policy_number: null, // Can be added later if needed
      valid_until: insuranceData.validTill || null,
      estimated_coverage: insuranceData.coverageAmount || null,
      tpa_name: insuranceData.tpaId || null,
      has_insurance: insuranceData.provider && insuranceData.provider !== 'None' && insuranceData.provider.trim() !== '',
      updated_at: new Date().toISOString(),
    }

    if (insuranceData.insuranceId) {
      // Update existing record
      const { error, data } = await supabase
        .from('patient_insurance')
        .update(insuranceDataToSave)
        .eq('insurance_id', insuranceData.insuranceId)
        .eq('pid', patientId)
        .select('insurance_id')
        .single()

      if (error) {
        console.error('Error updating insurance:', error)
        return { success: false, error: error.message }
      }

      return { success: true, insuranceId: data?.insurance_id }
    } else {
      // Create new record
      const { error, data } = await supabase
        .from('patient_insurance')
        .insert({
          ...insuranceDataToSave,
          created_at: new Date().toISOString(),
        })
        .select('insurance_id')
        .single()

      if (error) {
        console.error('Error creating insurance:', error)
        return { success: false, error: error.message }
      }

      return { success: true, insuranceId: data?.insurance_id }
    }
  } catch (error) {
    console.error('Unexpected error saving insurance:', error)
    return { success: false, error: 'Failed to save insurance information' }
  }
}

// Delete insurance record
export async function deletePatientInsurance(
  patientId: string,
  insuranceId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('patient_insurance')
      .delete()
      .eq('insurance_id', insuranceId)
      .eq('pid', patientId)

    if (error) {
      console.error('Error deleting insurance:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error('Unexpected error deleting insurance:', error)
    return { success: false, error: 'Failed to delete insurance information' }
  }
}

