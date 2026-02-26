'use client'

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';

interface StepFiveProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
  onNext: () => void;
  onBack: () => void;
  goToStep: (step: number) => void;
}

export function StepFive({ data, updateData, onNext, onBack, goToStep }: StepFiveProps) {
  const [formData, setFormData] = useState({
    surgeryType: data.surgeryType || '',
    preferredDate: data.preferredDate || '',
    surgeonName: data.surgeonName || '',
    hospitalPreference: data.hospitalPreference || '',
    urgency: data.urgency || '',
    reasonForSurgery: data.reasonForSurgery || '',
    specialRequirements: data.specialRequirements || '',
    transportationNeeded: data.transportationNeeded || false,
    accommodationNeeded: data.accommodationNeeded || false,
    homeNursingNeeded: data.homeNursingNeeded || false,
    postDischargeFollowUp: data.postDischargeFollowUp || false,
  });

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = () => {
    updateData(formData);
    onNext();
  };

  return (
    <div className="space-y-6">
      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-sm p-8">
        <div className="mb-6">
          <h2 className="text-gray-900">KYC & Payouts</h2>
          <p className="text-sm text-gray-600 mt-1">Surgery planning and scheduling preferences</p>
        </div>

        <div className="space-y-6">
          {/* Surgery Type and Preferred Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="surgeryType" className="text-gray-700">
                Type of Surgery <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.surgeryType} onValueChange={(value) => handleChange('surgeryType', value)}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder="Select surgery type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="orthopedic">Orthopedic</SelectItem>
                  <SelectItem value="cardiac">Cardiac</SelectItem>
                  <SelectItem value="general">General Surgery</SelectItem>
                  <SelectItem value="neurological">Neurological</SelectItem>
                  <SelectItem value="gynecological">Gynecological</SelectItem>
                  <SelectItem value="ophthalmic">Ophthalmic</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="preferredDate" className="text-gray-700">
                Preferred Surgery Date
              </Label>
              <Input
                id="preferredDate"
                type="date"
                value={formData.preferredDate}
                onChange={(e) => handleChange('preferredDate', e.target.value)}
                className="border-gray-200"
              />
            </div>
          </div>

          {/* Surgeon Name and Hospital Preference */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="surgeonName" className="text-gray-700">
                Preferred Surgeon (if any)
              </Label>
              <Input
                id="surgeonName"
                placeholder="Dr. Name"
                value={formData.surgeonName}
                onChange={(e) => handleChange('surgeonName', e.target.value)}
                className="border-gray-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hospitalPreference" className="text-gray-700">
                Hospital Preference
              </Label>
              <Select value={formData.hospitalPreference} onValueChange={(value) => handleChange('hospitalPreference', value)}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder="Select hospital" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apollo">Apollo Hospitals</SelectItem>
                  <SelectItem value="fortis">Fortis Healthcare</SelectItem>
                  <SelectItem value="max">Max Healthcare</SelectItem>
                  <SelectItem value="manipal">Manipal Hospitals</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="no-preference">No Preference</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Urgency */}
          <div className="space-y-2">
            <Label htmlFor="urgency" className="text-gray-700">
              Urgency Level <span className="text-red-500">*</span>
            </Label>
            <Select value={formData.urgency} onValueChange={(value) => handleChange('urgency', value)}>
              <SelectTrigger className="border-gray-200">
                <SelectValue placeholder="Select urgency level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="emergency">Emergency (Within 24 hours)</SelectItem>
                <SelectItem value="urgent">Urgent (Within 1 week)</SelectItem>
                <SelectItem value="soon">Soon (Within 2-4 weeks)</SelectItem>
                <SelectItem value="elective">Elective (Flexible timing)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Reason for Surgery */}
          <div className="space-y-2">
            <Label htmlFor="reasonForSurgery" className="text-gray-700">
              Reason for Surgery <span className="text-red-500">*</span>
            </Label>
            <p className="text-xs text-gray-500">Brief description of the medical condition requiring surgery</p>
            <Textarea
              id="reasonForSurgery"
              placeholder="Describe the condition or symptoms..."
              value={formData.reasonForSurgery}
              onChange={(e) => handleChange('reasonForSurgery', e.target.value)}
              className="border-gray-200 min-h-32"
            />
          </div>

          {/* Special Requirements */}
          <div className="space-y-2">
            <Label htmlFor="specialRequirements" className="text-gray-700">
              Special Requirements or Concerns
            </Label>
            <p className="text-xs text-gray-500">Any special needs, accessibility requirements, or concerns</p>
            <Textarea
              id="specialRequirements"
              placeholder="E.g., wheelchair access, dietary restrictions, language preferences..."
              value={formData.specialRequirements}
              onChange={(e) => handleChange('specialRequirements', e.target.value)}
              className="border-gray-200 min-h-24"
            />
          </div>

          {/* Support Services */}
          <div className="pt-6 border-t border-gray-100">
            <h3 className="mb-3 text-gray-900">Support Services Required</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="transportationNeeded"
                  checked={formData.transportationNeeded}
                  onCheckedChange={(checked) => handleChange('transportationNeeded', checked)}
                />
                <div>
                  <Label htmlFor="transportationNeeded" className="cursor-pointer text-gray-700">
                    Transportation Assistance
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    Help arranging transportation to/from hospital
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="accommodationNeeded"
                  checked={formData.accommodationNeeded}
                  onCheckedChange={(checked) => handleChange('accommodationNeeded', checked)}
                />
                <div>
                  <Label htmlFor="accommodationNeeded" className="cursor-pointer text-gray-700">
                    Accommodation Assistance
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    Help arranging accommodation for attendants
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="homeNursingNeeded"
                  checked={formData.homeNursingNeeded}
                  onCheckedChange={(checked) => handleChange('homeNursingNeeded', checked)}
                />
                <div>
                  <Label htmlFor="homeNursingNeeded" className="cursor-pointer text-gray-700">
                    Home Nursing
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    Post-surgery nursing care at home
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="postDischargeFollowUp"
                  checked={formData.postDischargeFollowUp}
                  onCheckedChange={(checked) => handleChange('postDischargeFollowUp', checked)}
                />
                <div>
                  <Label htmlFor="postDischargeFollowUp" className="cursor-pointer text-gray-700">
                    Post-Discharge Follow-Up
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    Regular follow-up and monitoring
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              <strong>Next Steps:</strong> Our care coordination team will review your surgery request and contact you 
              within 24-48 hours to discuss scheduling, pre-operative requirements, and answer any questions.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <Button
          onClick={onBack}
          variant="outline"
          className="px-6 border-gray-200"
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
  );
}
