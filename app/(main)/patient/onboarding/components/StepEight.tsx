'use client'

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload } from 'lucide-react';

interface StepEightProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
  onNext: () => void;
  onBack: () => void;
  goToStep: (step: number) => void;
}

export function StepEight({ data, updateData, onNext, onBack, goToStep }: StepEightProps) {
  const [formData, setFormData] = useState({
    aadharCard: data.aadharCard || null,
    panCard: data.panCard || null,
    addressProof: data.addressProof || null,
    photoId: data.photoId || null,
    consentForm: data.consentForm || false,
    hipaaConsent: data.hipaaConsent || false,
    financialConsent: data.financialConsent || false,
    dataPrivacyConsent: data.dataPrivacyConsent || false,
  });

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleFileUpload = (field: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        handleChange(field, { name: file.name, data: event.target?.result });
      };
      reader.readAsDataURL(file);
    }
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
          <h2 className="text-gray-900">Documents</h2>
          <p className="text-sm text-gray-600 mt-1">KYC verification and compliance documents</p>
        </div>

        <div className="space-y-6">
          {/* Identity Documents */}
          <div>
            <h3 className="mb-3 text-gray-900">Identity Documents <span className="text-red-500">*</span></h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="aadharCard" className="text-gray-700">
                  Aadhar Card
                </Label>
                <div className="relative">
                  <input
                    id="aadharCard"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileUpload('aadharCard', e)}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('aadharCard')?.click()}
                    className="w-full justify-start text-gray-600 border-gray-200"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {formData.aadharCard ? `Uploaded: ${formData.aadharCard.name}` : 'Upload Aadhar Card'}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="panCard" className="text-gray-700">
                  PAN Card
                </Label>
                <div className="relative">
                  <input
                    id="panCard"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileUpload('panCard', e)}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('panCard')?.click()}
                    className="w-full justify-start text-gray-600 border-gray-200"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {formData.panCard ? `Uploaded: ${formData.panCard.name}` : 'Upload PAN Card'}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Documents */}
          <div>
            <h3 className="mb-3 text-gray-900">Additional Documents</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="addressProof" className="text-gray-700">
                  Address Proof
                </Label>
                <p className="text-xs text-gray-500">Utility bill, bank statement, etc.</p>
                <div className="relative">
                  <input
                    id="addressProof"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileUpload('addressProof', e)}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('addressProof')?.click()}
                    className="w-full justify-start text-gray-600 border-gray-200"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {formData.addressProof ? `Uploaded: ${formData.addressProof.name}` : 'Upload Address Proof'}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="photoId" className="text-gray-700">
                  Photo ID
                </Label>
                <p className="text-xs text-gray-500">Passport, Driver's License, etc.</p>
                <div className="relative">
                  <input
                    id="photoId"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileUpload('photoId', e)}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('photoId')?.click()}
                    className="w-full justify-start text-gray-600 border-gray-200"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {formData.photoId ? `Uploaded: ${formData.photoId.name}` : 'Upload Photo ID'}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Consent and Compliance */}
          <div>
            <h3 className="mb-3 text-gray-900">Consent and Compliance <span className="text-red-500">*</span></h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="consentForm"
                  checked={formData.consentForm}
                  onCheckedChange={(checked) => handleChange('consentForm', checked)}
                />
                <div>
                  <Label htmlFor="consentForm" className="cursor-pointer text-gray-700">
                    Medical Treatment Consent
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    I consent to medical treatment and surgical procedures as recommended by the medical team
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="hipaaConsent"
                  checked={formData.hipaaConsent}
                  onCheckedChange={(checked) => handleChange('hipaaConsent', checked)}
                />
                <div>
                  <Label htmlFor="hipaaConsent" className="cursor-pointer text-gray-700">
                    Privacy & Data Sharing (HIPAA Equivalent)
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    I understand how my health information will be used and shared with healthcare providers
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="financialConsent"
                  checked={formData.financialConsent}
                  onCheckedChange={(checked) => handleChange('financialConsent', checked)}
                />
                <div>
                  <Label htmlFor="financialConsent" className="cursor-pointer text-gray-700">
                    Financial Responsibility
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    I understand and accept financial responsibility for services not covered by insurance
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="dataPrivacyConsent"
                  checked={formData.dataPrivacyConsent}
                  onCheckedChange={(checked) => handleChange('dataPrivacyConsent', checked)}
                />
                <div>
                  <Label htmlFor="dataPrivacyConsent" className="cursor-pointer text-gray-700">
                    Data Privacy and Terms of Service
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    I have read and agree to the terms of service and privacy policy
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-900">
              <strong>Important:</strong> All documents must be valid and clearly legible. Ensure that 
              all consent checkboxes are marked before proceeding. Your data is protected and will only 
              be used for healthcare purposes.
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
