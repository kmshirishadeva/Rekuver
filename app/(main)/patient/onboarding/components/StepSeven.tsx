'use client'

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';

interface StepSevenProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
  onNext: () => void;
  onBack: () => void;
  goToStep: (step: number) => void;
}

export function StepSeven({ data, updateData, onNext, onBack, goToStep }: StepSevenProps) {
  const [formData, setFormData] = useState({
    caregiverAvailability: data.caregiverAvailability || '',
    homeNursingNeeded: data.homeNursingNeeded || false,
    physiotherapyNeeded: data.physiotherapyNeeded || false,
    followUpPreference: data.followUpPreference || '',
    dietaryRestrictions: data.dietaryRestrictions || '',
    mobilityAids: data.mobilityAids || '',
    expectedRecoveryTime: data.expectedRecoveryTime || '',
    returnToWorkDate: data.returnToWorkDate || '',
    postOpConcerns: data.postOpConcerns || '',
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
          <h2 className="text-gray-900">Recovery & Follow-Up</h2>
          <p className="text-sm text-gray-600 mt-1">Post-surgery recovery and follow-up planning</p>
        </div>

        <div className="space-y-6">
          {/* Caregiver Availability */}
          <div className="space-y-2">
            <Label htmlFor="caregiverAvailability" className="text-gray-700">
              Caregiver Availability <span className="text-red-500">*</span>
            </Label>
            <Select value={formData.caregiverAvailability} onValueChange={(value) => handleChange('caregiverAvailability', value)}>
              <SelectTrigger className="border-gray-200">
                <SelectValue placeholder="Select caregiver availability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="full-time">Full-time (24/7)</SelectItem>
                <SelectItem value="daytime">Daytime only</SelectItem>
                <SelectItem value="part-time">Part-time</SelectItem>
                <SelectItem value="none">No caregiver available</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Support Services */}
          <div>
            <h3 className="mb-3 text-gray-900">Post-Surgery Support Services</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="homeNursingNeeded"
                  checked={formData.homeNursingNeeded}
                  onCheckedChange={(checked) => handleChange('homeNursingNeeded', checked)}
                />
                <div>
                  <Label htmlFor="homeNursingNeeded" className="cursor-pointer text-gray-700">
                    Home Nursing Services
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    Professional nursing care at home
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="physiotherapyNeeded"
                  checked={formData.physiotherapyNeeded}
                  onCheckedChange={(checked) => handleChange('physiotherapyNeeded', checked)}
                />
                <div>
                  <Label htmlFor="physiotherapyNeeded" className="cursor-pointer text-gray-700">
                    Physiotherapy Services
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    Physical therapy and rehabilitation
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Follow-up Preference */}
          <div className="space-y-2">
            <Label htmlFor="followUpPreference" className="text-gray-700">
              Follow-up Consultation Preference
            </Label>
            <Select value={formData.followUpPreference} onValueChange={(value) => handleChange('followUpPreference', value)}>
              <SelectTrigger className="border-gray-200">
                <SelectValue placeholder="Select preference" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in-person">In-person visits</SelectItem>
                <SelectItem value="telemedicine">Telemedicine/Video calls</SelectItem>
                <SelectItem value="both">Both in-person and telemedicine</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Dietary Restrictions and Mobility Aids */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="dietaryRestrictions" className="text-gray-700">
                Dietary Restrictions
              </Label>
              <Input
                id="dietaryRestrictions"
                placeholder="e.g., Diabetic diet, Low sodium"
                value={formData.dietaryRestrictions}
                onChange={(e) => handleChange('dietaryRestrictions', e.target.value)}
                className="border-gray-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mobilityAids" className="text-gray-700">
                Mobility Aids Required
              </Label>
              <Input
                id="mobilityAids"
                placeholder="e.g., Walker, Wheelchair"
                value={formData.mobilityAids}
                onChange={(e) => handleChange('mobilityAids', e.target.value)}
                className="border-gray-200"
              />
            </div>
          </div>

          {/* Recovery Timeline */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="expectedRecoveryTime" className="text-gray-700">
                Expected Recovery Duration
              </Label>
              <Select value={formData.expectedRecoveryTime} onValueChange={(value) => handleChange('expectedRecoveryTime', value)}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-2-weeks">1-2 weeks</SelectItem>
                  <SelectItem value="3-4-weeks">3-4 weeks</SelectItem>
                  <SelectItem value="1-2-months">1-2 months</SelectItem>
                  <SelectItem value="3-6-months">3-6 months</SelectItem>
                  <SelectItem value="6-months-plus">6+ months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="returnToWorkDate" className="text-gray-700">
                Expected Return to Work Date
              </Label>
              <Input
                id="returnToWorkDate"
                type="date"
                value={formData.returnToWorkDate}
                onChange={(e) => handleChange('returnToWorkDate', e.target.value)}
                className="border-gray-200"
              />
            </div>
          </div>

          {/* Post-Op Concerns */}
          <div className="space-y-2">
            <Label htmlFor="postOpConcerns" className="text-gray-700">
              Post-Operative Concerns or Questions
            </Label>
            <p className="text-xs text-gray-500">Any specific concerns about recovery or post-surgery care</p>
            <Textarea
              id="postOpConcerns"
              placeholder="Share any concerns or questions about your recovery..."
              value={formData.postOpConcerns}
              onChange={(e) => handleChange('postOpConcerns', e.target.value)}
              className="border-gray-200 min-h-24"
            />
          </div>

          {/* Info Box */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm text-purple-900">
              <strong>Recovery Support:</strong> Our team will create a personalized recovery plan and provide 
              continuous support throughout your healing journey. We'll coordinate with all service providers 
              to ensure a smooth recovery.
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
