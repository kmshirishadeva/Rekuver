'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { MessageSquare, Send, Search } from 'lucide-react'

export default function MessagesPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()
  const [selectedMessage, setSelectedMessage] = useState<string | null>('1')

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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/doctor/dashboard') {
    return null
  }

  // Mock messages data
  const messages = [
    {
      id: '1',
      patient: 'Robert Chen',
      message: 'Hi doctor, I wanted to follow up on my post-operative recovery. Everything seems to be healing well.',
      time: '2 hours ago',
      unread: true,
      avatar: 'RC'
    },
    {
      id: '2',
      patient: 'Sarah Williams',
      message: 'Thank you for the excellent care during my recent procedure.',
      time: '5 hours ago',
      unread: false,
      avatar: 'SW'
    },
    {
      id: '3',
      patient: 'Michael Brown',
      message: 'I have a question about my upcoming surgery next week.',
      time: '1 day ago',
      unread: true,
      avatar: 'MB'
    },
    {
      id: '4',
      patient: 'Emily Davis',
      message: 'Appointment reminder for tomorrow at 10 AM.',
      time: '2 days ago',
      unread: false,
      avatar: 'ED'
    }
  ]

  const getInitials = (name: string) => name.split(' ').map((n) => n[0]).join('').toUpperCase()

  const selectedMessageData = messages.find(m => m.id === selectedMessage)

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
            <p className="text-gray-600 mt-1">Communicate with your patients</p>
          </div>
          <Button variant="outline">
            <Search className="mr-2 h-4 w-4" />
            Search Messages
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Message List */}
          <Card>
            <CardHeader>
              <CardTitle>Conversations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    onClick={() => setSelectedMessage(message.id)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      selectedMessage === message.id ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-blue-600 text-white">
                          {message.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-sm text-gray-900">{message.patient}</h4>
                          {message.unread && <Badge className="bg-blue-600">New</Badge>}
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-1">{message.message}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">{message.time}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Right Column - Message View */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>
                {selectedMessageData ? `Conversation with ${selectedMessageData.patient}` : 'Select a message'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedMessageData ? (
                <div className="text-center py-12">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">Select a conversation to view messages</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Chat Messages */}
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-gray-400 text-white">
                          {selectedMessageData.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 bg-gray-100 p-3 rounded-lg">
                        <p className="text-sm text-gray-900">{selectedMessageData.message}</p>
                        <p className="text-xs text-gray-500 mt-1">{selectedMessageData.time}</p>
                      </div>
                    </div>
                    
                    {/* Sample Response */}
                    <div className="flex items-start gap-3 flex-row-reverse">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-blue-600 text-white">
                          {user?.user_metadata?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'DR'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 bg-blue-600 text-white p-3 rounded-lg">
                        <p className="text-sm">Thank you for the update. Please continue following the post-operative instructions I provided.</p>
                        <p className="text-xs mt-1 text-blue-100">Just now</p>
                      </div>
                    </div>
                  </div>

                  {/* Message Input */}
                  <div className="border-t pt-4">
                    <div className="flex gap-2">
                      <Textarea 
                        placeholder="Type your message..." 
                        className="min-h-[100px] resize-none"
                      />
                    </div>
                    <Button className="mt-2">
                      <Send className="mr-2 h-4 w-4" />
                      Send Message
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}

