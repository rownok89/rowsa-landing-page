import React from 'react';
import { WhyChooseUsItem } from '../types';
import { Leaf, Truck, ShieldCheck, Clock, Sparkles, HeartHandshake } from 'lucide-react';

interface WhyChooseUsProps {
  items: WhyChooseUsItem[];
}

export const WhyChooseUs: React.FC<WhyChooseUsProps> = ({ items }) => {
  const getIcon = (iconName: string) => {
    switch (iconName?.toLowerCase()) {
      case 'leaf':
        return <Leaf className="w-6 h-6 text-emerald-600" />;
      case 'truck':
        return <Truck className="w-6 h-6 text-emerald-600" />;
      case 'shieldcheck':
      case 'shield':
        return <ShieldCheck className="w-6 h-6 text-emerald-600" />;
      case 'clock':
        return <Clock className="w-6 h-6 text-emerald-600" />;
      default:
        return <Sparkles className="w-6 h-6 text-emerald-600" />;
    }
  };

  return (
    <section id="about" className="py-16 sm:py-24 bg-white text-emerald-950 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            <HeartHandshake className="w-3.5 h-3.5 text-emerald-600" />
            <span>কেন রৌসা অর্গানিক শপ?</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-emerald-950 tracking-tight">
            প্রাকৃতিক সুন্দর্য্য ও সুরক্ষায় আমাদের প্রতিশ্রুতি
          </h2>
          <p className="text-sm sm:text-base text-emerald-800/80">
            আমরা শুধু স্কিন কেয়ার প্রোডাক্ট বিক্রি করি না, প্রতিটি মানুষের প্রাকৃতিক সৌন্দর্যকে নিরাপদে ফুটিয়ে তুলতে খাঁটি ঘরোয়া ফর্মুলা পরিবেশন করি।
          </p>
        </div>

        {/* 4 Point Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {items.map((item, index) => (
            <div
              key={item.id || index}
              className="bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100/80 rounded-2xl p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 space-y-4 group"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-100/80 border border-emerald-200/60 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300 shadow-sm">
                <span className="group-hover:text-white transition-colors">
                  {getIcon(item.iconName)}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold font-serif text-emerald-950">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-emerald-800/80 leading-relaxed font-sans">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
