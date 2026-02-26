'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

// Animated Counter Component for Trust Indicators
function AnimatedTrustCounter({ value, label, color }: { value: string; label: string; color: string }) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const counterRef = useRef<HTMLDivElement>(null);

  // Parse the value to extract number and suffix
  const parseValue = (val: string) => {
    const cleanVal = val.replace(/,/g, '');
    if (cleanVal.includes('+')) {
      const num = parseFloat(cleanVal.replace('+', ''));
      return { number: num, suffix: '+', hasCommas: true };
    }
    return { number: 0, suffix: '', hasCommas: false };
  };

  const { number: targetNumber, suffix, hasCommas } = parseValue(value);
  const duration = 2000; // 2 seconds
  const steps = 60; // 60 frames
  const increment = targetNumber / steps;
  const stepDuration = duration / steps;

  useEffect(() => {
    if (hasAnimated || !counterRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            
            // Animate counter
            let currentStep = 0;
            const timer = setInterval(() => {
              currentStep++;
              const newCount = Math.min(increment * currentStep, targetNumber);
              setCount(newCount);

              if (currentStep >= steps) {
                clearInterval(timer);
                setCount(targetNumber);
              }
            }, stepDuration);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(counterRef.current);

    return () => {
      observer.disconnect();
    };
  }, [hasAnimated, targetNumber, increment, steps, stepDuration]);

  const formatNumber = (num: number) => {
    if (hasCommas) {
      return Math.floor(num).toLocaleString('en-US');
    }
    return Math.floor(num).toString();
  };

  return (
    <div ref={counterRef} className="flex items-center space-x-2">
      <div className={`w-2 h-2 ${color} rounded-full animate-pulse`}></div>
      <span>{formatNumber(count)}{suffix} {label}</span>
    </div>
  );
}

export default function HeroSection() {
  const [isVisible, setIsVisible] = useState(false);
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

  return (
    <section 
      ref={sectionRef}
      className={`relative min-h-screen flex items-center justify-center overflow-hidden healthcare-gradient transition-all duration-1000 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl float-animation" />
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-secondary/30 rounded-full blur-3xl float-animation" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 right-1/3 w-48 h-48 bg-primary/10 rounded-full blur-2xl float-animation" style={{ animationDelay: '4s' }} />
      </div>

      {/* Medical Illustration Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <svg className="absolute top-1/4 left-1/6 w-32 h-32 text-primary/20 float-animation" viewBox="0 0 100 100">
          <path d="M10,50 Q50,10 90,50 Q50,90 10,50" fill="none" stroke="currentColor" strokeWidth="2" className="animate-pulse" />
        </svg>
        <svg className="absolute bottom-1/4 right-1/6 w-24 h-24 text-primary/15 float-animation" viewBox="0 0 100 100" style={{ animationDelay: '3s' }}>
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="2" className="animate-pulse" />
          <circle cx="50" cy="50" r="20" fill="currentColor" className="opacity-50" />
        </svg>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="fade-in-up">
          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
            <span className="bg-gradient-to-b from-blue-600 via-blue-700 to-blue-800 bg-clip-text text-transparent">
              Find the Right Care at the Right Price.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Rekuver helps you compare surgeries, connect with doctors, and book confidently.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link
              href="/signup"
              className="group bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <span className="flex items-center justify-center gap-2">
                Get Started
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            </Link>

            <Link
              href="/about"
              className="group border-primary/20 text-primary hover:bg-secondary px-8 py-4 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-200 border-2"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Watch Demo
              </span>
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-gray-600">
            <AnimatedTrustCounter value="1000+" label="Verified Doctors" color="bg-green-500" />
            <AnimatedTrustCounter value="500+" label="Partner Hospitals" color="bg-blue-500" />
            <AnimatedTrustCounter value="50,000+" label="Successful Comparisons" color="bg-purple-500" />
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-primary/30 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-primary rounded-full mt-2 animate-pulse"></div>
        </div>
      </div>
    </section>
  );
}
