'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { HelpChatbot } from '../components/HelpChatbot'
import { HelpCircle, MessageSquare, BookOpen, Phone, Mail, Video, Calendar, FileText, FlaskConical } from 'lucide-react'
import Link from 'next/link'

export default function HelpPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/patient/dashboard')) {
      router.replace('/')
    }
  }, [user, loading, dashboardPath, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/patient/dashboard') {
    return null
  }

  const quickLinks = [
    {
      icon: Calendar,
      title: 'Book Appointment',
      description: 'Schedule an appointment with a doctor',
      href: '/patient/appointments',
      color: '#0047AB',
      bgColor: '#E6F0FF',
    },
    {
      icon: Video,
      title: 'Online Consultation',
      description: 'Connect with doctors via video call',
      href: '/patient/consultations',
      color: '#10B981',
      bgColor: '#D1FAE5',
    },
    {
      icon: FileText,
      title: 'Medical Records',
      description: 'View and manage your medical documents',
      href: '/patient/medical-records',
      color: '#8B5CF6',
      bgColor: '#EDE9FE',
    },
    {
      icon: FlaskConical,
      title: 'Lab Tests',
      description: 'Book and track your lab tests',
      href: '/patient/lab-tests',
      color: '#F59E0B',
      bgColor: '#FEF3C7',
    },
  ]

  const faqs = [
    {
      question: 'How do I book an appointment?',
      answer: 'You can book an appointment by going to the Appointments section, selecting a doctor, and choosing your preferred date and time. You can also use the chatbot to get help with booking.',
      category: 'Appointments',
    },
    {
      question: 'How does online consultation work?',
      answer: 'Online consultations allow you to connect with doctors via video call from the comfort of your home. Simply go to the Online Consultations section, select a doctor, and book a consultation slot.',
      category: 'Consultations',
    },
    {
      question: 'How can I upload my medical records?',
      answer: 'Go to Medical Records section, click on "Upload Record", select the file type, and upload your document. Supported formats include PDF, images, and Word documents.',
      category: 'Medical Records',
    },
    {
      question: 'How do I book a lab test?',
      answer: 'Navigate to Lab Tests section, select the tests you need, choose between in-lab or home collection, and schedule your preferred date. You can also upload a prescription if required.',
      category: 'Lab Tests',
    },
    {
      question: 'What payment methods are accepted?',
      answer: 'We accept all major credit/debit cards, UPI, net banking, and digital wallets. You can also pay at the hospital or lab for certain services.',
      category: 'Payments',
    },
    {
      question: 'How do I cancel or reschedule an appointment?',
      answer: 'Go to your Appointments section, find the appointment you want to modify, and click on Cancel or Reschedule. You can reschedule up to 24 hours before the appointment time.',
      category: 'Appointments',
    },
  ]

  return (
    <DashboardLayout role="patient">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-gray-900 mb-2 font-bold text-3xl">Help & Support</h1>
          <p className="text-gray-600">Get instant answers to your questions or connect with our support team</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Chatbot and Quick Links */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chatbot Section */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-[#0047AB] to-[#0052CC] p-6 text-white">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-white font-semibold text-xl">AI Assistant</h2>
                    <p className="text-white/80 text-sm">Ask me anything about your health journey</p>
                  </div>
                </div>
              </div>
              <HelpChatbot />
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="text-gray-900 mb-4 font-semibold text-xl">Quick Links</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickLinks.map((link, index) => (
                  <Link
                    key={index}
                    href={link.href}
                    className="group p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"
                        style={{ backgroundColor: link.bgColor }}
                      >
                        <link.icon className="w-6 h-6" style={{ color: link.color }} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-gray-900 mb-1 font-medium">{link.title}</h3>
                        <p className="text-sm text-gray-600">{link.description}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* FAQ Section */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="text-gray-900 mb-4 font-semibold text-xl">Frequently Asked Questions</h2>
              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-xl border border-gray-100 hover:border-[#0047AB] transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <HelpCircle className="w-5 h-5 text-[#0047AB] mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <h3 className="text-gray-900 mb-2 font-medium">{faq.question}</h3>
                        <p className="text-sm text-gray-600">{faq.answer}</p>
                        <span className="inline-block mt-2 px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded-full">
                          {faq.category}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Contact Support */}
          <div className="space-y-6">
            {/* Contact Support Card */}
            <div className="bg-gradient-to-br from-[#0047AB] to-[#0052CC] rounded-2xl p-6 text-white shadow-lg">
              <h2 className="text-white mb-4 font-semibold text-xl">Need More Help?</h2>
              <p className="text-white/80 mb-6 text-sm">Our support team is here to assist you 24/7</p>

              <div className="space-y-4">
                <a
                  href="tel:+911800123456"
                  className="flex items-center gap-3 p-3 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors"
                >
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Call Us</p>
                    <p className="text-white/80 text-xs">1800-123-456 (Toll Free)</p>
                  </div>
                </a>

                <a
                  href="mailto:support@rekuver.com"
                  className="flex items-center gap-3 p-3 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors"
                >
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Email Us</p>
                    <p className="text-white/80 text-xs">support@rekuver.com</p>
                  </div>
                </a>

                <Link
                  href="/patient/consultations"
                  className="flex items-center gap-3 p-3 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors"
                >
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Video Support</p>
                    <p className="text-white/80 text-xs">Connect with support team</p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Support Hours */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-gray-900 mb-4 font-semibold">Support Hours</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Monday - Friday</span>
                  <span className="text-gray-900 font-medium">9:00 AM - 8:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Saturday</span>
                  <span className="text-gray-900 font-medium">9:00 AM - 6:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sunday</span>
                  <span className="text-gray-900 font-medium">10:00 AM - 4:00 PM</span>
                </div>
                <div className="pt-3 mt-3 border-t border-gray-100">
                  <p className="text-gray-600">Emergency Support</p>
                  <p className="text-[#0047AB] font-semibold">Available 24/7</p>
                </div>
              </div>
            </div>

            {/* Resources */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-gray-900 mb-4 font-semibold">Resources</h3>
              <div className="space-y-3">
                <Link href="/patient/health-tips" className="flex items-center gap-3 text-sm text-gray-600 hover:text-[#0047AB] transition-colors">
                  <BookOpen className="w-4 h-4" />
                  <span>Health Tips & Articles</span>
                </Link>
                <Link href="/about" className="flex items-center gap-3 text-sm text-gray-600 hover:text-[#0047AB] transition-colors">
                  <HelpCircle className="w-4 h-4" />
                  <span>About Rekuver</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

