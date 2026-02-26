'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, Mail, MessageSquare, Phone, Calendar, User } from 'lucide-react';

interface StepTenProps {
  data: Record<string, any>;
  updateData: (data: Record<string, any>) => void;
  onNext: () => void;
  onBack: () => void;
  goToStep: (step: number) => void;
}

export function StepTen({ data, updateData, onBack, goToStep }: StepTenProps) {
  const router = useRouter();
  const [verificationSent, setVerificationSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [verified, setVerified] = useState(false);

  const handleSendOTP = () => {
    // Simulate sending OTP
    setVerificationSent(true);
  };

  const handleVerifyOTP = () => {
    // Simulate OTP verification
    if (otp === '123456' || otp.length === 6) {
      setVerified(true);
    }
  };

  const handleComplete = () => {
    // NOTE: Onboarding DB submission is disabled - no API calls will be made
    // Data is not saved to database. UI flow continues for demonstration purposes.
    // Onboarding DB integration will be added back during subscription flow.
    console.log('⚠️ Onboarding completion (DB disabled) - redirecting to dashboard');
    
    // Redirect to dashboard - no DB operations performed
    router.push('/patient/dashboard');
  };

  return (
    <div className="space-y-6">
      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-sm p-8">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-gray-900 mb-2">Review</h2>
          <p className="text-sm text-gray-600">Final verification and dashboard setup</p>
        </div>

        <div className="space-y-6">
          {/* Verification Section */}
          {!verified ? (
            <div className="border border-gray-200 rounded-lg p-6">
              <h3 className="text-gray-900 mb-4">Mobile Number Verification</h3>
              <p className="text-sm text-gray-600 mb-4">
                We'll send a verification code to <strong>{data.mobileNumber}</strong> to verify your identity.
              </p>

              {!verificationSent ? (
                <Button
                  onClick={handleSendOTP}
                  className="w-full bg-black text-white hover:bg-gray-800"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Send Verification Code
                </Button>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="otp" className="text-gray-700">
                      Enter 6-digit OTP
                    </Label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="000000"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="border-gray-200"
                    />
                  </div>
                  <Button
                    onClick={handleVerifyOTP}
                    disabled={otp.length !== 6}
                    className="w-full bg-black text-white hover:bg-gray-800 disabled:opacity-50"
                  >
                    Verify Code
                  </Button>
                  <Button
                    onClick={handleSendOTP}
                    variant="ghost"
                    className="w-full text-sm text-gray-600"
                  >
                    Resend Code
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="border border-green-200 bg-green-50 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <h3 className="text-gray-900">Verification Successful</h3>
              </div>
              <p className="text-sm text-green-800">
                Your mobile number has been verified successfully. You can now complete your onboarding.
              </p>
            </div>
          )}

          {/* Next Steps */}
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="text-gray-900 mb-4">What Happens Next?</h3>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900">Email Confirmation</p>
                  <p className="text-xs text-gray-600 mt-1">
                    You'll receive a confirmation email with your patient ID and onboarding summary
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900">Care Team Contact</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Our care coordination team will contact you within 24-48 hours to discuss next steps
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900">Appointment Scheduling</p>
                  <p className="text-xs text-gray-600 mt-1">
                    We'll help you schedule consultations and surgery based on your preferences
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900">Dashboard Access</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Access your personalized patient dashboard to track your treatment journey
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Support Information */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h3 className="text-gray-900 mb-3">Need Help?</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>📧 Email: <a href="mailto:support@rekuver.com" className="text-blue-600 underline">support@rekuver.com</a></p>
              <p>📞 Phone: <a href="tel:+911800123456" className="text-blue-600 underline">1800-123-456</a> (Toll Free)</p>
              <p>💬 Live Chat: Available Mon-Sat, 9 AM - 6 PM IST</p>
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
        >
          Back
        </Button>
        <Button
          onClick={handleComplete}
          disabled={!verified}
          className="px-6 bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Complete Onboarding
        </Button>
      </div>
    </div>
  );
}
