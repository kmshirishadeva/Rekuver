'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon, Check } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from '@/lib/sonner'
import { cn } from '@/lib/utils'
import { completeDoctorOnboarding } from '@/lib/doctor-onboarding-api'
import { useRouter } from 'next/navigation'

// Exact same validation schema as the main form
const doctorOnboardingSchema = z.object({
  // Section 1: Identity & Contact
  fullName: z.string().min(2, 'Full name is required'),
  gender: z.enum(['male', 'female', 'other']),
  dateOfBirth: z.date({ message: 'Date of birth is required' }),
  mobileNumber: z.string().regex(/^\d{10}$/, 'Must be 10 digits'),
  email: z.string().email('Invalid email address'),
  addressLine1: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Must be 6 digits'),
  country: z.string().min(1, 'Country is required'),
  photo: z.any().optional(),
  languages: z.array(z.string()).min(1, 'Select at least one language'),
  emergencyContactName: z.string().optional(),
  emergencyContactRelation: z.string().optional(),
  emergencyContactPhone: z.string().optional(),

  // Section 2: Medical Registration
  medicalCouncil: z.string().min(1, 'Medical council is required'),
  registrationNumber: z.string().min(1, 'Registration number is required'),
  registrationYear: z.string().regex(/^\d{4}$/, 'Must be a valid year'),
  registrationCertificate: z.any().optional(),
  primarySpecialty: z.string().min(1, 'Primary specialty is required'),
  subspecialties: z.array(z.string()).optional(),

  // Section 3: Education Profile
  highestQualification: z.string().min(1, 'Qualification is required'),
  qualificationCertificates: z.any().optional(),
  medicalDegree: z.string().min(1, 'Medical degree is required'),
  medicalCollege: z.string().min(1, 'Medical college is required'),
  universityBoard: z.string().min(1, 'University/Board is required'),
  graduationYear: z.string().regex(/^\d{4}$/, 'Must be a valid year'),
  postgraduateDegree: z.string().optional(),
  pgCollege: z.string().optional(),
  pgUniversity: z.string().optional(),
  pgYear: z.string().optional(),
  superspecialtyDegree: z.string().optional(),
  superspecialtyCollege: z.string().optional(),
  superspecialtyUniversity: z.string().optional(),
  superspecialtyYear: z.string().optional(),
  fellowships: z.any().optional(),
  additionalCertifications: z.string().optional(),

  // Section 4: Professional Experience & Privileges
  yearsOfExperience: z.string().min(1, 'Years of experience is required'),
  currentHospital: z.string().min(1, 'Current hospital/clinic is required'),
  otherAffiliations: z.array(z.object({
    name: z.string(),
    role: z.string(),
  })).optional(),
  clinicalPrivileges: z.array(z.string()).min(1, 'Select at least one privilege'),
  disciplinaryDeclaration: z.enum(['yes', 'no']),
  disciplinaryDetails: z.string().optional(),

  // Section 5: Practice Setup
  consultationModes: z.array(z.string()).min(1, 'Select at least one mode'),
  opdSchedule: z.array(z.object({
    day: z.string(),
    startTime: z.string(),
    endTime: z.string(),
  })).min(1, 'Add at least one OPD schedule'),
  teleconsultSlots: z.string().optional(),
  consultationFee: z.string().min(1, 'Consultation fee is required'),
  followUpFee: z.string().optional(),
  followUpWindow: z.string().optional(),
  cancellationPolicy: z.string().min(1, 'Cancellation policy is required'),

  // Section 6: KYC, Tax & Payouts
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN format'),
  nameOnPan: z.string().min(1, 'Name on PAN is required'),
  gstin: z.string().optional(),
  bankAccountHolder: z.string().min(1, 'Account holder name is required'),
  accountNumber: z.string().min(1, 'Account number is required'),
  ifsc: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code'),
  bankName: z.string().min(1, 'Bank name is required'),
  bankBranch: z.string().min(1, 'Branch is required'),
  cancelledCheque: z.any().optional(),
  upiId: z.string().optional(),

  // Section 7: Compliance & Consent
  termsConsent: z.boolean().refine((val) => val === true, 'Must accept terms'),
  telemedicineConsent: z.boolean().optional(),
  phiConsent: z.boolean().refine((val) => val === true, 'Must acknowledge PHI handling'),
  marketingConsent: z.boolean().optional(),

  // Section 8: Public Profile
  shortBio: z.string().min(100, 'Minimum 100 characters').max(250, 'Maximum 250 characters'),
  detailedBio: z.string().optional(),
  servicesOffered: z.string().min(1, 'Services offered is required'),
  educationAwards: z.string().optional(),
  socialLinks: z.string().optional(),

  // Section 9: Documents Upload
  photoId: z.any().optional(),
  addressProof: z.any().optional(),
  otherCertifications: z.any().optional(),

  // Section 10: Platform Access & Verification
  preferredDisplayName: z.string().min(1, 'Display name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  twoFactorMethod: z.enum(['sms', 'email', 'authenticator']),
  verificationCallWindow: z.string().min(1, 'Verification window is required'),
  authorizedSignature: z.string().min(1, 'Signature/declaration is required'),
  signatureDate: z.string().min(1, 'Date is required'),
  signaturePlace: z.string().min(1, 'Place is required'),
})

type DoctorOnboardingFormData = z.infer<typeof doctorOnboardingSchema>

export default function ValidationDebugger() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validationResults, setValidationResults] = useState<any>(null)
  const router = useRouter()

  const form = useForm<DoctorOnboardingFormData>({
    resolver: zodResolver(doctorOnboardingSchema),
    mode: 'onBlur',
    defaultValues: {
      fullName: 'Dr. Test User',
      email: 'test@example.com',
      mobileNumber: '9876543210',
      gender: 'male',
      dateOfBirth: new Date('1990-01-01'),
      addressLine1: '123 Test Street',
      city: 'Test City',
      state: 'Test State',
      pincode: '123456',
      country: 'India',
      languages: ['English', 'Hindi'],
      
      medicalCouncil: 'Test Medical Council',
      registrationNumber: 'TEST123456',
      registrationYear: '2020',
      primarySpecialty: 'General Medicine',
      
      highestQualification: 'MBBS',
      medicalDegree: 'MBBS',
      medicalCollege: 'Test Medical College',
      universityBoard: 'Test University',
      graduationYear: '2015',
      
      yearsOfExperience: '5',
      currentHospital: 'Test Hospital',
      clinicalPrivileges: ['General Practice'],
      disciplinaryDeclaration: 'no',
      
      consultationModes: ['In-person'],
      opdSchedule: [{ day: 'Monday', startTime: '09:00', endTime: '17:00' }],
      consultationFee: '500',
      cancellationPolicy: '24 hours notice required',
      
      pan: 'ABCDE1234F',
      nameOnPan: 'Dr. Test User',
      bankAccountHolder: 'Dr. Test User',
      accountNumber: '1234567890',
      ifsc: 'ABCD0123456',
      bankName: 'Test Bank',
      bankBranch: 'Test Branch',
      
      termsConsent: true,
      phiConsent: true,
      
      shortBio: 'Experienced doctor with 5 years of practice in general medicine. Committed to providing quality healthcare services to patients. Specialized in preventive care and patient education.',
      servicesOffered: 'General consultation, health checkups, preventive care',
      
      preferredDisplayName: 'Dr. Test User',
      username: 'drtestuser',
      twoFactorMethod: 'sms',
      verificationCallWindow: '9 AM - 6 PM',
      authorizedSignature: 'Dr. Test User',
      signatureDate: new Date().toISOString().split('T')[0],
      signaturePlace: 'Test City',
    },
  })

  const onSubmit = async (data: DoctorOnboardingFormData) => {
    try {
      setIsSubmitting(true)
      console.log('🚀 Form submitted with data:', data)
      
      const result = await completeDoctorOnboarding(data)
      
      if (result.success) {
        console.log('✅ Onboarding completed successfully!')
        toast('Doctor onboarding completed successfully!', 'success')
        router.push('/doctor/dashboard')
      } else {
        console.error('❌ Onboarding error:', result.error)
        toast(`Failed to complete onboarding: ${result.error}`, 'error')
      }
      
    } catch (error) {
      console.error('❌ Onboarding error:', error)
      toast('Failed to complete onboarding. Please try again.', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const validateForm = () => {
    const data = form.getValues()
    const result = doctorOnboardingSchema.safeParse(data)
    setValidationResults(result)
    
    if (!result.success) {
      console.log('❌ Validation failed:', result.error.issues)
      result.error.issues.forEach(issue => {
        console.log(`Field: ${issue.path.join('.')}, Error: ${issue.message}`)
      })
    } else {
      console.log('✅ Validation passed!')
    }
  }

  const { formState: { errors, isValid } } = form

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl mb-2">REKUVER</h1>
          <p className="text-muted-foreground">Validation Debugger</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle>Test Form</CardTitle>
              <CardDescription>Pre-filled form to test validation</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  
                  {/* Basic Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name *</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input type="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="mobileNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mobile Number *</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="registrationNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Registration Number *</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-center pt-6">
                    <Button 
                      type="submit" 
                      disabled={isSubmitting || !isValid}
                      className="w-full max-w-md"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Test Form'}
                    </Button>
                  </div>

                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Debug Panel */}
          <Card>
            <CardHeader>
              <CardTitle>Debug Information</CardTitle>
              <CardDescription>Real-time validation status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {/* Form State */}
              <div className="p-4 bg-muted rounded-lg">
                <h3 className="font-semibold mb-2">Form State:</h3>
                <p><strong>Form Valid:</strong> {isValid ? '✅ Yes' : '❌ No'}</p>
                <p><strong>Errors Count:</strong> {Object.keys(errors).length}</p>
                <p><strong>Is Submitting:</strong> {isSubmitting ? '⏳ Yes' : '✅ No'}</p>
              </div>

              {/* Manual Validation */}
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold mb-2">Manual Validation:</h3>
                <Button onClick={validateForm} className="w-full mb-2">
                  Run Manual Validation
                </Button>
                {validationResults && (
                  <div className="text-sm">
                    {validationResults.success ? (
                      <p className="text-green-600">✅ Validation passed!</p>
                    ) : (
                      <div>
                        <p className="text-red-600">❌ Validation failed:</p>
                        <ul className="list-disc list-inside text-xs text-red-600 mt-1">
                          {validationResults.error.issues.map((issue, index) => (
                            <li key={index}>
                              {issue.path.join('.')}: {issue.message}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Form Errors */}
              {Object.keys(errors).length > 0 && (
                <div className="p-4 bg-red-50 rounded-lg">
                  <h3 className="font-semibold mb-2 text-red-800">Form Errors:</h3>
                  <ul className="list-disc list-inside text-sm text-red-600">
                    {Object.entries(errors).map(([field, error]) => (
                      <li key={field}>{field}: {error?.message}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Form Data Preview */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">Form Data Preview:</h3>
                <pre className="text-xs overflow-auto max-h-40">
                  {JSON.stringify(form.getValues(), null, 2)}
                </pre>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
