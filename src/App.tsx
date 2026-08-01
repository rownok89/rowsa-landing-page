import React, { useState, useEffect } from 'react';
import { SiteData, Product } from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductsSection } from './components/ProductsSection';
import { WhyChooseUs } from './components/WhyChooseUs';
import { Testimonials } from './components/Testimonials';
import { OrderFormSection } from './components/OrderFormSection';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { SoothingMusicPlayer } from './components/SoothingMusicPlayer';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [siteData, setSiteData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [customOrderDetails, setCustomOrderDetails] = useState<{
    customProductName?: string;
    customProductPrice?: number;
  } | null>(null);
  const [isAdminView, setIsAdminView] = useState<boolean>(false);

  // Sync with window location path/hash
  useEffect(() => {
    const handleLocationChange = () => {
      if (window.location.pathname.startsWith('/admin') || window.location.search.includes('admin=true')) {
        setIsAdminView(true);
      } else {
        setIsAdminView(false);
      }
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const fetchSiteData = async () => {
    try {
      const res = await fetch('/api/data');
      if (res.ok) {
        const data: SiteData = await res.json();
        setSiteData(data);
        if (data.products && data.products.length > 0 && !selectedProductId) {
          setSelectedProductId(data.products[0].id);
        }
      }
    } catch (e) {
      console.error('Failed to load site data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSiteData();
  }, []);

  useEffect(() => {
    if (siteData?.theme) {
      const root = document.documentElement;
      const { primaryColor, primaryDark, accentColor, lightBg } = siteData.theme;
      if (primaryColor) {
        root.style.setProperty('--theme-primary', primaryColor);
        // calculate slightly darker hover color
        let num = parseInt(primaryColor.replace('#', ''), 16);
        if (!isNaN(num)) {
          let r = Math.max(0, (num >> 16) - 25);
          let g = Math.max(0, ((num >> 8) & 0x00FF) - 25);
          let b = Math.max(0, (num & 0x0000FF) - 25);
          root.style.setProperty('--theme-primary-hover', `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`);
        }
      }
      if (primaryDark) {
        root.style.setProperty('--theme-dark', primaryDark);
      }
      if (accentColor) {
        root.style.setProperty('--theme-accent', accentColor);
        let num = parseInt(accentColor.replace('#', ''), 16);
        if (!isNaN(num)) {
          let r = Math.max(0, (num >> 16) - 25);
          let g = Math.max(0, ((num >> 8) & 0x00FF) - 25);
          let b = Math.max(0, (num & 0x0000FF) - 25);
          root.style.setProperty('--theme-accent-hover', `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`);
        }
      }
      if (lightBg) {
        root.style.setProperty('--theme-light', lightBg);
      }
    }
  }, [siteData?.theme]);

  const handleSelectProductAndOrder = (productId: string, customName?: string, customPrice?: number) => {
    setSelectedProductId(productId);
    if (customName && customPrice !== undefined) {
      setCustomOrderDetails({
        customProductName: customName,
        customProductPrice: customPrice,
      });
    } else {
      setCustomOrderDetails(null);
    }
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
      orderForm.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdminView(true);
  };

  const navigateToStore = () => {
    window.history.pushState({}, '', '/');
    setIsAdminView(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-emerald-950 flex flex-col items-center justify-center text-white space-y-3">
        <Loader2 className="w-10 h-10 text-emerald-400 animate-spin" />
        <p className="text-sm font-serif tracking-wider text-emerald-200">
          Rowsa Organic Shop লোড হচ্ছে...
        </p>
      </div>
    );
  }

  if (isAdminView) {
    return (
      <AdminPanel
        onBackToStore={navigateToStore}
        onRefreshData={fetchSiteData}
      />
    );
  }

  // Render Landing Page
  const products = siteData?.products || [];
  const hero = siteData?.hero || {
    heading: '১০০% অর্গানিক ও কেমিক্যাল-মুক্ত প্রাকৃতিক রূপচর্চার বিশ্বস্ত ঠিকানা',
    subheading: 'রৌসা অর্গানিক শপ',
    ctaText: 'Products দেখুন',
    heroImage: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=1000',
  };
  const whyChooseUs = siteData?.whyChooseUs || [];
  const testimonials = siteData?.testimonials || [];
  const contact = siteData?.contact || {
    phone: '01700-000000',
    email: 'rowsaorganic@gmail.com',
    whatsapp: '8801700000000',
    address: 'মিরপুর ১০, ঢাকা, বাংলাদেশ',
    facebook: '',
    instagram: '',
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-amber-400 selection:text-slate-900">
      
      {/* 1. HEADER / NAVBAR */}
      <Header
        contact={contact}
        theme={siteData?.theme}
        onNavigateAdmin={navigateToAdmin}
        isAdmin={false}
      />

      {/* 2. HERO SECTION */}
      <Hero
        hero={hero}
        onSelectProductToOrder={handleSelectProductAndOrder}
      />

      {/* 3. PRODUCTS SECTION */}
      <ProductsSection
        products={products}
        onSelectProduct={handleSelectProductAndOrder}
        selectedProductId={selectedProductId}
      />

      {/* 4. WHY CHOOSE US / ABOUT SECTION */}
      <WhyChooseUs items={whyChooseUs} />

      {/* 5. TESTIMONIALS / REVIEWS SECTION */}
      <Testimonials testimonials={testimonials} />

      {/* 6. ORDER FORM SECTION */}
      <OrderFormSection
        products={products}
        selectedProductId={selectedProductId}
        onSelectProduct={(id) => handleSelectProductAndOrder(id)}
        customOrderDetails={customOrderDetails}
        whatsappNumber={contact.whatsapp}
      />

      {/* 7. FOOTER */}
      <Footer
        contact={contact}
        theme={siteData?.theme}
        onNavigateAdmin={navigateToAdmin}
      />

      {/* 8. SOOTHING RELAXING BACKGROUND MUSIC PLAYER */}
      <SoothingMusicPlayer musicSettings={siteData?.music} />

    </div>
  );
}
