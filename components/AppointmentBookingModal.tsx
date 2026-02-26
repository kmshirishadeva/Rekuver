'use client'

import { useState } from 'react'
import { Calendar, Clock, Building2, FileText, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import { supabase } from '@/lib/supabase/client'
import { toast as showToast } from '@/lib/sonner'

interface AppointmentBookingModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  doctorId: string
  doctorName: string
  hospitals?: Array<{
    Hos_id: string
    name: string | null
    city: string | null
  }>
  hospitalId?: string | null // Optional hospital ID to pre-select
  hospitalName?: string | null // Optional hospital name to display
  onSuccess?: () => void
}

export function AppointmentBookingModal({
  open,
  onOpenChange,
  doctorId,
  doctorName,
  hospitals = [],
  hospitalId,
  hospitalName,
  onSuccess
}: AppointmentBookingModalProps) {
  const { user } = useSupabaseAuth()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    hospitalId: '',
    notes: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      showToast('Please log in to book an appointment', 'error')
      return
    }

    if (!formData.date || !formData.time) {
      showToast('Please select both date and time', 'error')
      return
    }

    setLoading(true)

    try {
      // Combine date and time into ISO datetime string
      const appointmentDatetime = new Date(`${formData.date}T${formData.time}`).toISOString()

      // Get auth token
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        showToast('Please log in to book an appointment', 'error')
        setLoading(false)
        return
      }

      const response = await fetch('/api/appointments/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          doctorId,
          hospitalId: hospitalId || null, // Use provided hospital ID or default to null (backend will find default)
          appointmentDatetime,
          notes: formData.notes || undefined
        })
      })

      // Check if response is JSON
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text()
        console.error('Non-JSON response:', text.substring(0, 200))
        throw new Error('Server returned an error. Please check your server configuration and ensure SUPABASE_SERVICE_ROLE_KEY is set in .env.local')
      }

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || result.hint || 'Failed to book appointment')
      }

      showToast('Appointment booked successfully!', 'success')
      setFormData({ date: '', time: '', hospitalId: '', notes: '' })
      onOpenChange(false)
      // Call onSuccess callback to refresh appointments list
      if (onSuccess) {
        onSuccess()
      } else {
        // If no callback provided, refresh the page after a short delay
        setTimeout(() => {
          window.location.reload()
        }, 500)
      }
    } catch (error) {
      console.error('Error booking appointment:', error)
      showToast(error instanceof Error ? error.message : 'Failed to book appointment', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0]
  // Get minimum time (if today, use current time + 1 hour, otherwise any time)
  const now = new Date()
  const minTime = formData.date === today
    ? `${String(now.getHours() + 1).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    : '00:00'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Book Appointment with {doctorName}</DialogTitle>
          <DialogDescription>
            Select your preferred date, time, and hospital for the appointment.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                min={today}
                required
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="time" className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Time
              </Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                min={formData.date === today ? minTime : undefined}
                required
                className="w-full"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hospital" className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              Hospital
            </Label>
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm font-medium text-gray-900">
                {hospitalName || hospitals[0]?.name || 'PiHealth Hospital'}
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {hospitalName ? 'Same hospital as previous appointment' : 'Default hospital for all appointments'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Notes (Optional)
            </Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Any additional information or concerns..."
              rows={3}
              className="resize-none"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-[#0047AB] hover:bg-[#003380]">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Booking...
                </>
              ) : (
                'Book Appointment'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

