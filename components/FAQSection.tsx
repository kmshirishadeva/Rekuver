'use client';

import { useEffect, useRef, useState } from 'react';

export default function FAQSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [openItems, setOpenItems] = useState<number[]>([]);
  const sectionRef = useRef<HTMLElement>(null);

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

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(item => item !== index)
        : [...prev, index]
    );
  };

  const faqs = [
    {
      question: "How does Rekuver work?",
      answer: "Rekuver helps you compare healthcare providers, view transparent pricing, and book appointments with verified doctors and hospitals. Simply search for your procedure, compare options, and book with confidence."
    },
    {
      question: "Are all providers verified?",
      answer: "Yes, all doctors and hospitals on our platform are thoroughly vetted and board-certified. We verify credentials, licenses, and quality ratings before adding them to our network."
    },
    {
      question: "Is pricing really transparent?",
      answer: "Absolutely. We show you the exact cost upfront with no hidden fees. You'll see the total price including all services before you book your appointment."
    },
    {
      question: "Can I book appointments directly?",
      answer: "Yes, you can book appointments directly through our platform. We'll confirm your appointment and send you all the details you need."
    }
  ];

  return (
    <section 
      ref={sectionRef}
      className={`py-20 px-4 sm:px-6 lg:px-8 healthcare-gradient transition-all duration-1000 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Frequently Asked <span className="text-blue-600">Questions</span>
          </h2>
          <p className="text-xl text-gray-600">
            Everything you need to know about Rekuver
          </p>
        </div>

        <div className={`transition-all duration-1000 delay-300 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div 
                key={index} 
                className={`bg-white rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${
                  isVisible ? 'animate-fade-in-up' : 'opacity-0'
                }`}
                style={{ 
                  animationDelay: `${index * 200}ms`,
                  animationFillMode: 'both'
                }}
              >
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full px-6 py-4 text-left hover:no-underline group flex items-center justify-between"
                >
                  <span className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                    {faq.question}
                  </span>
                  <svg 
                    className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${
                      openItems.includes(index) ? 'rotate-180' : ''
                    }`}
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div className={`overflow-hidden transition-all duration-300 ${
                  openItems.includes(index) ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}>
                  <div className="px-6 pb-4">
                    <p className="text-gray-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
