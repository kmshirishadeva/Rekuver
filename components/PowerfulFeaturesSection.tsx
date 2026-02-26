'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, BarChart3, Calendar, MessageSquare, CheckCircle, Star } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';

const features = [
  {
    icon: Search,
    title: 'Smart Surgery Search',
    description: 'Find the exact surgery you need with our AI-powered search that understands medical terminology and suggests alternatives.',
    image: '🔍',
    benefits: ['AI-powered matching', 'Medical terminology support', 'Alternative suggestions'],
    visualization: 'search',
  },
  {
    icon: BarChart3,
    title: 'Cost Comparison Analytics',
    description: 'Compare surgery costs across hospitals with detailed breakdowns, insurance coverage analysis, and potential savings calculations.',
    image: '📊',
    benefits: ['Detailed cost breakdown', 'Insurance analysis', 'Savings calculator'],
    visualization: 'chart',
  },
  {
    icon: Calendar,
    title: 'Appointment Scheduling',
    description: 'Book consultations and surgeries directly through our platform with real-time availability and instant confirmations.',
    image: '📅',
    benefits: ['Real-time availability', 'Instant confirmations', 'Reminder notifications'],
    visualization: 'calendar',
  },
  {
    icon: MessageSquare,
    title: 'Patient Reviews & Ratings',
    description: 'Read verified patient reviews and ratings for doctors and hospitals to make informed decisions about your healthcare.',
    image: '💬',
    benefits: ['Verified patient reviews', 'Doctor ratings', 'Hospital quality scores'],
    visualization: 'reviews',
  },
  {
    icon: CheckCircle,
    title: 'Quality Verification',
    description: 'All hospitals and doctors undergo rigorous verification processes including credential checks and quality assessments.',
    image: '✅',
    benefits: ['Credential verification', 'Quality assessments', 'Continuous monitoring'],
    visualization: 'verification',
  },
  {
    icon: Star,
    title: 'Personalized Recommendations',
    description: 'Get personalized surgery and hospital recommendations based on your location, budget, and specific medical needs.',
    image: '⭐',
    benefits: ['Location-based matching', 'Budget optimization', 'Medical need analysis'],
    visualization: 'recommendations',
  },
];

