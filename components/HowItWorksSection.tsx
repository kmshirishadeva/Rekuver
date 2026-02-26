'use client';

import { useEffect, useRef, useState } from 'react';

export default function HowItWorksSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const steps = [
    {
      id: 1,
      title: "Search",
      description: "Enter your surgery type and location to find verified hospitals and doctors in your area.",
      features: [
        "AI-powered search suggestions",
        "Location-based results",
        "Filter by specialization",
        "View detailed profiles"
      ],
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
      color: "blue"
    },
    {
      id: 2,
      title: "Compare",
      description: "Compare surgery costs, doctor credentials, hospital ratings, and patient reviews side by side.",
      features: [
        "Detailed cost breakdowns",
        "Doctor credential verification",
        "Hospital quality ratings",
        "Real patient reviews"
      ],
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: "green"
    },
    {
      id: 3,
      title: "Book",
      description: "Schedule consultations or book your surgery directly through our secure platform.",
      features: [
        "Real-time availability",
        "Instant confirmations",
        "Secure payment processing",
        "Appointment reminders"
      ],
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: "purple"
    }
  ];

  const getStepColor = (color: string) => {
    switch (color) {
      case 'blue':
        return {
          bg: 'bg-blue-500',
          pill: 'bg-blue-500',
          text: 'text-blue-600',
          bullet: 'text-blue-500'
        };
      case 'green':
        return {
          bg: 'bg-green-500',
          pill: 'bg-green-500',
          text: 'text-green-600',
          bullet: 'text-green-500'
        };
      case 'purple':
        return {
          bg: 'bg-purple-500',
          pill: 'bg-purple-500',
          text: 'text-purple-600',
          bullet: 'text-purple-500'
        };
      default:
        return {
          bg: 'bg-blue-500',
          pill: 'bg-blue-500',
          text: 'text-blue-600',
          bullet: 'text-blue-500'
        };
    }
  };

  return (
    <section 
      ref={sectionRef}
      className={`py-20 px-4 sm:px-6 lg:px-8 healthcare-gradient transition-all duration-1000 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            How It <span className="text-blue-600">Works</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Getting the best surgery deal is simple with our three-step process.
          </p>
        </div>

        <div className="relative">
          {/* Desktop Layout - 3 steps in a row */}
          <div className="hidden md:block">
            <div className="grid grid-cols-3 gap-8">
              {steps.map((step, index) => {
                const colors = getStepColor(step.color);
                const isVisibleStep = isVisible && index <= 2; // Show connecting lines as we scroll

                return (
                  <div key={step.id} className="text-center">
                    {/* Step Icon - Outside the card */}
                    <div className={`w-20 h-20 ${colors.bg} rounded-full flex items-center justify-center mx-auto mb-4 text-white transition-all duration-500 ${
                      isVisibleStep ? 'animate-scale-in' : 'opacity-0 scale-75'
                    }`} style={{ animationDelay: `${index * 300}ms` }}>
                      {step.icon}
                    </div>

                    {/* Step Number - Outside the card */}
                    <div className={`text-lg font-semibold mb-6 transition-all duration-500 ${
                      isVisibleStep ? 'animate-fade-in-up' : 'opacity-0 translate-y-4'
                    }`} style={{ animationDelay: `${index * 300 + 100}ms`, color: colors.text }}>
                      Step {index + 1}
                    </div>

                    {/* Card - Only contains description and bullet points */}
                    <div className={`bg-white rounded-2xl p-8 shadow-lg border border-gray-100 transition-all duration-500 ${
                      isVisibleStep ? 'animate-fade-in-up' : 'opacity-0 translate-y-4'
                    }`} style={{ animationDelay: `${index * 300 + 200}ms` }}>
                      {/* Step Title */}
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">
                        {step.title}
                      </h3>

                      {/* Step Description */}
                      <p className="text-gray-600 mb-6">
                        {step.description}
                      </p>

                      {/* Step Features */}
                      <ul className="space-y-2 text-left">
                        {step.features.map((feature, featureIndex) => (
                          <li 
                            key={featureIndex}
                            className="flex items-center text-sm text-gray-700"
                          >
                            <div className={`w-2 h-2 ${colors.bg} rounded-full mr-3 flex-shrink-0`}></div>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Connecting Line - Only show after previous step is visible */}
                    {index < steps.length - 1 && isVisibleStep && (
                      <div className="absolute top-20 left-1/2 w-full h-0.5 bg-gradient-to-r from-blue-500 to-green-500 transform translate-x-1/2 z-10 animate-connection-flow"
                           style={{ animationDelay: `${index * 300 + 400}ms` }}>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Layout - Stacked cards */}
          <div className="md:hidden space-y-12">
            {steps.map((step, index) => {
              const colors = getStepColor(step.color);

              return (
                <div key={step.id} className="text-center">
                  {/* Step Icon - Outside the card */}
                  <div className={`w-20 h-20 ${colors.bg} rounded-full flex items-center justify-center mx-auto mb-4 text-white transition-all duration-500 ${
                    isVisible ? 'animate-scale-in' : 'opacity-0 scale-75'
                  }`} style={{ animationDelay: `${index * 300}ms` }}>
                    {step.icon}
                  </div>

                  {/* Step Number - Outside the card */}
                  <div className={`text-lg font-semibold mb-6 transition-all duration-500 ${
                    isVisible ? 'animate-fade-in-up' : 'opacity-0 translate-y-4'
                  }`} style={{ animationDelay: `${index * 300 + 100}ms`, color: colors.text }}>
                    Step {index + 1}
                  </div>

                  {/* Card - Only contains description and bullet points */}
                  <div className={`bg-white rounded-2xl p-8 shadow-lg border border-gray-100 transition-all duration-500 ${
                    isVisible ? 'animate-fade-in-up' : 'opacity-0 translate-y-4'
                  }`} style={{ animationDelay: `${index * 300 + 200}ms` }}>
                    {/* Step Title */}
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">
                      {step.title}
                    </h3>

                    {/* Step Description */}
                    <p className="text-gray-600 mb-6">
                      {step.description}
                    </p>

                    {/* Step Features */}
                    <ul className="space-y-2 text-left">
                      {step.features.map((feature, featureIndex) => (
                        <li 
                          key={featureIndex}
                          className="flex items-center text-sm text-gray-700"
                        >
                          <div className={`w-2 h-2 ${colors.bg} rounded-full mr-3 flex-shrink-0`}></div>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <div className="bg-white rounded-2xl p-8 shadow-lg max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to get started?
            </h3>
            <p className="text-lg text-gray-600 mb-6">
              Average savings: <span className="text-green-600 font-bold">30-40%</span>
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                Start Your Search
              </button>
              <button className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-8 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105">
                Learn More
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
