import { supabase } from './supabase/client'

export interface DoctorSettings {
  // Notification Settings
  emailNotifications?: boolean
  smsNotifications?: boolean
  appointmentReminders?: boolean
  surgeryAlerts?: boolean
  patientMessages?: boolean
  labResultsNotifications?: boolean
  emergencyAlerts?: boolean
  
  // Security Settings
  twoFactorAuth?: boolean
  sessionTimeout?: string
  autoLogout?: boolean
  
  // Appearance Settings
  theme?: string
  language?: string
  dateFormat?: string
  timeFormat?: string
  
  // Privacy Settings
  profileVisibility?: string
  shareStatistics?: boolean
  allowPatientReviews?: boolean
}

// Get doctor settings
export async function getDoctorSettings(docId: string): Promise<DoctorSettings | null> {
  try {
    // Try to find doctor by doc_id or Doc_id
    let { data: doctorData, error: doctorError } = await supabase
      .from('doctor')
      .select('*')
      .eq('doc_id', docId)
      .maybeSingle()

    if (doctorError || !doctorData) {
      // Try uppercase Doc_id
      const result = await supabase
        .from('doctor')
        .select('*')
        .eq('Doc_id', docId)
        .maybeSingle()
      
      if (result.error || !result.data) {
        // Only log if error has meaningful content
        const errorToLog = doctorError || result.error
        if (errorToLog) {
          const errorKeys = Object.keys(errorToLog || {})
          const hasErrorContent = errorKeys.length > 0 && (errorToLog.message || errorToLog.code || errorToLog.details || errorToLog.hint)
          if (hasErrorContent) {
            console.error('Error fetching doctor:', {
              message: errorToLog.message,
              details: errorToLog.details,
              hint: errorToLog.hint,
              code: errorToLog.code
            })
          }
        }
        // If no data found, return null silently (doctor might not exist yet)
        return null
      }
      doctorData = result.data
    }

    // Parse JSON fields if they exist
    let notifications = null
    let preferences = null
    let privacy = null

    try {
      if (doctorData.notifications) {
        notifications = typeof doctorData.notifications === 'string' 
          ? JSON.parse(doctorData.notifications) 
          : doctorData.notifications
      }
    } catch (e) {
      console.warn('Error parsing notifications:', e)
    }

    try {
      if (doctorData.preferences) {
        preferences = typeof doctorData.preferences === 'string' 
          ? JSON.parse(doctorData.preferences) 
          : doctorData.preferences
      }
    } catch (e) {
      console.warn('Error parsing preferences:', e)
    }

    try {
      if (doctorData.privacy) {
        privacy = typeof doctorData.privacy === 'string' 
          ? JSON.parse(doctorData.privacy) 
          : doctorData.privacy
      }
    } catch (e) {
      console.warn('Error parsing privacy:', e)
    }

    return {
      emailNotifications: notifications?.emailNotifications ?? true,
      smsNotifications: notifications?.smsNotifications ?? true,
      appointmentReminders: notifications?.appointmentReminders ?? true,
      surgeryAlerts: notifications?.surgeryAlerts ?? true,
      patientMessages: notifications?.patientMessages ?? true,
      labResultsNotifications: notifications?.labResultsNotifications ?? true,
      emergencyAlerts: notifications?.emergencyAlerts ?? true,
      twoFactorAuth: preferences?.twoFactorAuth ?? false,
      sessionTimeout: preferences?.sessionTimeout ?? '30',
      autoLogout: preferences?.autoLogout ?? true,
      theme: preferences?.theme ?? 'light',
      language: preferences?.language ?? 'en',
      dateFormat: preferences?.dateFormat ?? 'MM/DD/YYYY',
      timeFormat: preferences?.timeFormat ?? '12h',
      profileVisibility: privacy?.profileVisibility ?? 'all',
      shareStatistics: privacy?.shareStatistics ?? true,
      allowPatientReviews: privacy?.allowPatientReviews ?? true,
    }
  } catch (error) {
    console.error('Unexpected error fetching doctor settings:', error)
    return null
  }
}

// Update doctor settings
export async function updateDoctorSettings(
  docId: string,
  settings: DoctorSettings
): Promise<{ success: boolean; error?: string }> {
  try {
    const updateData: any = {
      updated_at: new Date().toISOString(),
    }

    // Build notifications object
    const notifications: any = {}
    if (settings.emailNotifications !== undefined) notifications.emailNotifications = settings.emailNotifications
    if (settings.smsNotifications !== undefined) notifications.smsNotifications = settings.smsNotifications
    if (settings.appointmentReminders !== undefined) notifications.appointmentReminders = settings.appointmentReminders
    if (settings.surgeryAlerts !== undefined) notifications.surgeryAlerts = settings.surgeryAlerts
    if (settings.patientMessages !== undefined) notifications.patientMessages = settings.patientMessages
    if (settings.labResultsNotifications !== undefined) notifications.labResultsNotifications = settings.labResultsNotifications
    if (settings.emergencyAlerts !== undefined) notifications.emergencyAlerts = settings.emergencyAlerts

    if (Object.keys(notifications).length > 0) {
      updateData.notifications = JSON.stringify(notifications)
    }

    // Build preferences object
    const preferences: any = {}
    if (settings.twoFactorAuth !== undefined) preferences.twoFactorAuth = settings.twoFactorAuth
    if (settings.sessionTimeout !== undefined) preferences.sessionTimeout = settings.sessionTimeout
    if (settings.autoLogout !== undefined) preferences.autoLogout = settings.autoLogout
    if (settings.theme !== undefined) preferences.theme = settings.theme
    if (settings.language !== undefined) preferences.language = settings.language
    if (settings.dateFormat !== undefined) preferences.dateFormat = settings.dateFormat
    if (settings.timeFormat !== undefined) preferences.timeFormat = settings.timeFormat

    if (Object.keys(preferences).length > 0) {
      updateData.preferences = JSON.stringify(preferences)
    }

    // Build privacy object
    const privacy: any = {}
    if (settings.profileVisibility !== undefined) privacy.profileVisibility = settings.profileVisibility
    if (settings.shareStatistics !== undefined) privacy.shareStatistics = settings.shareStatistics
    if (settings.allowPatientReviews !== undefined) privacy.allowPatientReviews = settings.allowPatientReviews

    if (Object.keys(privacy).length > 0) {
      updateData.privacy = JSON.stringify(privacy)
    }

    // Try lowercase doc_id first
    let { error, data } = await supabase
      .from('doctor')
      .update(updateData)
      .eq('doc_id', docId)
      .select()

    // If that fails or no rows updated, try uppercase Doc_id
    if (error || !data || data.length === 0) {
      const result = await supabase
        .from('doctor')
        .update(updateData)
        .eq('Doc_id', docId)
        .select()
      
      if (result.error) {
        // Only log if error has meaningful content
        const errorKeys = Object.keys(result.error || {})
        const hasErrorContent = errorKeys.length > 0 && (result.error.message || result.error.code || result.error.details || result.error.hint)
        if (hasErrorContent) {
          console.error('Error updating doctor settings:', {
            message: result.error.message,
            details: result.error.details,
            hint: result.error.hint,
            code: result.error.code
          })
        }
        return { success: false, error: result.error.message || 'Failed to update settings' }
      }
      
      // Check if update was successful
      if (!result.data || result.data.length === 0) {
        return { success: false, error: 'Doctor record not found or no rows updated' }
      }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Unexpected error updating doctor settings:', error)
    return { success: false, error: error.message || 'Failed to update settings' }
  }
}

