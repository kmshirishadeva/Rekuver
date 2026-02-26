'use client'

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload } from 'lucide-react';

interface StepFourProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
  onNext: () => void;
  onBack: () => void;
  goToStep: (step: number) => void;
}

export function StepFour({ data, updateData, onNext, onBack, goToStep }: StepFourProps) {
  const [formData, setFormData] = useState({
    hasInsurance: data.hasInsurance !== false,
    insuranceProvider: data.insuranceProvider || '',
    policyNumber: data.policyNumber || '',
    policyHolderName: data.policyHolderName || '',
    groupNumber: data.groupNumber || '',
    validUntil: data.validUntil || '',
    insuranceCard: data.insuranceCard || null,
    cashlessAvailable: data.cashlessAvailable || false,
    tpaName: data.tpaName || '',
    estimatedCoverage: data.estimatedCoverage || '',
    hasCoPay: data.hasCoPay || false,
    coPayPercentage: data.coPayPercentage || '',
  });

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        handleChange('insuranceCard', { name: file.name, data: event.target?.result });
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
          <h2 className="text-gray-900">Insurance & Financial Information</h2>
          <p className="text-sm text-gray-600 mt-1">Insurance coverage and payment details</p>
        </div>

        <div className="space-y-6">
          {/* Insurance Toggle */}
          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <Checkbox
              id="hasInsurance"
              checked={!formData.hasInsurance}
              onCheckedChange={(checked) => handleChange('hasInsurance', !checked)}
            />
            <div>
              <Label htmlFor="hasInsurance" className="cursor-pointer text-gray-700">
                I don't have insurance
              </Label>
              <p className="text-xs text-gray-500 mt-1">
                Check this if you don't have health insurance coverage
              </p>
            </div>
          </div>

          {/* Show Finance Options if No Insurance */}
          {!formData.hasInsurance && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-blue-900 mb-2">Explore Finance Options</h3>
              <p className="text-sm text-blue-800 mb-3">
                We offer flexible EMI and payment plans to make healthcare affordable. Our team will help you 
                explore financing options during the consultation.
              </p>
              <Button
                type="button"
                variant="outline"
                className="border-blue-300 text-blue-700 hover:bg-blue-100"
              >
                Learn More About Payment Plans
              </Button>
            </div>
          )}

          {/* Insurance Details */}
          {formData.hasInsurance && (
            <>
              {/* Insurance Provider and Policy Number */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="insuranceProvider" className="text-gray-700">
                    Insurance Provider <span className="text-red-500">*</span>
                  </Label>
                  <Select value={formData.insuranceProvider} onValueChange={(value) => handleChange('insuranceProvider', value)}>
                    <SelectTrigger className="border-gray-200">
                      <SelectValue placeholder="Select provider" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="star">Star Health</SelectItem>
                      <SelectItem value="hdfc">HDFC Ergo</SelectItem>
                      <SelectItem value="icici">ICICI Lombard</SelectItem>
                      <SelectItem value="max">Max Bupa</SelectItem>
                      <SelectItem value="care">Care Health</SelectItem>
                      <SelectItem value="bajaj">Bajaj Allianz</SelectItem>
                      <SelectItem value="reliance">Reliance Health</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="policyNumber" className="text-gray-700">
                    Policy Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="policyNumber"
                    placeholder="Enter policy number"
                    value={formData.policyNumber}
                    onChange={(e) => handleChange('policyNumber', e.target.value)}
                    className="border-gray-200"
                  />
                </div>
              </div>

              {/* Policy Holder and Group Number */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="policyHolderName" className="text-gray-700">
                    Policy Holder Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="policyHolderName"
                    placeholder="Enter policy holder name"
                    value={formData.policyHolderName}
                    onChange={(e) => handleChange('policyHolderName', e.target.value)}
                    className="border-gray-200"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="groupNumber" className="text-gray-700">
                    Group Number <span className="text-gray-500">(if applicable)</span>
                  </Label>
                  <Input
                    id="groupNumber"
                    placeholder="Enter group number"
                    value={formData.groupNumber}
                    onChange={(e) => handleChange('groupNumber', e.target.value)}
                    className="border-gray-200"
                  />
                </div>
              </div>

              {/* Valid Until and Insurance Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="validUntil" className="text-gray-700">
                    Valid Until <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="validUntil"
                    type="date"
                    value={formData.validUntil}
                    onChange={(e) => handleChange('validUntil', e.target.value)}
                    className="border-gray-200"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="insuranceCard" className="text-gray-700">
                    Upload Insurance Card <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <input
                      id="insuranceCard"
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('insuranceCard')?.click()}
                      className="w-full justify-start text-gray-600 border-gray-200"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {formData.insuranceCard ? `Uploaded: ${formData.insuranceCard.name}` : 'Upload Card'}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Cashless Available */}
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="cashlessAvailable"
                  checked={formData.cashlessAvailable}
                  onCheckedChange={(checked) => handleChange('cashlessAvailable', checked)}
                />
                <div>
                  <Label htmlFor="cashlessAvailable" className="cursor-pointer text-gray-700">
                    Cashless Treatment Available
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">Check if your insurance offers cashless treatment at network hospitals</p>
                </div>
              </div>

              {/* TPA Name and Coverage */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="tpaName" className="text-gray-700">
                    TPA Name <span className="text-gray-500">(Third Party Administrator)</span>
                  </Label>
                  <Input
                    id="tpaName"
                    placeholder="e.g., Medi Assist, Vidal Health"
                    value={formData.tpaName}
                    onChange={(e) => handleChange('tpaName', e.target.value)}
                    className="border-gray-200"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="estimatedCoverage" className="text-gray-700">
                    Estimated Coverage Amount (₹)
                  </Label>
                  <Input
                    id="estimatedCoverage"
                    type="number"
                    placeholder="e.g., 500000"
                    value={formData.estimatedCoverage}
                    onChange={(e) => handleChange('estimatedCoverage', e.target.value)}
                    className="border-gray-200"
                  />
                </div>
              </div>

              {/* Co-Pay Information */}
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <Checkbox
                    id="hasCoPay"
                    checked={formData.hasCoPay}
                    onCheckedChange={(checked) => handleChange('hasCoPay', checked)}
                  />
                  <div className="flex-1">
                    <Label htmlFor="hasCoPay" className="cursor-pointer text-gray-700">
                      Co-payment Applicable
                    </Label>
                    <p className="text-xs text-gray-500 mt-1">Check if you need to pay a percentage of the bill</p>
                  </div>
                </div>

                {formData.hasCoPay && (
                  <div className="pl-4 space-y-2">
                    <Label htmlFor="coPayPercentage" className="text-gray-700">
                      Co-payment Percentage
                    </Label>
                    <Input
                      id="coPayPercentage"
                      type="number"
                      placeholder="e.g., 10"
                      value={formData.coPayPercentage}
                      onChange={(e) => handleChange('coPayPercentage', e.target.value)}
                      className="border-gray-200 max-w-xs"
                      min="0"
                      max="100"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {/* Info Box */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-900">
              <strong>Important:</strong> Please verify your insurance coverage details with your provider. 
              Pre-authorization may be required for certain procedures. Our team will assist you with the insurance claim process.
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
