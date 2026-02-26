'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { toast } from '@/lib/sonner'
import { completeDoctorOnboarding } from '@/lib/doctor-onboarding-api'
import { useRouter } from 'next/navigation'

// Simplified validation schema for testing
const testSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  mobileNumber: z.string().regex(/^\d{10}$/, 'Must be 10 digits'),
  gender: z.enum(['male', 'female', 'other']),
  dateOfBirth: z.date({ message: 'Date of birth is required' }),
  addressLine1: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Must be 6 digits'),
  country: z.string().min(1, 'Country is required'),
  languages: z.array(z.string()).min(1, 'Select at least one language'),
  
  // Medical Registration
  medicalCouncil: z.string().min(1, 'Medical council is required'),
  registrationNumber: z.string().min(1, 'Registration number is required'),
  registrationYear: z.string().regex(/^\d{4}$/, 'Must be a valid year'),
  primarySpecialty: z.string().min(1, 'Primary specialty is required'),
  
  // Education
  highestQualification: z.string().min(1, 'Qualification is required'),
  medicalDegree: z.string().min(1, 'Medical degree is required'),
  medicalCollege: z.string().min(1, 'Medical college is required'),
  universityBoard: z.string().min(1, 'University/Board is required'),
  graduationYear: z.string().regex(/^\d{4}$/, 'Must be a valid year'),
  
  // Experience
  yearsOfExperience: z.string().min(1, 'Years of experience is required'),
  currentHospital: z.string().min(1, 'Current hospital/clinic is required'),
  clinicalPrivileges: z.array(z.string()).min(1, 'Select at least one privilege'),
  disciplinaryDeclaration: z.enum(['yes', 'no']),
  
  // Practice Setup
  consultationModes: z.array(z.string()).min(1, 'Select at least one mode'),
  consultationFee: z.string().min(1, 'Consultation fee is required'),
  cancellationPolicy: z.string().min(1, 'Cancellation policy is required'),
  
  // KYC
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN format'),
  nameOnPan: z.string().min(1, 'Name on PAN is required'),
  bankAccountHolder: z.string().min(1, 'Account holder name is required'),
  accountNumber: z.string().min(1, 'Account number is required'),
  ifsc: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code'),
  bankName: z.string().min(1, 'Bank name is required'),
  bankBranch: z.string().min(1, 'Branch is required'),
  
  // Compliance
  termsConsent: z.boolean().refine((val) => val === true, 'Must accept terms'),
  phiConsent: z.boolean().refine((val) => val === true, 'Must acknowledge PHI handling'),
  
  // Public Profile
  shortBio: z.string().min(100, 'Minimum 100 characters').max(250, 'Maximum 250 characters'),
  servicesOffered: z.string().min(1, 'Services offered is required'),
  
  // Platform Access
  preferredDisplayName: z.string().min(1, 'Display name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  twoFactorMethod: z.enum(['sms', 'email', 'authenticator']),
  verificationCallWindow: z.string().min(1, 'Verification window is required'),
  authorizedSignature: z.string().min(1, 'Signature/declaration is required'),
  signatureDate: z.string().min(1, 'Date is required'),
  signaturePlace: z.string().min(1, 'Place is required'),
})

type TestFormData = z.infer<typeof testSchema>

export default function DoctorOnboardingDebug() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  const form = useForm<TestFormData>({
    resolver: zodResolver(testSchema),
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
      
      shortBio: 'Experienced doctor with 5 years of practice in general medicine. Committed to providing quality healthcare services to patients.',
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

  const onSubmit = async (data: TestFormData) => {
    try {
      setIsSubmitting(true)
      console.log('🚀 Form submitted with data:', data)
      
      // Use the new API to complete onboarding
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

  const { formState: { errors, isValid } } = form

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl mb-2">REKUVER</h1>
          <p className="text-muted-foreground">Doctor Onboarding Debug</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Debug Form</CardTitle>
            <CardDescription>Test form with pre-filled data to debug submission issues</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                {/* Debug Info */}
                <div className="p-4 bg-muted rounded-lg">
                  <h3 className="font-semibold mb-2">Debug Information:</h3>
                  <p><strong>Form Valid:</strong> {isValid ? '✅ Yes' : '❌ No'}</p>
                  <p><strong>Errors Count:</strong> {Object.keys(errors).length}</p>
                  <p><strong>Is Submitting:</strong> {isSubmitting ? '⏳ Yes' : '✅ No'}</p>
                  
                  {Object.keys(errors).length > 0 && (
                    <div className="mt-2">
                      <p><strong>Validation Errors:</strong></p>
                      <ul className="list-disc list-inside text-sm text-red-600">
                        {Object.entries(errors).map(([field, error]) => (
                          <li key={field}>{field}: {error?.message}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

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

                {/* Additional Debug Info */}
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Form Data Preview:</h3>
                  <pre className="text-xs overflow-auto max-h-40">
                    {JSON.stringify(form.getValues(), null, 2)}
                  </pre>
                </div>

              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
