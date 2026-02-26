import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Eye, Phone, User } from 'lucide-react'

const patients = [
  {
    id: 1,
    name: 'John Anderson',
    age: 45,
    phone: '+1 (555) 123-4567',
    admission_date: '2024-01-15',
    status: 'scheduled'
  },
  {
    id: 2,
    name: 'Sarah Williams',
    age: 38,
    phone: '+1 (555) 234-5678',
    admission_date: '2024-01-10',
    status: 'recovering'
  },
  {
    id: 3,
    name: 'Michael Brown',
    age: 52,
    phone: '+1 (555) 345-6789',
    admission_date: '2024-01-18',
    status: 'scheduled'
  },
  {
    id: 4,
    name: 'Emily Davis',
    age: 29,
    phone: '+1 (555) 456-7890',
    admission_date: '2024-01-12',
    status: 'recovering'
  }
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'recovered':
      return <Badge className="bg-green-600 text-white">Recovered</Badge>
    case 'recovering':
      return <Badge className="bg-orange-600 text-white">Recovering</Badge>
    default:
      return <Badge className="bg-blue-600 text-white">Scheduled</Badge>
  }
}

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

export const RecentPatients = () => {
  return (
    <div className="space-y-4">
      {patients.map((patient) => (
        <div
          key={patient.id}
          className="flex items-center justify-between p-4 rounded-xl border-0 bg-white shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">{getInitials(patient.name)}</span>
              </div>
              <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-600 rounded-full border-2 border-white"></div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">{patient.name}</h4>
              <p className="text-sm text-gray-500">
                Age {patient.age} • {patient.phone}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Admitted: {patient.admission_date}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {getStatusBadge(patient.status)}
            <div className="flex gap-2">
              <Button size="sm" variant="outline">
                <Eye className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline">
                <Phone className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

