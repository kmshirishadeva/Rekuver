/**
 * Medical Records API utility for patients
 * Handles CRUD operations for medical records
 */

import { supabase } from './supabase/client'
import { uploadFile, downloadFile, deleteFile } from './file-upload'

export interface MedicalRecord {
  id: string
  patient_id: string
  title: string
  type: string
  category: string | null
  subcategory: string | null
  file_url: string
  file_path: string
  file_name: string
  file_size: number
  file_type: string
  doctor_name: string | null
  notes: string | null
  record_date: string | null
  created_at: string
  updated_at: string
}

export interface CreateMedicalRecordInput {
  title: string
  type: string
  subcategory?: string
  file: File
  doctor_name?: string
  notes?: string
  record_date?: string
}

export interface UpdateMedicalRecordInput {
  title?: string
  type?: string
  subcategory?: string
  doctor_name?: string
  notes?: string
  record_date?: string
}

// Medical record categories and subcategories
export const MEDICAL_RECORD_CATEGORIES = {
  'Prescriptions': {
    label: 'Prescriptions',
    subcategories: [
      'Doctor Prescription',
      'E-Prescription',
      'Medicine Refill Request'
    ]
  },
  'Lab Reports': {
    label: 'Lab Reports (Pathology Reports)',
    subcategories: [
      'Blood Test',
      'Urine Test',
      'Biopsy / Cytology',
      'Microbiology',
      'Genetic / Molecular Tests'
    ]
  },
  'Imaging Reports': {
    label: 'Imaging Reports (Radiology)',
    subcategories: [
      'X-Ray',
      'CT Scan',
      'MRI',
      'Ultrasound / Sonography',
      'Mammogram',
      'Doppler / Echo'
    ]
  },
  'Diagnostics': {
    label: 'Diagnostics',
    subcategories: [
      'ECG / EKG',
      'Echocardiography',
      'Stress Test (TMT)',
      'Spirometry / PFT',
      'Sleep Study (Polysomnography)',
      'Endoscopy / Colonoscopy'
    ]
  },
  'Visit / Hospital Records': {
    label: 'Visit / Hospital Records',
    subcategories: [
      'Consultation Notes (OPD Notes)',
      'Discharge Summary',
      'Surgery / Procedure Report',
      'Emergency Visit Record',
      'Progress Notes'
    ]
  }
} as const

export type MedicalRecordCategory = keyof typeof MEDICAL_RECORD_CATEGORIES

/**
 * Get patient ID from authenticated user
 */
async function getPatientId(): Promise<string | null> {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      console.error('Error getting authenticated user:', userError?.message)
      return null
    }

    // First try to get patient by pid (which should match auth.uid())
    const { data: patient, error: patientError } = await supabase
      .from('patient')
      .select('pid')
      .eq('pid', user.id)
      .single()

    if (!patientError && patient?.pid) {
      return patient.pid
    }

    // Fallback: try to get patient by email if pid doesn't match
    if (user.email) {
      const { data: patientByEmail, error: emailError } = await supabase
        .from('patient')
        .select('pid')
        .eq('email', user.email)
        .single()

      if (!emailError && patientByEmail?.pid) {
        return patientByEmail.pid
      }
    }

    console.error('Patient not found. User ID:', user.id, 'Email:', user.email)
    console.error('Patient query error:', patientError?.message)
    return null
  } catch (error) {
    console.error('Error getting patient ID:', error)
    return null
  }
}

/**
 * Format file size to human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Get all medical records for the authenticated patient
 */
export async function getMedicalRecords(): Promise<{
  success: boolean
  records?: MedicalRecord[]
  error?: string
}> {
  try {
    const patientId = await getPatientId()
    if (!patientId) {
      // Check if user is authenticated
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return {
          success: false,
          error: 'Please log in to view your medical records.'
        }
      }
      return {
        success: false,
        error: 'Patient profile not found. Please complete your profile setup or contact support.'
      }
    }

    const { data, error } = await supabase
      .from('medical_records')
      .select('*')
      .eq('patient_id', patientId)
      .order('record_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching medical records:', error)
      return {
        success: false,
        error: error.message || 'Failed to fetch medical records'
      }
    }

    return {
      success: true,
      records: data || []
    }
  } catch (error: any) {
    console.error('Error getting medical records:', error)
    return {
      success: false,
      error: error?.message || 'Failed to fetch medical records'
    }
  }
}

/**
 * Get a single medical record by ID
 */
