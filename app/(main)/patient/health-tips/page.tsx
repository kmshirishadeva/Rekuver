'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/useSupabaseAuth'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import { Sparkles, Heart, Activity, Apple, Moon, Brain, TrendingUp, BookOpen, Clock } from 'lucide-react'
import { ImageWithFallback } from '../components/ImageWithFallback'

export default function HealthTipsPage() {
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

  const categories = [
    { name: 'All Articles', count: 48, icon: BookOpen, color: '#0047AB' },
    { name: 'Nutrition', count: 12, icon: Apple, color: '#10B981' },
    { name: 'Fitness', count: 15, icon: Activity, color: '#F59E0B' },
    { name: 'Mental Health', count: 10, icon: Brain, color: '#8B5CF6' },
    { name: 'Sleep', count: 8, icon: Moon, color: '#0047AB' },
    { name: 'Wellness', count: 3, icon: Heart, color: '#EF4444' },
  ]

  const featuredArticles = [
    {
      id: 1,
      title: '10 Simple Exercises for Daily Wellness',
      excerpt: 'Discover easy exercises you can do at home to maintain your health and fitness.',
      image: 'https://images.unsplash.com/photo-1634788699201-77bbb9428ab6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      category: 'Fitness',
      readTime: '5 min read',
      author: 'Dr. Sarah Mitchell',
      date: 'Nov 1, 2025',
      color: '#F59E0B',
    },
    {
      id: 2,
      title: 'The Importance of Quality Sleep for Your Health',
      excerpt: 'Learn how proper sleep can dramatically improve your overall health and well-being.',
      image: 'https://images.unsplash.com/photo-1631312113225-7236135d70ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      category: 'Sleep',
      readTime: '7 min read',
      author: 'Dr. Michael Chen',
      date: 'Oct 30, 2025',
      color: '#0047AB',
    },
    {
      id: 3,
      title: 'Hydration: The Key to Better Health',
      excerpt: 'Understanding how staying hydrated impacts your body and mind throughout the day.',
      image: 'https://images.unsplash.com/photo-1572334029868-7d0eec63a040?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      category: 'Wellness',
      readTime: '4 min read',
      author: 'Dr. Priya Sharma',
      date: 'Oct 28, 2025',
      color: '#06B6D4',
    },
  ]

  const articles = [
    {
      title: 'Mindfulness Meditation for Stress Relief',
      category: 'Mental Health',
      readTime: '6 min',
      image: 'https://images.unsplash.com/photo-1674505520294-640e2382f525?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      color: '#8B5CF6',
    },
    {
      title: 'Balanced Diet: What You Need to Know',
      category: 'Nutrition',
      readTime: '8 min',
      image: 'https://images.unsplash.com/photo-1670164747721-d3500ef757a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      color: '#10B981',
    },
    {
      title: 'Morning Yoga Routines for Beginners',
      category: 'Fitness',
      readTime: '5 min',
      image: 'https://images.unsplash.com/photo-1592895792095-85fa785192a9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      color: '#F59E0B',
    },
    {
      title: 'Understanding Your Heart Health Numbers',
      category: 'Wellness',
      readTime: '7 min',
      image: 'https://images.unsplash.com/photo-1613637069737-2cce919a4ab7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      color: '#EF4444',
    },
    {
      title: 'Better Sleep Habits for Better Health',
      category: 'Sleep',
      readTime: '6 min',
      image: 'https://images.unsplash.com/photo-1631312113225-7236135d70ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      color: '#0047AB',
    },
    {
      title: 'Superfoods to Boost Your Immunity',
      category: 'Nutrition',
      readTime: '5 min',
      image: 'https://images.unsplash.com/photo-1670164747721-d3500ef757a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
      color: '#10B981',
    },
  ]

  return (
    <DashboardLayout role="patient">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-6 h-6 text-[#F59E0B]" />
            <h1 className="text-gray-900 font-bold text-2xl">Health Tips & Articles</h1>
          </div>
          <p className="text-gray-600">Expert advice and insights for a healthier lifestyle</p>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
          {categories.map((category, index) => (
            <button
              key={index}
              className="p-4 rounded-2xl bg-white border border-gray-100 hover:shadow-lg transition-all text-center group"
            >
              <div
                className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform"
                style={{ backgroundColor: `${category.color}15` }}
              >
                <category.icon className="w-6 h-6" style={{ color: category.color }} />
              </div>
              <p className="text-sm text-gray-900 mb-1 font-medium">{category.name}</p>
              <p className="text-xs text-gray-500">{category.count} articles</p>
            </button>
          ))}
        </div>

        {/* Featured Articles */}
        <div className="mb-8">
          <h2 className="text-gray-900 mb-4 font-semibold text-xl">Featured Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredArticles.map((article) => (
              <div
                key={article.id}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group cursor-pointer"
              >
                <div className="relative h-48 overflow-hidden">
                  <ImageWithFallback
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <span
                    className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs text-white backdrop-blur-md font-medium"
                    style={{ backgroundColor: `${article.color}99` }}
                  >
                    {article.category}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-gray-900 mb-2 group-hover:text-[#0047AB] transition-colors font-semibold">
                    {article.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{article.excerpt}</p>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      <span>{article.readTime}</span>
                    </div>
                    <span>{article.date}</span>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-xs text-gray-600">By {article.author}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* All Articles Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900 font-semibold text-xl">All Articles</h2>
            <button className="text-sm text-[#0047AB] hover:underline font-medium">View All</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all group cursor-pointer"
              >
                <div className="relative h-40 overflow-hidden">
                  <ImageWithFallback
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{ backgroundColor: `${article.color}15`, color: article.color }}
                    >
                      {article.category}
                    </span>
                    <span className="text-xs text-gray-500">• {article.readTime}</span>
                  </div>
                  <h3 className="text-sm text-gray-900 group-hover:text-[#0047AB] transition-colors font-medium">
                    {article.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter Subscription */}
        <div className="mt-8 bg-gradient-to-br from-[#0047AB] to-[#0066FF] rounded-3xl p-8 text-white">
          <div className="max-w-2xl mx-auto text-center">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 text-white" />
            <h2 className="text-white mb-2 font-semibold text-xl">Stay Updated with Health Tips</h2>
            <p className="text-white/80 mb-6">
              Subscribe to our newsletter and receive weekly health tips, wellness advice, and expert insights.
            </p>
            <div className="flex gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <button className="px-6 py-3 bg-white text-[#0047AB] rounded-xl hover:bg-white/90 transition-colors font-medium">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

