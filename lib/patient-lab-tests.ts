import { supabase } from './supabase/client'

export interface LabTest {
  lab_test_id: string
  pid: string
  test_names: string[]
  preferred_lab: string
  test_date: string
  test_mode: 'in-lab' | 'home'
  lab_address?: string | null
  collection_address?: string | null
  prescription_url?: string | null
  payment_mode: 'Online Payment' | 'Pay at Lab' | 'Insurance Covered'
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled' | 'sample_collected' | 'report_ready'
  result_status?: 'Normal' | 'Abnormal' | 'Low' | 'High' | 'Pending' | null
  report_url?: string | null
  created_at: string
  updated_at: string
  completed_at?: string | null
  cancelled_at?: string | null
}

export interface LabTestBookingData {
  testNames: string[]
  preferredLab: string
  testDate: string
  testMode: 'in-lab' | 'home'
  labAddress?: string
  collectionAddress?: string
  prescriptionFile?: File | null
  paymentMode: 'Online Payment' | 'Pay at Lab' | 'Insurance Covered'
}

/**
 * Auto-complete tests that have passed their date
 */
async function autoCompletePastTests(patientId: string): Promise<void> {
  try {
    const today = new Date().toISOString().split('T')[0] // Get today's date in YYYY-MM-DD format
    
    const { error } = await supabase
      .from('lab_tests')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('pid', patientId)
      .in('status', ['scheduled', 'rescheduled', 'sample_collected'])
      .lt('test_date', today) // Only update tests where test_date is before today

    if (error) {
      console.error('Error auto-completing past tests:', error)
    }
  } catch (error) {
    console.error('Unexpected error auto-completing past tests:', error)
  }
}

/**
 * Get all lab tests for a patient
 */
export async function getPatientLabTests(patientId: string): Promise<{ data: LabTest[] | null; error: string | null }> {
  try {
    // First, auto-complete tests that have passed their date
    await autoCompletePastTests(patientId)

    const { data, error } = await supabase
      .from('lab_tests')
      .select('*')
      .eq('pid', patientId)
      .order('test_date', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching lab tests:', error)
      return { data: null, error: error.message }
    }

    return { data: data as LabTest[], error: null }
  } catch (error: any) {
    console.error('Unexpected error fetching lab tests:', error)
    return { data: null, error: error?.message || 'Failed to fetch lab tests' }
  }
}

/**
 * Get lab test statistics for a patient
 */
export async function getLabTestStats(patientId: string): Promise<{
  upcoming: number
  completed: number
  pendingReports: number
} | null> {
  try {
    const { data, error } = await supabase
      .from('lab_tests')
      .select('status')
      .eq('pid', patientId)

    if (error) {
      console.error('Error fetching lab test stats:', error)
      return null
    }

    const upcoming = data.filter((test) => 
      ['scheduled', 'rescheduled', 'sample_collected'].includes(test.status)
    ).length

    const completed = data.filter((test) => test.status === 'completed').length

    const pendingReports = data.filter((test) => 
      test.status === 'report_ready' || (test.status === 'completed' && !test.report_url)
    ).length

    return { upcoming, completed, pendingReports }
  } catch (error) {
    console.error('Unexpected error fetching lab test stats:', error)
    return null
  }
}

/**
 * Upload prescription file to Supabase Storage
 */
async function uploadPrescriptionFile(file: File, patientId: string): Promise<{ url: string | null; error: string | null }> {
  const { uploadFile } = await import('./file-upload')
  
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
  const filePath = `lab-prescriptions/${patientId}/${fileName}`

  const result = await uploadFile({
    bucket: 'patient-documents',
    path: filePath,
    file: file,
    maxSizeMB: 5,
    allowedTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
  })

  if (result.success && result.url) {
    return { url: result.url, error: null }
  } else {
    return { url: null, error: result.error || 'Failed to upload prescription' }
  }
}

/**
 * Book a new lab test
 */
export async function bookLabTest(
  patientId: string,
  bookingData: LabTestBookingData
): Promise<{ success: boolean; labTestId?: string; error?: string }> {
  try {
    let prescriptionUrl: string | null = null

    // Upload prescription if provided
    if (bookingData.prescriptionFile) {
      const { url, error: uploadError } = await uploadPrescriptionFile(bookingData.prescriptionFile, patientId)
      if (uploadError) {
        return { success: false, error: `Failed to upload prescription: ${uploadError}` }
      }
      prescriptionUrl = url
    }

    // Prepare lab test data
    const labTestData = {
      pid: patientId,
      test_names: bookingData.testNames,
      preferred_lab: bookingData.preferredLab,
      test_date: bookingData.testDate,
      test_mode: bookingData.testMode,
      lab_address: bookingData.labAddress || null,
      collection_address: bookingData.collectionAddress || null,
      prescription_url: prescriptionUrl,
      payment_mode: bookingData.paymentMode,
      payment_status: 'pending' as const,
      status: 'scheduled' as const,
    }

    const { data, error } = await supabase
      .from('lab_tests')
      .insert(labTestData)
      .select('lab_test_id')
      .single()

    if (error) {
      console.error('Error booking lab test:', error)
      return { success: false, error: error.message }
    }

    return { success: true, labTestId: data.lab_test_id }
  } catch (error: any) {
    console.error('Unexpected error booking lab test:', error)
    return { success: false, error: error?.message || 'Failed to book lab test' }
  }
}

/**
 * Get a single lab test by ID
 */
export async function getLabTestById(
  labTestId: string,
  patientId: string
): Promise<{ data: LabTest | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('lab_tests')
      .select('*')
      .eq('lab_test_id', labTestId)
      .eq('pid', patientId)
      .single()

    if (error) {
      console.error('Error fetching lab test:', error)
      return { data: null, error: error.message }
    }

    return { data: data as LabTest, error: null }
  } catch (error: any) {
    console.error('Unexpected error fetching lab test:', error)
    return { data: null, error: error?.message || 'Failed to fetch lab test' }
  }
}

/**
 * Reschedule a lab test
 */
export async function rescheduleLabTest(
  labTestId: string,
  patientId: string,
  newDate: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('lab_tests')
      .update({
        test_date: newDate,
        status: 'rescheduled',
        updated_at: new Date().toISOString(),
      })
      .eq('lab_test_id', labTestId)
      .eq('pid', patientId)

    if (error) {
      console.error('Error rescheduling lab test:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Unexpected error rescheduling lab test:', error)
    return { success: false, error: error?.message || 'Failed to reschedule lab test' }
  }
}

/**
 * Cancel a lab test
 */
export async function cancelLabTest(
  labTestId: string,
  patientId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('lab_tests')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('lab_test_id', labTestId)
      .eq('pid', patientId)

    if (error) {
      console.error('Error cancelling lab test:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Unexpected error cancelling lab test:', error)
    return { success: false, error: error?.message || 'Failed to cancel lab test' }
  }
}

/**
 * Download report URL (returns the report URL for download)
 */
export async function getLabTestReportUrl(
  labTestId: string,
  patientId: string
): Promise<{ url: string | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('lab_tests')
      .select('report_url')
      .eq('lab_test_id', labTestId)
      .eq('pid', patientId)
      .single()

    if (error) {
      console.error('Error fetching report URL:', error)
      return { url: null, error: error.message }
    }

    return { url: data?.report_url || null, error: null }
  } catch (error: any) {
    console.error('Unexpected error fetching report URL:', error)
    return { url: null, error: error?.message || 'Failed to fetch report URL' }
  }
}

