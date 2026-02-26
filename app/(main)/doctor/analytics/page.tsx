'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  TrendingUp, 
  Users,
  Star,
  DollarSign,
  Calendar,
  Activity
} from 'lucide-react'
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ResponsiveContainer 
} from 'recharts'

const monthlyRevenue = [
  { month: 'Jan', revenue: 580000, surgeries: 18 },
  { month: 'Feb', revenue: 620000, surgeries: 20 },
  { month: 'Mar', revenue: 680000, surgeries: 22 },
  { month: 'Apr', revenue: 720000, surgeries: 24 },
  { month: 'May', revenue: 690000, surgeries: 21 },
  { month: 'Jun', revenue: 750000, surgeries: 25 },
  { month: 'Jul', revenue: 780000, surgeries: 26 },
  { month: 'Aug', revenue: 810000, surgeries: 28 },
  { month: 'Sep', revenue: 795000, surgeries: 27 },
  { month: 'Oct', revenue: 850000, surgeries: 30 },
  { month: 'Nov', revenue: 890000, surgeries: 32 }
]

const satisfactionData = [
  { category: 'Excellent', count: 156, percentage: 62 },
  { category: 'Good', count: 68, percentage: 27 },
  { category: 'Average', count: 22, percentage: 9 },
  { category: 'Poor', count: 5, percentage: 2 }
]

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444']

const surgeryTypes = [
  { type: 'Bypass Surgery', count: 45, revenue: 2250000 },
  { type: 'Valve Replacement', count: 38, revenue: 1900000 },
  { type: 'Angioplasty', count: 62, revenue: 1860000 },
  { type: 'Stent Placement', count: 54, revenue: 1620000 },
  { type: 'Pacemaker', count: 28, revenue: 1400000 }
]

const keyMetrics = [
  {
    title: 'Total Revenue',
    value: '₹89,00,000',
    change: '+18.2%',
    period: 'vs last month',
    icon: DollarSign,
    color: 'from-emerald-500 to-emerald-600'
  },
  {
    title: 'Active Patients',
    value: '234',
    change: '+12.5%',
    period: 'this month',
    icon: Users,
    color: 'from-blue-500 to-blue-600'
  },
  {
    title: 'Satisfaction Score',
    value: '4.8/5',
    change: '+0.3',
    period: 'improvement',
    icon: Star,
    color: 'from-yellow-500 to-yellow-600'
  },
  {
    title: 'Surgeries Done',
    value: '32',
    change: '+6.7%',
    period: 'this month',
    icon: Activity,
    color: 'from-purple-500 to-purple-600'
  }
]

export default function AnalyticsPage() {
  const { user, loading, dashboardPath } = useSupabaseAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || dashboardPath !== '/doctor/dashboard')) {
      if (dashboardPath === '/doctor/onboarding') {
        router.replace('/doctor/onboarding')
      } else {
        router.replace('/')
      }
    }
  }, [user, loading, dashboardPath, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0047AB] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || dashboardPath !== '/doctor/dashboard') {
    return null
  }

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics & Insights</h1>
            <p className="text-gray-500 mt-1">Comprehensive overview of your practice performance</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Calendar className="w-4 h-4 mr-2" />
              Last 30 Days
            </Button>
            <Button className="bg-gradient-to-r from-[#0047AB] to-[#0066CC] hover:opacity-90">
              Export Report
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {keyMetrics.map((metric, index) => {
            const Icon = metric.icon
            return (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${metric.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <Badge className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {metric.change}
                  </Badge>
                </div>
                <h3 className="text-gray-500 mb-1">{metric.title}</h3>
                <p className="text-2xl font-semibold text-gray-900 mb-1">{metric.value}</p>
                <p className="text-xs text-gray-500">{metric.period}</p>
              </Card>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Trend */}
          <Card className="lg:col-span-2 p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Revenue & Surgery Trends</h2>
              <p className="text-sm text-gray-500 mt-1">Monthly revenue and surgery count comparison</p>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" stroke="#6B7280" />
                <YAxis yAxisId="left" stroke="#6B7280" />
                <YAxis yAxisId="right" orientation="right" stroke="#6B7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #E5E7EB',
                    borderRadius: '12px',
                    padding: '12px'
                  }}
                />
                <Legend />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#0047AB" 
                  strokeWidth={3}
                  name="Revenue (₹)"
                  dot={{ fill: '#0047AB', r: 4 }}
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="surgeries" 
                  stroke="#10B981" 
                  strokeWidth={3}
                  name="Surgeries"
                  dot={{ fill: '#10B981', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Satisfaction Breakdown */}
          <Card className="p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Patient Satisfaction</h2>
              <p className="text-sm text-gray-500 mt-1">Rating distribution</p>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={satisfactionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {satisfactionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-4">
              {satisfactionData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                    <span className="text-sm text-gray-600">{item.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{item.count}</span>
                    <span className="text-xs text-gray-500">({item.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Surgery Types Performance */}
        <Card className="p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Surgery Types Performance</h2>
            <p className="text-sm text-gray-500 mt-1">Breakdown by procedure type</p>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={surgeryTypes}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="type" stroke="#6B7280" />
              <YAxis yAxisId="left" stroke="#6B7280" />
              <YAxis yAxisId="right" orientation="right" stroke="#6B7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #E5E7EB',
                  borderRadius: '12px',
                  padding: '12px'
                }}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="count" fill="#3B82F6" name="Number of Surgeries" radius={[8, 8, 0, 0]} />
              <Bar yAxisId="right" dataKey="revenue" fill="#10B981" name="Revenue (₹)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Surgery Types Table */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Detailed Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Surgery Type</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Count</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Revenue</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Avg. Revenue</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Trend</th>
                </tr>
              </thead>
              <tbody>
                {surgeryTypes.map((surgery, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 font-medium text-gray-900">{surgery.type}</td>
                    <td className="py-4 px-4 text-gray-600">{surgery.count}</td>
                    <td className="py-4 px-4 text-gray-600">₹{surgery.revenue.toLocaleString()}</td>
                    <td className="py-4 px-4 text-gray-600">₹{Math.round(surgery.revenue / surgery.count).toLocaleString()}</td>
                    <td className="py-4 px-4">
                      <Badge variant="default" className="flex items-center gap-1 w-fit">
                        <TrendingUp className="w-3 h-3" />
                        +{Math.floor(Math.random() * 15 + 5)}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
