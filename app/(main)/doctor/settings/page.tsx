'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { 
  Bell,
  Lock,
  Palette,
  Shield,
  Clock,
  Mail,
  Smartphone,
  Calendar,
  MessageSquare,
  FileText,
  Eye,
  EyeOff,
  Download,
  Trash2,
  Save,
  Loader2
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { getDoctorSettings, updateDoctorSettings, DoctorSettings } from '@/lib/doctor-settings'
import { supabase } from '@/lib/supabase/client'
import { toast } from '@/lib/sonner'

export default function SettingsPage() {
  const { user, loading: authLoading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [exportingData, setExportingData] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState(false)
  
  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })

  const [settings, setSettings] = useState<DoctorSettings>({
    // Notification Settings
    emailNotifications: true,
    smsNotifications: true,
    appointmentReminders: true,
    surgeryAlerts: true,
    patientMessages: true,
    labResultsNotifications: true,
    emergencyAlerts: true,
    
    // Account Settings
    twoFactorAuth: false,
    sessionTimeout: '30',
    autoLogout: true,
    
    // Appearance
    theme: 'light',
    language: 'en',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    
    // Privacy
    profileVisibility: 'all',
    shareStatistics: true,
    allowPatientReviews: true
  })

  // Fetch doctor ID and load settings
  useEffect(() => {
    const fetchSettings = async () => {
      if (!user?.id) return

      try {
        setLoading(true)
        
        // Find doctor by email or user ID
        let docId = user.id
        
        // Try to find doctor by email first
        const { data: doctorByEmail } = await supabase
          .from('doctor')
          .select('doc_id, Doc_id')
          .eq('email', user.email || '')
          .maybeSingle()

        if (doctorByEmail) {
          docId = doctorByEmail.doc_id || doctorByEmail.Doc_id || user.id
        }

        const savedSettings = await getDoctorSettings(docId)
        if (savedSettings) {
          setSettings(savedSettings)
        }
      } catch (error) {
        console.error('Error loading settings:', error)
        toast('Failed to load settings', 'error')
      } finally {
        setLoading(false)
      }
    }

    if (!authLoading && user) {
      fetchSettings()
    }
  }, [user, authLoading])

  useEffect(() => {
    if (!authLoading && (!user || dashboardPath !== '/doctor/dashboard')) {
      if (dashboardPath === '/doctor/onboarding') {
        router.replace('/doctor/onboarding')
      } else {
        router.replace('/')
      }
    }
  }, [user, authLoading, dashboardPath, router])

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/doctor/dashboard') {
    return null
  }

  const handleSave = async () => {
    if (!user?.id || saving) return // Prevent multiple simultaneous saves

    try {
      setSaving(true)
      
      // Find doctor ID - try multiple methods
      let docId = user.id
      
      // Method 1: Try by email (lowercase)
      let { data: doctorByEmail } = await supabase
        .from('doctor')
        .select('doc_id, Doc_id, email, Email')
        .eq('email', user.email || '')
        .maybeSingle()

      // Method 2: Try by email (uppercase)
      if (!doctorByEmail) {
        const result = await supabase
          .from('doctor')
          .select('doc_id, Doc_id, email, Email')
          .eq('Email', user.email || '')
          .maybeSingle()
        doctorByEmail = result.data
      }

      // Method 3: Try by user.id matching doc_id
      if (!doctorByEmail) {
        const result = await supabase
          .from('doctor')
          .select('doc_id, Doc_id, email, Email')
          .eq('doc_id', user.id)
          .maybeSingle()
        if (result.data) {
          doctorByEmail = result.data
        }
      }

      // Method 4: Try by user.id matching Doc_id
      if (!doctorByEmail) {
        const result = await supabase
          .from('doctor')
          .select('doc_id, Doc_id, email, Email')
          .eq('Doc_id', user.id)
          .maybeSingle()
        if (result.data) {
          doctorByEmail = result.data
        }
      }

      if (doctorByEmail) {
        docId = doctorByEmail.doc_id || doctorByEmail.Doc_id || user.id
      }

      console.log('Saving settings for docId:', docId, 'Settings:', settings)
      const result = await updateDoctorSettings(docId, settings)
      
      if (result.success) {
        toast('Settings saved successfully!', 'success')
      } else {
        console.error('Save failed:', result.error)
        toast(result.error || 'Failed to save settings', 'error')
      }
    } catch (error: any) {
      console.error('Error saving settings:', error)
      toast('Failed to save settings: ' + (error.message || 'Unknown error'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async () => {
    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      toast('Please fill in all password fields', 'error')
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast('New passwords do not match', 'error')
      return
    }

    if (passwordData.newPassword.length < 6) {
      toast('Password must be at least 6 characters', 'error')
      return
    }

    try {
      setChangingPassword(true)
      
      // Update password using Supabase Auth
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      })

      if (error) {
        toast(error.message || 'Failed to update password', 'error')
        return
      }

      toast('Password updated successfully!', 'success')
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (error: any) {
      console.error('Error changing password:', error)
      toast('Failed to update password', 'error')
    } finally {
      setChangingPassword(false)
    }
  }

  const handleExportData = async () => {
    if (!user?.id) return

    try {
      setExportingData(true)
      
      // Find doctor ID
      let docId = user.id
      const { data: doctorByEmail } = await supabase
        .from('doctor')
        .select('doc_id, Doc_id')
        .eq('email', user.email || '')
        .maybeSingle()

      if (doctorByEmail) {
        docId = doctorByEmail.doc_id || doctorByEmail.Doc_id || user.id
      }

      // Fetch all doctor data
      const [doctorResult, registrationResult, educationResult, experienceResult, profileResult] = await Promise.all([
        supabase.from('doctor').select('*').eq('doc_id', docId).maybeSingle(),
        supabase.from('medical_registration').select('*').eq('doc_id', docId).maybeSingle(),
        supabase.from('education').select('*').eq('regno', (await supabase.from('doctor').select('regno').eq('doc_id', docId).maybeSingle()).data?.regno || '').maybeSingle(),
        supabase.from('professional_experience').select('*').eq('regno', (await supabase.from('doctor').select('regno').eq('doc_id', docId).maybeSingle()).data?.regno || '').maybeSingle(),
        supabase.from('public_profile').select('*').eq('regno', (await supabase.from('doctor').select('regno').eq('doc_id', docId).maybeSingle()).data?.regno || '').maybeSingle()
      ])

      const exportData = {
        exportedAt: new Date().toISOString(),
        user: {
          id: user.id,
          email: user.email
        },
        doctor: doctorResult.data,
        medicalRegistration: registrationResult.data,
        education: educationResult.data,
        experience: experienceResult.data,
        publicProfile: profileResult.data,
        settings: settings
      }

      // Create and download JSON file
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `rekuver-data-export-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast('Data exported successfully!', 'success')
    } catch (error: any) {
      console.error('Error exporting data:', error)
      toast('Failed to export data', 'error')
    } finally {
      setExportingData(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return
    }

    if (!confirm('This will permanently delete all your data. Type DELETE to confirm.')) {
      return
    }

    try {
      setDeletingAccount(true)
      
      // Note: In a production app, you would want to:
      // 1. Soft delete (mark as deleted)
      // 2. Schedule hard delete after a grace period
      // 3. Send confirmation email
      // 4. Handle related data cleanup
      
      toast('Account deletion is not fully implemented. Please contact support.', 'error')
      
      // For now, just sign out
      // await supabase.auth.signOut()
      // router.push('/')
    } catch (error: any) {
      console.error('Error deleting account:', error)
      toast('Failed to delete account', 'error')
    } finally {
      setDeletingAccount(false)
    }
  }

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-500 mt-1">Manage your account preferences and settings</p>
          </div>
          <Button 
            onClick={handleSave}
            disabled={saving}
            className="bg-gradient-to-r from-[#0047AB] to-[#0066CC] hover:opacity-90"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>

        {/* Notification Settings */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <Bell className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Notification Preferences</h2>
              <p className="text-sm text-gray-500">Manage how you receive notifications</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Notification Channels</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="font-medium text-gray-900">Email Notifications</p>
                      <p className="text-sm text-gray-500">Receive updates via email</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => 
                      setSettings({...settings, emailNotifications: checked})
                    }
                  />
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="font-medium text-gray-900">SMS Notifications</p>
                      <p className="text-sm text-gray-500">Receive text messages for important updates</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.smsNotifications}
                    onCheckedChange={(checked) => 
                      setSettings({...settings, smsNotifications: checked})
                    }
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Notification Types</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-900">Appointment Reminders</span>
                  </div>
                  <Switch
                    checked={settings.appointmentReminders}
                    onCheckedChange={(checked) => 
                      setSettings({...settings, appointmentReminders: checked})
                    }
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <Bell className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-900">Surgery Alerts</span>
                  </div>
                  <Switch
                    checked={settings.surgeryAlerts}
                    onCheckedChange={(checked) => 
                      setSettings({...settings, surgeryAlerts: checked})
                    }
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-900">Patient Messages</span>
                  </div>
                  <Switch
                    checked={settings.patientMessages}
                    onCheckedChange={(checked) => 
                      setSettings({...settings, patientMessages: checked})
                    }
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-900">Lab Results Available</span>
                  </div>
                  <Switch
                    checked={settings.labResultsNotifications}
                    onCheckedChange={(checked) => 
                      setSettings({...settings, labResultsNotifications: checked})
                    }
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <Shield className="w-4 h-4 text-red-500" />
                    <span className="text-sm text-gray-900">Emergency Alerts</span>
                  </div>
                  <Switch
                    checked={settings.emergencyAlerts}
                    onCheckedChange={(checked) => 
                      setSettings({...settings, emergencyAlerts: checked})
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Security Settings */}
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Security</h2>
                <p className="text-sm text-gray-500">Keep your account secure</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Change Password</Label>
                <div className="relative">
                  <Input 
                    type={showPasswords.current ? "text" : "password"} 
                    placeholder="Current password" 
                    className="mb-2 pr-10"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords({...showPasswords, current: !showPasswords.current})}
                    className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                  >
                    {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="relative">
                  <Input 
                    type={showPasswords.new ? "text" : "password"} 
                    placeholder="New password" 
                    className="mb-2 pr-10"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords({...showPasswords, new: !showPasswords.new})}
                    className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                  >
                    {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="relative">
                  <Input 
                    type={showPasswords.confirm ? "text" : "password"} 
                    placeholder="Confirm new password"
                    className="pr-10"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords({...showPasswords, confirm: !showPasswords.confirm})}
                    className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                  >
                    {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2"
                  onClick={handlePasswordChange}
                  disabled={changingPassword}
                >
                  {changingPassword ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Password'
                  )}
                </Button>
              </div>

              <Separator />

              <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                  <p className="text-sm text-gray-500">Add an extra layer of security</p>
                </div>
                <Switch
                  checked={settings.twoFactorAuth}
                  onCheckedChange={(checked) => 
                    setSettings({...settings, twoFactorAuth: checked})
                  }
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900">Auto Logout</p>
                  <p className="text-sm text-gray-500">Automatically log out after inactivity</p>
                </div>
                <Switch
                  checked={settings.autoLogout}
                  onCheckedChange={(checked) => 
                    setSettings({...settings, autoLogout: checked})
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Session Timeout (minutes)</Label>
                <Select 
                  value={settings.sessionTimeout}
                  onValueChange={(value) => setSettings({...settings, sessionTimeout: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          {/* Appearance Settings */}
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                <Palette className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Appearance</h2>
                <p className="text-sm text-gray-500">Customize your experience</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Theme</Label>
                <Select 
                  value={settings.theme}
                  onValueChange={(value) => setSettings({...settings, theme: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="auto">Auto</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Language</Label>
                <Select 
                  value={settings.language}
                  onValueChange={(value) => setSettings({...settings, language: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Date Format</Label>
                <Select 
                  value={settings.dateFormat}
                  onValueChange={(value) => setSettings({...settings, dateFormat: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                    <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Time Format</Label>
                <Select 
                  value={settings.timeFormat}
                  onValueChange={(value) => setSettings({...settings, timeFormat: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12h">12 Hour</SelectItem>
                    <SelectItem value="24h">24 Hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </div>

        {/* Privacy Settings */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Privacy & Data</h2>
              <p className="text-sm text-gray-500">Control your data and privacy settings</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Profile Visibility</Label>
              <Select 
                value={settings.profileVisibility}
                onValueChange={(value) => setSettings({...settings, profileVisibility: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Healthcare Providers</SelectItem>
                  <SelectItem value="network">My Network Only</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
              <div>
                <p className="font-medium text-gray-900">Share Statistics</p>
                <p className="text-sm text-gray-500">Allow sharing of anonymized statistics</p>
              </div>
              <Switch
                checked={settings.shareStatistics}
                onCheckedChange={(checked) => 
                  setSettings({...settings, shareStatistics: checked})
                }
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
              <div>
                <p className="font-medium text-gray-900">Patient Reviews</p>
                <p className="text-sm text-gray-500">Allow patients to leave reviews</p>
              </div>
              <Switch
                checked={settings.allowPatientReviews}
                onCheckedChange={(checked) => 
                  setSettings({...settings, allowPatientReviews: checked})
                }
              />
            </div>

            <Separator />

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="text-blue-600"
                onClick={handleExportData}
                disabled={exportingData}
              >
                {exportingData ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Download My Data
                  </>
                )}
              </Button>
              <Button 
                variant="outline" 
                className="text-red-600 hover:bg-red-50"
                onClick={handleDeleteAccount}
                disabled={deletingAccount}
              >
                {deletingAccount ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Account
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
