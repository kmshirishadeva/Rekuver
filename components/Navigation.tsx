'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase/client'
import { useAuth } from '../lib/auth-context'
import { Menu, X, User, LogOut, ArrowRight, ChevronDown, Home } from 'lucide-react'

interface NavigationProps {
  showAuth?: boolean
}

export default function Navigation({ showAuth = true }: NavigationProps) {
  const { user, loading, dashboardPath } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)

  // Handle hydration to prevent SSR mismatch
  useEffect(() => {
    setIsHydrated(true)
  }, [])

  // Handle potential auth context errors
  if (loading === undefined || !isHydrated) {
    return (
      <nav className="bg-white/80 backdrop-blur-lg sticky top-0 z-50 border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg animate-pulse"></div>
              <div className="h-6 w-20 bg-gray-200 rounded animate-pulse"></div>
            </div>
            <div className="hidden lg:flex items-center space-x-8">
              <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 w-18 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
            </div>
            <div className="h-8 w-24 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
      </nav>
    )
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
    setMobileMenuOpen(false)
    setIsUserMenuOpen(false)
  }

  // Get user role for display
  const getUserRole = () => {
    if (!user) return null
    return user.user_metadata?.role || 'user'
  }

  const userRole = getUserRole()

  return (
    <nav className="bg-white/80 backdrop-blur-lg sticky top-0 z-50 border-b border-gray-200/50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo - Always visible, always links to home */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2 group">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                <Home className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                Rekuver
              </span>
            </Link>
          </div>
          
          {/* Desktop Navigation - Always show, but different content based on login state */}
          <div className="hidden lg:flex items-center space-x-8">
            {!user ? (
              // Navigation for non-logged in users
              <>
                <Link 
                  href="/doctors" 
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 relative group"
                >
                  Doctors
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-200"></span>
                </Link>
                <Link 
                  href="/surgeries" 
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 relative group"
                >
                  Treatments
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-200"></span>
                </Link>
                <Link 
                  href="/hospitals" 
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 relative group"
                >
                  Hospitals
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-200"></span>
                </Link>
                <Link 
                  href="/about" 
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 relative group"
                >
                  About
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-200"></span>
                </Link>
              </>
            ) : (
              // Navigation for logged in users - show role-specific info
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">
                  Welcome back, <span className="font-medium text-gray-900">{user.user_metadata?.full_name || 'User'}</span>
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                  {userRole}
                </span>
              </div>
            )}
          </div>

          {/* Desktop Auth Buttons - Always visible, content changes based on login state */}
          {showAuth && (
            <div className="hidden lg:flex items-center space-x-4">
              {user ? (
                <div className="relative">
                  {/* User Profile Button */}
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-all duration-200 p-2 rounded-lg hover:bg-gray-50 group"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-medium text-gray-900">
                        {user.user_metadata?.full_name || 'User'}
                      </div>
                      <div className="text-xs text-gray-500 capitalize">{userRole}</div>
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-200 py-2 z-50 animate-in slide-in-from-top-2 duration-200">
                      {dashboardPath && (
                        <Link
                          href={dashboardPath}
                          className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 transition-colors duration-200 group"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors duration-200">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">Dashboard</div>
                            <div className="text-xs text-gray-500">Go to your {userRole} dashboard</div>
                          </div>
                        </Link>
                      )}
                      <div className="border-t border-gray-100 my-1"></div>
                      <button
                        onClick={() => {
                          handleLogout()
                          setIsUserMenuOpen(false)
                        }}
                        className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-red-50 transition-colors duration-200 w-full text-left group"
                      >
                        <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors duration-200">
                          <LogOut className="w-4 h-4 text-red-600" />
                        </div>
                        <div>
                          <div className="font-medium">Sign Out</div>
                          <div className="text-xs text-gray-500">End your session</div>
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link
                    href="/signin"
                    className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-gray-50"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-2 rounded-2xl text-sm font-medium transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Mobile menu button */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-700 hover:text-blue-600 focus:outline-none focus:text-blue-600 transition-colors duration-200 p-2"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200/50 py-4">
            <div className="space-y-4">
              {/* Only show navigation links when not logged in */}
              {!user && (
                <>
                  <Link 
                    href="/doctors" 
                    className="block text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Doctors
                  </Link>
                  <Link 
                    href="/surgeries" 
                    className="block text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Treatments
                  </Link>
                  <Link 
                    href="/hospitals" 
                    className="block text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Hospitals
                  </Link>
                  <Link 
                    href="/about" 
                    className="block text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    About
                  </Link>
                  <Link 
                    href="/support" 
                    className="block text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Support
                  </Link>
                </>
              )}
              
              {showAuth && (
                <div className="pt-4 border-t border-gray-200/50">
                  {user ? (
                    <div className="space-y-4">
                      <Link
                        href={dashboardPath}
                        className="block text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 py-2 flex items-center space-x-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <User className="w-5 h-5" />
                        <span>Dashboard</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center space-x-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Link
                        href="/signin"
                        className="block text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 py-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/signup"
                        className="block w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium text-center transition-all duration-200 flex items-center justify-center space-x-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <span>Get Started</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
