/**
 * Centralized file upload utility for Supabase Storage
 * Handles all file uploads across the application with proper error handling
 */

import { supabase } from './supabase/client'

export interface UploadOptions {
  bucket: string
  path: string
  file: File
  maxSizeMB?: number
  allowedTypes?: string[]
  public?: boolean
}

export interface UploadResult {
  success: boolean
  url?: string
  error?: string
  path?: string
}

/**
 * Check if a bucket exists, if not, provide helpful error message
 */
async function checkBucketExists(bucketName: string): Promise<{ exists: boolean; buckets?: string[]; error?: string }> {
  try {
    const { data, error } = await supabase.storage.listBuckets()
    
    if (error) {
      console.error('Error checking buckets:', error)
      // If we can't list buckets due to permissions, that's okay - we'll try upload anyway
      return { exists: false, error: error.message }
    }

    const bucketNames = data?.map(bucket => bucket.name) || []
    const exists = bucketNames.some(name => name === bucketName)
    
    return { exists, buckets: bucketNames }
  } catch (error: any) {
    console.error('Unexpected error checking bucket:', error)
    return { exists: false, error: error?.message }
  }
}

/**
 * Upload a file to Supabase Storage
 * This is a centralized upload function used across the entire application
 */
export async function uploadFile(options: UploadOptions): Promise<UploadResult> {
  const {
    bucket,
    path,
    file,
    maxSizeMB = 10,
    allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
    public: isPublic = false
  } = options

  try {
    console.log(`[uploadFile] Starting upload: bucket="${bucket}", path="${path}", file="${file.name}", size=${file.size}`)
    
    // Validate file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024
    if (file.size > maxSizeBytes) {
      console.log(`[uploadFile] File size validation failed: ${file.size} > ${maxSizeBytes}`)
      return {
        success: false,
        error: `File size exceeds ${maxSizeMB}MB limit. Please choose a smaller file.`
      }
    }

    // Validate file type
    if (!allowedTypes.includes(file.type)) {
      console.log(`[uploadFile] File type validation failed: ${file.type} not in ${allowedTypes.join(', ')}`)
      return {
        success: false,
        error: `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`
      }
    }

    // Check if bucket exists (but don't fail if we can't check due to permissions)
    console.log(`[uploadFile] Checking if bucket exists: ${bucket}`)
    let bucketCheck
    try {
      const checkPromise = checkBucketExists(bucket)
      const timeoutPromise = new Promise<{ exists: boolean; buckets?: string[]; error?: string }>((_, reject) =>
        setTimeout(() => reject(new Error('Bucket check timeout after 10 seconds')), 10000)
      )
      bucketCheck = await Promise.race([checkPromise, timeoutPromise])
      console.log(`[uploadFile] Bucket check result:`, { exists: bucketCheck.exists, error: bucketCheck.error })
    } catch (error) {
      console.warn(`[uploadFile] Bucket check failed or timed out:`, error)
      // Continue anyway - might be a permissions issue
      bucketCheck = { exists: false, error: (error as Error)?.message }
    }
    
    // Prepare error message in case upload fails
    let bucketNotFoundMessage = ''
    if (!bucketCheck.exists && bucketCheck.buckets) {
      const availableBuckets = bucketCheck.buckets.length ? bucketCheck.buckets.join(', ') : 'none'
      bucketNotFoundMessage = `Storage bucket "${bucket}" not found.\n\n`
      
      if (bucketCheck.buckets.length > 0) {
        bucketNotFoundMessage += `Available buckets: ${availableBuckets}\n\n`
        // Check for similar bucket names (case-insensitive)
        const similarBucket = bucketCheck.buckets.find(b => b.toLowerCase() === bucket.toLowerCase())
        if (similarBucket && similarBucket !== bucket) {
          bucketNotFoundMessage += `⚠️  Did you mean "${similarBucket}"? (Note: bucket names are case-sensitive)\n\n`
        }
      }
      
      bucketNotFoundMessage += `To create the bucket:\n`
      bucketNotFoundMessage += `1. Go to Supabase Dashboard → Storage\n`
      bucketNotFoundMessage += `2. Click "New bucket"\n`
      bucketNotFoundMessage += `3. Name it exactly: "${bucket}" (case-sensitive, no spaces before/after)\n`
      bucketNotFoundMessage += `4. Set it to ${isPublic ? 'Public' : 'Private'}\n`
      bucketNotFoundMessage += `5. Click "Create bucket"\n\n`
      bucketNotFoundMessage += `Or run: npm run setup:storage`
      
      if (bucketCheck.error) {
        bucketNotFoundMessage += `\n\nError details: ${bucketCheck.error}`
      }
    }

    // Try to upload the file (even if bucket check failed, in case it's a permissions issue)
    console.log(`[uploadFile] Attempting to upload to bucket "${bucket}" at path "${path}"`)
    console.log(`[uploadFile] File details: name="${file.name}", size=${file.size}, type="${file.type}"`)
    
    let uploadData, uploadError
    try {
      const uploadPromise = supabase.storage
        .from(bucket)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: false
        })
      
      const timeoutPromise = new Promise<{ data: any; error: any }>((_, reject) =>
        setTimeout(() => reject(new Error('Upload timeout after 60 seconds')), 60000)
      )
      
      const result = await Promise.race([uploadPromise, timeoutPromise])
      uploadData = result.data
      uploadError = result.error
      console.log(`[uploadFile] Upload response:`, { hasData: !!uploadData, hasError: !!uploadError, error: uploadError })
    } catch (error) {
      console.error(`[uploadFile] Upload exception:`, error)
      uploadError = error
      uploadData = null
    }

    if (uploadError) {
      console.error('Upload error:', uploadError)
      console.error('Bucket:', bucket)
      console.error('Path:', path)
      console.error('Error message:', uploadError.message)
      
      // Handle bucket not found error
      if (uploadError.message.includes('not found') || 
          uploadError.message.includes('Bucket not found') ||
          uploadError.message.includes('The resource was not found') ||
          uploadError.message.includes('404')) {
        
        // Use the prepared error message if we have it
        if (bucketNotFoundMessage) {
          return {
            success: false,
            error: bucketNotFoundMessage
          }
        }
        
        return {
          success: false,
          error: `Bucket "${bucket}" not found. Please create it in Supabase Dashboard:\n1. Go to Storage\n2. Click "New bucket"\n3. Name it exactly: "${bucket}" (case-sensitive, no spaces)\n4. Set it to ${isPublic ? 'Public' : 'Private'}\n5. Click "Create bucket"\n\nOr run: npm run setup:storage\n\nNote: Make sure there are no extra spaces in the bucket name.`
        }
      }
      
      // Handle permission errors
      if (uploadError.message.includes('permission') || 
          uploadError.message.includes('denied') ||
          uploadError.message.includes('policy') ||
          uploadError.message.includes('403') ||
          uploadError.message.includes('Forbidden') ||
          uploadError.message.includes('new row violates row-level security') ||
          uploadError.message.includes('row-level security')) {
        
        // Determine policy name and description based on bucket
        let policyName = 'Users can upload'
        let policyDescription = 'Upload files'
        
        if (bucket === 'patient-photos') {
          policyName = 'Patients can upload their photos'
          policyDescription = 'Upload patient profile photos'
        } else if (bucket === 'patient-documents') {
          policyName = 'Patients can upload to patient-documents'
          policyDescription = 'Upload patient documents'
        } else if (bucket === 'doctor-photos') {
          policyName = 'Doctors can upload their photos'
          policyDescription = 'Upload doctor profile photos'
          // Note: Even if bucket is public, you still need INSERT policy
          const bucketNote = '\n\n💡 Note: Even though this bucket is public, you still need an INSERT policy for authenticated users to upload files.'
          return {
            success: false,
            error: `Permission denied. Storage policy for "${bucket}" bucket is not set up.${bucketNote}\n\n📋 Quick Fix:\n\n1. Go to Supabase Dashboard → Storage → "${bucket}" → Policies\n2. Click "New Policy" → "For full customization"\n3. Fill in:\n   - Policy Name: "${policyName}"\n   - Operations: ✅ INSERT\n   - Roles: authenticated\n   - WITH CHECK: (bucket_id = '${bucket}'::text)\n4. Click "Review" then "Save policy"\n\n📖 Full guide: See ALL_STORAGE_BUCKETS_AND_POLICIES.md`
          }
        } else if (bucket === 'doctor-documents') {
          policyName = 'Doctors can upload their documents'
          policyDescription = 'Upload doctor documents'
        } else if (bucket === 'lab-reports') {
          policyName = 'Labs can upload reports'
          policyDescription = 'Upload lab test reports'
        }
        
        return {
          success: false,
          error: `Permission denied. Storage policy for "${bucket}" bucket is not set up.\n\n📋 Quick Fix:\n\n1. Go to Supabase Dashboard → Storage → "${bucket}" → Policies\n2. Click "New Policy" → "For full customization"\n3. Fill in:\n   - Policy Name: "${policyName}"\n   - Operations: ✅ INSERT\n   - Roles: authenticated\n   - WITH CHECK: (bucket_id = '${bucket}'::text)\n4. Click "Review" then "Save policy"\n\n📖 Full guide: See ALL_STORAGE_BUCKETS_AND_POLICIES.md`
        }
      }
      
      // Handle file already exists
      if (uploadError.message.includes('already exists')) {
        // Generate a new unique path
        const fileExt = file.name.split('.').pop()
        const timestamp = Date.now()
        const random = Math.random().toString(36).substring(7)
        const newPath = `${path.split('/').slice(0, -1).join('/')}/${timestamp}-${random}.${fileExt}`
        
        const { data: retryData, error: retryError } = await supabase.storage
          .from(bucket)
          .upload(newPath, file, {
            cacheControl: '3600',
            upsert: false
          })
        
        if (retryError) {
          return {
            success: false,
            error: retryError.message
          }
        }
        
        const { data: { publicUrl } } = supabase.storage
          .from(bucket)
          .getPublicUrl(newPath)
        
        return {
          success: true,
          url: publicUrl,
          path: newPath
        }
      }
      
      // Generic error
      return {
        success: false,
        error: uploadError.message || 'Failed to upload file'
      }
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(uploadData.path)

    return {
      success: true,
      url: publicUrl,
      path: uploadData.path
    }
  } catch (error: any) {
    console.error('Unexpected error uploading file:', error)
    return {
      success: false,
      error: error?.message || 'Failed to upload file'
    }
  }
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFile(bucket: string, path: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path])

    if (error) {
      console.error('Error deleting file:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Unexpected error deleting file:', error)
    return { success: false, error: error?.message || 'Failed to delete file' }
  }
}

/**
 * Get public URL for a file
 */
export function getFileUrl(bucket: string, path: string): string {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path)
  
  return data.publicUrl
}

/**
 * Download a file from Supabase Storage
 */
export async function downloadFile(bucket: string, path: string): Promise<{ success: boolean; blob?: Blob; error?: string }> {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .download(path)

    if (error) {
      console.error('Error downloading file:', error)
      return { success: false, error: error.message }
    }

    return { success: true, blob: data }
  } catch (error: any) {
    console.error('Unexpected error downloading file:', error)
    return { success: false, error: error?.message || 'Failed to download file' }
  }
}
