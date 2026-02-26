'use client'

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Plus, X, FileText } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

interface StepThreeProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
  onNext: () => void;
  onBack: () => void;
  goToStep: (step: number) => void;
}

interface Surgery {
  id: string;
  procedure: string;
  date: string;
  hospital: string;
  doctor: string;
  notes: string;
}

export function StepThree({ data, updateData, onNext, onBack, goToStep }: StepThreeProps) {
  const [formData, setFormData] = useState({
    noPreviousSurgeries: data.noPreviousSurgeries || false,
    medicalReports: data.medicalReports || [],
  });

  const [surgeries, setSurgeries] = useState<Surgery[]>(
    data.surgeries || []
  );

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const addSurgery = () => {
    setSurgeries([
      ...surgeries,
      { id: Date.now().toString(), procedure: '', date: '', hospital: '', doctor: '', notes: '' }
    ]);
  };

  const removeSurgery = (id: string) => {
    setSurgeries(surgeries.filter(s => s.id !== id));
  };

  const updateSurgery = (id: string, field: string, value: string) => {
    setSurgeries(
      surgeries.map(s => s.id === id ? { ...s, [field]: value } : s)
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const fileReaders = files.map(file => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve({ name: file.name, data: event.target?.result, size: file.size });
          reader.readAsDataURL(file);
        });
      });

      Promise.all(fileReaders).then(results => {
        handleChange('medicalReports', [...formData.medicalReports, ...results]);
      });
    }
  };

  const removeReport = (index: number) => {
    handleChange('medicalReports', formData.medicalReports.filter((_: any, i: number) => i !== index));
  };

  const handleSubmit = () => {
    updateData({ ...formData, surgeries });
    onNext();
  };

  return (
    <div className="space-y-6">
      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-sm p-8">
        <div className="mb-6">
          <h2 className="text-gray-900">Previous Surgeries & Past Reports</h2>
          <p className="text-sm text-gray-600 mt-1">Document your surgical history and upload medical reports</p>
        </div>

        <div className="space-y-6">
          {/* Skip Toggle */}
          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <Checkbox
              id="noPreviousSurgeries"
              checked={formData.noPreviousSurgeries}
              onCheckedChange={(checked) => {
                handleChange('noPreviousSurgeries', checked);
                if (checked) setSurgeries([]);
              }}
            />
            <div>
              <Label htmlFor="noPreviousSurgeries" className="cursor-pointer text-gray-700">
                I have no previous surgeries
              </Label>
              <p className="text-xs text-gray-500 mt-1">
                Check this if you haven't had any surgical procedures in the past
              </p>
            </div>
          </div>

          {/* Previous Surgeries */}
          {!formData.noPreviousSurgeries && (
            <div className="space-y-3 pb-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-gray-700">Previous Surgeries</Label>
                  <p className="text-xs text-gray-500 mt-1">Add details of any past surgical procedures</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addSurgery}
                  className="border-gray-200"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Surgery
                </Button>
              </div>

              {surgeries.length > 0 && (
                <div className="space-y-4">
                  {surgeries.map((surgery, index) => (
                    <div key={surgery.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm text-gray-700">Surgery #{index + 1}</h4>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeSurgery(surgery.id)}
                          className="text-red-500 h-8"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="text-sm text-gray-600">
                            Surgery/Procedure <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            placeholder="e.g., Appendectomy, or 'I'm not sure'"
                            value={surgery.procedure}
                            onChange={(e) => updateSurgery(surgery.id, 'procedure', e.target.value)}
                            className="border-gray-200 bg-white"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm text-gray-600">Date/Year <span className="text-gray-400 text-xs">(Optional)</span></Label>
                          <Input
                            type="date"
                            value={surgery.date}
                            onChange={(e) => updateSurgery(surgery.id, 'date', e.target.value)}
                            className="border-gray-200 bg-white"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm text-gray-600">Hospital <span className="text-gray-400 text-xs">(Optional)</span></Label>
                          <Input
                            placeholder="Hospital name"
                            value={surgery.hospital}
                            onChange={(e) => updateSurgery(surgery.id, 'hospital', e.target.value)}
                            className="border-gray-200 bg-white"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm text-gray-600">Doctor <span className="text-gray-400 text-xs">(Optional)</span></Label>
                          <Input
                            placeholder="Doctor name"
                            value={surgery.doctor}
                            onChange={(e) => updateSurgery(surgery.id, 'doctor', e.target.value)}
                            className="border-gray-200 bg-white"
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label className="text-sm text-gray-600">Outcome/Notes <span className="text-gray-400 text-xs">(Optional)</span></Label>
                          <Input
                            placeholder="Any relevant notes or outcome"
                            value={surgery.notes}
                            onChange={(e) => updateSurgery(surgery.id, 'notes', e.target.value)}
                            className="border-gray-200 bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Medical Reports Upload */}
          <div className="space-y-3">
            <div>
              <Label className="text-gray-700">
                Upload Medical Reports / Prescriptions <span className="text-gray-500">(Optional)</span>
              </Label>
              <p className="text-xs text-gray-500 mt-1">
                Lab reports, X-rays, CT scans, MRI, prescriptions, etc. (PDF/JPG/PNG, max 10MB per file)
              </p>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
              <input
                id="medicalReports"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                  <Upload className="w-6 h-6 text-gray-400" />
                </div>
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('medicalReports')?.click()}
                    className="border-gray-200"
                  >
                    Choose Files
                  </Button>
                  <p className="text-xs text-gray-500 mt-2">or drag and drop files here</p>
                </div>
              </div>
            </div>

            {/* Uploaded Files */}
            {formData.medicalReports.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-gray-700">Uploaded Files ({formData.medicalReports.length})</Label>
                <div className="space-y-2">
                  {formData.medicalReports.map((report: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-900">{report.name}</p>
                          <p className="text-xs text-gray-500">
                            {(report.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeReport(index)}
                        className="text-red-500"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              <strong>Note:</strong> Uploading previous medical records helps our medical team better understand 
              your health history and provide appropriate care recommendations.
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
