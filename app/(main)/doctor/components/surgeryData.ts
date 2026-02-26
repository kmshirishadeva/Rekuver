export interface Surgery {
  id: number
  patient: string
  patientId: string
  type: string
  category: string
  hospital: string
  date: string
  time: string
  duration: string
  status: 'Scheduled' | 'Completed' | 'Cancelled'
  priority: 'High' | 'Moderate' | 'Low'
  risk: 'High' | 'Moderate' | 'Low'
  notes: string
  avatar: string
}

export const surgerySchedule: Surgery[] = [
  {
    id: 1,
    patient: 'John Anderson',
    patientId: 'P001',
    type: 'Bypass Surgery',
    category: 'Cardiac',
    hospital: 'City General Hospital',
    date: '2025-11-26',
    time: '09:00 AM',
    duration: '4-5 hours',
    status: 'Scheduled',
    priority: 'High',
    risk: 'High',
    notes: 'Patient has history of diabetes. Pre-op assessment completed.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John'
  },
  {
    id: 2,
    patient: 'Emily Rodriguez',
    patientId: 'P002',
    type: 'Valve Replacement',
    category: 'Cardiac',
    hospital: 'Memorial Medical Center',
    date: '2025-11-26',
    time: '02:00 PM',
    duration: '3-4 hours',
    status: 'Scheduled',
    priority: 'Moderate',
    risk: 'Moderate',
    notes: 'Aortic valve stenosis. All pre-op tests normal.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily'
  },
  {
    id: 3,
    patient: 'Michael Chen',
    patientId: 'P003',
    type: 'Angioplasty',
    category: 'Interventional',
    hospital: 'St. Mary\'s Hospital',
    date: '2025-11-27',
    time: '10:30 AM',
    duration: '2-3 hours',
    status: 'Scheduled',
    priority: 'Low',
    risk: 'Low',
    notes: 'Single vessel disease. Standard procedure.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael'
  },
  {
    id: 4,
    patient: 'Sarah Williams',
    patientId: 'P008',
    type: 'Stent Placement',
    category: 'Interventional',
    hospital: 'City General Hospital',
    date: '2025-11-28',
    time: '11:00 AM',
    duration: '1-2 hours',
    status: 'Scheduled',
    priority: 'Low',
    risk: 'Low',
    notes: 'Routine stent placement procedure.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah'
  },
  {
    id: 5,
    patient: 'David Martinez',
    patientId: 'P005',
    type: 'Bypass Surgery',
    category: 'Cardiac',
    hospital: 'Memorial Medical Center',
    date: '2025-11-29',
    time: '08:00 AM',
    duration: '4-5 hours',
    status: 'Scheduled',
    priority: 'High',
    risk: 'High',
    notes: 'Complex triple vessel disease.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David'
  },
  {
    id: 6,
    patient: 'Robert Johnson',
    patientId: 'P004',
    type: 'Valve Replacement',
    category: 'Cardiac',
    hospital: 'St. Mary\'s Hospital',
    date: '2025-11-23',
    time: '09:30 AM',
    duration: '3-4 hours',
    status: 'Completed',
    priority: 'Moderate',
    risk: 'Moderate',
    notes: 'Surgery completed successfully. Patient recovering well.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Robert'
  },
  {
    id: 7,
    patient: 'Lisa Thompson',
    patientId: 'P006',
    type: 'Angioplasty',
    category: 'Interventional',
    hospital: 'City General Hospital',
    date: '2025-11-24',
    time: '01:00 PM',
    duration: '2-3 hours',
    status: 'Completed',
    priority: 'Low',
    risk: 'Low',
    notes: 'Drug-eluting stent placed. Patient stable.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lisa'
  },
  {
    id: 8,
    patient: 'Jennifer Lee',
    patientId: 'P007',
    type: 'Pacemaker Implant',
    category: 'Electrophysiology',
    hospital: 'Memorial Medical Center',
    date: '2025-11-30',
    time: '03:00 PM',
    duration: '2 hours',
    status: 'Cancelled',
    priority: 'Low',
    risk: 'Low',
    notes: 'Patient requested postponement.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jennifer'
  }
]

