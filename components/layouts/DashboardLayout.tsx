'use client'

import { ReactNode } from 'react'
import Navbar from '../Navbar'
import Sidebar from '../Sidebar'
import { PatientTopNav } from '../patient/PatientTopNav'
import { DoctorTopNav } from '../doctor/DoctorTopNav'
import { ToastContainer } from '@/lib/sonner'

interface DashboardLayoutProps {
  children: ReactNode
  role: 'patient' | 'doctor' | 'hospital' | 'admin'
}

export default function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const showNavbar = role !== 'doctor' && role !== 'patient'
  const isPatient = role === 'patient'
  const isDoctor = role === 'doctor'
  
  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* Main Navbar - Show for all roles except doctor and patient */}
      {showNavbar && <Navbar />}
      
      {/* Patient-specific TopNav */}
      {isPatient && <PatientTopNav />}
      
      {/* Doctor-specific TopNav */}
      {isDoctor && <DoctorTopNav />}
      
      <div className={`flex ${
        showNavbar ? 'h-[calc(100vh-64px)]' : 
        isPatient ? 'h-[calc(100vh-64px)] mt-16' : 
        isDoctor ? 'h-screen mt-16' :
        'h-screen'
      }`}>
        {/* Sidebar - For doctor, sidebar is fixed positioned, so it doesn't take flex space */}
        {isDoctor ? (
          <Sidebar role={role} />
        ) : (
          <div className="w-64 flex-shrink-0">
            <Sidebar role={role} />
          </div>
        )}
        
        {/* Main content - Flexible width, scrollable */}
        {/* For doctor: ml-64 accounts for fixed sidebar. For others: no margin needed */}
        <main className={`flex-1 overflow-y-auto ${isPatient || isDoctor ? 'bg-[#F5F7FA]' : 'bg-gray-50'} ${isDoctor ? 'ml-64' : ''}`}>
          <div className={`${isPatient || isDoctor ? 'p-8' : 'p-6'}`}>
            {children}
          </div>
        </main>
      </div>
      <ToastContainer />
    </div>
  )
}