// Visualization Component
const FeatureVisualization = ({ type, isActive }: { type: string; isActive: boolean }) => {
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    if (isActive) {
      setAnimationKey(prev => prev + 1);
    }
  }, [isActive]);

  const renderVisualization = () => {
    switch (type) {
      case 'search':
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Search Interface */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 w-96 shadow-lg border border-blue-100">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-md">
                  <Search className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 h-12 bg-gray-50 rounded-xl flex items-center px-4 border border-gray-200">
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                  <span className="ml-3 text-gray-600 text-sm font-medium">Searching surgeries...</span>
                </div>
              </div>
              <div className="space-y-3">
                {['Cardiac Surgery', 'Orthopedic Surgery', 'Neurosurgery'].map((item, index) => (
                  <div
                    key={index}
                    className="bg-blue-50 rounded-xl p-3 text-gray-700 text-sm font-medium animate-fade-in-up border border-blue-100 hover:bg-blue-100 transition-colors"
                    style={{ animationDelay: `${index * 200}ms` }}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
            {/* Floating search icons */}
            <div className="absolute top-6 right-6 w-8 h-8 bg-blue-200 rounded-full animate-bounce flex items-center justify-center">
              <Search className="w-4 h-4 text-blue-600" />
            </div>
            <div className="absolute bottom-6 left-6 w-6 h-6 bg-indigo-200 rounded-full animate-pulse flex items-center justify-center">
              <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
            </div>
          </div>
        );

      case 'chart':
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Bar Chart */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 w-96 shadow-lg border border-blue-100">
              <div className="text-gray-800 text-xl font-bold mb-6">Cost Comparison</div>
              <div className="flex items-end space-x-6 h-40">
                {[
                  { height: '60%', color: 'bg-green-500', label: '$2.5K', hospital: 'City General' },
                  { height: '80%', color: 'bg-red-500', label: '$3.2K', hospital: 'Metro Health' },
                  { height: '45%', color: 'bg-blue-500', label: '$1.8K', hospital: 'Rekuver Partner' }
                ].map((bar, index) => (
                  <div key={index} className="flex flex-col items-center space-y-3">
                    <div 
                      className={`w-12 ${bar.color} rounded-t-lg shadow-md transition-all duration-1000 ${
                        isActive ? 'animate-pulse' : ''
                      }`}
                      style={{ 
                        height: bar.height,
                        animationDelay: `${index * 300}ms`
                      }}
                    ></div>
                    <div className="text-center">
                      <div className="text-gray-800 text-sm font-bold">{bar.label}</div>
                      <div className="text-gray-600 text-xs">{bar.hospital}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center">
                <div className="text-sm text-gray-600">Average savings: <span className="font-bold text-green-600">30-40%</span></div>
              </div>
            </div>
            {/* Animated elements */}
            <div className="absolute top-8 right-8 w-6 h-6 bg-green-200 rounded-full animate-bounce flex items-center justify-center">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
            </div>
            <div className="absolute bottom-8 left-8 w-5 h-5 bg-blue-200 rounded-full animate-pulse flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
            </div>
          </div>
        );

      case 'calendar':
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Calendar Interface */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 w-96 shadow-lg border border-blue-100">
              <div className="text-gray-800 text-xl font-bold mb-6">Available Slots</div>
              <div className="grid grid-cols-7 gap-2 mb-6">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                  <div key={index} className="text-gray-600 text-xs text-center font-medium">{day}</div>
                ))}
                {Array.from({ length: 28 }, (_, i) => (
                  <div
                    key={i}
                    className={`h-10 w-10 rounded-lg flex items-center justify-center text-sm transition-all duration-300 ${
                      i === 15 ? 'bg-blue-500 text-white animate-pulse shadow-md' : 
                      i > 10 && i < 20 ? 'bg-blue-50 text-blue-700 border border-blue-200' : 
                      'text-gray-400 hover:bg-gray-50'
                    }`}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {['9:00 AM - Available', '2:00 PM - Available', '4:30 PM - Booked'].map((slot, index) => (
                  <div
                    key={index}
                    className={`bg-blue-50 rounded-lg p-3 text-gray-700 text-sm font-medium border border-blue-100 ${
                      index === 2 ? 'opacity-50 bg-gray-100' : 'animate-fade-in-up hover:bg-blue-100'
                    }`}
                    style={{ animationDelay: `${index * 200}ms` }}
                  >
                    {slot}
                  </div>
                ))}
              </div>
            </div>
            {/* Floating calendar icons */}
            <div className="absolute top-8 right-8 w-8 h-8 bg-blue-200 rounded-full animate-bounce flex items-center justify-center">
              <Calendar className="w-4 h-4 text-blue-600" />
            </div>
            <div className="absolute bottom-8 left-8 w-6 h-6 bg-green-200 rounded-full animate-pulse flex items-center justify-center">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
            </div>
          </div>
        );

      case 'reviews':
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Reviews Interface */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 w-96 shadow-lg border border-blue-100">
              <div className="text-gray-800 text-xl font-bold mb-6">Patient Reviews</div>
              <div className="space-y-4">
                {[
                  { name: 'Sarah M.', rating: 5, review: 'Excellent care and transparent pricing' },
                  { name: 'John D.', rating: 5, review: 'Saved 40% on my surgery' },
                  { name: 'Maria L.', rating: 4, review: 'Great doctor, highly recommended' }
                ].map((review, index) => (
                  <div
                    key={index}
                    className="bg-blue-50 rounded-xl p-4 animate-fade-in-up border border-blue-100 hover:bg-blue-100 transition-colors"
                    style={{ animationDelay: `${index * 200}ms` }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-800 font-semibold">{review.name}</span>
                      <div className="flex space-x-1">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-700 text-sm">{review.review}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* Floating star icons */}
            <div className="absolute top-8 right-8 w-8 h-8 bg-yellow-200 rounded-full animate-bounce flex items-center justify-center">
              <Star className="w-4 h-4 text-yellow-600" />
            </div>
            <div className="absolute bottom-8 left-8 w-6 h-6 bg-blue-200 rounded-full animate-pulse flex items-center justify-center">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
            </div>
          </div>
        );

      case 'verification':
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Verification Interface */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 w-96 shadow-lg border border-blue-100">
              <div className="text-gray-800 text-xl font-bold mb-6">Quality Verification</div>
              <div className="space-y-4">
                {[
                  { label: 'Medical License', status: 'verified', icon: CheckCircle },
                  { label: 'Hospital Accreditation', status: 'verified', icon: CheckCircle },
                  { label: 'Patient Safety Score', status: 'verified', icon: CheckCircle },
                  { label: 'Insurance Coverage', status: 'pending', icon: CheckCircle }
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={index}
                      className="flex items-center space-x-4 bg-blue-50 rounded-xl p-4 animate-fade-in-up border border-blue-100 hover:bg-blue-100 transition-colors"
                      style={{ animationDelay: `${index * 200}ms` }}
                    >
                      <Icon className={`w-6 h-6 ${
                        item.status === 'verified' ? 'text-green-500' : 'text-yellow-500'
                      }`} />
                      <span className="text-gray-800 font-medium flex-1">{item.label}</span>
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                        item.status === 'verified' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Floating check icons */}
            <div className="absolute top-8 right-8 w-8 h-8 bg-green-200 rounded-full animate-bounce flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-green-600" />
            </div>
            <div className="absolute bottom-8 left-8 w-6 h-6 bg-blue-200 rounded-full animate-pulse flex items-center justify-center">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
            </div>
          </div>
        );

      case 'recommendations':
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Recommendations Interface */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 w-96 shadow-lg border border-blue-100">
              <div className="text-gray-800 text-xl font-bold mb-6">Personalized Matches</div>
              <div className="space-y-4">
                {[
                  { name: 'Dr. Smith', specialty: 'Cardiac Surgery', match: '95%', distance: '2.1 miles' },
                  { name: 'Dr. Johnson', specialty: 'Orthopedic', match: '88%', distance: '3.5 miles' },
                  { name: 'Dr. Williams', specialty: 'Neurosurgery', match: '92%', distance: '1.8 miles' }
                ].map((doctor, index) => (
                  <div
                    key={index}
                    className="bg-blue-50 rounded-xl p-4 animate-fade-in-up border border-blue-100 hover:bg-blue-100 transition-colors"
                    style={{ animationDelay: `${index * 200}ms` }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-800 font-semibold">{doctor.name}</span>
                      <span className="text-green-600 text-sm font-bold bg-green-100 px-2 py-1 rounded-full">{doctor.match}</span>
                    </div>
                    <div className="text-gray-700 text-sm space-y-2">
                      <div className="font-medium">{doctor.specialty}</div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span>{doctor.distance} away</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Floating recommendation icons */}
            <div className="absolute top-8 right-8 w-8 h-8 bg-blue-200 rounded-full animate-bounce flex items-center justify-center">
              <Star className="w-4 h-4 text-blue-600" />
            </div>
            <div className="absolute bottom-8 left-8 w-6 h-6 bg-green-200 rounded-full animate-pulse flex items-center justify-center">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div key={animationKey} className="w-full h-full">
      {renderVisualization()}
    </div>
  );
};

export default function PowerfulFeaturesSection() {
  const [currentFeature, setCurrentFeature] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            // Auto-cycle through features with loading bar
            intervalRef.current = setInterval(() => {
              setLoadingProgress(0);
              setCurrentFeature((prev) => (prev + 1) % features.length);
              
              // Animate loading bar
              const progressInterval = setInterval(() => {
                setLoadingProgress(prev => {
                  if (prev >= 100) {
                    clearInterval(progressInterval);
                    return 0;
                  }
                  return prev + 2;
                });
              }, 30);
            }, 4000);
          } else {
            setIsVisible(false);
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
            }
          }
        });
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      observer.disconnect();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const handleFeatureClick = (index: number) => {
    setCurrentFeature(index);
    setLoadingProgress(0);
    // Reset auto-cycle
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setLoadingProgress(0);
        setCurrentFeature((prev) => (prev + 1) % features.length);
        
        // Animate loading bar
        const progressInterval = setInterval(() => {
          setLoadingProgress(prev => {
            if (prev >= 100) {
              clearInterval(progressInterval);
              return 0;
            }
            return prev + 2;
          });
        }, 30);
      }, 4000);
    }
  };

  return (
    <section ref={sectionRef} className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className={`text-center mb-16 transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Powerful <span className="text-blue-600">Features</span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to make informed healthcare decisions, all in one platform.
          </p>
        </div>

        {/* Feature Navigation */}
        <div className={`flex flex-wrap justify-center gap-4 mb-12 transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Button
                key={index}
                variant={currentFeature === index ? "default" : "outline"}
                onClick={() => handleFeatureClick(index)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 ${
                  currentFeature === index
                    ? 'bg-primary text-primary-foreground shadow-lg scale-105'
                    : 'border-primary/20 text-primary hover:bg-secondary hover:scale-105'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{feature.title}</span>
              </Button>
            );
          })}
        </div>

        {/* Feature Display - Two Column Layout */}
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Feature Content - Left Side */}
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  {React.createElement(features[currentFeature].icon, { className: "w-6 h-6 text-primary" })}
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  {features[currentFeature].title}
                </h3>
            </div>
              
              <p className="text-lg text-gray-600 leading-relaxed">
                {features[currentFeature].description}
              </p>

              <div className="space-y-3">
                {features[currentFeature].benefits.map((benefit, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 text-gray-700"
                  >
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>

              <Button 
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                Try This Feature
              </Button>
            </div>
          </div>

          {/* Feature Visualization - Right Side */}
          <div className="relative">
            <Card className="overflow-hidden shadow-2xl border-0 transform hover:scale-105 transition-all duration-300 bg-white">
              <CardContent className="p-0">
                <div className="aspect-square bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center relative overflow-hidden">
                  {/* Light Background Pattern */}
                  <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-8 left-8 w-16 h-16 border-2 border-blue-200 rounded-full"></div>
                    <div className="absolute top-12 right-12 w-12 h-12 bg-blue-200 rounded-full"></div>
                    <div className="absolute bottom-12 left-12 w-8 h-8 bg-indigo-200 rounded-full"></div>
                    <div className="absolute bottom-8 right-8 w-20 h-20 border border-blue-300 rounded-full"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-blue-100 rounded-full"></div>
            </div>
                  
                  {/* Dynamic Feature Visualization */}
                  <FeatureVisualization 
                    type={features[currentFeature].visualization} 
                    isActive={isVisible}
                  />
            </div>
              </CardContent>
            </Card>

            {/* Progress Indicator */}
            <div className="flex justify-center mt-6 space-x-2">
              {features.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentFeature ? 'bg-primary w-8' : 'bg-primary/30'
                  }`}
                ></div>
              ))}
            </div>
            </div>
          </div>

      </div>
    </section>
  );
}