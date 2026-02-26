'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  Plus,
  Search,
  Calendar,
  Clock,
  MapPin,
  User,
  AlertCircle,
  FileText,
  Edit,
  Trash2,
  Filter
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { surgerySchedule } from '../components/surgeryData'

export default function SurgeryPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/doctor/dashboard')) {
      if (dashboardPath === '/doctor/onboarding') {
        router.replace('/doctor/onboarding')
      } else {
        router.replace('/')
      }
    }
  }, [user, loading, dashboardPath, router])

  if (loading) {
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-700 border-red-200'
      case 'Moderate': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'Low': return 'bg-green-100 text-green-700 border-green-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'High': return 'bg-red-100 text-red-700 border-red-200'
      case 'Moderate': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'Low': return 'bg-green-100 text-green-700 border-green-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Scheduled': return 'default'
      case 'Completed': return 'secondary'
      case 'Cancelled': return 'outline'
      default: return 'default'
    }
  }

  const filteredSurgeries = surgerySchedule.filter(surgery => {
    const matchesSearch = surgery.patient.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         surgery.type.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || surgery.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const stats = {
    total: surgerySchedule.length,
    scheduled: surgerySchedule.filter(s => s.status === 'Scheduled').length,
    completed: surgerySchedule.filter(s => s.status === 'Completed').length,
    cancelled: surgerySchedule.filter(s => s.status === 'Cancelled').length
  }

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Surgery Management</h1>
            <p className="text-gray-500 mt-1">Schedule and manage all surgical procedures</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-[#0047AB] to-[#0066CC] hover:opacity-90">
                <Plus className="w-4 h-4 mr-2" />
                Schedule Surgery
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Schedule New Surgery</DialogTitle>
                <DialogDescription>
                  Fill in the details to schedule a new surgical procedure
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Patient</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select patient" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="p1">John Anderson</SelectItem>
                        <SelectItem value="p2">Emily Rodriguez</SelectItem>
                        <SelectItem value="p3">Michael Chen</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Surgery Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bypass">Bypass Surgery</SelectItem>
                        <SelectItem value="valve">Valve Replacement</SelectItem>
                        <SelectItem value="angioplasty">Angioplasty</SelectItem>
                        <SelectItem value="stent">Stent Placement</SelectItem>
                        <SelectItem value="pacemaker">Pacemaker Implant</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cardiac">Cardiac</SelectItem>
                        <SelectItem value="interventional">Interventional</SelectItem>
                        <SelectItem value="electrophysiology">Electrophysiology</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Hospital</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select hospital" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="h1">City General Hospital</SelectItem>
                        <SelectItem value="h2">Memorial Medical Center</SelectItem>
                        <SelectItem value="h3">St. Mary's Hospital</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label>Time</Label>
                    <Input type="time" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Duration</Label>
                    <Input placeholder="e.g., 2-3 hours" />
                  </div>
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Risk Level</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Risk" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Surgery Notes</Label>
                  <Textarea placeholder="Add any important notes about the surgery..." rows={4} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  className="flex-1 bg-gradient-to-r from-[#0047AB] to-[#0066CC]"
                  onClick={() => setIsAddDialogOpen(false)}
                >
                  Schedule Surgery
                </Button>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6">
            <h3 className="text-gray-500 mb-2">Total Surgeries</h3>
            <p className="text-3xl font-semibold text-gray-900">{stats.total}</p>
          </Card>
          <Card className="p-6">
            <h3 className="text-gray-500 mb-2">Scheduled</h3>
            <p className="text-3xl font-semibold text-blue-600">{stats.scheduled}</p>
          </Card>
          <Card className="p-6">
            <h3 className="text-gray-500 mb-2">Completed</h3>
            <p className="text-3xl font-semibold text-green-600">{stats.completed}</p>
          </Card>
          <Card className="p-6">
            <h3 className="text-gray-500 mb-2">Cancelled</h3>
            <p className="text-3xl font-semibold text-gray-600">{stats.cancelled}</p>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by patient name or surgery type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              More Filters
            </Button>
          </div>
        </Card>

        {/* Surgeries List */}
        <div className="space-y-4">
          {filteredSurgeries.map((surgery) => (
            <Card key={surgery.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4">
                <Avatar className="w-14 h-14 border-2 border-white">
                  <AvatarImage src={surgery.avatar} />
                  <AvatarFallback>{surgery.patient.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900">{surgery.patient}</h3>
                        <Badge variant="outline" className="text-xs">
                          {surgery.patientId}
                        </Badge>
                      </div>
                      <p className="text-gray-600">{surgery.type}</p>
                      <p className="text-sm text-gray-500">Category: {surgery.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium border ${getPriorityColor(surgery.priority)}`}>
                        {surgery.priority} Priority
                      </span>
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium border ${getRiskColor(surgery.risk)}`}>
                        {surgery.risk} Risk
                      </span>
                      <Badge variant={getStatusColor(surgery.status)}>
                        {surgery.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">{new Date(surgery.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">{surgery.time} • {surgery.duration}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm">{surgery.hospital}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <User className="w-4 h-4" />
                      <span className="text-sm">Dr. {user?.user_metadata?.full_name?.split(' ')[0] || 'Mitchell'}</span>
                    </div>
                  </div>

                  {surgery.notes && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 border border-blue-100 mb-4">
                      <FileText className="w-4 h-4 text-blue-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-900">Surgery Notes</p>
                        <p className="text-sm text-blue-700 mt-0.5">{surgery.notes}</p>
                      </div>
                    </div>
                  )}

                  {surgery.risk === 'High' && surgery.status === 'Scheduled' && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-100 mb-4">
                      <AlertCircle className="w-4 h-4 text-red-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-red-900">High Risk Procedure</p>
                        <p className="text-xs text-red-700 mt-0.5">Ensure all pre-operative assessments are completed and reviewed</p>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <FileText className="w-4 h-4 mr-1" />
                      View Details
                    </Button>
                    <Button size="sm" variant="outline">
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    {surgery.status === 'Scheduled' && (
                      <>
                        <Button size="sm" className="bg-gradient-to-r from-[#0047AB] to-[#0066CC]">
                          Start Pre-Op
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">
                          <Trash2 className="w-4 h-4 mr-1" />
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
