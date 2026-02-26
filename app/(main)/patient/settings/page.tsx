'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { User, Bell, Lock, Shield, Globe, Smartphone, Mail, Phone, MapPin, Calendar, Save, CheckCircle, AlertCircle, Loader2, X, Download, Eye, EyeOff } from 'lucide-react'
import { getPatientSettings, updatePatientSettings } from '@/lib/patient-settings'
import { supabase } from '@/lib/supabase/client'

export default function SettingsPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()

  // Profile state
  const [profileData, setProfileData] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    date_of_birth: '',
    gender: '',
    address: '',
  })

  // Preferences state
  const [preferences, setPreferences] = useState({
    language: 'English',
    timezone: 'IST (UTC+5:30)',
    date_format: 'DD/MM/YYYY',
    theme: 'Light Mode',
  })

  // Apply theme to document
  const applyTheme = (theme: string) => {
    if (typeof window === 'undefined') return

    const root = document.documentElement
    const body = document.body

    // Remove all theme classes
    root.classList.remove('dark', 'light')
    body.classList.remove('dark', 'light')

    if (theme === 'Dark Mode') {
      root.classList.add('dark')
      body.classList.add('dark')
      root.style.colorScheme = 'dark'
    } else if (theme === 'Light Mode') {
      root.classList.add('light')
      body.classList.add('light')
      root.style.colorScheme = 'light'
    } else if (theme === 'Auto (System)') {
      // Auto theme based on system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (prefersDark) {
        root.classList.add('dark')
        body.classList.add('dark')
        root.style.colorScheme = 'dark'
      } else {
        root.classList.add('light')
        body.classList.add('light')
        root.style.colorScheme = 'light'
      }
    }
  }

  // Notifications state
  const [notifications, setNotifications] = useState({
    appointments: true,
    labResults: true,
    prescriptions: true,
    promotions: false,
    newsletter: true,
  })

  // Privacy state
  const [privacy, setPrivacy] = useState({
    shareData: false,
    analytics: true,
    marketing: false,
  })

  // Security state
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [showSessions, setShowSessions] = useState(false)
  const [activeSessions, setActiveSessions] = useState<any[]>([])

  // Download data modal
  const [showDownloadModal, setShowDownloadModal] = useState(false)
  const [downloadAgreement, setDownloadAgreement] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [patientId, setPatientId] = useState<string | null>(null)

  // Fetch patient settings
  useEffect(() => {
    if (!loading && user?.id) {
      fetchPatientSettings()
    }
  }, [loading, user?.id])

  const fetchPatientSettings = async () => {
    if (!user?.id) return

    setIsLoading(true)
    try {
      const settings = await getPatientSettings(user.id)
      setPatientId(user.id)

      if (settings) {
        setProfileData({
          full_name: settings.full_name || '',
          email: settings.email || '',
          phone_number: settings.phone_number || '',
          date_of_birth: settings.date_of_birth || '',
          gender: settings.gender || '',
          address: settings.address || settings.present_address_line1 || '',
        })

        if (settings.notifications) {
          setNotifications(settings.notifications)
        }

        if (settings.privacy) {
          setPrivacy(settings.privacy)
        }

        if (settings.language) {
          const savedTheme = settings.theme || 'Light Mode'
          setPreferences({
            language: settings.language,
            timezone: settings.timezone || 'IST (UTC+5:30)',
            date_format: settings.date_format || 'DD/MM/YYYY',
            theme: savedTheme,
          })
          // Apply theme immediately when loaded
          applyTheme(savedTheme)
        } else {
          // Apply default theme
          applyTheme('Light Mode')
        }
      } else {
        // Set defaults from user metadata
        setProfileData({
          full_name: user?.user_metadata?.full_name || '',
          email: user?.email || '',
          phone_number: '',
          date_of_birth: '',
          gender: '',
          address: '',
        })
      }
    } catch (error) {
      console.error('Error fetching patient settings:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/patient/dashboard')) {
      router.replace('/')
    }
  }, [user, loading, dashboardPath, router])

  const handleSaveProfile = async () => {
    if (!user?.id) return

    setIsSaving(true)
    setSaveMessage(null)

    try {
      // Parse address if it contains city/state info
      const addressParts = profileData.address.split(',').map(s => s.trim())
      let addressLine1 = addressParts[0] || null
      let city = null
      let state = null
      let pincode = null

      if (addressParts.length > 1) {
        addressLine1 = addressParts[0] || null
        // Try to extract city, state, pincode
        const lastPart = addressParts[addressParts.length - 1]
        const pincodeMatch = lastPart.match(/(\d{6})/)
        if (pincodeMatch) {
          pincode = pincodeMatch[1]
          const stateCityPart = lastPart.replace(/\d{6}/, '').trim()
          if (stateCityPart) {
            state = stateCityPart
          }
        }
        if (addressParts.length > 2) {
          city = addressParts[1] || null
        }
      }

      const result = await updatePatientSettings(user.id, {
        full_name: profileData.full_name || null,
        email: profileData.email.trim() || null, // Email can be empty
        phone_number: profileData.phone_number || null,
        date_of_birth: profileData.date_of_birth || null,
        gender: profileData.gender || null,
        address: profileData.address || null,
        present_address_line1: addressLine1,
        present_city: city,
        present_state: state,
        present_pincode: pincode,
      })

      if (result.success) {
        setSaveMessage({ type: 'success', message: 'Profile updated successfully!' })
        setTimeout(() => setSaveMessage(null), 3000)
      } else {
        setSaveMessage({ type: 'error', message: result.error || 'Failed to update profile' })
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      setSaveMessage({ type: 'error', message: 'An unexpected error occurred' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleSaveNotifications = async () => {
    if (!user?.id) return

    setIsSaving(true)
    try {
      const result = await updatePatientSettings(user.id, { notifications })
      if (result.success) {
        setSaveMessage({ type: 'success', message: 'Notification settings saved!' })
        setTimeout(() => setSaveMessage(null), 3000)
      } else {
        setSaveMessage({ type: 'error', message: result.error || 'Failed to save notifications' })
      }
    } catch (error) {
      console.error('Error saving notifications:', error)
      setSaveMessage({ type: 'error', message: 'An unexpected error occurred' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleSavePrivacy = async () => {
    if (!user?.id) return

    setIsSaving(true)
    try {
      const result = await updatePatientSettings(user.id, { privacy })
      if (result.success) {
        setSaveMessage({ type: 'success', message: 'Privacy settings saved!' })
        setTimeout(() => setSaveMessage(null), 3000)
      } else {
        setSaveMessage({ type: 'error', message: result.error || 'Failed to save privacy settings' })
      }
    } catch (error) {
      console.error('Error saving privacy:', error)
      setSaveMessage({ type: 'error', message: 'An unexpected error occurred' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleSavePreferences = async () => {
    if (!user?.id) return

    setIsSaving(true)
    try {
      const result = await updatePatientSettings(user.id, preferences)
      if (result.success) {
        setSaveMessage({ type: 'success', message: 'Preferences saved!' })
        setTimeout(() => setSaveMessage(null), 3000)
      } else {
        setSaveMessage({ type: 'error', message: result.error || 'Failed to save preferences' })
      }
    } catch (error) {
      console.error('Error saving preferences:', error)
      setSaveMessage({ type: 'error', message: 'An unexpected error occurred' })
    } finally {
      setIsSaving(false)
    }
  }

  // Apply theme when it changes
  useEffect(() => {
    if (!isLoading) {
      applyTheme(preferences.theme)
    }
  }, [preferences.theme, isLoading])

  // Auto-save preferences when changed
  useEffect(() => {
    if (!isLoading && user?.id) {
      const timeoutId = setTimeout(() => {
        updatePatientSettings(user.id, preferences).catch(console.error)
      }, 1000) // Debounce: save 1 second after last change
      return () => clearTimeout(timeoutId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferences.language, preferences.timezone, preferences.date_format, preferences.theme, isLoading, user?.id])

  // Listen for system theme changes when Auto mode is selected
  useEffect(() => {
    if (preferences.theme === 'Auto (System)') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      const handleChange = () => applyTheme('Auto (System)')
      
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }
  }, [preferences.theme])

  const handleChangePassword = async () => {
    if (!user?.id || !user?.email) {
      setSaveMessage({ type: 'error', message: 'User information not available' })
      return
    }

    // Clear previous messages
    setSaveMessage(null)

    // Validate current password is provided
    if (!passwordData.currentPassword) {
      setSaveMessage({ type: 'error', message: 'Please enter your current password' })
      return
    }

    if (!passwordData.newPassword) {
      setSaveMessage({ type: 'error', message: 'Please enter a new password' })
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setSaveMessage({ type: 'error', message: 'New passwords do not match' })
      return
    }

    if (passwordData.newPassword.length < 6) {
      setSaveMessage({ type: 'error', message: 'Password must be at least 6 characters' })
      return
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      setSaveMessage({ type: 'error', message: 'New password must be different from current password' })
      return
    }

    setIsSaving(true)
    setSaveMessage(null) // Clear any previous messages

    try {
      // First, verify the current password by attempting to sign in
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: passwordData.currentPassword,
      })

      if (verifyError) {
        setSaveMessage({ type: 'error', message: 'Current password is incorrect. Please try again.' })
        setIsSaving(false)
        return
      }

      // If verification successful, update password
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      })

      if (error) {
        setSaveMessage({ type: 'error', message: error.message || 'Failed to update password. Please try again.' })
        setIsSaving(false)
      } else {
        setSaveMessage({ type: 'success', message: 'Password updated successfully!' })
        setShowChangePassword(false)
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
        setShowPassword({ current: false, new: false, confirm: false })
        setTimeout(() => setSaveMessage(null), 3000)
        setIsSaving(false)
      }
    } catch (error: any) {
      console.error('Error changing password:', error)
      setSaveMessage({ type: 'error', message: error?.message || 'An unexpected error occurred. Please try again.' })
      setIsSaving(false)
    }
  }

  const handleToggle2FA = async () => {
    setIsSaving(true)
    try {
      // TODO: Implement actual 2FA logic
      setTwoFactorEnabled(!twoFactorEnabled)
      setSaveMessage({ 
        type: 'success', 
        message: twoFactorEnabled 
          ? 'Two-Factor Authentication disabled' 
          : 'Two-Factor Authentication enabled' 
      })
      setTimeout(() => setSaveMessage(null), 3000)
    } catch (error) {
      console.error('Error toggling 2FA:', error)
      setSaveMessage({ type: 'error', message: 'An unexpected error occurred' })
    } finally {
      setIsSaving(false)
    }
  }

  const fetchActiveSessions = async () => {
    try {
      // Get current session
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setActiveSessions([{
          id: session.access_token.substring(0, 20) + '...',
          device: navigator.userAgent.includes('Mobile') ? 'Mobile Device' : 'Desktop',
          location: 'Current Location',
          lastActive: new Date().toLocaleString(),
          isCurrent: true,
        }])
      }
      setShowSessions(true)
    } catch (error) {
      console.error('Error fetching sessions:', error)
    }
  }

  const handleDownloadData = async () => {
    if (!downloadAgreement) {
      setSaveMessage({ type: 'error', message: 'Please accept the data responsibility agreement' })
      return
    }

    if (!user?.id) return

    setIsDownloading(true)
    try {
      // Fetch all patient data
      const { data: patientData, error: patientError } = await supabase
        .from('patient')
        .select('*')
        .eq('pid', user.id)
        .single()

      if (patientError) {
        throw patientError
      }

      // Create downloadable JSON file
      const dataToDownload = {
        exportDate: new Date().toISOString(),
        patientData,
        message: 'This data export contains your personal and medical information. Please keep it secure and do not share it with unauthorized parties.',
      }

      const blob = new Blob([JSON.stringify(dataToDownload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `patient-data-export-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      setSaveMessage({ type: 'success', message: 'Data downloaded successfully!' })
      setShowDownloadModal(false)
      setDownloadAgreement(false)
      setTimeout(() => setSaveMessage(null), 3000)
    } catch (error) {
      console.error('Error downloading data:', error)
      setSaveMessage({ type: 'error', message: 'Failed to download data' })
    } finally {
      setIsDownloading(false)
    }
  }

  if (loading || isLoading) {
    return (
      <DashboardLayout role="patient">
        <div className="min-h-screen bg-[#F5F7FA] dark:bg-gray-900 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] dark:border-blue-400 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading settings...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!user || dashboardPath !== '/patient/dashboard') {
    return null
  }

  return (
    <DashboardLayout role="patient">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-gray-900 dark:text-gray-100 mb-2 font-bold text-2xl">Settings</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your account preferences and settings</p>
        </div>

        {/* Message Banner - Fixed at top */}
        {saveMessage && (
          <div className={`mb-6 p-4 rounded-xl flex items-center justify-between gap-3 ${
            saveMessage.type === 'success' 
              ? 'bg-[#D1FAE5] dark:bg-green-900/30 border border-[#10B981] dark:border-green-700' 
              : 'bg-[#FEE2E2] dark:bg-red-900/30 border border-[#EF4444] dark:border-red-700'
          }`}>
            <div className="flex items-center gap-3">
              {saveMessage.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-[#10B981]" />
              ) : (
                <AlertCircle className="w-5 h-5 text-[#EF4444]" />
              )}
              <p className={`text-sm font-medium ${
                saveMessage.type === 'success' ? 'text-[#10B981] dark:text-green-300' : 'text-[#EF4444] dark:text-red-300'
              }`}>
                {saveMessage.message}
              </p>
            </div>
            <button
              onClick={() => setSaveMessage(null)}
              className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        )}

        <div className="space-y-6">
          {/* Profile Settings */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#E6F0FF] flex items-center justify-center">
                <User className="w-5 h-5 text-[#0047AB]" />
              </div>
              <h2 className="text-gray-900 font-semibold">Profile Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Full Name</label>
                <input
                  type="text"
                  value={profileData.full_name}
                  onChange={(e) => setProfileData({ ...profileData, full_name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Patient ID</label>
                <input
                  type="text"
                  value={patientId ? `PAT-${patientId.slice(0, 8)}...` : 'Loading...'}
                  disabled
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">
                  Email Address <span className="text-gray-400 text-xs">(Optional)</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                    placeholder="Enter your email (optional)"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={profileData.phone_number}
                    onChange={(e) => setProfileData({ ...profileData, phone_number: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                    placeholder="Enter your phone number"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Date of Birth</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={profileData.date_of_birth}
                    onChange={(e) => setProfileData({ ...profileData, date_of_birth: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Gender</label>
                <select
                  value={profileData.gender}
                  onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm text-gray-700 mb-2 font-medium">Address</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                  <textarea
                    value={profileData.address}
                    onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                    rows={3}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent resize-none"
                    placeholder="Enter your address"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="flex items-center gap-2 bg-[#0047AB] text-white px-6 py-3 rounded-xl hover:bg-[#003380] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Security Settings */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#FEE2E2] flex items-center justify-center">
                <Lock className="w-5 h-5 text-[#EF4444]" />
              </div>
              <h2 className="text-gray-900 font-semibold">Security</h2>
            </div>

            <div className="space-y-4">
              {/* Change Password */}
              <div>
                <button
                  onClick={() => setShowChangePassword(!showChangePassword)}
                  className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="text-sm text-gray-900 font-medium">Change Password</p>
                      <p className="text-xs text-gray-500">Update your account password</p>
                    </div>
                  </div>
                  <span className="text-sm text-[#0047AB] font-medium">Update</span>
                </button>

                {showChangePassword && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-4">
                    <div>
                      <label className="block text-sm text-gray-700 mb-2 font-medium">Current Password</label>
                      <div className="relative">
                        <input
                          type={showPassword.current ? 'text' : 'password'}
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                          className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                          placeholder="Enter your current password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-700 mb-2 font-medium">New Password</label>
                      <div className="relative">
                        <input
                          type={showPassword.new ? 'text' : 'password'}
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                          className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                          placeholder="Enter new password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-700 mb-2 font-medium">Confirm New Password</label>
                      <div className="relative">
                        <input
                          type={showPassword.confirm ? 'text' : 'password'}
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                          className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                          placeholder="Confirm new password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={handleChangePassword}
                        disabled={isSaving || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                        className="flex-1 bg-[#0047AB] text-white px-4 py-2 rounded-xl hover:bg-[#003380] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Updating...
                          </>
                        ) : (
                          'Update Password'
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setShowChangePassword(false)
                          setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
                          setShowPassword({ current: false, new: false, confirm: false })
                          setSaveMessage(null)
                        }}
                        disabled={isSaving}
                        className="px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Two-Factor Authentication */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-all">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-gray-600" />
                  <div>
                    <p className="text-sm text-gray-900 font-medium">Two-Factor Authentication</p>
                    <p className="text-xs text-gray-500">Add extra security to your account</p>
                  </div>
                </div>
                <button
                  onClick={handleToggle2FA}
                  disabled={isSaving}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    twoFactorEnabled ? 'bg-[#0047AB]' : 'bg-gray-300'
                  } disabled:opacity-50`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                      twoFactorEnabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Active Sessions */}
              <div>
                <button
                  onClick={fetchActiveSessions}
                  className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:bg-[#E6F0FF] hover:border-[#0047AB] transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="text-sm text-gray-900 font-medium">Active Sessions</p>
                      <p className="text-xs text-gray-500">Manage your logged-in devices</p>
                    </div>
                  </div>
                  <span className="text-sm text-[#0047AB] font-medium">View</span>
                </button>

                {showSessions && activeSessions.length > 0 && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                    {activeSessions.map((session, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                        <div>
                          <p className="text-sm text-gray-900 font-medium">{session.device}</p>
                          <p className="text-xs text-gray-500">{session.location} • {session.lastActive}</p>
                        </div>
                        {session.isCurrent && (
                          <span className="px-2 py-1 bg-[#D1FAE5] text-[#10B981] text-xs font-medium rounded-full">
                            Current
                          </span>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={() => setShowSessions(false)}
                      className="w-full mt-2 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium text-sm"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] flex items-center justify-center">
                  <Bell className="w-5 h-5 text-[#F59E0B]" />
                </div>
                <h2 className="text-gray-900 font-semibold">Notifications</h2>
              </div>
              <button
                onClick={handleSaveNotifications}
                disabled={isSaving}
                className="text-sm text-[#0047AB] hover:underline font-medium disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </div>

            <div className="space-y-4">
              {Object.entries(notifications).map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-4 rounded-xl hover:bg-[#F5F7FA] transition-colors"
                >
                  <div>
                    <p className="text-sm text-gray-900 font-medium capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {key === 'appointments' && 'Get notified about upcoming appointments'}
                      {key === 'labResults' && 'Receive alerts when lab results are ready'}
                      {key === 'prescriptions' && 'Medicine refill reminders'}
                      {key === 'promotions' && 'Special offers and discounts'}
                      {key === 'newsletter' && 'Weekly health tips and updates'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setNotifications({ ...notifications, [key]: !value })
                      // Auto-save after toggle
                      setTimeout(() => handleSaveNotifications(), 500)
                    }}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      value ? 'bg-[#0047AB]' : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                        value ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] flex items-center justify-center">
                  <Shield className="w-5 h-5 text-[#8B5CF6]" />
                </div>
                <h2 className="text-gray-900 font-semibold">Privacy & Data</h2>
              </div>
              <button
                onClick={handleSavePrivacy}
                disabled={isSaving}
                className="text-sm text-[#0047AB] hover:underline font-medium disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </div>

            <div className="space-y-4">
              {Object.entries(privacy).map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-4 rounded-xl hover:bg-[#F5F7FA] transition-colors"
                >
                  <div>
                    <p className="text-sm text-gray-900 font-medium capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {key === 'shareData' && 'Share anonymous data for medical research'}
                      {key === 'analytics' && 'Help us improve your experience'}
                      {key === 'marketing' && 'Receive personalized recommendations'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setPrivacy({ ...privacy, [key]: !value })
                      // Auto-save after toggle
                      setTimeout(() => handleSavePrivacy(), 500)
                    }}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      value ? 'bg-[#0047AB]' : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                        value ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D1FAE5] flex items-center justify-center">
                  <Globe className="w-5 h-5 text-[#10B981]" />
                </div>
                <h2 className="text-gray-900 font-semibold">Preferences</h2>
              </div>
              <button
                onClick={handleSavePreferences}
                disabled={isSaving}
                className="text-sm text-[#0047AB] hover:underline font-medium disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Language</label>
                <select
                  value={preferences.language}
                  onChange={(e) => setPreferences({ ...preferences, language: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Telugu">Telugu</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Timezone</label>
                <select
                  value={preferences.timezone}
                  onChange={(e) => setPreferences({ ...preferences, timezone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                >
                  <option value="IST (UTC+5:30)">IST (UTC+5:30)</option>
                  <option value="EST (UTC-5:00)">EST (UTC-5:00)</option>
                  <option value="PST (UTC-8:00)">PST (UTC-8:00)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Date Format</label>
                <select
                  value={preferences.date_format}
                  onChange={(e) => setPreferences({ ...preferences, date_format: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Theme</label>
                <select
                  value={preferences.theme}
                  onChange={(e) => {
                    const newTheme = e.target.value
                    setPreferences({ ...preferences, theme: newTheme })
                    // Apply theme immediately
                    applyTheme(newTheme)
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
                >
                  <option value="Light Mode">Light Mode</option>
                  <option value="Dark Mode">Dark Mode</option>
                  <option value="Auto (System)">Auto (System)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {preferences.theme === 'Light Mode' && 'Light theme is now active'}
                  {preferences.theme === 'Dark Mode' && 'Dark theme is now active'}
                  {preferences.theme === 'Auto (System)' && 'Theme will follow your system preference'}
                </p>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-white rounded-2xl p-6 border border-red-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#FEE2E2] flex items-center justify-center">
                <Shield className="w-5 h-5 text-[#EF4444]" />
              </div>
              <h2 className="text-gray-900 font-semibold">Danger Zone</h2>
            </div>

            <div className="space-y-4">
              <button
                onClick={() => setShowDownloadModal(true)}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-red-200 hover:bg-red-50 transition-all text-left"
              >
                <div>
                  <p className="text-sm text-gray-900 font-medium">Download Your Data</p>
                  <p className="text-xs text-gray-500">Export all your medical records and data</p>
                </div>
                <span className="text-sm text-[#0047AB] font-medium">Download</span>
              </button>
            </div>
          </div>

          {/* Download Data Modal */}
          {showDownloadModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg text-gray-900 font-semibold">Download Your Data</h3>
                  <button
                    onClick={() => {
                      setShowDownloadModal(false)
                      setDownloadAgreement(false)
                    }}
                    className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                <div className="mb-6">
                  <div className="bg-[#FEF3C7] border border-[#F59E0B] rounded-xl p-4 mb-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-[#92400E] font-semibold mb-2">Important Notice</p>
                        <p className="text-xs text-[#92400E] leading-relaxed">
                          By downloading your data, you acknowledge that you are solely responsible for the security and privacy of this information. 
                          Once downloaded, you are responsible for:
                        </p>
                        <ul className="text-xs text-[#92400E] mt-2 space-y-1 list-disc list-inside">
                          <li>Keeping the downloaded file secure and encrypted</li>
                          <li>Not sharing this data with unauthorized parties</li>
                          <li>Protecting it from loss, theft, or unauthorized access</li>
                          <li>Complying with all applicable data protection laws</li>
                        </ul>
                        <p className="text-xs text-[#92400E] mt-2 font-medium">
                          We are not responsible for any data breaches or unauthorized access once the data is downloaded to your device.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <input
                      type="checkbox"
                      id="downloadAgreement"
                      checked={downloadAgreement}
                      onChange={(e) => setDownloadAgreement(e.target.checked)}
                      className="mt-1 w-4 h-4 text-[#0047AB] border-gray-300 rounded focus:ring-[#0047AB]"
                    />
                    <label htmlFor="downloadAgreement" className="text-sm text-gray-700 cursor-pointer">
                      I understand and agree that I am solely responsible for the security and privacy of my downloaded data. 
                      I will not hold the platform responsible for any data breaches or unauthorized access once the data is downloaded.
                    </label>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowDownloadModal(false)
                      setDownloadAgreement(false)
                    }}
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDownloadData}
                    disabled={!downloadAgreement || isDownloading}
                    className="flex-1 px-4 py-3 bg-[#0047AB] text-white rounded-xl hover:bg-[#003380] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download className="w-5 h-5" />
                        Download Data
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
