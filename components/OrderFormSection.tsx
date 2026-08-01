import React, { useState, useEffect } from 'react';
import { Product, PlaceOrderPayload, Order } from '../types';
import {
  ShoppingBag,
  User,
  Phone,
  MapPin,
  CheckCircle2,
  Truck,
  MessageSquare,
  Sparkles,
  AlertCircle,
  X,
  ChevronRight,
  Home,
  ArrowLeft,
} from 'lucide-react';

interface OrderFormSectionProps {
  products: Product[];
  selectedProductId: string;
  onSelectProduct: (id: string) => void;
  customOrderDetails?: {
    customProductName?: string;
    customProductPrice?: number;
  } | null;
  whatsappNumber: string;
}

export const OrderFormSection: React.FC<OrderFormSectionProps> = ({
  products,
  selectedProductId,
  onSelectProduct,
  customOrderDetails,
  whatsappNumber,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('ঢাকা');
  const [thana, setThana] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [deliveryArea, setDeliveryArea] = useState<'rangpur' | 'inside_dhaka' | 'outside_dhaka'>('inside_dhaka');
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Selected product logic
  const activeProduct = products.find((p) => p.id === selectedProductId) || products[0];

  const effectiveProductName = customOrderDetails?.customProductName || activeProduct?.name;
  const effectiveProductPrice = customOrderDetails?.customProductPrice !== undefined
    ? customOrderDetails.customProductPrice
    : (activeProduct?.price || 0);

  useEffect(() => {
    if (!selectedProductId && products.length > 0) {
      onSelectProduct(products[0].id);
    }
  }, [products, selectedProductId]);

  // Auto-detect delivery fee from district input
  useEffect(() => {
    const distLower = district.trim().toLowerCase();
    if (distLower.includes('রংপুর') || distLower.includes('rangpur')) {
      setDeliveryArea('rangpur');
    } else if (distLower.includes('ঢাকা') || distLower.includes('dhaka')) {
      setDeliveryArea('inside_dhaka');
    } else if (distLower.length >= 2 && !distLower.includes('ঢাকা') && !distLower.includes('রংপুর')) {
      setDeliveryArea('outside_dhaka');
    }
  }, [district]);

  // Handle Modal keyboard & browser back button popstate
  useEffect(() => {
    if (completedOrder) {
      window.history.pushState({ modalOpen: true }, '');
      const handlePopState = () => {
        setCompletedOrder(null);
      };
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setCompletedOrder(null);
        }
      };
      window.addEventListener('popstate', handlePopState);
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('popstate', handlePopState);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [completedOrder]);

  const handleGoHome = () => {
    setCompletedOrder(null);
    const productsEl = document.getElementById('products') || document.getElementById('home');
    if (productsEl) {
      productsEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const deliveryFee = deliveryArea === 'rangpur' ? 80 : deliveryArea === 'inside_dhaka' ? 120 : 150;
  const productTotal = effectiveProductPrice * quantity;
  const grandTotal = productTotal + deliveryFee;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!customerName.trim()) {
      setErrorMessage('অনুগ্ৰহ করে আপনার নাম লিখুন।');
      return;
    }
    if (!phone.trim() || phone.trim().length < 11) {
      setErrorMessage('অনুগ্ৰহ করে একটি সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন (যেমন: 017xxxxxxxx)।');
      return;
    }
    if (!fullAddress.trim()) {
      setErrorMessage('অনুগ্ৰহ করে আপনার সম্পূর্ণ ঠিকানা লিখুন।');
      return;
    }
    if (!activeProduct) {
      setErrorMessage('একটি প্রোডাক্ট নির্বাচন করুন।');
      return;
    }

    setLoading(true);

    const payload: PlaceOrderPayload = {
      customerName: customerName.trim(),
      phone: phone.trim(),
      district: district.trim(),
      thana: thana.trim(),
      fullAddress: fullAddress.trim(),
      deliveryArea,
      productId: activeProduct.id,
      quantity,
      customProductName: customOrderDetails?.customProductName,
      customProductPrice: customOrderDetails?.customProductPrice,
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'অর্ডার প্রসেস করতে ব্যর্থ হয়েছে।');
      }

      setCompletedOrder(data.order);

      // Reset Form fields
      setCustomerName('');
      setPhone('');
      setThana('');
      setFullAddress('');
      setQuantity(1);
    } catch (err: any) {
      setErrorMessage(err.message || 'নেটওয়ার্ক এরর। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="order-form" className="py-16 sm:py-24 bg-emerald-950 text-white relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-800/80 border border-emerald-600/50 text-emerald-200 text-xs font-bold uppercase tracking-wider">
            <Truck className="w-3.5 h-3.5 text-emerald-300" />
            <span>ক্যাশ অন ডেলিভারি ফর্ম</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-serif text-emerald-50 tracking-tight">
            অর্ডার করতে নিচের ফর্মটি পূরণ করুন
          </h2>
          <p className="text-xs sm:text-sm text-emerald-200/80">
            কোনো অগ্রিম পেমেন্টের প্রয়োজন নেই। প্রোডাক্ট ডেলিভারিম্যানের থেকে বুঝে নিয়ে মূল্য পরিশোধ করুন।
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-emerald-900/80 border border-emerald-700/60 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-md">
          <form onSubmit={handleSubmitOrder} className="space-y-8">
            
            {/* Error Banner */}
            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-900/80 border border-red-500/50 text-red-200 text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Step 1: Selected Product Display & Selection Dropdown */}
            <div className="space-y-4">
              <label className="block text-sm font-bold text-emerald-200 uppercase tracking-wider font-serif">
                ১. প্রোডাক্ট সিলেক্ট করুন
              </label>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-8">
                  <select
                    value={activeProduct?.id || ''}
                    onChange={(e) => onSelectProduct(e.target.value)}
                    className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-4 py-3 text-emerald-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400 text-sm cursor-pointer"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — ৳{p.price}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity Controls */}
                <div className="md:col-span-4 flex items-center justify-between bg-emerald-950 border border-emerald-700 rounded-xl px-4 py-2">
                  <span className="text-xs text-emerald-300 font-medium">পরিমাণ:</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-8 h-8 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold flex items-center justify-center transition-colors text-base"
                    >
                      -
                    </button>
                    <span className="font-extrabold text-emerald-200 text-base min-w-6 text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-8 h-8 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold flex items-center justify-center transition-colors text-base"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Selected Product Highlight Card */}
              {activeProduct && (
                <div className="bg-emerald-950/70 border border-emerald-800 rounded-2xl p-4 flex items-center gap-4">
                  <img
                    src={activeProduct.image}
                    alt={effectiveProductName}
                    className="w-16 h-16 rounded-xl object-cover border border-emerald-700"
                  />
                  <div className="flex-1">
                    <h4 className="font-bold font-serif text-white text-sm sm:text-base">
                      {effectiveProductName}
                    </h4>
                    <p className="text-xs text-emerald-300/80">
                      একক মূল্য: ৳{effectiveProductPrice} × {quantity} = ৳{productTotal}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Delivery Charge Info Table / Card */}
            <div className="bg-emerald-950/90 border border-emerald-700/80 rounded-2xl p-4 sm:p-5 space-y-3 shadow-inner">
              <div className="flex items-center gap-2 text-emerald-200 font-bold font-serif text-sm sm:text-base">
                <Truck className="w-5 h-5 text-amber-300 shrink-0" />
                <span>ডেলিভারি চার্জ সংক্রান্ত তথ্যাবলী (Delivery Information)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div className="bg-emerald-900/80 border border-emerald-700/60 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <span className="text-emerald-100 font-bold block">রংপুরের মধ্যে</span>
                    <span className="text-[11px] text-emerald-300/80">হোম ডেলিভারি (২৪ ঘন্টা)</span>
                  </div>
                  <span className="font-black text-amber-300 text-sm bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-700">৳৮০</span>
                </div>

                <div className="bg-emerald-900/80 border border-emerald-700/60 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <span className="text-emerald-100 font-bold block">ঢাকার মধ্যে</span>
                    <span className="text-[11px] text-emerald-300/80">হোম ডেলিভারি (২৪-৪৮ ঘন্টা)</span>
                  </div>
                  <span className="font-black text-amber-300 text-sm bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-700">৳১২০</span>
                </div>

                <div className="bg-emerald-900/80 border border-emerald-700/60 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <span className="text-emerald-100 font-bold block">সারাদেশে (অন্যান্য)</span>
                    <span className="text-[11px] text-emerald-300/80">হোম ডেলিভারি / কুরিয়ার (২-৪ দিন)</span>
                  </div>
                  <span className="font-black text-amber-300 text-sm bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-700">৳১৫০</span>
                </div>
              </div>
            </div>

            {/* Step 2: Delivery Area Selector */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-emerald-200 uppercase tracking-wider font-serif">
                ২. ডেলিভারি এলাকা নির্বাচন করুন
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label
                  onClick={() => setDeliveryArea('rangpur')}
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                    deliveryArea === 'rangpur'
                      ? 'bg-emerald-800/90 border-emerald-400 ring-2 ring-emerald-400/40 text-white'
                      : 'bg-emerald-950/60 border-emerald-800 text-emerald-200 hover:border-emerald-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="deliveryArea"
                      checked={deliveryArea === 'rangpur'}
                      onChange={() => setDeliveryArea('rangpur')}
                      className="accent-emerald-400 w-4 h-4 shrink-0"
                    />
                    <div className="truncate">
                      <span className="font-bold text-xs sm:text-sm block truncate">রংপুরের ভেতরে</span>
                      <span className="text-[10px] text-emerald-300/70 block">২৪ ঘন্টা</span>
                    </div>
                  </div>
                  <span className="font-bold text-amber-300 text-xs sm:text-sm shrink-0 ml-1">৳৮০</span>
                </label>

                <label
                  onClick={() => setDeliveryArea('inside_dhaka')}
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                    deliveryArea === 'inside_dhaka'
                      ? 'bg-emerald-800/90 border-emerald-400 ring-2 ring-emerald-400/40 text-white'
                      : 'bg-emerald-950/60 border-emerald-800 text-emerald-200 hover:border-emerald-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="deliveryArea"
                      checked={deliveryArea === 'inside_dhaka'}
                      onChange={() => setDeliveryArea('inside_dhaka')}
                      className="accent-emerald-400 w-4 h-4 shrink-0"
                    />
                    <div className="truncate">
                      <span className="font-bold text-xs sm:text-sm block truncate">ঢাকার ভেতরে</span>
                      <span className="text-[10px] text-emerald-300/70 block">২৪-৪৮ ঘন্টা</span>
                    </div>
                  </div>
                  <span className="font-bold text-amber-300 text-xs sm:text-sm shrink-0 ml-1">৳১২০</span>
                </label>

                <label
                  onClick={() => setDeliveryArea('outside_dhaka')}
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                    deliveryArea === 'outside_dhaka'
                      ? 'bg-emerald-800/90 border-emerald-400 ring-2 ring-emerald-400/40 text-white'
                      : 'bg-emerald-950/60 border-emerald-800 text-emerald-200 hover:border-emerald-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="deliveryArea"
                      checked={deliveryArea === 'outside_dhaka'}
                      onChange={() => setDeliveryArea('outside_dhaka')}
                      className="accent-emerald-400 w-4 h-4 shrink-0"
                    />
                    <div className="truncate">
                      <span className="font-bold text-xs sm:text-sm block truncate">সারাদেশে (অন্যান্য)</span>
                      <span className="text-[10px] text-emerald-300/70 block">২-৪ দিন</span>
                    </div>
                  </div>
                  <span className="font-bold text-amber-300 text-xs sm:text-sm shrink-0 ml-1">৳১৫০</span>
                </label>
              </div>
            </div>

            {/* Step 3: Customer Information Fields */}
            <div className="space-y-4">
              <label className="block text-sm font-bold text-emerald-200 uppercase tracking-wider font-serif">
                ৩. আপনার ঠিকানা ও যোগাযোগের তথ্য
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-emerald-200 mb-1 font-medium">
                    আপনার নাম <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-emerald-400 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      required
                      placeholder="যেমন: মো: তানভীর ইসলাম"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-emerald-950 border border-emerald-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-emerald-200 mb-1 font-medium">
                    মোবাইল নম্বর <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-emerald-400 absolute left-3 top-3.5" />
                    <input
                      type="tel"
                      required
                      placeholder="যেমন: 017xxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-emerald-950 border border-emerald-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-emerald-200 mb-1 font-medium">
                    জেলা / Zilla <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ঢাকা, চট্টগ্রাম, সিলেট..."
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-4 py-3 text-sm text-white placeholder-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-emerald-200 mb-1 font-medium">
                    থানা / Upazila
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: মিরপুর, উত্তরা, ধানমন্ডি..."
                    value={thana}
                    onChange={(e) => setThana(e.target.value)}
                    className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-4 py-3 text-sm text-white placeholder-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-emerald-200 mb-1 font-medium">
                  সম্পূর্ণ ঠিকানা (বাসা নম্বর, রোড নম্বর, এলাকা) <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-emerald-400 absolute left-3 top-3.5" />
                  <textarea
                    required
                    rows={2}
                    placeholder="যেমন: বাসা নং ১২, রোড নং ৫, ব্লক বি, মিরপুর ১০, ঢাকা"
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    className="w-full bg-emerald-950 border border-emerald-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </div>
            </div>

            {/* Price Summary Calculation Card */}
            <div className="bg-emerald-950 border border-emerald-700 rounded-2xl p-5 space-y-2 text-sm text-emerald-200">
              <div className="flex justify-between">
                <span>প্রোডাক্ট মোট (৳{activeProduct?.price} × {quantity}):</span>
                <span className="font-bold text-white">৳{productTotal}</span>
              </div>
              <div className="flex justify-between">
                <span>ডেলিভারি চার্জ:</span>
                <span className="font-bold text-white">৳{deliveryFee}</span>
              </div>
              <div className="pt-2 border-t border-emerald-800 flex justify-between items-center text-base sm:text-lg font-extrabold text-emerald-300">
                <span>সর্বমোট দেওdeb (ক্যাশ অন ডেলিভারি):</span>
                <span className="text-2xl text-amber-400 font-serif">৳{grandTotal}</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-theme-accent bg-theme-accent-hover text-white font-black py-4 px-8 rounded-2xl shadow-xl transition-all duration-300 flex items-center justify-center gap-2 text-lg uppercase tracking-wider cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
            >
              {loading ? (
                <span>অর্ডার প্রসেস হচ্ছে...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-6 h-6" />
                  <span>Order Confirm করুন (৳{grandTotal})</span>
                </>
              )}
            </button>

          </form>
        </div>
      </div>

      {/* In-Website Order Confirmation Modal */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-emerald-950 border border-emerald-500/80 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-white shadow-2xl space-y-6 relative overflow-hidden">
            
            <button
              onClick={() => setCompletedOrder(null)}
              className="absolute top-4 right-4 p-2 text-emerald-300 hover:text-white rounded-full bg-emerald-900/80 transition-colors cursor-pointer"
              title="বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Success Icon & Confirmation Message */}
            <div className="text-center space-y-3 pt-2">
              <div className="w-20 h-20 rounded-full bg-emerald-800/90 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-300 shadow-lg shadow-emerald-900/50">
                <CheckCircle2 className="w-12 h-12 text-emerald-300" />
              </div>
              <span className="inline-block px-3 py-1 bg-emerald-800/90 text-emerald-200 text-xs font-bold rounded-full border border-emerald-600/60 uppercase tracking-wider">
                ✓ অর্ডার গৃহীত হয়েছে
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
                আপনার অর্ডার সফলভাবে গৃহীত হয়েছে!
              </h3>
              <p className="text-xs sm:text-sm text-emerald-200/90 leading-relaxed max-w-md mx-auto">
                ধন্যবাদ! আপনার অর্ডারের সকল তথ্য ডাটাবেজে সংরক্ষিত হয়েছে। আমাদের কাস্টমার প্রতিনিধি খুব শীঘ্রই আপনার সাথে ফোনে যোগাযোগ করবে।
              </p>
            </div>

            {/* Order Details Summary Card */}
            <div className="bg-emerald-900/90 border border-emerald-700/80 rounded-2xl p-4 sm:p-5 space-y-2.5 text-xs sm:text-sm shadow-inner">
              <div className="flex justify-between items-center border-b border-emerald-800 pb-2.5">
                <span className="text-emerald-300 font-medium">অর্ডার নাম্বার:</span>
                <span className="font-extrabold text-amber-300 text-sm font-serif">{completedOrder.id}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-emerald-300 font-medium">গ্রাহকের নাম:</span>
                <span className="font-semibold text-white">{completedOrder.customerName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-emerald-300 font-medium">মোবাইল নম্বর:</span>
                <span className="font-semibold text-white font-mono">{completedOrder.phone}</span>
              </div>
              <div className="flex justify-between items-start gap-2">
                <span className="text-emerald-300 font-medium whitespace-nowrap">ডেলিভারি ঠিকানা:</span>
                <span className="font-semibold text-white text-right line-clamp-2">
                  {completedOrder.fullAddress}{completedOrder.thana ? `, ${completedOrder.thana}` : ''}{completedOrder.district ? `, ${completedOrder.district}` : ''}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-emerald-300 font-medium">প্রোডাক্ট ও পরিমাণ:</span>
                <span className="font-semibold text-white">
                  {completedOrder.productName} ({completedOrder.quantity} টি)
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-emerald-300 font-medium">ডেলিভারি চার্জ:</span>
                <span className="font-semibold text-white">
                  ৳{completedOrder.deliveryFee} ({completedOrder.deliveryArea === 'rangpur' ? 'রংপুরের ভেতরে' : completedOrder.deliveryArea === 'inside_dhaka' ? 'ঢাকার ভেতরে' : 'সারাদেশে (অন্যান্য জেলা)'})
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-emerald-800 font-bold text-sm sm:text-base">
                <span className="text-emerald-100">সর্বমোট প্রদেয় মূল্য:</span>
                <span className="text-amber-300 font-extrabold text-lg font-serif">৳{completedOrder.totalAmount}</span>
              </div>
              <div className="text-[10px] text-emerald-400/70 text-right pt-1">
                অর্ডারের সময়: {new Date(completedOrder.createdAt).toLocaleString('bn-BD')}
              </div>
            </div>

            {/* In-App Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <button
                onClick={handleGoHome}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold py-3.5 px-6 rounded-2xl transition-all flex items-center justify-center gap-2 text-sm sm:text-base shadow-lg cursor-pointer transform active:scale-98"
              >
                <Home className="w-5 h-5 text-emerald-950" />
                <span>হোম পেজে ফিরে যান (আরও শপিং করুন)</span>
              </button>

              <button
                onClick={() => setCompletedOrder(null)}
                className="w-full py-2 text-xs font-semibold text-emerald-300 hover:text-white transition-colors cursor-pointer text-center"
              >
                নতুন আরেকটি অর্ডার করতে এখানে ক্লিক করুন
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  );
};