export async function getMedicalRecord(recordId: string): Promise<{
  success: boolean
  record?: MedicalRecord
  error?: string
}> {
  try {
    const patientId = await getPatientId()
    if (!patientId) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return {
          success: false,
          error: 'Please log in to view your medical records.'
        }
      }
      return {
        success: false,
        error: 'Patient profile not found. Please complete your profile setup or contact support.'
      }
    }

    const { data, error } = await supabase
      .from('medical_records')
      .select('*')
      .eq('id', recordId)
      .eq('patient_id', patientId)
      .single()

    if (error) {
      console.error('Error fetching medical record:', error)
      return {
        success: false,
        error: error.message || 'Failed to fetch medical record'
      }
    }

    return {
      success: true,
      record: data
    }
  } catch (error: any) {
    console.error('Error getting medical record:', error)
    return {
      success: false,
      error: error?.message || 'Failed to fetch medical record'
    }
  }
}

/**
 * Create a new medical record
 */
export async function createMedicalRecord(
  input: CreateMedicalRecordInput
): Promise<{
  success: boolean
  record?: MedicalRecord
  error?: string
}> {
  try {
    const patientId = await getPatientId()
    if (!patientId) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return {
          success: false,
          error: 'Please log in to upload medical records.'
        }
      }
      return {
        success: false,
        error: 'Patient profile not found. Please complete your profile setup or contact support.'
      }
    }

    // Upload file to Supabase Storage
    const timestamp = Date.now()
    const fileExt = input.file.name.split('.').pop()
    const fileName = `${timestamp}-${Math.random().toString(36).substring(7)}.${fileExt}`
    const filePath = `${patientId}/${fileName}`

    const uploadResult = await uploadFile({
      bucket: 'patient-documents',
      path: filePath,
      file: input.file,
      maxSizeMB: 50, // Allow larger files for medical documents
      allowedTypes: [
        'application/pdf',
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
      ],
      public: false // Keep documents private
    })

    if (!uploadResult.success) {
      return {
        success: false,
        error: uploadResult.error || 'Failed to upload file'
      }
    }

    // Get signed URL for private files
    const { data: urlData } = await supabase.storage
      .from('patient-documents')
      .createSignedUrl(filePath, 3600) // 1 hour expiry

    // Insert record into database
    const { data, error } = await supabase
      .from('medical_records')
      .insert({
        patient_id: patientId,
        title: input.title,
        type: input.type,
        subcategory: input.subcategory || null,
        file_url: urlData?.signedUrl || uploadResult.url || '',
        file_path: filePath,
        file_name: input.file.name,
        file_size: input.file.size,
        file_type: input.file.type,
        doctor_name: input.doctor_name || null,
        notes: input.notes || null,
        record_date: input.record_date || new Date().toISOString().split('T')[0]
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating medical record:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', error.details)
      console.error('Error hint:', error.hint)
      console.error('Full error object:', JSON.stringify(error, null, 2))
      
      // Try to delete uploaded file if database insert fails
      await deleteFile('patient-documents', filePath)
      
      // Provide more helpful error messages
      let errorMessage = 'Failed to create medical record'
      if (error.code === '42501') {
        errorMessage = 'Permission denied. Please ensure you are logged in and have completed your profile setup.'
      } else if (error.code === '23503') {
        errorMessage = 'Invalid patient ID. Please contact support.'
      } else if (error.code === '23505') {
        errorMessage = 'A record with this information already exists.'
      } else if (error.message) {
        errorMessage = error.message
      } else if (error.hint) {
        errorMessage = error.hint
      } else if (error.details) {
        errorMessage = error.details
      }
      
      return {
        success: false,
        error: errorMessage
      }
    }

    return {
      success: true,
      record: data
    }
  } catch (error: any) {
    console.error('Error creating medical record:', error)
    return {
      success: false,
      error: error?.message || 'Failed to create medical record'
    }
  }
}

/**
 * Update a medical record
 */
export async function updateMedicalRecord(
  recordId: string,
  input: UpdateMedicalRecordInput
): Promise<{
  success: boolean
  record?: MedicalRecord
  error?: string
}> {
  try {
    const patientId = await getPatientId()
    if (!patientId) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return {
          success: false,
          error: 'Please log in to update medical records.'
        }
      }
      return {
        success: false,
        error: 'Patient profile not found. Please complete your profile setup or contact support.'
      }
    }

    const updateData: any = {
      updated_at: new Date().toISOString()
    }
    
    if (input.title !== undefined) updateData.title = input.title
    if (input.type !== undefined) updateData.type = input.type
    if (input.subcategory !== undefined) updateData.subcategory = input.subcategory
    if (input.doctor_name !== undefined) updateData.doctor_name = input.doctor_name
    if (input.notes !== undefined) updateData.notes = input.notes
    if (input.record_date !== undefined) updateData.record_date = input.record_date

    const { data, error } = await supabase
      .from('medical_records')
      .update(updateData)
      .eq('id', recordId)
      .eq('patient_id', patientId)
      .select()
      .single()

    if (error) {
      console.error('Error updating medical record:', error)
      return {
        success: false,
        error: error.message || 'Failed to update medical record'
      }
    }

    return {
      success: true,
      record: data
    }
  } catch (error: any) {
    console.error('Error updating medical record:', error)
    return {
      success: false,
      error: error?.message || 'Failed to update medical record'
    }
  }
}

