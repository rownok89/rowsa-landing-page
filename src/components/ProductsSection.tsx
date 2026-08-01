import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import { ShoppingBag, Sparkles, Check, Eye, ArrowUpDown, Filter } from 'lucide-react';
import { ProductDetailsModal } from './ProductDetailsModal';

interface ProductsSectionProps {
  products: Product[];
  onSelectProduct: (productId: string, customName?: string, customPrice?: number) => void;
  selectedProductId?: string;
}

const BundleProductCard: React.FC<{
  product: Product;
  isSelected: boolean;
  onSelectProduct: (productId: string, customName?: string, customPrice?: number) => void;
  onOpenDetails: (product: Product) => void;
}> = ({ product, isSelected, onSelectProduct, onOpenDetails }) => {
  const subProducts = product.subProducts || [];
  const [selectedSubIds, setSelectedSubIds] = useState<string[]>(
    subProducts.length > 0 ? subProducts.slice(0, 2).map((sp) => sp.id) : []
  );

  const toggleSubProduct = (id: string) => {
    if (selectedSubIds.includes(id)) {
      if (selectedSubIds.length === 1) return; // Keep at least 1 selected
      setSelectedSubIds(selectedSubIds.filter((item) => item !== id));
    } else {
      setSelectedSubIds([...selectedSubIds, id]);
    }
  };

  const selectedItems = subProducts.filter((sp) => selectedSubIds.includes(sp.id));
  const calculatedTotal = selectedItems.reduce((sum, sp) => sum + sp.price, 0);

  const handleOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    const selectedNames = selectedItems.map((sp) => sp.name.split('(')[0].trim()).join(' + ');
    const customTitle = selectedNames ? `${product.name} (${selectedNames})` : product.name;
    onSelectProduct(product.id, customTitle, calculatedTotal > 0 ? calculatedTotal : product.price);
  };

  return (
    <div
      id={product.id}
      className={`group relative bg-white rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-xl col-span-2 lg:col-span-3 xl:col-span-2 ${
        isSelected
          ? 'border-emerald-600 ring-2 ring-emerald-500/40'
          : 'border-emerald-200 hover:border-emerald-400'
      }`}
    >
      {/* Top Badge */}
      {product.badge && (
        <div className="absolute top-3 left-3 z-10 bg-amber-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-md">
          {product.badge}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-0 h-full">
        {/* Left Image - Clickable for details */}
        <div
          onClick={() => onOpenDetails(product)}
          className="md:col-span-5 relative bg-emerald-50 min-h-[220px] md:min-h-full overflow-hidden cursor-pointer group/img"
        >
          <img
            src={product.image || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800'}
            alt={product.name}
            className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
            <span className="bg-emerald-900/90 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
              <Eye className="w-3.5 h-3.5" />
              <span>বিস্তারিত দেখুন</span>
            </span>
          </div>
        </div>

        {/* Right Details */}
        <div className="md:col-span-7 p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded border border-emerald-300 uppercase tracking-wider inline-block mb-1">
              কাস্টমাইজড র কম্বো
            </span>
            <h3
              onClick={() => onOpenDetails(product)}
              className="text-base sm:text-lg font-bold text-emerald-950 font-serif hover:text-emerald-700 cursor-pointer transition-colors"
            >
              {product.name}
            </h3>
            <p
              onClick={() => onOpenDetails(product)}
              className="text-xs text-emerald-800/80 mt-1 leading-relaxed cursor-pointer line-clamp-2"
            >
              {product.description}
            </p>

            {/* Sub-products Checkbox Selection */}
            {subProducts.length > 0 && (
              <div className="mt-4 space-y-2">
                <label className="block text-xs font-bold text-emerald-900 border-b border-emerald-100 pb-1">
                  প্রয়োজনীয় উপাদান বেছে নিন (টিক দিন):
                </label>

                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {subProducts.map((sp) => {
                    const isChecked = selectedSubIds.includes(sp.id);
                    return (
                      <label
                        key={sp.id}
                        className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                          isChecked
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold shadow-xs'
                            : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSubProduct(sp.id)}
                            className="accent-emerald-600 w-4 h-4 rounded cursor-pointer"
                          />
                          <span>{sp.name}</span>
                        </div>
                        <span className="font-bold text-emerald-800 whitespace-nowrap ml-2">
                          ৳{sp.price}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Price and Order Action */}
          <div className="pt-3 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] text-emerald-700 block font-medium">
                সিলেক্ট করা প্রোডাক্টের মোট দাম:
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-black text-amber-600 font-serif">
                  ৳{calculatedTotal > 0 ? calculatedTotal : product.price}
                </span>
                {product.originalPrice && (
                  <span className="text-xs text-emerald-600/60 line-through">
                    ৳{product.originalPrice}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenDetails(product)}
                className="bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold px-3 py-2.5 rounded-xl text-xs flex items-center gap-1 transition-all cursor-pointer"
                title="ডিটেইলস দেখুন"
              >
                <Eye className="w-4 h-4" />
                <span className="hidden sm:inline">ডিটেইলস</span>
              </button>
              <button
                onClick={handleOrder}
                className="bg-theme-primary bg-theme-primary-hover text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>অর্ডার করুন</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export const ProductsSection: React.FC<ProductsSectionProps> = ({
  products,
  onSelectProduct,
  selectedProductId,
}) => {
  const [detailedProduct, setDetailedProduct] = useState<Product | null>(null);
  const [sortBy, setSortBy] = useState<'default' | 'price-low-high' | 'price-high-low' | 'newest'>('default');

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === 'price-low-high') {
      return list.sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-high-low') {
      return list.sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'newest') {
      return list.reverse();
    }
    return list;
  }, [products, sortBy]);

  return (
    <section id="products" className="py-16 sm:py-24 bg-emerald-50/60 text-emerald-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>আমাদের অর্গানিক কালেকশন</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-emerald-950 tracking-tight">
            প্রাকৃতিক রূপচর্চার সেরা প্রোডাক্টসমূহ
          </h2>
          <p className="text-sm sm:text-base text-emerald-800/80 font-sans">
            কোনো কেমিক্যাল বা কৃত্রিম সুগন্ধি ছাড়াই শতভাগ বিশুদ্ধ ঘরোয়া রেসিপিতে তৈরি কেয়ার প্রোডাক্টস। পছন্দ করে আপনার অর্ডার বুক করুন।
          </p>
        </div>

        {/* Filter & Sorting Control Bar */}
        <div className="mb-8 bg-white/80 backdrop-blur-xs border border-emerald-200/80 rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
            <Filter className="w-4 h-4 text-emerald-600" />
            <span>মোট <strong>{sortedProducts.length}</strong> টি প্রোডাক্ট প্রদর্শন করা হচ্ছে</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <label htmlFor="product-sort-select" className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 whitespace-nowrap">
              <ArrowUpDown className="w-3.5 h-3.5 text-emerald-700" />
              <span>সাজান (Sort):</span>
            </label>
            <select
              id="product-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-emerald-50 hover:bg-emerald-100/80 text-emerald-950 border border-emerald-300 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all cursor-pointer shadow-xs"
            >
              <option value="default">ডিফল্ট ক্রমানুসার (Default)</option>
              <option value="price-low-high">দাম: কম থেকে বেশি (Price: Low to High)</option>
              <option value="price-high-low">দাম: বেশি থেকে কম (Price: High to Low)</option>
              <option value="newest">নতুন সংযোজন (Newest Arrival)</option>
            </select>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {sortedProducts.map((product) => {
            const isSelected = selectedProductId === product.id;

            // If it's a Bundle product with sub-products or flag
            if (product.isBundle || (product.subProducts && product.subProducts.length > 0)) {
              return (
                <BundleProductCard
                  key={product.id}
                  product={product}
                  isSelected={isSelected}
                  onSelectProduct={onSelectProduct}
                  onOpenDetails={(p) => setDetailedProduct(p)}
                />
              );
            }

            const hasDiscount = product.originalPrice && product.originalPrice > product.price;
            const discountPercent = hasDiscount
              ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
              : 0;

            return (
              <div
                key={product.id}
                id={product.id}
                className={`group relative bg-white rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 ${
                  isSelected
                    ? 'border-theme-primary ring-2 ring-theme-primary'
                    : 'border-emerald-100 hover:border-theme-primary'
                }`}
              >
                {/* Top Badge Overlay */}
                {product.badge && (
                  <div className="absolute top-3 left-3 z-10 bg-emerald-700 text-white text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-md shadow-md">
                    {product.badge}
                  </div>
                )}

                {/* Discount Tag */}
                {hasDiscount && (
                  <div className="absolute top-3 right-3 z-10 bg-red-500 text-white text-[11px] sm:text-xs font-extrabold px-2 py-0.5 rounded-full shadow-md">
                    -{discountPercent}% ছাড়
                  </div>
                )}

                {/* Product Image Container (Clickable for details) */}
                <div
                  onClick={() => setDetailedProduct(product)}
                  className="relative aspect-square w-full bg-emerald-50/50 overflow-hidden cursor-pointer group/img"
                >
                  <img
                    src={product.image || 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=800'}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-emerald-900/90 text-white text-xs font-bold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
                      <Eye className="w-3.5 h-3.5" />
                      <span>বিস্তারিত দেখুন</span>
                    </span>
                  </div>
                  {!product.inStock && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center">
                      <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-md">
                        স্টক আউট
                      </span>
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    {product.category && (
                      <span className="text-[10px] sm:text-xs font-semibold text-emerald-600 uppercase tracking-wider block mb-1">
                        {product.category}
                      </span>
                    )}
                    <h3
                      onClick={() => setDetailedProduct(product)}
                      className="text-sm sm:text-base font-bold text-emerald-950 font-serif line-clamp-2 hover:text-emerald-700 transition-colors cursor-pointer"
                    >
                      {product.name}
                    </h3>
                    <p
                      onClick={() => setDetailedProduct(product)}
                      className="text-xs text-emerald-800/70 mt-1.5 line-clamp-2 leading-relaxed cursor-pointer"
                    >
                      {product.description}
                    </p>
                  </div>

                  {/* Price and CTA */}
                  <div className="pt-2 border-t border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg sm:text-xl font-extrabold text-emerald-900">
                          ৳{product.price}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-emerald-600/60 line-through">
                            ৳{product.originalPrice}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-emerald-600 font-medium block">
                        + ডেলিভারি চার্জ
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setDetailedProduct(product)}
                        className="px-2.5 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-xs flex items-center justify-center transition-all cursor-pointer"
                        title="ডিটেইলস দেখুন"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onSelectProduct(product.id)}
                        className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-theme-accent text-white shadow-md'
                            : 'bg-theme-primary bg-theme-primary-hover text-white shadow'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-200" />
                            <span>সিলেক্টেড</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>অর্ডার করুন</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>

      {/* Product Details Modal Window */}
      <ProductDetailsModal
        product={detailedProduct}
        onClose={() => setDetailedProduct(null)}
        onOrderProduct={onSelectProduct}
      />
    </section>
  );
};
