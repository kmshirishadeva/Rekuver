'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Stethoscope, Building2, Shield, CheckCircle, Sparkles, Heart } from 'lucide-react';

interface RoleCardProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  isSelected: boolean;
  onClick: () => void;
  delay: number;
}

function RoleCard({ icon, label, description, isSelected, onClick, delay }: RoleCardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        relative p-8 cursor-pointer transition-all duration-500 transform group overflow-hidden rounded-2xl
        hover:shadow-2xl hover:-translate-y-3 hover:scale-105
        ${isSelected 
          ? 'bg-gradient-to-br from-primary/5 via-white to-secondary/20 border-primary/30 shadow-2xl scale-105' 
          : 'bg-white/80 backdrop-blur-sm border border-gray-100/50 hover:bg-gradient-to-br hover:from-primary/5 hover:to-secondary/10'
        }
      `}
      style={{
        animationDelay: `${delay}ms`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Floating background elements */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute top-4 right-4 w-8 h-8 bg-primary/10 rounded-full blur-sm" />
        <div className="absolute bottom-6 left-6 w-6 h-6 bg-secondary/30 rounded-full blur-sm" />
      </div>

      <div className="relative flex flex-col items-center space-y-4 z-10">
        <div className={`
          p-5 rounded-2xl transition-all duration-500 relative
          ${isSelected 
            ? 'bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg shadow-primary/25' 
            : 'bg-gradient-to-br from-secondary to-secondary/50 text-primary group-hover:from-primary group-hover:to-primary/80 group-hover:text-white group-hover:shadow-lg group-hover:shadow-primary/25'
          }
        `}>
          {icon}
          
          {/* Glow effect */}
          <div className={`
            absolute inset-0 rounded-2xl transition-opacity duration-500
            ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
            bg-gradient-to-br from-primary/20 to-transparent blur-xl
          `} />
        </div>
        
        <div className="text-center space-y-2">
          <h3 className={`
            font-semibold transition-colors duration-300 text-lg
            ${isSelected ? 'text-primary' : 'text-foreground group-hover:text-primary'}
          `}>
            {label}
          </h3>
          <p className="text-sm text-muted-foreground group-hover:text-foreground/80 transition-colors duration-300">
            {description}
          </p>
        </div>
      </div>
      
      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute top-4 right-4 bg-primary text-white rounded-full p-1 scale-in">
          <CheckCircle className="w-4 h-4" />
        </div>
      )}

      {/* Shimmer effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000" />
      </div>
    </div>
  );
}


export default function SignInPage() {
  const router = useRouter();
  const [showParticles, setShowParticles] = useState(false);

  useEffect(() => {
    setShowParticles(true);
  }, []);

  // Check if user is already logged in and redirect
  useEffect(() => {
    const checkAuth = async () => {
      const { supabase } = await import('@/lib/supabase/client');
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // User is already logged in, redirect to home
        window.location.href = '/';
      }
    };
    
    checkAuth();
  }, []);

  const roles = [
    {
      id: 'doctor',
      label: 'Doctor',
      description: 'Access patient management and medical records',
      icon: <Stethoscope className="w-8 h-8" />
    },
    {
      id: 'patient',
      label: 'Patient',
      description: 'Manage appointments and health records',
      icon: <User className="w-8 h-8" />
    },
    {
      id: 'hospital',
      label: 'Hospital',
      description: 'Facility management and staff coordination',
      icon: <Building2 className="w-8 h-8" />
    },
    {
      id: 'admin',
      label: 'Admin',
      description: 'System administration and user management',
      icon: <Shield className="w-8 h-8" />
    }
  ];

  return (
    <div className="min-h-screen pt-20 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-white via-secondary/10 via-white to-secondary/20" />
      
      {/* Floating particles */}
      {showParticles && (
        <>
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary/20 rounded-full animate-ping animation-delay-0" />
          <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-secondary/30 rounded-full animate-pulse animation-delay-1000" />
          <div className="absolute bottom-1/4 left-1/3 w-2 h-2 bg-primary/15 rounded-full animate-bounce animation-delay-2000" />
          <div className="absolute top-1/2 right-1/3 w-1 h-1 bg-primary/25 rounded-full animate-pulse animation-delay-3000" />
        </>
      )}

      {/* Decorative blobs */}
      <div className="absolute top-20 -left-20 w-80 h-80 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-3xl opacity-60" />
      <div className="absolute bottom-20 -right-20 w-96 h-96 bg-gradient-to-br from-secondary/30 to-transparent rounded-full blur-3xl opacity-40" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-br from-primary/3 to-secondary/5 rounded-full blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Page Heading */}
        <div className="text-center mb-16 fade-in-up">
          <div className="inline-flex items-center justify-center space-x-2 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <Heart className="w-6 h-6 text-primary animate-pulse" />
          </div>

          <h1 className="text-6xl sm:text-7xl font-bold text-foreground mb-6 bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text">
            Welcome Back
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Sign in to your Rekuver account and continue your healthcare journey with confidence
          </p>
          </div>

        {/* Role Selection Cards - Always visible */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-semibold text-foreground mb-4">
              Choose Your Role
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Select your account type to access personalized features and dashboard
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {roles.map((role, index) => (
              <div
                key={role.id}
                className="fade-in-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <RoleCard
                  icon={role.icon}
                  label={role.label}
                  description={role.description}
                  isSelected={false}
                  onClick={() => router.push(`/signin/${role.id}`)}
                  delay={index * 100}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Trust indicators */}
        <div className="text-center space-y-4 opacity-80 fade-in-up" style={{ animationDelay: '600ms' }}>
          <div className="flex items-center justify-center space-x-6 text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>HIPAA Compliant</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>256-bit Encryption</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>SOC 2 Certified</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}