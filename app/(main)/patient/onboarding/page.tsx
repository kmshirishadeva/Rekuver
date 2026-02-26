'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { StepOne } from './components/StepOne'
import { StepTwo } from './components/StepTwo'
import { StepThree } from './components/StepThree'
import { StepFour } from './components/StepFour'
import { StepFive } from './components/StepFive'
import { StepSeven } from './components/StepSeven'
import { StepEight } from './components/StepEight'
import { StepNine } from './components/StepNine'
import { StepTen } from './components/StepTen'

interface Step {
  id: number
  label: string
  component: React.ComponentType<any>
}

export default function PatientOnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<Record<string, any>>({})
  const router = useRouter()

  const steps: Step[] = [
    { id: 0, label: 'Identity & Contact', component: StepOne },
    { id: 1, label: 'Medical Information', component: StepTwo },
    { id: 2, label: 'Surgeries & Reports', component: StepThree },
    { id: 3, label: 'Insurance & Financial', component: StepFour },
    { id: 4, label: 'Surgery Details', component: StepFive },
    { id: 5, label: 'Recovery & Follow-Up', component: StepSeven },
    { id: 6, label: 'KYC & Documents', component: StepEight },
    { id: 7, label: 'Verification', component: StepNine },
    { id: 8, label: 'Final Review', component: StepTen },
  ]

  const updateData = (data: Record<string, any>) => {
    setFormData({ ...formData, ...data })
  }

  const goToStep = (step: number) => {
    setCurrentStep(step)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      goToStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      goToStep(currentStep - 1)
    }
  }

  // Auto-save to localStorage every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (Object.keys(formData).length > 0) {
        localStorage.setItem('rekuver-patient-onboarding', JSON.stringify(formData))
      }
    }, 30000)

    return () => clearInterval(interval)
  }, [formData])

  // Load saved data on mount
  useEffect(() => {
    const saved = localStorage.getItem('rekuver-patient-onboarding')
    if (saved) {
      try {
        setFormData(JSON.parse(saved))
      } catch (e) {
        console.error('Failed to load saved data')
      }
    }
  }, [])

  const CurrentStepComponent = steps[currentStep].component
  const progressPercentage = ((currentStep + 1) / steps.length) * 100

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      {/* Header - Fixed at top */}
      <div className="bg-white border-b shadow-sm flex-shrink-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="text-center mb-4">
            <h1 className="text-2xl font-bold tracking-wider mb-1">REKUVER</h1>
            <p className="text-sm text-gray-600">Patient Onboarding</p>
          </div>

          {/* Progress Bar */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Step {currentStep + 1} of {steps.length}</span>
              <span className="text-sm text-gray-600">{Math.round(progressPercentage)}% Complete</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-black transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {steps.map((step, index) => (
              <button
                key={step.id}
                onClick={() => goToStep(index)}
                className={`
                  flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap
                  ${
                    currentStep === index
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }
                `}
              >
                {step.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <CurrentStepComponent
            data={formData}
            updateData={updateData}
            onNext={handleNext}
            onBack={handleBack}
            goToStep={goToStep}
          />
        </div>
      </div>

      {/* Custom scrollbar styles */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}

