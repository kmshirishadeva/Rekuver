'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Upload, User } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'

interface StepOneProps {
  data: Record<string, any>
  updateData: (data: Record<string, any>) => void
  onNext: () => void
  onBack: () => void
  goToStep: (step: number) => void
}

export function StepOne({ data, updateData, onNext, onBack }: StepOneProps) {
  const [formData, setFormData] = useState({
    fullName: data.fullName || '',
    gender: data.gender || '',
    dateOfBirth: data.dateOfBirth || '',
    age: data.age || '',
    bloodGroup: data.bloodGroup || '',
    height: data.height || '',
    weight: data.weight || '',
    bmi: data.bmi || '',
    mobileNumber: data.mobileNumber || '',
    email: data.email || '',
    profilePhoto: data.profilePhoto || null,
    addressLine1: data.addressLine1 || '',
    city: data.city || '',
    state: data.state || '',
    pincode: data.pincode || '',
    country: data.country || 'India',
    permanentAddressLine1: data.permanentAddressLine1 || '',
    permanentCity: data.permanentCity || '',
    permanentState: data.permanentState || '',
    permanentPincode: data.permanentPincode || '',
    permanentCountry: data.permanentCountry || 'India',
    sameAsPresentAddress: data.sameAsPresentAddress || false,
    emergencyContactName: data.emergencyContactName || '',
    emergencyContactRelation: data.emergencyContactRelation || '',
    emergencyContactPhone: data.emergencyContactPhone || '',
  })

  const [mobileVerified, setMobileVerified] = useState(false)
  const [emailVerified, setEmailVerified] = useState(false)

  // Auto-calculate age from DOB
  useEffect(() => {
    if (formData.dateOfBirth) {
      const birthDate = new Date(formData.dateOfBirth)
      const today = new Date()
      const age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        setFormData(prev => ({ ...prev, age: String(age - 1) }))
      } else {
        setFormData(prev => ({ ...prev, age: String(age) }))
      }
    }
  }, [formData.dateOfBirth])

  // Auto-calculate BMI
  useEffect(() => {
    if (formData.height && formData.weight) {
      const height = parseFloat(formData.height)
      const weight = parseFloat(formData.weight)
      
      if (height > 0 && weight > 0) {
        const heightInMeters = height / 100
        const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1)
        setFormData(prev => ({ ...prev, bmi }))
      }
    }
  }, [formData.height, formData.weight])

  // Auto-copy present address to permanent address
  useEffect(() => {
    if (formData.sameAsPresentAddress) {
      setFormData(prev => ({
        ...prev,
        permanentAddressLine1: prev.addressLine1,
        permanentCity: prev.city,
        permanentState: prev.state,
        permanentPincode: prev.pincode,
        permanentCountry: prev.country,
      }))
    }
  }, [formData.sameAsPresentAddress, formData.addressLine1, formData.city, formData.state, formData.pincode, formData.country])

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value })
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      const reader = new FileReader()
      reader.onload = (event) => {
        handleChange('profilePhoto', event.target?.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const getBMIStatus = (bmi: string) => {
    const bmiValue = parseFloat(bmi)
    if (!bmiValue) return ''
    if (bmiValue < 18.5) return '(Underweight)'
    if (bmiValue >= 18.5 && bmiValue < 25) return '(Healthy)'
    if (bmiValue >= 25 && bmiValue < 30) return '(Overweight)'
    return '(Obese)'
  }

  const handleSubmit = () => {
    updateData(formData)
    onNext()
  }

  return (
    <div className="space-y-6">
      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-sm p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Identity & Contact</h2>
          <p className="text-sm text-gray-600 mt-1">Basic personal information</p>
        </div>

        <div className="space-y-6">
          {/* Full Name, Gender, and Profile Photo Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-gray-100">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-gray-700">
                Full Name <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500">As per medical registration</p>
              <Input
                id="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                className="border-gray-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender" className="text-gray-700">
                Gender <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500 opacity-0">Placeholder</p>
              <Select value={formData.gender} onValueChange={(value) => handleChange('gender', value)}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profilePhoto" className="text-gray-700">
                Recent Photo <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500 opacity-0">Placeholder</p>
              <div className="flex gap-2">
                <input
                  id="profilePhoto"
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div className="w-10 h-10 border-2 border-gray-300 rounded-md flex items-center justify-center bg-white overflow-hidden flex-shrink-0">
                  {formData.profilePhoto ? (
                    <img src={formData.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('profilePhoto')?.click()}
                  className="flex-1 border-gray-200 h-10"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {formData.profilePhoto ? 'Change' : 'Upload'}
                </Button>
              </div>
            </div>
          </div>

          {/* Date of Birth, Age, Blood Group Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth" className="text-gray-700">
                Date of Birth <span className="text-red-500">*</span>
              </Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                className="border-gray-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="age" className="text-gray-700">Age</Label>
              <Input
                id="age"
                placeholder="Auto-calculated"
                value={formData.age}
                readOnly
                className="bg-gray-50 border-gray-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bloodGroup" className="text-gray-700">
                Blood Group <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.bloodGroup} onValueChange={(value) => handleChange('bloodGroup', value)}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="a+">A+</SelectItem>
                  <SelectItem value="a-">A-</SelectItem>
                  <SelectItem value="b+">B+</SelectItem>
                  <SelectItem value="b-">B-</SelectItem>
                  <SelectItem value="o+">O+</SelectItem>
                  <SelectItem value="o-">O-</SelectItem>
                  <SelectItem value="ab+">AB+</SelectItem>
                  <SelectItem value="ab-">AB-</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Height, Weight, BMI Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="height" className="text-gray-700">Height (cm)</Label>
              <Input
                id="height"
                type="number"
                placeholder="170"
                value={formData.height}
                onChange={(e) => handleChange('height', e.target.value)}
                className="border-gray-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="weight" className="text-gray-700">Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                placeholder="70"
                value={formData.weight}
                onChange={(e) => handleChange('weight', e.target.value)}
                className="border-gray-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bmi" className="text-gray-700">BMI</Label>
              <Input
                id="bmi"
                placeholder="Auto-calculated"
                value={formData.bmi ? `${formData.bmi} ${getBMIStatus(formData.bmi)}` : ''}
                readOnly
                className="bg-gray-50 border-gray-200"
              />
            </div>
          </div>

          {/* Mobile Number and Email Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="mobileNumber" className="text-gray-700">
                Mobile Number <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500">10 digits, will be used for OTP/2FA</p>
              <div className="flex gap-2">
                <Input
                  id="mobileNumber"
                  type="tel"
                  placeholder="9876543210"
                  value={formData.mobileNumber}
                  onChange={(e) => handleChange('mobileNumber', e.target.value)}
                  className="flex-1 border-gray-200"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setMobileVerified(!mobileVerified)}
                  className={`${mobileVerified ? 'bg-green-50 text-green-700 border-green-200' : 'border-gray-200'}`}
                >
                  Verify
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-700">
                Email <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500">For login and notifications</p>
              <div className="flex gap-2">
                <Input
                  id="email"
                  type="email"
                  placeholder="patient@example.com"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="flex-1 border-gray-200"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEmailVerified(!emailVerified)}
                  className={`${emailVerified ? 'bg-green-50 text-green-700 border-green-200' : 'border-gray-200'}`}
                >
                  Verify
                </Button>
              </div>
            </div>
          </div>

          {/* Present Address */}
          <div className="space-y-2 pt-4 border-t border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Present Address <span className="text-red-500">*</span></h3>
            <div className="space-y-3">
              <Input
                id="addressLine1"
                placeholder="Address Line 1"
                value={formData.addressLine1}
                onChange={(e) => handleChange('addressLine1', e.target.value)}
                className="border-gray-200"
              />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <Input
                  id="city"
                  placeholder="City"
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  className="border-gray-200"
                />
                <Select value={formData.state} onValueChange={(value) => handleChange('state', value)}>
                  <SelectTrigger className="border-gray-200">
                    <SelectValue placeholder="State" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maharashtra">Maharashtra</SelectItem>
                    <SelectItem value="delhi">Delhi</SelectItem>
                    <SelectItem value="karnataka">Karnataka</SelectItem>
                    <SelectItem value="tamil-nadu">Tamil Nadu</SelectItem>
                    <SelectItem value="gujarat">Gujarat</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  id="pincode"
                  placeholder="PIN Code"
                  value={formData.pincode}
                  onChange={(e) => handleChange('pincode', e.target.value)}
                  className="border-gray-200"
                  maxLength={6}
                />
                <Input
                  id="country"
                  placeholder="Country"
                  value={formData.country}
                  onChange={(e) => handleChange('country', e.target.value)}
                  className="border-gray-200"
                />
              </div>
            </div>
          </div>

          {/* Permanent Address */}
          <div className="space-y-2 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-900">Permanent Address <span className="text-red-500">*</span></h3>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="sameAsPresentAddress"
                  checked={formData.sameAsPresentAddress}
                  onCheckedChange={(checked) => handleChange('sameAsPresentAddress', checked)}
                />
                <Label htmlFor="sameAsPresentAddress" className="cursor-pointer text-sm text-gray-700">
                  Same as present address
                </Label>
              </div>
            </div>
            <div className="space-y-3">
              <Input
                id="permanentAddressLine1"
                placeholder="Address Line 1"
                value={formData.permanentAddressLine1}
                onChange={(e) => handleChange('permanentAddressLine1', e.target.value)}
                className="border-gray-200"
                disabled={formData.sameAsPresentAddress}
              />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <Input
                  id="permanentCity"
                  placeholder="City"
                  value={formData.permanentCity}
                  onChange={(e) => handleChange('permanentCity', e.target.value)}
                  className="border-gray-200"
                  disabled={formData.sameAsPresentAddress}
                />
                <Select 
                  value={formData.permanentState} 
                  onValueChange={(value) => handleChange('permanentState', value)}
                  disabled={formData.sameAsPresentAddress}
                >
                  <SelectTrigger className="border-gray-200">
                    <SelectValue placeholder="State" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maharashtra">Maharashtra</SelectItem>
                    <SelectItem value="delhi">Delhi</SelectItem>
                    <SelectItem value="karnataka">Karnataka</SelectItem>
                    <SelectItem value="tamil-nadu">Tamil Nadu</SelectItem>
                    <SelectItem value="gujarat">Gujarat</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  id="permanentPincode"
                  placeholder="PIN Code"
                  value={formData.permanentPincode}
                  onChange={(e) => handleChange('permanentPincode', e.target.value)}
                  className="border-gray-200"
                  maxLength={6}
                  disabled={formData.sameAsPresentAddress}
                />
                <Input
                  id="permanentCountry"
                  placeholder="Country"
                  value={formData.permanentCountry}
                  onChange={(e) => handleChange('permanentCountry', e.target.value)}
                  className="border-gray-200"
                  disabled={formData.sameAsPresentAddress}
                />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="space-y-2 pt-4 border-t border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Emergency Contact <span className="text-gray-500">(Optional)</span></h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="emergencyContactName" className="text-gray-700">Name</Label>
                <Input
                  id="emergencyContactName"
                  placeholder="Contact name"
                  value={formData.emergencyContactName}
                  onChange={(e) => handleChange('emergencyContactName', e.target.value)}
                  className="border-gray-200"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emergencyContactRelation" className="text-gray-700">Relation</Label>
                <Input
                  id="emergencyContactRelation"
                  placeholder="e.g., Spouse, Parent"
                  value={formData.emergencyContactRelation}
                  onChange={(e) => handleChange('emergencyContactRelation', e.target.value)}
                  className="border-gray-200"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emergencyContactPhone" className="text-gray-700">Phone Number</Label>
                <Input
                  id="emergencyContactPhone"
                  type="tel"
                  placeholder="9876543210"
                  value={formData.emergencyContactPhone}
                  onChange={(e) => handleChange('emergencyContactPhone', e.target.value)}
                  className="border-gray-200"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <Button
          onClick={onBack}
          variant="outline"
          className="px-6 border-gray-200"
          disabled={true}
        >
          Back
        </Button>
        <Button
          onClick={handleSubmit}
          className="px-6 bg-black text-white hover:bg-gray-800"
        >
          Save & Continue
        </Button>
      </div>
    </div>
  )
}