/**
 * Delete a medical record
 */
export async function deleteMedicalRecord(recordId: string): Promise<{
  success: boolean
  error?: string
}> {
  try {
    const patientId = await getPatientId()
    if (!patientId) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return {
          success: false,
          error: 'Please log in to delete medical records.'
        }
      }
      return {
        success: false,
        error: 'Patient profile not found. Please complete your profile setup or contact support.'
      }
    }

    // First, get the record to get the file path
    const recordResult = await getMedicalRecord(recordId)
    if (!recordResult.success || !recordResult.record) {
      return {
        success: false,
        error: 'Medical record not found'
      }
    }

    // Delete from database
    const { error: dbError } = await supabase
      .from('medical_records')
      .delete()
      .eq('id', recordId)
      .eq('patient_id', patientId)

    if (dbError) {
      console.error('Error deleting medical record:', dbError)
      return {
        success: false,
        error: dbError.message || 'Failed to delete medical record'
      }
    }

    // Delete file from storage
    const deleteResult = await deleteFile('patient-documents', recordResult.record.file_path)
    if (!deleteResult.success) {
      console.warn('Failed to delete file from storage:', deleteResult.error)
      // Don't fail the operation if file deletion fails
    }

    return {
      success: true
    }
  } catch (error: any) {
    console.error('Error deleting medical record:', error)
    return {
      success: false,
      error: error?.message || 'Failed to delete medical record'
    }
  }
}

/**
 * Get signed URL for viewing/downloading a medical record
 */
export async function getMedicalRecordUrl(
  recordId: string,
  expiresIn: number = 3600
): Promise<{
  success: boolean
  url?: string
  error?: string
}> {
  try {
    const recordResult = await getMedicalRecord(recordId)
    if (!recordResult.success || !recordResult.record) {
      return {
        success: false,
        error: 'Medical record not found'
      }
    }

    const { data, error } = await supabase.storage
      .from('patient-documents')
      .createSignedUrl(recordResult.record.file_path, expiresIn)

    if (error) {
      console.error('Error getting signed URL:', error)
      return {
        success: false,
        error: error.message || 'Failed to get file URL'
      }
    }

    return {
      success: true,
      url: data.signedUrl
    }
  } catch (error: any) {
    console.error('Error getting medical record URL:', error)
    return {
      success: false,
      error: error?.message || 'Failed to get file URL'
    }
  }
}

/**
 * Download a medical record file
 */
export async function downloadMedicalRecord(recordId: string): Promise<{
  success: boolean
  blob?: Blob
  fileName?: string
  error?: string
}> {
  try {
    const recordResult = await getMedicalRecord(recordId)
    if (!recordResult.success || !recordResult.record) {
      return {
        success: false,
        error: 'Medical record not found'
      }
    }

    const downloadResult = await downloadFile(
      'patient-documents',
      recordResult.record.file_path
    )

    if (!downloadResult.success || !downloadResult.blob) {
      return {
        success: false,
        error: downloadResult.error || 'Failed to download file'
      }
    }

    return {
      success: true,
      blob: downloadResult.blob,
      fileName: recordResult.record.file_name
    }
  } catch (error: any) {
    console.error('Error downloading medical record:', error)
    return {
      success: false,
      error: error?.message || 'Failed to download file'
    }
  }
}

/**
 * Get statistics for medical records (counts by type)
 */
export async function getMedicalRecordsStats(): Promise<{
  success: boolean
  stats?: {
    total: number
    byType: Record<string, number>
    byCategory: Record<string, number>
  }
  error?: string
}> {
  try {
    const recordsResult = await getMedicalRecords()
    if (!recordsResult.success || !recordsResult.records) {
      return {
        success: false,
        error: recordsResult.error
      }
    }

    const records = recordsResult.records
    const byType: Record<string, number> = {}
    const byCategory: Record<string, number> = {}

    records.forEach(record => {
      // Count by type (main category)
      byType[record.type] = (byType[record.type] || 0) + 1

      // Count by subcategory
      const subcategory = record.subcategory || 'Uncategorized'
      byCategory[subcategory] = (byCategory[subcategory] || 0) + 1
    })

    return {
      success: true,
      stats: {
        total: records.length,
        byType,
        byCategory
      }
    }
  } catch (error: any) {
    console.error('Error getting medical records stats:', error)
    return {
      success: false,
      error: error?.message || 'Failed to get statistics'
    }
  }
}

