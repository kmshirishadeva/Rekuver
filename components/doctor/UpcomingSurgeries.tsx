import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, MapPin, User } from 'lucide-react'

const surgeries = [
  {
    id: 1,
    patient: 'John Smith',
    surgery_type: 'Knee Arthroscopy',
    scheduled_date: 'Tomorrow',
    scheduled_time: '8:00 AM',
    hospital: 'City General Hospital',
    priority: 'high'
  },
  {
    id: 2,
    patient: 'Sarah Johnson',
    surgery_type: 'Appendectomy',
    scheduled_date: 'Jan 20',
    scheduled_time: '10:00 AM',
    hospital: 'Regional Medical Center',
    priority: 'medium'
  },
  {
    id: 3,
    patient: 'Mike Wilson',
    surgery_type: 'Cataract Surgery',
    scheduled_date: 'Jan 22',
    scheduled_time: '2:00 PM',
    hospital: 'Eye Care Institute',
    priority: 'low'
  }
]

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'bg-red-600 text-white'
    case 'medium':
      return 'bg-orange-600 text-white'
    default:
      return 'bg-gray-600 text-white'
  }
}

export const UpcomingSurgeries = () => {
  if (surgeries.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Clock className="h-12 w-12 mx-auto mb-3 text-gray-300" />
        <p>No upcoming surgeries scheduled</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {surgeries.map((surgery) => (
        <div
          key={surgery.id}
          className="p-4 rounded-xl border-0 bg-white shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                <User className="h-4 w-4 text-blue-600" />
                {surgery.patient}
              </h4>
              <p className="text-sm text-gray-600 mt-1">{surgery.surgery_type}</p>
            </div>
            <Badge className={getPriorityColor(surgery.priority)}>
              {surgery.priority}
            </Badge>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{surgery.scheduled_date} at {surgery.scheduled_time}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              <span>{surgery.hospital}</span>
            </div>
          </div>

          <div className="flex gap-2 mt-3">
            <Button size="sm" variant="outline" className="flex-1">
              View Details
            </Button>
            <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700">
              Start Pre-Op
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}

