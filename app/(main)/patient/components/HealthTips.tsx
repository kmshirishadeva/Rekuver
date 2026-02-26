'use client'

import { Sparkles, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { ImageWithFallback } from './ImageWithFallback'

export function HealthTips() {
  const tips = [
    {
      id: 1,
      title: 'Daily Meditation',
      description: '10 minutes of mindfulness can reduce stress',
      image: 'https://images.unsplash.com/photo-1592895792095-85fa785192a9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      category: 'Wellness',
      color: '#8B5CF6',
    },
    {
      id: 2,
      title: 'Nutrition Tips',
      description: 'Include more fruits and vegetables in your diet',
      image: 'https://images.unsplash.com/photo-1670164747721-d3500ef757a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      category: 'Nutrition',
      color: '#10B981',
    },
    {
      id: 3,
      title: 'Stay Active',
      description: '30 minutes of exercise keeps you healthy',
      image: 'https://images.unsplash.com/photo-1613637069737-2cce919a4ab7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      category: 'Fitness',
      color: '#F59E0B',
    },
  ]

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 mb-5">
        <Sparkles className="w-5 h-5 text-[#F59E0B]" />
        <h2 className="text-gray-900 font-semibold">Health Tips</h2>
      </div>

      <div className="space-y-4">
        {tips.map((tip) => (
          <div
            key={tip.id}
            className="group cursor-pointer rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all"
          >
            <div className="relative h-32 overflow-hidden">
              <ImageWithFallback
                src={tip.image}
                alt={tip.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <span
                className="absolute top-3 right-3 px-2 py-1 rounded-full text-xs text-white backdrop-blur-md font-medium"
                style={{ backgroundColor: `${tip.color}99` }}
              >
                {tip.category}
              </span>
            </div>
            <div className="p-4">
              <h3 className="text-sm text-gray-900 mb-1 font-medium">{tip.title}</h3>
              <p className="text-xs text-gray-600 mb-3">{tip.description}</p>
              <div className="flex items-center gap-1 text-xs font-medium" style={{ color: tip.color }}>
                <span>Read more</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <Link 
        href="/patient/health-tips"
        className="w-full mt-4 px-4 py-3 rounded-xl bg-gradient-to-r from-[#E6F0FF] to-[#A7D8FF] text-[#0047AB] hover:from-[#A7D8FF] hover:to-[#E6F0FF] transition-all text-sm font-medium block text-center"
      >
        Explore All Articles
      </Link>
    </div>
  )
}

