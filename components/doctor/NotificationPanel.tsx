import { Badge } from '@/components/ui/badge'
import { Bell, AlertCircle, CheckCircle, Info, Clock } from 'lucide-react'

interface Notification {
  id: string
  type: 'urgent' | 'success' | 'info' | 'reminder'
  title: string
  message: string
  time: string
}

const notifications: Notification[] = [
  {
    id: '1',
    type: 'urgent',
    title: 'Pre-op Ready',
    message: 'Sarah Williams ready for surgery',
    time: '5 min ago'
  },
  {
    id: '2',
    type: 'success',
    title: 'Surgery Completed',
    message: 'John Anderson procedure successful',
    time: '1 hour ago'
  },
  {
    id: '3',
    type: 'reminder',
    title: "Tomorrow's Schedule",
    message: '3 surgeries scheduled',
    time: '2 hours ago'
  },
  {
    id: '4',
    type: 'info',
    title: 'Lab Results',
    message: 'New results for Michael Brown',
    time: '3 hours ago'
  }
]

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'urgent':
      return <AlertCircle className="h-4 w-4 text-red-600" />
    case 'success':
      return <CheckCircle className="h-4 w-4 text-green-600" />
    case 'reminder':
      return <Clock className="h-4 w-4 text-orange-600" />
    default:
      return <Info className="h-4 w-4 text-blue-600" />
  }
}

const getNotificationColor = (type: string) => {
  switch (type) {
    case 'urgent':
      return 'border-l-4 border-red-600 bg-red-50'
    case 'success':
      return 'border-l-4 border-green-600 bg-green-50'
    case 'reminder':
      return 'border-l-4 border-orange-600 bg-orange-50'
    default:
      return 'border-l-4 border-blue-600 bg-blue-50'
  }
}

export const NotificationPanel = () => {
  return (
    <div className="bg-white rounded-xl shadow-md border-0">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-gray-900" />
          <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
          <Badge className="ml-auto bg-green-600 text-white">4</Badge>
        </div>
        <p className="text-sm text-gray-500 mt-1">Recent updates and alerts</p>
      </div>
      <div className="p-6 space-y-3">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`p-3 rounded-lg ${getNotificationColor(notification.type)} transition-colors hover:opacity-90`}
          >
            <div className="flex items-start gap-3">
              {getNotificationIcon(notification.type)}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900">
                  {notification.title}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {notification.message}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {notification.time}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

