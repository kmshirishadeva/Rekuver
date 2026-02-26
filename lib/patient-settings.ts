import { supabase } from './supabase/client'

export interface PatientSettings {
  // Profile
  full_name?: string
  email?: string | null
  phone_number?: string
  date_of_birth?: string | null
  gender?: string | null
  address?: string | null
  present_address_line1?: string | null
  present_city?: string | null
  present_state?: string | null
  present_pincode?: string | null
  present_country?: string | null
  
  // Preferences
  language?: string
  timezone?: string
  date_format?: string
  theme?: string
  
  // Notifications (JSON)
  notifications?: {
    appointments: boolean
    labResults: boolean
    prescriptions: boolean
    promotions: boolean
    newsletter: boolean
  }
  
  // Privacy (JSON)
  privacy?: {
    shareData: boolean
    analytics: boolean
    marketing: boolean
  }
}

// Get patient settings
export async function getPatientSettings(patientId: string): Promise<PatientSettings | null> {
  try {
    const { data, error } = await supabase
      .from('patient')
      .select('*')
      .eq('pid', patientId)
      .single()

    if (error) {
      console.error('Error fetching patient settings:', error)
      return null
    }

    // Parse JSON fields if they exist
    let notifications = null
    let privacy = null
    let preferences = null

    try {
      if (data.notifications) {
        notifications = typeof data.notifications === 'string' 
          ? JSON.parse(data.notifications) 
          : data.notifications
      }
    } catch (e) {
      console.warn('Error parsing notifications:', e)
    }

    try {
      if (data.privacy) {
        privacy = typeof data.privacy === 'string' 
          ? JSON.parse(data.privacy) 
          : data.privacy
      }
    } catch (e) {
      console.warn('Error parsing privacy:', e)
    }

    try {
      if (data.preferences) {
        preferences = typeof data.preferences === 'string' 
          ? JSON.parse(data.preferences) 
          : data.preferences
      }
    } catch (e) {
      console.warn('Error parsing preferences:', e)
    }

    return {
      full_name: data.full_name || null,
      email: data.email || null,
      phone_number: data.phone_number || null,
      date_of_birth: data.date_of_birth || null,
      gender: data.gender || null,
      address: data.address || null,
      present_address_line1: data.present_address_line1 || null,
      present_city: data.present_city || null,
      present_state: data.present_state || null,
      present_pincode: data.present_pincode || null,
      present_country: data.present_country || null,
      language: preferences?.language || 'English',
      timezone: preferences?.timezone || 'IST (UTC+5:30)',
      date_format: preferences?.date_format || 'DD/MM/YYYY',
      theme: preferences?.theme || 'Light Mode',
      notifications: notifications || {
        appointments: true,
        labResults: true,
        prescriptions: true,
        promotions: false,
        newsletter: true,
      },
      privacy: privacy || {
        shareData: false,
        analytics: true,
        marketing: false,
      },
    }
  } catch (error) {
    console.error('Unexpected error fetching patient settings:', error)
    return null
  }
}

// Update patient settings
export async function updatePatientSettings(
  patientId: string,
  settings: PatientSettings
): Promise<{ success: boolean; error?: string }> {
  try {
    const updateData: any = {
      updated_at: new Date().toISOString(),
    }

    // Profile fields
    if (settings.full_name !== undefined) {
      updateData.full_name = settings.full_name || null
    }
    if (settings.email !== undefined) {
      updateData.email = settings.email && settings.email.trim() !== '' ? settings.email.trim() : null
    }
    if (settings.phone_number !== undefined) {
      const phoneDigits = settings.phone_number 
        ? settings.phone_number.replace(/\D/g, '').slice(0, 10)
        : null
      updateData.phone_number = phoneDigits
    }
    if (settings.date_of_birth !== undefined) {
      updateData.date_of_birth = settings.date_of_birth || null
    }
    if (settings.gender !== undefined) {
      updateData.gender = settings.gender || null
    }
    if (settings.address !== undefined) {
      updateData.address = settings.address || null
    }
    if (settings.present_address_line1 !== undefined) {
      updateData.present_address_line1 = settings.present_address_line1 || null
    }
    if (settings.present_city !== undefined) {
      updateData.present_city = settings.present_city || null
    }
    if (settings.present_state !== undefined) {
      updateData.present_state = settings.present_state || null
    }
    if (settings.present_pincode !== undefined) {
      updateData.present_pincode = settings.present_pincode || null
    }
    if (settings.present_country !== undefined) {
      updateData.present_country = settings.present_country || null
    }

    // Preferences (store as JSON)
    if (settings.language || settings.timezone || settings.date_format || settings.theme) {
      const preferences: any = {}
      if (settings.language) preferences.language = settings.language
      if (settings.timezone) preferences.timezone = settings.timezone
      if (settings.date_format) preferences.date_format = settings.date_format
      if (settings.theme) preferences.theme = settings.theme
      updateData.preferences = JSON.stringify(preferences)
    }

    // Notifications (store as JSON)
    if (settings.notifications) {
      updateData.notifications = JSON.stringify(settings.notifications)
    }

    // Privacy (store as JSON)
    if (settings.privacy) {
      updateData.privacy = JSON.stringify(settings.privacy)
    }

    const { error } = await supabase
      .from('patient')
      .update(updateData)
      .eq('pid', patientId)

    if (error) {
      console.error('Error updating patient settings:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error('Unexpected error updating patient settings:', error)
    return { success: false, error: 'Failed to update settings' }
  }
}

