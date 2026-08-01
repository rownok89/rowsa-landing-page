import React from 'react';
import { ContactSettings, ThemeSettings } from '../types';
import { Leaf, Phone, Mail, MapPin, Facebook, Instagram, ShieldCheck } from 'lucide-react';

interface FooterProps {
  contact: ContactSettings;
  theme?: ThemeSettings;
  onNavigateAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ contact, theme, onNavigateAdmin }) => {
  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer id="contact" className="bg-theme-dark text-white border-t border-white/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          
          {/* Column 1: Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              {theme?.logoUrl ? (
                <div className="w-10 h-10 rounded-full overflow-hidden border border-white/30 bg-white shrink-0">
                  <img src={theme.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-full bg-theme-primary/80 border border-white/20 flex items-center justify-center text-white shrink-0">
                  <Leaf className="w-5 h-5 text-amber-300" />
                </div>
              )}
              <span className="text-xl font-bold tracking-tight text-white font-serif">
                ROWSA ORGANIC SHOP
              </span>
            </div>

            <p className="text-xs sm:text-sm text-emerald-300/80 leading-relaxed font-sans">
              রৌসা অর্গানিক শপ — সম্পূর্ণ প্রাকৃতিক ও ক্ষতিকারক কেমিক্যালমুক্ত আয়ুর্বেদিক উপাদান দিয়ে তৈরি ত্বকের যত্নের সেরা ব্র্যান্ড। সারা বাংলাদেশে হোম ডেলিভারি।
            </p>

            <div className="flex items-center space-x-3 pt-2">
              {contact.facebook && (
                <a
                  href={contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-emerald-900 hover:bg-emerald-800 border border-emerald-700/80 flex items-center justify-center text-emerald-300 hover:text-white transition-colors"
                  aria-label="Facebook Page"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {contact.instagram && (
                <a
                  href={contact.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-emerald-900 hover:bg-emerald-800 border border-emerald-700/80 flex items-center justify-center text-emerald-300 hover:text-white transition-colors"
                  aria-label="Instagram Profile"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white font-serif">
              কুইক লিঙ্ক
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button onClick={() => scrollTo('home')} className="hover:text-emerald-400 transition-colors">
                  হোম
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('products')} className="hover:text-emerald-400 transition-colors">
                  সকল অর্গানিক প্রোডাক্টস
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('about')} className="hover:text-emerald-400 transition-colors">
                  কেন আমরা সেরা
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('testimonials')} className="hover:text-emerald-400 transition-colors">
                  কাস্টমার রিভিউ
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('order-form')} className="hover:text-emerald-400 transition-colors">
                  ক্যাশ অন ডেলিভারি অর্ডার
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white font-serif">
              যোগাযোগ
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-emerald-300/90">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{contact.phone || '01700-000000'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{contact.email || 'rowsaorganic@gmail.com'}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{contact.address || 'মিরপুর ১০, ঢাকা, বাংলাদেশ'}</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Guarantees */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white font-serif">
              ডেলিভারি ও ক্যাশ অন ডেলিভারি
            </h4>
            <p className="text-xs text-emerald-300/80 leading-relaxed">
              পণ্য হাতে পেয়ে দেখে নেওয়ার পর মূল্য পরিশোধের সুবিধা। ঢাকা শহরে ২৪-৪৮ ঘন্টার মধ্যে এবং ঢাকার বাইরে ২-৩ কার্যদিবসে ডেলিভারি।
            </p>
            <div className="pt-2">
              <button
                onClick={onNavigateAdmin}
                className="text-xs text-emerald-400 hover:text-emerald-300 underline font-medium"
              >
                এডমিন প্যানেল প্রবেশ করুন
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 text-center text-xs text-emerald-400/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} ROWSA ORGANIC SHOP. All rights reserved.</p>
          <p className="text-[11px]">Designed for Organic Beauty Care in Bangladesh</p>
        </div>

      </div>
    </footer>
  );
};
