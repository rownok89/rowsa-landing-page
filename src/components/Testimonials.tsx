import React from 'react';
import { Testimonial } from '../types';
import { Star, MessageSquareQuote } from 'lucide-react';

interface TestimonialsProps {
  testimonials: Testimonial[];
}

export const Testimonials: React.FC<TestimonialsProps> = ({ testimonials }) => {
  return (
    <section id="testimonials" className="py-16 sm:py-24 bg-emerald-900 text-emerald-50 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-emerald-700/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-800/80 border border-emerald-600/50 text-emerald-200 text-xs font-bold uppercase tracking-wider">
            <MessageSquareQuote className="w-3.5 h-3.5 text-emerald-300" />
            <span>গ্রাহকদের অনুভূতি</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-white tracking-tight">
            কাস্টমাররা কী বলছেন আমাদের প্রোডাক্ট সম্পর্কে
          </h2>
          <p className="text-sm sm:text-base text-emerald-200/80">
            আমাদের প্রিয় গ্রাহকদের রিভিউ এবং আসল অভিজ্ঞতা, যা আমাদের কাজের সেরা প্রেরণা।
          </p>
        </div>

        {/* Reviews Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="bg-emerald-950/80 border border-emerald-800/80 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-emerald-600/60 transition-colors"
            >
              <div className="space-y-3">
                {/* Star Rating */}
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${
                        idx < (t.rating || 5)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-emerald-800'
                      }`}
                    />
                  ))}
                </div>

                {/* Review Content */}
                <p className="text-sm text-emerald-100/90 leading-relaxed italic font-sans">
                  "{t.text}"
                </p>
              </div>

              {/* Author Info */}
              <div className="pt-4 border-t border-emerald-800/60 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-700/60 border border-emerald-500/40 flex items-center justify-center text-emerald-200 font-bold font-serif text-sm">
                  {t.name.slice(0, 1)}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white font-serif">{t.name}</h4>
                  <span className="text-xs text-emerald-300/70">{t.location}</span>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
