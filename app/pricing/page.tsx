import Link from 'next/link'
import Navigation from '../../components/Navigation'

export default function Pricing() {
  const surgeryTypes = [
    {
      name: "Knee Replacement",
      priceRange: "$15,000 - $25,000",
      averageSavings: "$8,000",
      duration: "1-2 hours",
      rating: 4.8,
      features: ["Minimally invasive options", "Physical therapy included", "1-year warranty"]
    },
    {
      name: "Hip Replacement",
      priceRange: "$18,000 - $28,000",
      averageSavings: "$12,000",
      duration: "2-3 hours",
      rating: 4.9,
      features: ["Advanced materials", "Rapid recovery protocol", "Lifetime follow-up"]
    },
    {
      name: "Gallbladder Removal",
      priceRange: "$8,000 - $12,000",
      averageSavings: "$4,000",
      duration: "1 hour",
      rating: 4.7,
      features: ["Laparoscopic surgery", "Same-day discharge", "Minimal scarring"]
    },
    {
      name: "Cataract Surgery",
      priceRange: "$3,000 - $5,000",
      averageSavings: "$2,000",
      duration: "30 minutes",
      rating: 4.9,
      features: ["Premium lens options", "Quick recovery", "Both eyes included"]
    },
    {
      name: "Hernia Repair",
      priceRange: "$5,000 - $8,000",
      averageSavings: "$3,000",
      duration: "1 hour",
      rating: 4.6,
      features: ["Mesh-free options", "Minimal downtime", "Low recurrence rate"]
    },
    {
      name: "Appendectomy",
      priceRange: "$6,000 - $10,000",
      averageSavings: "$4,000",
      duration: "1 hour",
      rating: 4.8,
      features: ["Emergency scheduling", "Laparoscopic approach", "Quick recovery"]
    }
  ]

  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Transparent <span className="text-blue-600">Surgery Pricing</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Compare surgery costs from verified surgeons and hospitals. No hidden fees, 
              no surprises - just transparent pricing that helps you make informed decisions.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Calculator */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white">
            <h2 className="text-2xl font-bold mb-6 text-center">Get Your Personalized Quote</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Surgery Type</label>
                <select className="w-full px-4 py-3 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-300 focus:outline-none">
                  <option>Select surgery type</option>
                  <option>Knee Replacement</option>
                  <option>Hip Replacement</option>
                  <option>Gallbladder Removal</option>
                  <option>Cataract Surgery</option>
                  <option>Hernia Repair</option>
                  <option>Appendectomy</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Location</label>
                <input
                  type="text"
                  placeholder="Enter your city"
                  className="w-full px-4 py-3 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-300 focus:outline-none"
                />
              </div>
              <div className="flex items-end">
                <button className="w-full bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                  Get Quote
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Surgery Pricing Grid */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Popular Surgery Types</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Compare prices and find the best surgeons for your procedure
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {surgeryTypes.map((surgery, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-shadow border border-gray-200">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-gray-900">{surgery.name}</h3>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="text-sm text-gray-600">{surgery.rating}</span>
                  </div>
                </div>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Price Range:</span>
                    <span className="font-semibold text-green-600">{surgery.priceRange}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Average Savings:</span>
                    <span className="font-semibold text-blue-600">{surgery.averageSavings}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Duration:</span>
                    <span className="text-gray-900">{surgery.duration}</span>
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">What's Included:</h4>
                  <ul className="space-y-1">
                    {surgery.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="text-sm text-gray-600 flex items-center">
                        <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors">
                  View Surgeons
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How Our Pricing Works</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Simple steps to find the best surgery prices and quality care
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Search & Compare</h3>
              <p className="text-gray-600">
                Enter your surgery type and location to see verified surgeons and hospitals with transparent pricing.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-green-600">2</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Review & Choose</h3>
              <p className="text-gray-600">
                Compare prices, read reviews, and check surgeon credentials to find the best match for your needs.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-purple-600">3</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Book & Save</h3>
              <p className="text-gray-600">
                Schedule your consultation and surgery with confidence, knowing exactly what you'll pay upfront.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Savings Calculator */}
      <section className="py-20 bg-gradient-to-r from-green-50 to-blue-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Calculate Your Potential Savings</h2>
          <p className="text-lg text-gray-600 mb-8">
            See how much you could save by choosing Rekuver for your surgery
          </p>
          
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Traditional Healthcare</h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Surgery Cost:</span>
                    <span className="font-semibold">$25,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Hidden Fees:</span>
                    <span className="font-semibold">$3,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Insurance Deductible:</span>
                    <span className="font-semibold">$5,000</span>
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Cost:</span>
                      <span className="text-red-600">$33,000</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">With Rekuver</h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Surgery Cost:</span>
                    <span className="font-semibold">$18,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">No Hidden Fees:</span>
                    <span className="font-semibold text-green-600">$0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Transparent Pricing:</span>
                    <span className="font-semibold text-green-600">Included</span>
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Cost:</span>
                      <span className="text-green-600">$18,000</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-8 p-6 bg-green-50 rounded-xl">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">You Save $15,000</div>
                <div className="text-gray-600">That's 45% less than traditional healthcare costs!</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Find Your Perfect Surgery Price?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
            Join thousands of patients who have saved money and found quality care through our transparent platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/surgeries"
              className="bg-white hover:bg-gray-100 text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Compare Surgery Prices
            </Link>
            <Link
              href="/signup"
              className="border-2 border-white text-white hover:bg-white hover:text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 transform hover:scale-105"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
