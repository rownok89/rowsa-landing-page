import React, { useState } from 'react';
import { Leaf, ShoppingBag, Menu, X, Lock } from 'lucide-react';
import { ContactSettings, ThemeSettings } from '../types';

interface HeaderProps {
  contact: ContactSettings;
  theme?: ThemeSettings;
  onNavigateAdmin: () => void;
  isAdmin: boolean;
}

export const Header: React.FC<HeaderProps> = ({ contact, theme, onNavigateAdmin, isAdmin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-theme-dark text-white border-b border-white/10 backdrop-blur-md shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3">
          {/* Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('home');
            }}
            className="flex items-center gap-2 sm:gap-2.5 group cursor-pointer min-w-0"
          >
            {theme?.logoUrl ? (
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 border-white/30 shadow-sm flex items-center justify-center bg-white shrink-0 aspect-square">
                <img src={theme.logoUrl} alt="Rowsa Organic Logo" className="w-full h-full object-contain p-0.5" />
              </div>
            ) : (
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-theme-primary/80 border border-white/20 flex items-center justify-center text-white shadow-sm shrink-0 aspect-square">
                <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
              </div>
            )}
            <div className="min-w-0">
              <span className="text-base sm:text-2xl font-bold tracking-tight text-white font-serif block leading-snug sm:leading-none">
                ROWSA ORGANIC SHOP
              </span>
              <span className="text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest text-amber-300 uppercase block font-sans mt-0.5 leading-normal">
                100% Pure & Natural Care
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
            <button
              onClick={() => scrollTo('home')}
              className="hover:text-emerald-300 transition-colors cursor-pointer"
            >
              হোম
            </button>
            <button
              onClick={() => scrollTo('products')}
              className="hover:text-emerald-300 transition-colors cursor-pointer"
            >
              প্রোডাক্টস
            </button>
            <button
              onClick={() => scrollTo('about')}
              className="hover:text-emerald-300 transition-colors cursor-pointer"
            >
              আমাদের কথা
            </button>
            <button
              onClick={() => scrollTo('testimonials')}
              className="hover:text-emerald-300 transition-colors cursor-pointer"
            >
              রিভিউ
            </button>
            <button
              onClick={() => scrollTo('contact')}
              className="hover:text-emerald-300 transition-colors cursor-pointer"
            >
              যোগাযোগ
            </button>
          </nav>

          {/* Action Buttons */}
          <div className="hidden sm:flex items-center space-x-3">
            <button
              onClick={onNavigateAdmin}
              className="p-2 text-emerald-300 hover:text-white hover:bg-emerald-800/50 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium"
              title="Admin Panel"
            >
              <Lock className="w-4 h-4" />
              <span>{isAdmin ? 'এডমিন ড্যাশবোর্ড' : 'এডমিন'}</span>
            </button>

            <button
              onClick={() => scrollTo('order-form')}
              className="bg-theme-accent bg-theme-accent-hover text-white font-bold px-5 py-2.5 rounded-full shadow-lg transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 text-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Order Now</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-1.5 sm:space-x-2 shrink-0 ml-1">
            <button
              onClick={() => scrollTo('order-form')}
              className="bg-theme-accent bg-theme-accent-hover text-white font-bold px-3 py-1.5 rounded-full shadow transition-all flex items-center gap-1 cursor-pointer text-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>অর্ডার</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-emerald-200 hover:text-white rounded-lg focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-emerald-900 border-b border-emerald-800 px-4 pt-2 pb-4 space-y-3">
          <button
            onClick={() => scrollTo('home')}
            className="block w-full text-left py-2 px-3 text-emerald-100 hover:bg-emerald-800 rounded-lg text-sm font-medium"
          >
            হোম
          </button>
          <button
            onClick={() => scrollTo('products')}
            className="block w-full text-left py-2 px-3 text-emerald-100 hover:bg-emerald-800 rounded-lg text-sm font-medium"
          >
            প্রোডাক্টস
          </button>
          <button
            onClick={() => scrollTo('about')}
            className="block w-full text-left py-2 px-3 text-emerald-100 hover:bg-emerald-800 rounded-lg text-sm font-medium"
          >
            আমাদের কথা
          </button>
          <button
            onClick={() => scrollTo('testimonials')}
            className="block w-full text-left py-2 px-3 text-emerald-100 hover:bg-emerald-800 rounded-lg text-sm font-medium"
          >
            রিভিউ
          </button>
          <button
            onClick={() => scrollTo('contact')}
            className="block w-full text-left py-2 px-3 text-emerald-100 hover:bg-emerald-800 rounded-lg text-sm font-medium"
          >
            যোগাযোগ
          </button>
          <div className="pt-2 border-t border-emerald-800 flex justify-between items-center">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateAdmin();
              }}
              className="flex items-center gap-1.5 text-emerald-300 text-xs py-2 px-3 bg-emerald-950/60 rounded-lg"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isAdmin ? 'এডমিন ড্যাশবোর্ড' : 'এডমিন লগইন'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
