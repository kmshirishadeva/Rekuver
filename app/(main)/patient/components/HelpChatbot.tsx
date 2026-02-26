'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2, Calendar, Video, FileText, FlaskConical, Pill, CreditCard, HelpCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Message {
  id: string
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
  suggestions?: string[]
  redirect?: { label: string; href: string }
}

export function HelpChatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hello! I'm your AI health assistant. How can I help you today? You can ask me about appointments, consultations, medical records, lab tests, or anything else related to your health journey.",
      sender: 'bot',
      timestamp: new Date(),
      suggestions: [
        'Book an appointment',
        'Schedule lab test',
        'Upload medical records',
        'Online consultation',
      ],
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const getBotResponse = (userMessage: string): { text: string; suggestions?: string[]; redirect?: { label: string; href: string } } => {
    const lowerMessage = userMessage.toLowerCase()

    // Appointment related
    if (lowerMessage.includes('appointment') || lowerMessage.includes('book') || lowerMessage.includes('schedule')) {
      if (lowerMessage.includes('cancel') || lowerMessage.includes('reschedule')) {
        return {
          text: "To cancel or reschedule an appointment, go to the Appointments section, find your appointment, and click on 'Cancel' or 'Reschedule'. You can reschedule up to 24 hours before the appointment time.",
          redirect: { label: 'Go to Appointments', href: '/patient/appointments' },
        }
      }
      return {
        text: "I can help you book an appointment! You can browse doctors by specialty, see their availability, and book a slot that works for you. Would you like me to take you to the appointments page?",
        suggestions: ['View available doctors', 'Check my appointments', 'Cancel appointment'],
        redirect: { label: 'Book Appointment', href: '/patient/appointments' },
      }
    }

    // Consultation related
    if (lowerMessage.includes('consultation') || lowerMessage.includes('video') || lowerMessage.includes('online') || lowerMessage.includes('chat')) {
      return {
        text: "Online consultations let you connect with doctors via video call from home. You can book a consultation, join scheduled sessions, and chat with doctors. Would you like to explore online consultations?",
        suggestions: ['Book consultation', 'View past consultations', 'Chat with doctor'],
        redirect: { label: 'Online Consultations', href: '/patient/consultations' },
      }
    }

    // Lab tests
    if (lowerMessage.includes('lab') || lowerMessage.includes('test') || lowerMessage.includes('blood') || lowerMessage.includes('report')) {
      return {
        text: "You can book lab tests with home collection or in-lab visits. Upload your prescription, select tests, choose a date, and we'll handle the rest. You can also view your test results and reports here.",
        suggestions: ['Book lab test', 'View test results', 'Download reports'],
        redirect: { label: 'Lab Tests', href: '/patient/lab-tests' },
      }
    }

    // Medical records
    if (lowerMessage.includes('record') || lowerMessage.includes('document') || lowerMessage.includes('upload') || lowerMessage.includes('prescription')) {
      return {
        text: "You can upload and manage all your medical records in one place. Supported formats include PDFs, images, and Word documents. Organize them by type (prescriptions, lab reports, imaging, etc.) for easy access.",
        suggestions: ['Upload record', 'View my records', 'Download document'],
        redirect: { label: 'Medical Records', href: '/patient/medical-records' },
      }
    }

    // Medicine/Pharmacy
    if (lowerMessage.includes('medicine') || lowerMessage.includes('pharmacy') || lowerMessage.includes('prescription') || lowerMessage.includes('order')) {
      return {
        text: "You can order medicines online with home delivery. Upload your prescription, add medicines to cart, and get them delivered to your doorstep. Track your orders and manage refills easily.",
        suggestions: ['Order medicine', 'Track order', 'View prescriptions'],
        redirect: { label: 'Medicine Orders', href: '/patient/medicine-orders' },
      }
    }

    // Payment/Billing
    if (lowerMessage.includes('payment') || lowerMessage.includes('bill') || lowerMessage.includes('invoice') || lowerMessage.includes('cost')) {
      return {
        text: "You can view all your payment history, invoices, and billing information in the Payments section. We accept cards, UPI, net banking, and digital wallets. Some services also allow payment at the facility.",
        suggestions: ['View payments', 'Download invoice', 'Payment methods'],
        redirect: { label: 'Payments & Billing', href: '/patient/payments' },
      }
    }

    // Insurance
    if (lowerMessage.includes('insurance') || lowerMessage.includes('claim') || lowerMessage.includes('coverage')) {
      return {
        text: "Manage your health insurance details, check coverage, and file claims directly from your dashboard. You can add multiple insurance policies and track claim status.",
        suggestions: ['Add insurance', 'File claim', 'Check coverage'],
        redirect: { label: 'Insurance', href: '/patient/insurance' },
      }
    }

    // Health tips
    if (lowerMessage.includes('health') || lowerMessage.includes('tip') || lowerMessage.includes('wellness') || lowerMessage.includes('advice')) {
      return {
        text: "We have a collection of health tips, articles, and wellness advice from our medical experts. Learn about preventive care, healthy living, and managing various health conditions.",
        suggestions: ['View health tips', 'Read articles', 'Wellness guides'],
        redirect: { label: 'Health Tips', href: '/patient/health-tips' },
      }
    }

    // General help
    if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('contact')) {
      return {
        text: "I'm here to help! You can reach our support team via phone (1800-123-456), email (support@rekuver.com), or video call. Support is available Monday-Friday 9 AM-8 PM, Saturday 9 AM-6 PM, and Sunday 10 AM-4 PM. Emergency support is available 24/7.",
        suggestions: ['Contact support', 'View FAQs', 'Report issue'],
      }
    }

    // Dashboard
    if (lowerMessage.includes('dashboard') || lowerMessage.includes('overview') || lowerMessage.includes('home')) {
      return {
        text: "Your dashboard shows an overview of your health journey - upcoming appointments, recent lab tests, medical records, and quick actions. It's your central hub for managing your health.",
        redirect: { label: 'Go to Dashboard', href: '/patient/dashboard' },
      }
    }

    // Default response
    return {
      text: "I understand you're asking about something. I can help you with:\n\n• Booking appointments\n• Online consultations\n• Lab tests and reports\n• Medical records\n• Medicine orders\n• Payments and billing\n• Insurance claims\n• Health tips\n\nWhat would you like to know more about?",
      suggestions: ['Book appointment', 'Online consultation', 'Lab tests', 'Medical records'],
    }
  }

  const handleSend = () => {
    if (!input.trim() || isTyping) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input.trim(),
      sender: 'user',
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    // Simulate typing delay
    setTimeout(() => {
      const botResponse = getBotResponse(userMessage.text)
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse.text,
        sender: 'bot',
        timestamp: new Date(),
        suggestions: botResponse.suggestions,
        redirect: botResponse.redirect,
      }
      setMessages((prev) => [...prev, botMessage])
      setIsTyping(false)
    }, 1000)
  }

  const handleSuggestion = (suggestion: string) => {
    setInput(suggestion)
    inputRef.current?.focus()
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-[600px]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.sender === 'bot' && (
              <div className="w-8 h-8 rounded-full bg-[#0047AB] flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
            )}
            <div className={`max-w-[80%] ${message.sender === 'user' ? 'order-2' : ''}`}>
              <div
                className={`rounded-2xl px-4 py-3 ${
                  message.sender === 'user'
                    ? 'bg-[#0047AB] text-white'
                    : 'bg-white border border-gray-200 text-gray-900'
                }`}
              >
                <p className="text-sm whitespace-pre-line">{message.text}</p>
              </div>
              {message.redirect && (
                <Link
                  href={message.redirect.href}
                  className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-[#0047AB] text-white rounded-lg hover:bg-[#003380] transition-colors text-sm font-medium"
                >
                  {message.redirect.label}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              {message.suggestions && message.suggestions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {message.suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestion(suggestion)}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {message.sender === 'user' && (
              <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0 order-3">
                <User className="w-5 h-5 text-white" />
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-full bg-[#0047AB] flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
              <Loader2 className="w-5 h-5 animate-spin text-[#0047AB]" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0047AB] focus:border-transparent"
            disabled={isTyping}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="px-6 py-3 bg-[#0047AB] text-white rounded-xl hover:bg-[#003380] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2 text-center">
          AI assistant • Responses are for guidance only
        </p>
      </div>
    </div>
  )
}


