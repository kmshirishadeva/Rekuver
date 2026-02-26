'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Navigation from '../../components/Navigation';

// Animated Counter Component
function AnimatedCounter({ value, label }: { value: string; label: string }) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const counterRef = useRef<HTMLDivElement>(null);

  // Parse the value to extract number and suffix
  const parseValue = (val: string) => {
    // Remove commas and extract number
    const cleanVal = val.replace(/,/g, '').replace(/\$/g, '');
    
    if (cleanVal.includes('M+')) {
      const num = parseFloat(cleanVal.replace('M+', ''));
      return { 
        number: num * 1000000, 
        displayNumber: num, // Keep original for display
        suffix: 'M+', 
        prefix: '$', 
        hasCommas: false,
        isMillions: true
      };
    } else if (cleanVal.includes('+')) {
      const num = parseFloat(cleanVal.replace('+', ''));
      return { 
        number: num, 
        displayNumber: num,
        suffix: '+', 
        prefix: '', 
        hasCommas: true,
        isMillions: false
      };
    }
    return { 
      number: 0, 
      displayNumber: 0,
      suffix: '', 
      prefix: '', 
      hasCommas: false,
      isMillions: false
    };
  };

  const { number: targetNumber, displayNumber: targetDisplay, suffix, prefix, hasCommas, isMillions } = parseValue(value);
  const duration = 2000; // 2 seconds
  const steps = 60; // 60 frames
  const increment = targetNumber / steps;
  const displayIncrement = targetDisplay / steps;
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
      { threshold: 0.3 }
    );

    observer.observe(counterRef.current);

    return () => {
      observer.disconnect();
    };
  }, [hasAnimated, targetNumber, increment, steps, stepDuration]);

  const formatNumber = (num: number) => {
    if (isMillions) {
      // For millions, divide by 1,000,000 and show with 1 decimal if needed
      const millions = num / 1000000;
      return millions % 1 === 0 ? millions.toString() : millions.toFixed(1);
    }
    if (hasCommas) {
      return Math.floor(num).toLocaleString('en-US');
    }
    return Math.floor(num).toString();
  };

  return (
    <div ref={counterRef} className="text-center">
      <div className="text-4xl sm:text-5xl font-bold text-primary mb-2">
        {prefix}{formatNumber(count)}{suffix}
      </div>
      <div className="text-muted-foreground font-medium">{label}</div>
    </div>
  );
}

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 healthcare-gradient">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6">
            About <span className="text-primary">Rekuver</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            We're on a mission to make healthcare transparent, accessible, and affordable for everyone. 
            By connecting patients with verified healthcare providers, we're revolutionizing how people 
            approach surgical decisions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              Our Mission
            </Link>
            <Link
              href="/contact"
              className="border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-300 transform hover:scale-105"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-foreground mb-12">
            Our <span className="text-primary">Story</span>
          </h2>
          <div className="prose prose-lg max-w-none">
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              Rekuver was founded in 2020 when our co-founder Dr. Sarah Mitchell witnessed firsthand 
              the confusion and stress patients experienced when trying to understand surgery costs. 
              After seeing patients delay necessary procedures due to cost uncertainty, she partnered 
              with tech entrepreneur David Chen to create a solution.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              What started as a simple price comparison tool has evolved into a comprehensive platform 
              that verifies healthcare providers, ensures quality standards, and empowers patients to 
              make informed decisions about their healthcare.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Today, we're proud to have helped over 50,000 patients save more than $100 million on 
              their surgical procedures while maintaining the highest standards of care quality.
            </p>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 healthcare-gradient">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-foreground mb-16">
            Our <span className="text-primary">Values</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: (
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                ),
                title: 'Trust & Transparency',
                description: 'We believe healthcare pricing should be transparent and accessible to everyone.'
              },
              {
                icon: (
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                ),
                title: 'Patient-Centered',
                description: 'Every decision we make is focused on improving patient outcomes and experiences.'
              },
              {
                icon: (
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                ),
                title: 'Quality First',
                description: 'We never compromise on quality - all our partners meet the highest medical standards.'
              },
              {
                icon: (
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                ),
                title: 'Compassionate Care',
                description: 'We understand that choosing surgery is difficult, and we\'re here to support you.'
              }
            ].map((value, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary/20 transition-colors">
                  {value.icon}
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-4">{value.title}</h3>
                <p className="text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-foreground mb-16">
            Our <span className="text-primary">Impact</span>
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { label: 'Patients Served', value: '50,000+' },
              { label: 'Partner Hospitals', value: '500+' },
              { label: 'Verified Doctors', value: '1,000+' },
              { label: 'Total Savings', value: '$100M+' }
            ].map((stat, index) => (
              <AnimatedCounter key={index} value={stat.value} label={stat.label} />
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 healthcare-gradient">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-foreground mb-16">
            Meet Our <span className="text-primary">Team</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                name: 'Dr. Sarah Mitchell',
                role: 'CEO & Co-Founder',
                bio: 'Former cardiac surgeon with 20+ years of experience in healthcare.',
                avatar: '👩‍⚕️'
              },
              {
                name: 'David Chen',
                role: 'CTO & Co-Founder',
                bio: 'Tech entrepreneur passionate about making healthcare more accessible.',
                avatar: '👨‍💻'
              },
              {
                name: 'Maria Rodriguez',
                role: 'Chief Medical Officer',
                bio: 'Board-certified surgeon and healthcare quality expert.',
                avatar: '👩‍⚕️'
              },
              {
                name: 'James Wilson',
                role: 'VP of Operations',
                bio: 'Healthcare administration expert with MBA from Stanford.',
                avatar: '👨‍💼'
              }
            ].map((member, index) => (
              <div key={index} className="text-center group">
                <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl group-hover:scale-110 transition-transform">
                  {member.avatar}
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-1">{member.name}</h3>
                <p className="text-primary font-medium mb-4">{member.role}</p>
                <p className="text-muted-foreground text-sm">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Details */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-foreground mb-16">
            Contact <span className="text-primary">Details</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {[
              {
                icon: (
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                ),
                label: 'Phone',
                value: '1-800-REKUVER',
                link: 'tel:1-800-735-8837'
              },
              {
                icon: (
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                ),
                label: 'Email',
                value: 'support@rekuver.com',
                link: 'mailto:support@rekuver.com'
              },
              {
                icon: (
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                ),
                label: 'Address',
                value: '123 Healthcare Blvd, Austin, TX 78701',
                link: 'https://maps.google.com'
              }
            ].map((contact, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary/20 transition-colors">
                  {contact.icon}
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{contact.label}</h3>
                <a 
                  href={contact.link}
                  className="text-primary hover:text-primary/80 transition-colors font-medium"
                >
                  {contact.value}
                </a>
              </div>
            ))}
          </div>

          {/* Contact Form */}
          <div className="bg-card rounded-2xl p-8 shadow-lg">
            <h3 className="text-2xl font-bold text-center text-foreground mb-6">
              Send us a Message
            </h3>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">First Name</label>
                  <input 
                    type="text" 
                    className="w-full p-3 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Last Name</label>
                  <input 
                    type="text" 
                    className="w-full p-3 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Doe"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                <input 
                  type="email" 
                  className="w-full p-3 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="john.doe@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Subject</label>
                <input 
                  type="text" 
                  className="w-full p-3 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="How can we help you?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Message</label>
                <textarea 
                  rows={4}
                  className="w-full p-3 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Tell us more about your inquiry..."
                ></textarea>
              </div>
              <div className="text-center">
                <button 
                  type="submit"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-xl text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>

          {/* Support Hours */}
          <div className="text-center mt-12">
            <div className="bg-secondary/30 rounded-2xl p-8">
              <h3 className="text-xl font-semibold text-foreground mb-4">Support Hours</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-muted-foreground">
                <div>
                  <p className="font-semibold text-foreground">Phone Support</p>
                  <p>Monday - Friday: 8AM - 8PM CST</p>
                  <p>Saturday: 9AM - 5PM CST</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">Live Chat</p>
                  <p>Available 24/7</p>
                  <div className="flex items-center justify-center space-x-2 mt-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-green-600 font-semibold">Online Now</span>
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-foreground">Email Support</p>
                  <p>Response within 24 hours</p>
                  <p>Monday - Sunday</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}