import { Button } from '@/components/ui/button'
import { 
  CalendarPlus, 
  UserPlus, 
  FileText, 
  Clock, 
  Stethoscope,
  ClipboardList
} from 'lucide-react'

const actions = [
  {
    icon: CalendarPlus,
    label: 'Schedule Surgery',
    description: 'Book new procedure',
    variant: 'default' as const
  },
  {
    icon: UserPlus,
    label: 'Add Patient',
    description: 'New patient intake',
    variant: 'secondary' as const
  },
  {
    icon: FileText,
    label: 'View Reports',
    description: 'Medical records',
    variant: 'outline' as const
  },
  {
    icon: ClipboardList,
    label: 'Surgery Logs',
    description: 'Procedure history',
    variant: 'outline' as const
  },
  {
    icon: Clock,
    label: 'My Schedule',
    description: 'View calendar',
    variant: 'outline' as const
  },
  {
    icon: Stethoscope,
    label: 'Consultations',
    description: 'Patient meetings',
    variant: 'outline' as const
  }
]

export const QuickActions = () => {
  return (
    <div className="bg-white rounded-xl shadow-md border-0">
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
        <p className="text-sm text-gray-500 mt-1">Common tasks and shortcuts</p>
      </div>
      <div className="p-6 grid grid-cols-1 gap-3">
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <Button
              key={action.label}
              variant={action.variant}
              className="w-full h-auto flex items-center justify-start p-4 gap-3"
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <div className="text-left">
                <div className="font-semibold text-sm">{action.label}</div>
                <div className="text-xs opacity-80 font-normal">{action.description}</div>
              </div>
            </Button>
          )
        })}
      </div>
    </div>
  )
}

