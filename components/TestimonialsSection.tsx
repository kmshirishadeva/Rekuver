'use client';

import { useEffect, useRef, useState } from 'react';

export default function TestimonialsSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Auto-play carousel
  useEffect(() => {
    if (isAutoPlaying && isVisible) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
      }, 4000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAutoPlaying, isVisible]);

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  // Add more testimonials here - the layout will automatically adjust
  const testimonials = [
    {
      name: "Michael Chen",
      location: "San Francisco, CA",
      treatment: "Cataract Surgery",
      rating: 5,
      quote: "The transparency in pricing was incredible. I could see exactly what each hospital charged and why. The doctor I chose was fantastic, and the surgery was successful.",
      savings: "$3,200"
    },
    {
      name: "Maria Rodriguez",
      location: "Phoenix, AZ",
      treatment: "Gallbladder Removal",
      rating: 5,
      quote: "As a single mother, I was worried about the cost. Rekuver not only helped me find affordable options but also verified that the quality was top-notch. Thank you!",
      savings: "$8,500"
    },
    {
      name: "David Wilson",
      location: "Denver, CO",
      treatment: "Hip Replacement",
      rating: 5,
      quote: "The detailed reviews and ratings gave me confidence in my choice. The booking process was seamless, and the follow-up care has been excellent.",
      savings: "$12,300"
    },
    {
      name: "Sarah Johnson",
      location: "Austin, TX",
      treatment: "Heart Surgery",
      rating: 5,
      quote: "Rekuver helped me find an excellent cardiologist and saved me thousands on my heart surgery. The process was transparent and stress-free.",
      savings: "$15,000"
    },
    {
      name: "Jennifer Lee",
      location: "Seattle, WA",
      treatment: "Knee Replacement",
      rating: 5,
      quote: "The cost comparison feature saved me over $10,000! I found a highly-rated surgeon at a fraction of the cost I was quoted elsewhere.",
      savings: "$10,200"
    },
    {
      name: "Robert Martinez",
      location: "Miami, FL",
      treatment: "Spine Surgery",
      rating: 5,
      quote: "After months of research, Rekuver helped me find the perfect surgeon. The platform's verification process gave me complete confidence in my choice.",
      savings: "$18,500"
    },
    {
      name: "Lisa Thompson",
      location: "Chicago, IL",
      treatment: "Breast Surgery",
      rating: 5,
      quote: "The cost transparency was amazing. I saved over $20,000 compared to what I was quoted at other hospitals. The quality of care was exceptional.",
      savings: "$20,000"
    },
    {
      name: "James Anderson",
      location: "Portland, OR",
      treatment: "Shoulder Surgery",
      rating: 5,
      quote: "Rekuver made finding the right surgeon so easy. The reviews and ratings helped me make an informed decision, and I couldn't be happier with the results.",
      savings: "$7,800"
    }
  ];

  return (
    <section 
      ref={sectionRef}
      className={`py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 to-indigo-100 transition-all duration-1000 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            What Our <span className="text-blue-600">Patients</span> Say
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Real stories from real patients who saved money and got quality care through Rekuver.
          </p>
        </div>

        {/* Desktop Grid - 3 columns */}
        <div className="hidden lg:grid grid-cols-3 gap-8">
          {testimonials.slice(0, 3).map((testimonial, index) => (
            <div 
              key={index} 
              className={`group bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-2xl hover:border-blue-200 transition-all duration-300 ${
                isVisible ? 'animate-fade-in-up' : 'opacity-0'
              }`}
              style={{ 
                animationDelay: `${index * 200}ms`,
                animationFillMode: 'both'
              }}
            >
              {/* Big Blue Quote Icon */}
              <div className="text-6xl text-blue-500 mb-4 font-serif">"</div>
              
              {/* Stars */}
              <div className="flex text-yellow-400 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <svg key={i} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.783.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                ))}
              </div>

              {/* Quote with quotation marks */}
              <blockquote className="text-lg text-gray-700 mb-6 leading-relaxed">
                "{testimonial.quote}"
              </blockquote>

              {/* Savings Badge */}
              <div className="inline-block bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-semibold mb-6">
                Saved {testimonial.savings}
              </div>

              {/* Patient Info */}
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{testimonial.name}</h3>
                  <p className="text-sm text-gray-600">{testimonial.treatment}</p>
                  <p className="text-sm text-gray-500">{testimonial.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile/Tablet Carousel */}
        <div className="lg:hidden relative">
          <div className="overflow-hidden rounded-2xl">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {testimonials.map((testimonial, index) => (
                <div key={index} className="w-full flex-shrink-0 px-4">
                  <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-2xl hover:border-blue-200 transition-all duration-300">
                    {/* Big Blue Quote Icon */}
                    <div className="text-6xl text-blue-500 mb-4 font-serif">"</div>
                    
                    {/* Stars */}
                    <div className="flex text-yellow-400 mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <svg key={i} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.783.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                        </svg>
                      ))}
                    </div>

                    {/* Quote with quotation marks */}
                    <blockquote className="text-lg text-gray-700 mb-6 leading-relaxed">
                      "{testimonial.quote}"
                    </blockquote>

                    {/* Savings Badge */}
                    <div className="inline-block bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-semibold mb-6">
                      Saved {testimonial.savings}
                    </div>

                    {/* Patient Info */}
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{testimonial.name}</h3>
                        <p className="text-sm text-gray-600">{testimonial.treatment}</p>
                        <p className="text-sm text-gray-500">{testimonial.location}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons - Mobile Only */}
          <button
            onClick={prevTestimonial}
            onMouseEnter={() => setIsAutoPlaying(false)}
            onMouseLeave={() => setIsAutoPlaying(true)}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 text-gray-600 hover:text-blue-600"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={nextTestimonial}
            onMouseEnter={() => setIsAutoPlaying(false)}
            onMouseLeave={() => setIsAutoPlaying(true)}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 text-gray-600 hover:text-blue-600"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Dots Indicator - Mobile Only */}
        <div className="lg:hidden flex justify-center mt-8 space-x-2">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? 'bg-blue-600 scale-125' 
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
