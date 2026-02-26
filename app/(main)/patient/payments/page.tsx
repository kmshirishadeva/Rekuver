'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { CreditCard, Download, Calendar, CheckCircle, Clock, DollarSign, TrendingUp, Wallet } from 'lucide-react'

export default function PaymentsBillingPage() {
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

  const recentTransactions = [
    {
      id: 'TXN-2024-8934',
      type: 'Appointment Fee',
      doctor: 'Dr. Sarah Mitchell',
      amount: '₹800',
      status: 'Completed',
      date: 'Nov 1, 2025',
      paymentMethod: 'UPI',
    },
    {
      id: 'TXN-2024-8891',
      type: 'Medicine Order',
      description: 'Order #ORD-2024-1891',
      amount: '₹1,245',
      status: 'Completed',
      date: 'Nov 1, 2025',
      paymentMethod: 'Credit Card',
    },
    {
      id: 'TXN-2024-8756',
      type: 'Lab Test',
      description: 'Blood Test - CBC',
      amount: '₹450',
      status: 'Completed',
      date: 'Oct 28, 2025',
      paymentMethod: 'Debit Card',
    },
    {
      id: 'TXN-2024-8623',
      type: 'Video Consultation',
      doctor: 'Dr. Michael Chen',
      amount: '₹600',
      status: 'Completed',
      date: 'Oct 25, 2025',
      paymentMethod: 'UPI',
    },
    {
      id: 'TXN-2024-8545',
      type: 'Medicine Order',
      description: 'Order #ORD-2024-1756',
      amount: '₹860',
      status: 'Completed',
      date: 'Oct 15, 2025',
      paymentMethod: 'Wallet',
    },
  ]

  const upcomingPayments = [
    {
      type: 'Insurance Premium',
      dueDate: 'Dec 15, 2025',
      amount: '₹12,000',
      status: 'Due in 43 days',
    },
    {
      type: 'Subscription Renewal',
      dueDate: 'Nov 20, 2025',
      amount: '₹299',
      status: 'Due in 18 days',
    },
  ]

  const paymentMethods = [
    {
      type: 'Credit Card',
      last4: '4532',
      expiry: '12/26',
      isDefault: true,
    },
    {
      type: 'UPI',
      id: 'sriram@okaxis',
      isDefault: false,
    },
    {
      type: 'Wallet',
      balance: '₹2,340',
      isDefault: false,
    },
  ]

  return (
    <DashboardLayout role="patient">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-gray-900 mb-2 font-bold text-2xl">Payments & Billing</h1>
            <p className="text-gray-600">Manage your transactions and payment methods</p>
          </div>
          <button className="flex items-center gap-2 bg-[#0047AB] text-white px-5 py-3 rounded-xl hover:bg-[#003380] transition-colors shadow-md font-medium">
            <CreditCard className="w-5 h-5" />
            Add Payment Method
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#E6F0FF] flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-[#0047AB]" />
              </div>
              <TrendingUp className="w-4 h-4 text-[#10B981]" />
            </div>
            <p className="text-2xl text-gray-900 mb-1 font-bold">₹3,955</p>
            <p className="text-sm text-gray-600">Total Spent This Month</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#D1FAE5] flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-[#10B981]" />
              </div>
            </div>
            <p className="text-2xl text-gray-900 mb-1 font-bold">15</p>
            <p className="text-sm text-gray-600">Successful Transactions</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#FEF3C7] flex items-center justify-center">
                <Wallet className="w-6 h-6 text-[#F59E0B]" />
              </div>
            </div>
            <p className="text-2xl text-gray-900 mb-1 font-bold">₹2,340</p>
            <p className="text-sm text-gray-600">Wallet Balance</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 rounded-xl bg-[#FEE2E2] flex items-center justify-center">
                <Clock className="w-6 h-6 text-[#EF4444]" />
              </div>
            </div>
            <p className="text-2xl text-gray-900 mb-1 font-bold">2</p>
            <p className="text-sm text-gray-600">Upcoming Payments</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Transactions */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-gray-900 font-semibold text-xl">Recent Transactions</h2>
                <button className="text-sm text-[#0047AB] hover:underline font-medium">Download Statement</button>
              </div>

              <div className="space-y-4">
                {recentTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#E6F0FF] flex items-center justify-center flex-shrink-0">
                      <CreditCard className="w-6 h-6 text-[#0047AB]" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm text-gray-900 mb-1 font-medium">{transaction.type}</h3>
                      <p className="text-xs text-gray-600 truncate">
                        {transaction.doctor || transaction.description} • {transaction.id}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-500">{transaction.date}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{transaction.paymentMethod}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-gray-900 mb-1 font-semibold">{transaction.amount}</p>
                      <span className="px-2 py-0.5 rounded-full text-xs bg-[#D1FAE5] text-[#10B981] font-medium">
                        {transaction.status}
                      </span>
                    </div>

                    <button className="p-2 rounded-lg hover:bg-[#E6F0FF] transition-colors">
                      <Download className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="text-gray-900 mb-4 font-semibold text-xl">Upcoming Payments</h2>
              <div className="space-y-4">
                {upcomingPayments.map((payment, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/20"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F59E0B] flex items-center justify-center">
                        <Clock className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-sm text-gray-900 mb-1 font-medium">{payment.type}</h3>
                        <p className="text-xs text-gray-600">Due: {payment.dueDate}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-900 mb-1 font-semibold">{payment.amount}</p>
                      <button className="text-xs text-[#0047AB] hover:underline font-medium">Pay Now</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="text-gray-900 mb-5 font-semibold text-xl">Payment Methods</h2>
              <div className="space-y-4">
                {paymentMethods.map((method, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      method.isDefault
                        ? 'border-[#0047AB] bg-[#E6F0FF]'
                        : 'border-gray-100 hover:border-[#A7D8FF]'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-[#0047AB]" />
                        <h3 className="text-sm text-gray-900 font-medium">{method.type}</h3>
                      </div>
                      {method.isDefault && (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-[#0047AB] text-white font-medium">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 ml-7">
                      {method.type === 'Credit Card' && `•••• ${method.last4} • Exp: ${method.expiry}`}
                      {method.type === 'UPI' && method.id}
                      {method.type === 'Wallet' && `Balance: ${method.balance}`}
                    </p>
                  </div>
                ))}

                <button className="w-full px-4 py-3 rounded-xl border border-dashed border-gray-300 hover:border-[#0047AB] hover:bg-[#E6F0FF] transition-colors text-sm text-gray-600 font-medium">
                  + Add New Payment Method
                </button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#E6F0FF] to-[#A7D8FF] rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#0047AB] flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-gray-900 font-semibold">REKUVER Wallet</h3>
                  <p className="text-xs text-gray-600">Quick & Secure</p>
                </div>
              </div>
              <p className="text-3xl text-[#0047AB] mb-4 font-bold">₹2,340</p>
              <button className="w-full bg-[#0047AB] text-white px-4 py-2.5 rounded-xl hover:bg-[#003380] transition-colors font-medium">
                Add Money
              </button>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <h3 className="text-sm text-gray-900 mb-3 font-semibold">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Average Transaction</span>
                  <span className="text-gray-900 font-semibold">₹785</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Saved</span>
                  <span className="text-[#10B981] font-semibold">₹1,250</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Cashback Earned</span>
                  <span className="text-[#0047AB] font-semibold">₹340</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

