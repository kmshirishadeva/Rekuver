'use client'

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertCircle, FileText, User, Activity, Shield } from 'lucide-react';

interface StepNineProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
  onNext: () => void;
  onBack: () => void;
  goToStep: (step: number) => void;
}

export function StepNine({ data, updateData, onNext, onBack, goToStep }: StepNineProps) {
  const [confirmed, setConfirmed] = useState(false);

  const sections = [
    {
      title: 'Identity & Contact',
      icon: User,
      fields: [
        { label: 'Full Name', value: data.fullName },
        { label: 'Email', value: data.email },
        { label: 'Mobile Number', value: data.mobileNumber },
        { label: 'Date of Birth', value: data.dateOfBirth },
        { label: 'Address', value: `${data.addressLine1}, ${data.city}` },
      ]
    },
    {
      title: 'Medical History',
      icon: Activity,
      fields: [
        { label: 'Blood Group', value: data.bloodGroup },
        { label: 'Height', value: data.height ? `${data.height} cm` : '' },
        { label: 'Weight', value: data.weight ? `${data.weight} kg` : '' },
        { label: 'BMI', value: data.bmi },
        { label: 'Allergies', value: data.allergies },
      ]
    },
    {
      title: 'Insurance Information',
      icon: Shield,
      fields: [
        { label: 'Provider', value: data.insuranceProvider },
        { label: 'Policy Number', value: data.policyNumber },
        { label: 'Valid Until', value: data.validUntil },
        { label: 'Cashless Available', value: data.cashlessAvailable ? 'Yes' : 'No' },
      ]
    },
    {
      title: 'Surgery Details',
      icon: FileText,
      fields: [
        { label: 'Surgery Type', value: data.surgeryType },
        { label: 'Preferred Date', value: data.preferredDate },
        { label: 'Hospital Preference', value: data.hospitalPreference },
        { label: 'Urgency', value: data.urgency },
      ]
    },
  ];

  const handleSubmit = () => {
    if (confirmed) {
      onNext();
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-sm p-8">
        <div className="mb-6">
          <h2 className="text-gray-900">Verification</h2>
          <p className="text-sm text-gray-600 mt-1">Review and confirm all information before submission</p>
        </div>

        {/* Review Sections */}
        <div className="space-y-6">
          {sections.map((section, idx) => (
            <div key={idx} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                  <section.icon className="w-5 h-5 text-gray-700" />
                </div>
                <h3 className="text-gray-900">{section.title}</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.fields.map((field, fieldIdx) => (
                  field.value && (
                    <div key={fieldIdx} className="space-y-1">
                      <p className="text-xs text-gray-500">{field.label}</p>
                      <p className="text-sm text-gray-900">{field.value}</p>
                    </div>
                  )
                ))}
              </div>
            </div>
          ))}

          {/* Confirmation */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="confirmation"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-1"
              />
              <div>
                <label htmlFor="confirmation" className="cursor-pointer text-sm text-blue-900">
                  <strong>I confirm that all the information provided is accurate and complete.</strong>
                </label>
                <p className="text-xs text-blue-800 mt-2">
                  By checking this box, you acknowledge that you have reviewed all the information and it is correct to the best of your knowledge. 
                  Any false information may result in delays or denial of services.
                </p>
              </div>
            </div>
          </div>

          {/* Status Messages */}
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm text-green-900">
                  <strong>All required fields completed</strong>
                </p>
                <p className="text-xs text-green-800 mt-1">
                  Your onboarding form is complete and ready for submission
                </p>
              </div>
            </div>

            {!confirmed && (
              <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="text-sm text-amber-900">
                    <strong>Confirmation required</strong>
                  </p>
                  <p className="text-xs text-amber-800 mt-1">
                    Please confirm that all information is accurate before proceeding
                  </p>
                </div>
              </div>
            )}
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
          disabled={!confirmed}
          className="px-6 bg-black text-white hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue to Final Step
        </Button>
      </div>
    </div>
  );
}
