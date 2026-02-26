'use client'

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface StepTwoProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
  onNext: () => void;
  onBack: () => void;
  goToStep: (step: number) => void;
}

interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  disease: string;
}

export function StepTwo({ data, updateData, onNext, onBack, goToStep }: StepTwoProps) {
  const [formData, setFormData] = useState({
    chronicConditions: data.chronicConditions || [],
    currentMedications: data.currentMedications || '',
    allergies: data.allergies || '',
    allergyType: data.allergyType || '',
    smokingStatus: data.smokingStatus || '',
    alcoholConsumption: data.alcoholConsumption || '',
    exerciseFrequency: data.exerciseFrequency || '',
    dietType: data.dietType || '',
    sleepDuration: data.sleepDuration || '',
  });

  const [familyHistory, setFamilyHistory] = useState<FamilyMember[]>(
    data.familyHistory || []
  );

  const [newCondition, setNewCondition] = useState('');

  const commonConditions = [
    'Diabetes',
    'Hypertension',
    'Asthma',
    'Thyroid',
    'Heart Disease',
    'Arthritis',
    'Cancer',
    'Kidney Disease',
  ];

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const addCondition = (condition: string) => {
    if (condition && !formData.chronicConditions.includes(condition)) {
      handleChange('chronicConditions', [...formData.chronicConditions, condition]);
    }
  };

  const removeCondition = (condition: string) => {
    handleChange(
      'chronicConditions',
      formData.chronicConditions.filter((c: string) => c !== condition)
    );
  };

  const addFamilyMember = () => {
    setFamilyHistory([
      ...familyHistory,
      { id: Date.now().toString(), name: '', relation: '', disease: '' }
    ]);
  };

  const removeFamilyMember = (id: string) => {
    setFamilyHistory(familyHistory.filter(m => m.id !== id));
  };

  const updateFamilyMember = (id: string, field: string, value: string) => {
    setFamilyHistory(
      familyHistory.map(m => m.id === id ? { ...m, [field]: value } : m)
    );
  };

  const handleSubmit = () => {
    updateData({ ...formData, familyHistory });
    onNext();
  };

  return (
    <div className="space-y-6">
      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-sm p-8">
        <div className="mb-6">
          <h2 className="text-gray-900">Medical Information</h2>
          <p className="text-sm text-gray-600 mt-1">Complete medical history and health information</p>
        </div>

        <div className="space-y-6">
          {/* Chronic Conditions */}
          <div className="space-y-2 pb-6 border-b border-gray-100">
            <Label className="text-gray-700">Chronic or Long-Term Conditions</Label>
            <p className="text-xs text-gray-500">Select from common conditions or add your own</p>
            
            {/* Selected Conditions */}
            <div className="flex flex-wrap gap-2 min-h-10">
              {formData.chronicConditions.map((condition: string) => (
                <Badge
                  key={condition}
                  variant="secondary"
                  className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200"
                >
                  {condition}
                  <button
                    onClick={() => removeCondition(condition)}
                    className="ml-2 hover:text-blue-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>

            {/* Common Conditions */}
            <div className="flex flex-wrap gap-2">
              {commonConditions.map((condition) => (
                <Button
                  key={condition}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addCondition(condition)}
                  disabled={formData.chronicConditions.includes(condition)}
                  className="border-gray-200 text-sm"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  {condition}
                </Button>
              ))}
            </div>

            {/* Add Custom Condition */}
            <div className="flex gap-2">
              <Input
                placeholder="Add custom condition"
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                className="border-gray-200"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCondition(newCondition);
                    setNewCondition('');
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  addCondition(newCondition);
                  setNewCondition('');
                }}
                className="border-gray-200"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Current Medications */}
          <div className="space-y-2">
            <Label htmlFor="currentMedications" className="text-gray-700">
              Current Medications
            </Label>
            <p className="text-xs text-gray-500">List all medications (Drug Name, Dosage, Frequency)</p>
            <Textarea
              id="currentMedications"
              placeholder="E.g., Metformin 500mg twice daily, Aspirin 75mg once daily..."
              value={formData.currentMedications}
              onChange={(e) => handleChange('currentMedications', e.target.value)}
              className="border-gray-200 min-h-24"
            />
          </div>

          {/* Allergies */}
          <div className="space-y-3 pb-6 border-b border-gray-100">
            <Label className="text-gray-700">
              Allergies <span className="text-red-500">*</span>
            </Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {['Drug', 'Food', 'Environmental', 'Other'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleChange('allergyType', type)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    formData.allergyType === type
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="text-sm">{type}</p>
                </button>
              ))}
            </div>
            {formData.allergyType && (
              <Textarea
                placeholder={`Describe your ${formData.allergyType.toLowerCase()} allergies (or write "None" if no allergies)`}
                value={formData.allergies}
                onChange={(e) => handleChange('allergies', e.target.value)}
                className="border-gray-200 min-h-20"
              />
            )}
          </div>

          {/* Lifestyle Section */}
          <div className="space-y-4">
            <h3 className="text-gray-900">Lifestyle</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="smokingStatus" className="text-gray-700">
                  Smoking Status
                </Label>
                <Select value={formData.smokingStatus} onValueChange={(value) => handleChange('smokingStatus', value)}>
                  <SelectTrigger className="border-gray-200">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="never">Never</SelectItem>
                    <SelectItem value="occasionally">Occasionally</SelectItem>
                    <SelectItem value="regularly">Regularly</SelectItem>
                    <SelectItem value="quit">Quit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="alcoholConsumption" className="text-gray-700">
                  Alcohol Consumption
                </Label>
                <Select value={formData.alcoholConsumption} onValueChange={(value) => handleChange('alcoholConsumption', value)}>
                  <SelectTrigger className="border-gray-200">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="never">Never</SelectItem>
                    <SelectItem value="occasionally">Occasionally</SelectItem>
                    <SelectItem value="regularly">Regularly</SelectItem>
                    <SelectItem value="quit">Quit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="exerciseFrequency" className="text-gray-700">
                  Exercise Frequency
                </Label>
                <Select value={formData.exerciseFrequency} onValueChange={(value) => handleChange('exerciseFrequency', value)}>
                  <SelectTrigger className="border-gray-200">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="1-2">1-2 days/week</SelectItem>
                    <SelectItem value="3-5">3-5 days/week</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dietType" className="text-gray-700">
                  Diet Type
                </Label>
                <Select value={formData.dietType} onValueChange={(value) => handleChange('dietType', value)}>
                  <SelectTrigger className="border-gray-200">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="veg">Vegetarian</SelectItem>
                    <SelectItem value="non-veg">Non-Vegetarian</SelectItem>
                    <SelectItem value="vegan">Vegan</SelectItem>
                    <SelectItem value="eggetarian">Eggetarian</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sleepDuration" className="text-gray-700">
                  Sleep Duration (hrs/day)
                </Label>
                <Input
                  id="sleepDuration"
                  type="number"
                  placeholder="e.g., 7"
                  value={formData.sleepDuration}
                  onChange={(e) => handleChange('sleepDuration', e.target.value)}
                  className="border-gray-200"
                  min="0"
                  max="24"
                />
              </div>
            </div>
          </div>

          {/* Family Medical History */}
          <div className="space-y-3 pt-6 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-gray-700">Family Medical History</Label>
                <p className="text-xs text-gray-500 mt-1">Add family members with significant medical conditions</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addFamilyMember}
                className="border-gray-200"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Family Member
              </Button>
            </div>

            {familyHistory.length > 0 && (
              <div className="space-y-3">
                {familyHistory.map((member) => (
                  <div key={member.id} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg">
                    <Input
                      placeholder="Name"
                      value={member.name}
                      onChange={(e) => updateFamilyMember(member.id, 'name', e.target.value)}
                      className="border-gray-200 bg-white"
                    />
                    <Input
                      placeholder="Relation (e.g., Father)"
                      value={member.relation}
                      onChange={(e) => updateFamilyMember(member.id, 'relation', e.target.value)}
                      className="border-gray-200 bg-white"
                    />
                    <Input
                      placeholder="Condition/Disease"
                      value={member.disease}
                      onChange={(e) => updateFamilyMember(member.id, 'disease', e.target.value)}
                      className="border-gray-200 bg-white"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFamilyMember(member.id)}
                      className="text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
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
          className="px-6 bg-black text-white hover:bg-gray-800"
        >
          Save & Continue
        </Button>
      </div>
    </div>
  );
}
