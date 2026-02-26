'use client'

import { Activity, TrendingUp } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

export function HealthScore() {
  const score = 92
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ]

  const COLORS = ['#0047AB', '#E6F0FF']

  const healthMetrics = [
    { label: 'Physical Health', value: 95, color: '#10B981' },
    { label: 'Mental Wellness', value: 88, color: '#8B5CF6' },
    { label: 'Nutrition', value: 90, color: '#F59E0B' },
    { label: 'Sleep Quality', value: 85, color: '#0047AB' },
  ]

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-1 font-semibold">Your Health Score</h2>
          <p className="text-sm text-gray-600">Based on your recent activities and vitals</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#D1FAE5] rounded-full">
          <TrendingUp className="w-4 h-4 text-[#10B981]" />
          <span className="text-sm text-[#10B981] font-medium">+5% this week</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Score Visualization */}
        <div className="flex items-center justify-center">
          <div className="relative w-[200px] h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={0}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
              <Activity className="w-8 h-8 text-[#0047AB] mb-2" />
              <p className="text-4xl text-gray-900 font-bold">{score}</p>
              <p className="text-sm text-gray-600">Excellent</p>
            </div>
          </div>
        </div>

        {/* Breakdown */}
        <div className="space-y-4">
          {healthMetrics.map((metric, index) => (
            <div key={index}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-700 font-medium">{metric.label}</span>
                <span className="text-sm text-gray-900 font-semibold">{metric.value}%</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${metric.value}%`,
                    backgroundColor: metric.color,
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 p-4 bg-[#E6F0FF] rounded-xl">
        <p className="text-sm text-gray-700">
          <span className="text-[#0047AB] font-semibold">Great job!</span> Your health score is in the excellent range. 
          Keep up with regular checkups and maintain your healthy lifestyle.
        </p>
      </div>
    </div>
  )
}

