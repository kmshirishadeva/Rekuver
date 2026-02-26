'use client'

import { Heart, Droplets, Wind, Thermometer, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'

export function HealthMetrics() {
  const heartRateData = [
    { time: '6 AM', value: 68 },
    { time: '9 AM', value: 72 },
    { time: '12 PM', value: 75 },
    { time: '3 PM', value: 70 },
    { time: '6 PM', value: 73 },
    { time: 'Now', value: 72 },
  ]

  const vitals = [
    {
      icon: Heart,
      label: 'Heart Rate',
      value: '72',
      unit: 'bpm',
      status: 'Normal',
      trend: 'stable',
      color: '#EF4444',
      bgColor: '#FEE2E2',
      change: '+2',
    },
    {
      icon: Droplets,
      label: 'Blood Pressure',
      value: '120/80',
      unit: 'mmHg',
      status: 'Normal',
      trend: 'down',
      color: '#0047AB',
      bgColor: '#E6F0FF',
      change: '-3',
    },
    {
      icon: Wind,
      label: 'Oxygen Level',
      value: '98',
      unit: '%',
      status: 'Optimal',
      trend: 'stable',
      color: '#10B981',
      bgColor: '#D1FAE5',
      change: '0',
    },
    {
      icon: Thermometer,
      label: 'Temperature',
      value: '98.6',
      unit: '°F',
      status: 'Normal',
      trend: 'stable',
      color: '#F59E0B',
      bgColor: '#FEF3C7',
      change: '0',
    },
  ]

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return TrendingUp
    if (trend === 'down') return TrendingDown
    return Minus
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-1 font-semibold">Health Metrics</h2>
          <p className="text-sm text-gray-600">Real-time vitals and trends</p>
        </div>
        <button className="text-sm text-[#0047AB] hover:underline font-medium">Update Vitals</button>
      </div>

      {/* Vitals Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {vitals.map((vital, index) => {
          const TrendIcon = getTrendIcon(vital.trend)
          return (
            <div
              key={index}
              className="p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: vital.bgColor }}
                >
                  <vital.icon className="w-5 h-5" style={{ color: vital.color }} />
                </div>
                <div className="flex items-center gap-1">
                  <TrendIcon className={`w-3 h-3 ${
                    vital.trend === 'up' ? 'text-[#10B981]' : 
                    vital.trend === 'down' ? 'text-[#EF4444]' : 
                    'text-gray-400'
                  }`} />
                  <span className={`text-xs font-medium ${
                    vital.trend === 'up' ? 'text-[#10B981]' : 
                    vital.trend === 'down' ? 'text-[#EF4444]' : 
                    'text-gray-400'
                  }`}>
                    {vital.change}
                  </span>
                </div>
              </div>
              <div className="mb-1">
                <span className="text-2xl text-gray-900 font-bold">{vital.value}</span>
                <span className="text-sm text-gray-500 ml-1">{vital.unit}</span>
              </div>
              <p className="text-xs text-gray-600 mb-1">{vital.label}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                vital.status === 'Normal' || vital.status === 'Optimal' 
                  ? 'bg-[#D1FAE5] text-[#10B981]' 
                  : 'bg-[#FEF3C7] text-[#F59E0B]'
              }`}>
                {vital.status}
              </span>
            </div>
          )
        })}
      </div>

      {/* Heart Rate Chart */}
      <div className="bg-gradient-to-br from-[#FEE2E2] to-[#FECACA]/30 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EF4444] flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-gray-900 font-semibold">Heart Rate Trend</h3>
              <p className="text-xs text-gray-600">Last 12 hours</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl text-gray-900 font-bold">72 <span className="text-sm text-gray-600 font-normal">bpm</span></p>
            <p className="text-xs text-gray-600">Average</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={heartRateData}>
            <defs>
              <linearGradient id="heartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              stroke="#9CA3AF"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#9CA3AF"
              style={{ fontSize: '12px' }}
              domain={[60, 80]}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="#EF4444" 
              strokeWidth={3}
              fill="url(#heartGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

