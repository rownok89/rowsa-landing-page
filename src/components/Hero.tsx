import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { HeroContent } from '../types';
import { Sparkles, ShoppingBag, ArrowDown, ShieldCheck, Truck, CheckCircle2 } from 'lucide-react';

interface HeroProps {
  hero: HeroContent;
  onSelectProductToOrder?: (productId: string) => void;
}

// 4x3 Grid (12 glass shards) for Glass Shatter Reveal
const SHARDS = Array.from({ length: 12 }, (_, i) => {
  const row = Math.floor(i / 4);
  const col = i % 4;
  return {
    id: i,
    row,
    col,
    // Deterministic scatter coordinates for realistic glass fragment convergence
    initX: (col < 2 ? -1 : 1) * (18 + (i * 7) % 25),
    initY: (row < 2 ? -1 : 1) * (20 + (i * 9) % 30),
    initRotate: ((i % 2 === 0 ? 1 : -1) * (12 + (i * 11) % 18)),
    initScale: 0.7 + (i % 4) * 0.08,
    delay: 0.1 + (row * 0.15) + (col * 0.08),
  };
});

export const Hero: React.FC<HeroProps> = ({ hero, onSelectProductToOrder }) => {
  const [shatterComplete, setShatterComplete] = useState(false);

  useEffect(() => {
    // Transition to unified clean image after shatter reveal animation finishes
    const timer = setTimeout(() => {
      setShatterComplete(true);
    }, 2400);
    return () => clearTimeout(timer);
  }, []);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const heroImgUrl = hero.heroImage || 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=1000';

  // Animation variants for left column text items (fade-in & slide-up)
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.14,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 28 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.75,
        ease: [0.215, 0.61, 0.355, 1], // Cubic bezier for fluid motion
      },
    },
  };

  return (
    <section id="home" className="relative overflow-hidden bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 text-white pt-12 pb-20 lg:pt-16 lg:pb-28">
      {/* Organic Background Patterns & Decorative Blurs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-10 w-96 h-96 bg-teal-500/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Heading, Subheading & CTAs (Animated Fade-In & Slide-Up) */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            {/* Top Organic Badge */}
            <motion.div variants={itemVariants} className="inline-block">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-800/60 border border-emerald-600/40 text-emerald-200 text-xs sm:text-sm font-medium shadow-inner backdrop-blur-sm">
                <Sparkles className="w-4 h-4 text-emerald-300 animate-pulse" />
                <span>১০০% প্রাকৃতিক ও কেমিক্যাল-মুক্ত উপাদান</span>
              </div>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              variants={itemVariants}
              className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-emerald-50 leading-tight font-serif"
            >
              {hero.heading}
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg text-emerald-100/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-sans"
            >
              {hero.subheading}
            </motion.p>

            {/* Trust highlights */}
            <motion.div
              variants={itemVariants}
              className="pt-2 pb-2 flex flex-wrap justify-center lg:justify-start gap-4 text-xs sm:text-sm text-emerald-200"
            >
              <div className="flex items-center gap-1.5 bg-emerald-900/50 px-3 py-1.5 rounded-md border border-emerald-800/60 backdrop-blur-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>নো হার্মফুল কেমিক্যাল</span>
              </div>
              <div className="flex items-center gap-1.5 bg-emerald-900/50 px-3 py-1.5 rounded-md border border-emerald-800/60 backdrop-blur-sm">
                <Truck className="w-4 h-4 text-emerald-400" />
                <span>ক্যাশ অন ডেলিভারি</span>
              </div>
              <div className="flex items-center gap-1.5 bg-emerald-900/50 px-3 py-1.5 rounded-md border border-emerald-800/60 backdrop-blur-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>ন্যাচারাল গ্যারান্টি</span>
              </div>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              variants={itemVariants}
              className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <button
                onClick={() => scrollTo('products')}
                className="w-full sm:w-auto bg-theme-primary bg-theme-primary-hover text-white font-bold px-8 py-4 rounded-full shadow-xl transition-all flex items-center justify-center gap-2 text-base cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>{hero.ctaText || 'Products দেখুন'}</span>
                <ArrowDown className="w-5 h-5" />
              </button>

              <button
                onClick={() => {
                  if (onSelectProductToOrder) {
                    onSelectProductToOrder('product-1');
                  } else {
                    scrollTo('order-form');
                  }
                }}
                className="w-full sm:w-auto bg-theme-accent bg-theme-accent-hover text-white font-bold px-8 py-4 rounded-full shadow-lg transition-all flex items-center justify-center gap-2 text-base cursor-pointer transform hover:-translate-y-0.5"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>এখনই অর্ডার করুন</span>
              </button>
            </motion.div>
          </motion.div>

          {/* Right Column: Hero Product Showcase with Glassmorphism Card Frame & Shatter Reveal */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md group">
              
              {/* Decorative Background Ambient Glow */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-emerald-400/30 via-teal-300/20 to-emerald-500/30 rounded-3xl blur-xl opacity-60 group-hover:opacity-100 transition duration-1000 group-hover:duration-300 pointer-events-none"></div>

              {/* Glassmorphism Card/Frame Container (Frosted Glass Panel with Faint White Border & Soft Shadow) */}
              <div className="relative bg-white/10 border border-white/25 rounded-3xl p-4 sm:p-6 shadow-[0_16px_40px_-10px_rgba(0,0,0,0.5)] overflow-hidden backdrop-blur-xl transition-all duration-500 hover:border-white/40">
                
                {/* Subtle Glass Card Inner Specular Highlight */}
                <div className="absolute -top-24 -left-24 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>

                {/* Floating Badge */}
                <div className="absolute top-6 left-6 z-20 bg-amber-500 text-amber-950 text-xs font-extrabold px-3.5 py-1.5 rounded-full shadow-md uppercase tracking-wider">
                  ★ ফ্ল্যাগশিপ প্রোডাক্ট
                </div>

                {/* Hero Image Container with Glass Shatter Reveal & Mouse Hover Glass Shine */}
                <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-emerald-950/80 mb-4 border border-white/20 shadow-inner group/img">
                  
                  {/* GLASS SHATTER REVEAL ANIMATION OR UNIFIED IMAGE */}
                  {!shatterComplete ? (
                    <div className="relative w-full h-full grid grid-cols-4 grid-rows-3 overflow-hidden bg-emerald-950">
                      {SHARDS.map((shard) => (
                        <motion.div
                          key={shard.id}
                          initial={{
                            x: shard.initX,
                            y: shard.initY,
                            rotate: shard.initRotate,
                            scale: shard.initScale,
                            opacity: 0,
                            borderColor: 'rgba(255, 255, 255, 0.6)',
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                          }}
                          animate={{
                            x: 0,
                            y: 0,
                            rotate: 0,
                            scale: 1,
                            opacity: 1,
                            borderColor: 'rgba(255, 255, 255, 0)',
                            backgroundColor: 'rgba(255, 255, 255, 0)',
                          }}
                          transition={{
                            duration: 1.8,
                            delay: shard.delay,
                            ease: [0.16, 1, 0.3, 1], // High performance smooth snapping
                          }}
                          className="relative overflow-hidden border backdrop-blur-[2px]"
                          style={{
                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                          }}
                        >
                          {/* Inner cropped image slice corresponding to matrix tile */}
                          <div
                            className="absolute"
                            style={{
                              width: '400%',
                              height: '300%',
                              left: `-${shard.col * 100}%`,
                              top: `-${shard.row * 100}%`,
                            }}
                          >
                            <img
                              src={heroImgUrl}
                              alt="Rowsa Organic Eye Pack Showcase"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="relative w-full h-full overflow-hidden">
                      <img
                        src={heroImgUrl}
                        alt="Rowsa Organic Eye Pack Showcase"
                        className="w-full h-full object-cover transform group-hover/img:scale-105 transition-transform duration-700"
                      />
                    </div>
                  )}

                  {/* Dark Gradient Overlay & Caption */}
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent pointer-events-none"></div>
                  <div className="absolute bottom-3 left-3 right-3 text-white text-xs font-medium bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 z-10">
                    রৌসা অর্গানিক আই প্যাক (Rowsa Eye Pack)
                  </div>

                  {/* HOVER GLASS SHINE / REFLECTION LIGHT BEAM EFFECT */}
                  <div className="absolute inset-0 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 pointer-events-none z-10 overflow-hidden">
                    <div className="absolute -top-10 -bottom-10 -left-full w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent -skew-x-25 transform group-hover/img:translate-x-[350%] transition-transform duration-1000 ease-in-out"></div>
                  </div>

                </div>

                {/* Card Information */}
                <div className="space-y-2 text-emerald-100">
                  <h3 className="text-xl font-bold font-serif text-white">
                    রৌসা অর্গানিক হারবাল আই প্যাক
                  </h3>
                  <p className="text-xs text-emerald-200/80 line-clamp-2">
                    চোখের নিচের কালো দাগ, ক্লান্তি ও ফোলা ভাব স্থায়ীভাবে দূর করার সেরা প্রাকৃতিক সমাধান।
                  </p>

                  <div className="pt-2 flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-black text-emerald-300">৳৪৯০</span>
                      <span className="ml-2 text-xs text-emerald-400/60 line-through">৳৬৫০</span>
                    </div>

                    <button
                      onClick={() => {
                        if (onSelectProductToOrder) {
                          onSelectProductToOrder('product-1');
                        } else {
                          scrollTo('order-form');
                        }
                      }}
                      className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 text-xs font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 shadow cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>অর্ডার করুন</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

