import React, { useState } from 'react';
import { Product } from '../types';
import { X, ShoppingBag, CheckCircle2, ShieldCheck, Truck, Sparkles } from 'lucide-react';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
  onOrderProduct: (productId: string, customName?: string, customPrice?: number) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  onClose,
  onOrderProduct,
}) => {
  if (!product) return null;

  const subProducts = product.subProducts || [];
  const [selectedSubIds, setSelectedSubIds] = useState<string[]>(
    subProducts.length > 0 ? subProducts.slice(0, 2).map((sp) => sp.id) : []
  );

  const toggleSubProduct = (id: string) => {
    if (selectedSubIds.includes(id)) {
      if (selectedSubIds.length === 1) return;
      setSelectedSubIds(selectedSubIds.filter((item) => item !== id));
    } else {
      setSelectedSubIds([...selectedSubIds, id]);
    }
  };

  const selectedItems = subProducts.filter((sp) => selectedSubIds.includes(sp.id));
  const calculatedSubTotal = selectedItems.reduce((sum, sp) => sum + sp.price, 0);
  const unitPrice = calculatedSubTotal > 0 ? calculatedSubTotal : product.price;

  const hasDiscount = product.originalPrice && product.originalPrice > unitPrice;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice! - unitPrice) / product.originalPrice!) * 100)
    : 0;

  const handleOrder = () => {
    if (product.isBundle || subProducts.length > 0) {
      const selectedNames = selectedItems.map((sp) => sp.name.split('(')[0].trim()).join(' + ');
      const customTitle = selectedNames ? `${product.name} (${selectedNames})` : product.name;
      onOrderProduct(product.id, customTitle, unitPrice);
    } else {
      onOrderProduct(product.id);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative bg-emerald-950 border border-emerald-700/80 rounded-3xl max-w-2xl w-full text-white shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-800/80 bg-emerald-900/80">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-300 bg-emerald-950 border border-emerald-700 px-3 py-1 rounded-full uppercase tracking-wider">
              {product.category || 'অর্গানিক প্রোডাক্ট'}
            </span>
            {product.badge && (
              <span className="text-xs font-bold text-amber-950 bg-amber-400 px-3 py-1 rounded-full">
                {product.badge}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-emerald-900 hover:bg-emerald-800 text-emerald-200 transition-colors cursor-pointer"
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 max-h-[75vh] overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            
            {/* Left Image */}
            <div className="md:col-span-5 relative aspect-square rounded-2xl overflow-hidden bg-emerald-900 border border-emerald-700 shadow-lg">
              <img
                src={product.image || 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=1000'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {!product.inStock && (
                <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                  <span className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow">
                    স্টক আউট
                  </span>
                </div>
              )}
            </div>

            {/* Right Details */}
            <div className="md:col-span-7 space-y-4">
              <div>
                <h2 className="text-2xl font-bold font-serif text-white leading-tight">
                  {product.name}
                </h2>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-2xl font-black text-amber-400 font-serif">
                    ৳{unitPrice}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-emerald-400/60 line-through">
                      ৳{product.originalPrice}
                    </span>
                  )}
                  {hasDiscount && (
                    <span className="text-xs font-extrabold bg-red-600 text-white px-2 py-0.5 rounded-full">
                      -{discountPercent}% ছাড়
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-emerald-900/50 border border-emerald-800 rounded-2xl p-4 text-xs text-emerald-100/90 leading-relaxed space-y-2">
                <p className="font-semibold text-emerald-200">প্রোডাক্ট বিবরণ:</p>
                <p>{product.description}</p>
              </div>

              {/* Sub-products customization if bundle */}
              {subProducts.length > 0 && (
                <div className="space-y-2 bg-emerald-900/60 border border-emerald-700/80 rounded-2xl p-4">
                  <label className="block text-xs font-bold text-amber-300 border-b border-emerald-800 pb-1.5">
                    প্রয়োজনীয় উপাদান বেছে নিন (কম্বো কাস্টমাইজ করুন):
                  </label>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {subProducts.map((sp) => {
                      const isChecked = selectedSubIds.includes(sp.id);
                      return (
                        <label
                          key={sp.id}
                          className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-emerald-800/90 border-emerald-400 text-white font-semibold'
                              : 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleSubProduct(sp.id)}
                              className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
                            />
                            <span>{sp.name}</span>
                          </div>
                          <span className="font-bold text-amber-300">৳{sp.price}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Guarantees */}
              <div className="grid grid-cols-2 gap-2 text-[11px] text-emerald-300 pt-1">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>১০০% ঘরোয়া ও অর্গানিক</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>নো হার্মফুল কেমিক্যাল</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>ক্যাশ অন ডেলিভারি</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>সেরা কোয়ালিটি গ্যারান্টি</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Modal Footer Bar */}
        <div className="px-6 py-4 bg-emerald-900/80 border-t border-emerald-800 flex items-center justify-between gap-4">
          <div className="text-xs">
            <span className="text-emerald-300 block">মোট মূল্য:</span>
            <span className="text-lg font-bold text-amber-300">৳{unitPrice}</span>
          </div>

          <button
            onClick={handleOrder}
            className="flex-1 max-w-xs bg-amber-500 hover:bg-amber-400 text-amber-950 font-extrabold py-3 px-6 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer transform hover:-translate-y-0.5"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>এখনই অর্ডার করুন</span>
          </button>
        </div>

      </div>
    </div>
  );
};
