import React, { useState, useEffect } from 'react';
import {
  Product,
  HeroContent,
  WhyChooseUsItem,
  Testimonial,
  ContactSettings,
  ThemeSettings,
  MusicSettings,
  Order,
} from '../types';
import {
  Lock,
  LogOut,
  ShoppingBag,
  Package,
  Sliders,
  MessageSquareQuote,
  PhoneCall,
  CheckCircle2,
  Trash2,
  Edit3,
  Plus,
  Save,
  Search,
  ExternalLink,
  Upload,
  RefreshCw,
  X,
  AlertCircle,
  Eye,
  Check,
  Clock,
  Truck,
  ArrowLeft,
  Palette,
  Wand2,
  Image as ImageIcon,
  RotateCcw,
  Music,
  Volume2,
  VolumeX,
  Loader2,
} from 'lucide-react';
import { extractColorsFromLogoUrl } from '../utils/colorExtractor';

interface AdminPanelProps {
  onBackToStore: () => void;
  onRefreshData: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBackToStore, onRefreshData }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('rowsa_admin_token'));
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'hero' | 'testimonials' | 'settings' | 'theme' | 'music'>('orders');

  // Full Site Data State
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [hero, setHero] = useState<HeroContent>({
    heading: '',
    subheading: '',
    ctaText: '',
    heroImage: '',
  });
  const [whyChooseUs, setWhyChooseUs] = useState<WhyChooseUsItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [contact, setContact] = useState<ContactSettings>({
    phone: '',
    email: '',
    whatsapp: '',
    address: '',
    facebook: '',
    instagram: '',
  });
  const [theme, setTheme] = useState<ThemeSettings>({
    logoUrl: '',
    primaryColor: '#059669',
    primaryDark: '#022c22',
    accentColor: '#d97706',
    lightBg: '#f0fdf4',
  });
  const [music, setMusic] = useState<MusicSettings>({
    enabled: true,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=meditation-relaxing-music-112328.mp3',
    volume: 0.4,
  });

  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState<{ id: string; name: string } | null>(null);
  const [selectedOrderForModal, setSelectedOrderForModal] = useState<Order | null>(null);
  const [deleteConfirmOrder, setDeleteConfirmOrder] = useState<Order | null>(null);

  const [dataLoading, setDataLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  // Saving confirmation feedback states
  const [savingSection, setSavingSection] = useState<string | null>(null);
  const [savedSection, setSavedSection] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Editing state for products
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  // Editing state for testimonials
  const [editingTestimonial, setEditingTestimonial] = useState<Partial<Testimonial> | null>(null);

  // Search/Filter for orders
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (token) {
      fetchAdminData();
    }
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'লগইন ব্যর্থ হয়েছে। পাসওয়ার্ড টি পরীক্ষা করুন।');
      }

      localStorage.setItem('rowsa_admin_token', data.token);
      setToken(data.token);
      setPasswordInput('');
    } catch (err: any) {
      setLoginError(err.message || 'ভুল পাসওয়ার্ড!');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('rowsa_admin_token');
    setToken(null);
  };

  const fetchAdminData = async () => {
    if (!token) return;
    setDataLoading(true);

    try {
      // Get public site data
      const dataRes = await fetch('/api/data');
      const publicData = await dataRes.json();
      setProducts(publicData.products || []);
      setHero(publicData.hero || {});
      setWhyChooseUs(publicData.whyChooseUs || []);
      setTestimonials(publicData.testimonials || []);
      setContact(publicData.contact || {});
      if (publicData.theme) {
        setTheme(publicData.theme);
      }
      if (publicData.music) {
        setMusic(publicData.music);
      }

      // Get orders (protected)
      const ordersRes = await fetch('/api/orders', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (ordersRes.status === 401) {
        handleLogout();
        return;
      }

      const ordersData = await ordersRes.json();
      setOrders(ordersData || []);
    } catch (e) {
      console.error('Error fetching admin data', e);
    } finally {
      setDataLoading(false);
    }
  };

  const showNotification = (msg: string, type: 'success' | 'error' = 'success') => {
    if (type === 'success') {
      setActionSuccess(msg);
      setActionError('');
    } else {
      setActionError(msg);
      setActionSuccess('');
    }
    setToast({ message: msg, type });
    setTimeout(() => {
      setActionSuccess('');
      setActionError('');
    }, 5000);
  };

  // Save Product
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name) return;

    setActionError('');
    setSavingSection('product');
    try {
      const url = isNewProduct ? '/api/products' : `/api/products/${editingProduct.id}`;
      const method = isNewProduct ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editingProduct),
      });

      if (!res.ok) throw new Error('প্রোডাক্ট সেভ করা সম্ভব হয়নি।');

      const msg = isNewProduct ? 'নতুন প্রোডাক্ট সফলভাবে যুক্ত হয়েছে!' : 'প্রোডাক্ট আপডেট সফল হয়েছে!';
      showNotification(msg, 'success');
      setSavedSection('product');
      setTimeout(() => setSavedSection(null), 3000);
      setEditingProduct(null);
      fetchAdminData();
      onRefreshData();
    } catch (err: any) {
      setActionError(err.message);
      showNotification(err.message || 'সেভ করতে সমস্যা হয়েছে।', 'error');
    } finally {
      setSavingSection(null);
    }
  };

  // Delete Product with explicit confirmation modal
  const handleDeleteProduct = async (id: string, skipPrompt = false) => {
    if (!skipPrompt) {
      const prod = products.find((p) => p.id === id) || (editingProduct?.id === id ? editingProduct : null);
      const prodName = prod?.name || 'এই প্রোডাক্টটি';
      setDeleteConfirmProduct({ id, name: prodName });
      return;
    }

    // Optimistically update local UI state
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (editingProduct && editingProduct.id === id) {
      setEditingProduct(null);
    }
    setDeleteConfirmProduct(null);

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('ডিলিট করা সম্ভব হয়নি।');
      showNotification('প্রোডাক্টটি সফলভাবে ডিলিট করা হয়েছে!');
      fetchAdminData();
      onRefreshData();
    } catch (e: any) {
      setActionError(e.message || 'ডিলিট করতে সমস্যা হয়েছে।');
      showNotification(e.message || 'ডিলিট করতে সমস্যা হয়েছে।', 'error');
      fetchAdminData();
    }
  };

  // Save Hero Content
  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    setSavingSection('hero');
    try {
      const res = await fetch('/api/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ hero }),
      });
      if (!res.ok) throw new Error('আপডেট ব্যর্থ হয়েছে');
      showNotification('হিরো সেকশন তথ্য সফলভাবে সেভ হয়েছে!');
      setSavedSection('hero');
      setTimeout(() => setSavedSection(null), 3000);
      onRefreshData();
    } catch (e: any) {
      setActionError(e.message);
      showNotification(e.message || 'সেভ করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSavingSection(null);
    }
  };

  // Save Settings & Contact Info
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    setSavingSection('settings');
    try {
      const res = await fetch('/api/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ contact }),
      });
      if (!res.ok) throw new Error('আপডেট ব্যর্থ হয়েছে');
      showNotification('যোগাযোগ ও সেটিংস তথ্য সফলভাবে সেভ হয়েছে!');
      setSavedSection('settings');
      setTimeout(() => setSavedSection(null), 3000);
      onRefreshData();
    } catch (e: any) {
      setActionError(e.message);
      showNotification(e.message || 'সেভ করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSavingSection(null);
    }
  };

  // Auto Extract colors from Logo image
  const handleAutoExtractColors = async (logoSrc?: string) => {
    const urlToUse = logoSrc !== undefined ? logoSrc : theme.logoUrl;
    if (!urlToUse) {
      setActionError('অনুগ্রহ করে প্রথমে লোগো ফাইল বেছে নিন অথবা ইমেজ লিঙ্ক দিন।');
      return;
    }
    setActionError('');
    try {
      const extracted = await extractColorsFromLogoUrl(urlToUse);
      setTheme((prev) => ({
        ...prev,
        primaryColor: extracted.primaryColor,
        primaryDark: extracted.primaryDark,
        accentColor: extracted.accentColor,
        lightBg: extracted.lightBg,
      }));
      showNotification('লোগো থেকে মূল কালার স্কিম (Dominant Colors) ডিটেক্ট করে থিমে সেট করা হয়েছে!');
    } catch (err: any) {
      setActionError('লোগো থেকে কালার এক্সট্র্যাক্ট করতে সমস্যা হয়েছে: ' + err.message);
      showNotification('লোগো থেকে কালার এক্সট্র্যাক্ট করতে সমস্যা হয়েছে', 'error');
    }
  };

  // Upload Logo File
  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setActionError('লোগো ফাইলের সাইজ সর্বোচ্চ 5MB হতে পারবে।');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const dataUrl = evt.target?.result as string;
      if (dataUrl) {
        setTheme((prev) => ({ ...prev, logoUrl: dataUrl }));
        handleAutoExtractColors(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  // Save Theme / Branding Settings
  const handleSaveTheme = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setActionError('');
    setSavingSection('theme');
    try {
      const res = await fetch('/api/theme', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(theme),
      });

      if (!res.ok) throw new Error('থিম ও ব্র্যান্ডিং সেভ করা সম্ভব হয়নি।');

      showNotification('ব্র্যান্ডিং ও থিম কালার সফলভাবে সেভ করা হয়েছে!');
      setSavedSection('theme');
      setTimeout(() => setSavedSection(null), 3000);
      fetchAdminData();
      onRefreshData();
    } catch (err: any) {
      setActionError(err.message);
      showNotification(err.message || 'সেভ করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSavingSection(null);
    }
  };

  // Save Background Music Settings
  const handleSaveMusic = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setActionError('');
    setSavingSection('music');
    try {
      const res = await fetch('/api/music', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(music),
      });

      if (!res.ok) throw new Error('মিউজিক সেটিং সেভ করা সম্ভব হয়নি।');

      showNotification('ব্যাকগ্রাউন্ড মিউজিক সেটিং সফলভাবে সেভ করা হয়েছে!');
      setSavedSection('music');
      setTimeout(() => setSavedSection(null), 3000);
      fetchAdminData();
      onRefreshData();
    } catch (err: any) {
      setActionError(err.message);
      showNotification(err.message || 'সেভ করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSavingSection(null);
    }
  };

  // Save Testimonial
  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTestimonial || !editingTestimonial.name) return;

    setActionError('');
    setSavingSection('testimonial');
    try {
      const isNew = !editingTestimonial.id;
      const url = isNew ? '/api/testimonials' : `/api/testimonials/${editingTestimonial.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editingTestimonial),
      });

      if (!res.ok) throw new Error('রিভিউ সেভ হয়নি');
      showNotification('কাস্টমার রিভিউ সফলভাবে সেভ হয়েছে!');
      setSavedSection('testimonial');
      setTimeout(() => setSavedSection(null), 3000);
      setEditingTestimonial(null);
      fetchAdminData();
      onRefreshData();
    } catch (e: any) {
      setActionError(e.message);
      showNotification(e.message || 'সেভ করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSavingSection(null);
    }
  };

  // Delete Testimonial
  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm('রিভিউটি ডিলিট করতে চান?')) return;
    try {
      await fetch(`/api/testimonials/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      showNotification('রিভিউ ডিলিট হয়েছে!');
      fetchAdminData();
      onRefreshData();
    } catch (e: any) {
      setActionError(e.message);
    }
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('স্ট্যাটাস আপডেট ব্যর্থ');
      showNotification(`অর্ডার #${orderId} স্ট্যাটাস আপডেট করা হয়েছে!`);
      fetchAdminData();
    } catch (e: any) {
      setActionError(e.message);
    }
  };

  // Delete Order
  const handleDeleteOrder = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('অর্ডার ডিলিট করা সম্ভব হয়নি');
      showNotification(`অর্ডার #${orderId} সফলভাবে মুছে ফেলা হয়েছে!`);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setSelectedOrderForModal(null);
      setDeleteConfirmOrder(null);
    } catch (e: any) {
      setActionError(e.message || 'অর্ডার ডিলিট করতে সমস্যা হয়েছে');
    }
  };

  // Handle Image File Upload Helper (converts to base64 Data URL)
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      alert('ছবির সাইজ ৮ MB এর নিচে হতে হবে।');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) {
        callback(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // UNAUTHENTICATED LOGIN VIEW
  if (!token) {
    return (
      <div className="min-h-screen bg-emerald-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-emerald-900 border border-emerald-700/80 rounded-3xl p-8 shadow-2xl text-white space-y-6">
          
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-emerald-800 border border-emerald-600 flex items-center justify-center mx-auto text-emerald-300">
              <Lock className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold font-serif text-white">
              Rowsa Organic Shop Admin
            </h1>
            <p className="text-xs text-emerald-300/80">
              এডমিন প্যানেলে প্রবেশ করতে পাসওয়ার্ড লিখুন
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-900/80 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-emerald-200 mb-1 font-medium">
                Admin Password
              </label>
              <input
                type="password"
                required
                placeholder="পাসওয়ার্ড লিখুন..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-4 py-3 text-sm text-white placeholder-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <p className="text-[11px] text-emerald-400/60 mt-1">
                ডিফল্ট পাসওয়ার্ড: <code className="text-amber-300">rowsa123</code> (Secrets এ ADMIN_PASSWORD দিয়ে পরিবর্তনযোগ্য)
              </p>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 text-sm shadow-lg cursor-pointer"
            >
              {loginLoading ? 'যাচাই করা হচ্ছে...' : 'লগইন করুন'}
            </button>
          </form>

          <div className="pt-4 border-t border-emerald-800/80 text-center">
            <button
              onClick={onBackToStore}
              className="text-xs text-emerald-300 hover:text-white transition-colors flex items-center justify-center gap-1 mx-auto"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>ওয়েবসাইটে ফিরে যান</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  // Filtered Orders Logic
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
    const matchesQuery =
      orderSearch === '' ||
      o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.phone.includes(orderSearch) ||
      o.productName.toLowerCase().includes(orderSearch.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  // AUTHENTICATED DASHBOARD VIEW
  return (
    <div className="min-h-screen bg-emerald-950 text-emerald-100 font-sans pb-16">
      
      {/* Top Admin Header */}
      <header className="bg-emerald-900 border-b border-emerald-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToStore}
              className="p-2 text-emerald-300 hover:text-white rounded-lg bg-emerald-950/60 border border-emerald-800 text-xs flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">লাইভ সাইট</span>
            </button>
            <h1 className="text-base sm:text-lg font-bold font-serif text-white">
              Rowsa Admin Dashboard
            </h1>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={fetchAdminData}
              className="p-2 text-emerald-300 hover:text-white rounded-lg bg-emerald-950/60 border border-emerald-800 text-xs flex items-center gap-1"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${dataLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-800/80 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>লগআউট</span>
            </button>
          </div>

        </div>
      </header>

      {/* Floating Toast Notification Overlay */}
      {toast && (
        <div className="fixed top-20 right-4 sm:right-6 z-50 animate-in fade-in slide-in-from-top-5 duration-300 max-w-sm sm:max-w-md w-full px-2">
          <div className={`p-4 rounded-2xl shadow-2xl border-2 flex items-start justify-between gap-3 backdrop-blur-xl ${
            toast.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-400 text-white ring-4 ring-emerald-500/20'
              : 'bg-red-950/95 border-red-500 text-white ring-4 ring-red-500/20'
          }`}>
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-xl shrink-0 ${
                toast.type === 'success' ? 'bg-emerald-500 text-emerald-950 font-bold' : 'bg-red-500 text-white font-bold'
              }`}>
                {toast.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
              </div>
              <div>
                <h4 className="font-bold text-sm font-serif text-amber-300">
                  {toast.type === 'success' ? 'সেভ কনফার্মেশন (Saved Successfully!)' : 'ত্রুটি (Error)'}
                </h4>
                <p className="text-xs text-emerald-100 font-medium mt-0.5 leading-relaxed">
                  {toast.message}
                </p>
              </div>
            </div>
            <button
              onClick={() => setToast(null)}
              className="p-1.5 hover:bg-emerald-800/80 text-emerald-300 hover:text-white rounded-lg transition-colors shrink-0 cursor-pointer"
              title="বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Inline Notifications */}
      {actionSuccess && (
        <div className="max-w-7xl mx-auto px-4 pt-4">
          <div className="p-3 rounded-xl bg-emerald-800/90 border border-emerald-500 text-emerald-100 text-sm flex items-center gap-2 shadow-lg">
            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        </div>
      )}

      {actionError && (
        <div className="max-w-7xl mx-auto px-4 pt-4">
          <div className="p-3 rounded-xl bg-red-900/90 border border-red-500 text-red-200 text-sm flex items-center gap-2 shadow-lg">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span>{actionError}</span>
          </div>
        </div>
      )}

      {/* Dashboard Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto gap-2 pb-3 mb-6 border-b border-emerald-800/80 no-scrollbar">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-emerald-500 text-emerald-950 shadow-lg'
                : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>অর্ডার হিস্টোরি (Order History) ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'products'
                ? 'bg-emerald-500 text-emerald-950 shadow-lg'
                : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>প্রোডাক্টস ম্যানেজার ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('hero')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'hero'
                ? 'bg-emerald-500 text-emerald-950 shadow-lg'
                : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>হিরো ও ব্যানার সেটিং</span>
          </button>

          <button
            onClick={() => setActiveTab('testimonials')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'testimonials'
                ? 'bg-emerald-500 text-emerald-950 shadow-lg'
                : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
            }`}
          >
            <MessageSquareQuote className="w-4 h-4" />
            <span>কাস্টমার রিভিউ ({testimonials.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('theme')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'theme'
                ? 'bg-amber-400 text-amber-950 shadow-lg'
                : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
            }`}
          >
            <Palette className="w-4 h-4 text-amber-300" />
            <span>ব্র্যান্ডিং ও থিম কালার</span>
          </button>

          <button
            onClick={() => setActiveTab('music')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'music'
                ? 'bg-amber-400 text-amber-950 shadow-lg'
                : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
            }`}
          >
            <Music className="w-4 h-4 text-amber-300" />
            <span>ব্যাকগ্রাউন্ড মিউজিক (Music)</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-emerald-500 text-emerald-950 shadow-lg'
                : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
            }`}
          >
            <PhoneCall className="w-4 h-4" />
            <span>যোগাযোগ ও সেটিংস</span>
          </button>
        </div>

        {/* TAB 1: ORDER HISTORY VIEW */}
        {activeTab === 'orders' && (
          <div className="space-y-6">

            {/* Quick Stats Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-4 flex flex-col justify-between shadow">
                <span className="text-[11px] text-emerald-300/80 font-medium">মোট অর্ডার</span>
                <span className="text-2xl font-black text-amber-300 mt-1 font-serif">{orders.length} টি</span>
              </div>
              <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-4 flex flex-col justify-between shadow">
                <span className="text-[11px] text-emerald-300/80 font-medium">পেন্ডিং অর্ডার</span>
                <span className="text-2xl font-black text-amber-400 mt-1 font-serif">
                  {orders.filter((o) => o.status === 'pending').length} টি
                </span>
              </div>
              <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-4 flex flex-col justify-between shadow">
                <span className="text-[11px] text-emerald-300/80 font-medium">ডেলিভার্ড</span>
                <span className="text-2xl font-black text-emerald-400 mt-1 font-serif">
                  {orders.filter((o) => o.status === 'delivered').length} টি
                </span>
              </div>
              <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-4 flex flex-col justify-between shadow">
                <span className="text-[11px] text-emerald-300/80 font-medium">মোট রেভিনিউ</span>
                <span className="text-2xl font-black text-amber-300 mt-1 font-serif">
                  ৳{orders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + (o.totalAmount || 0), 0)}
                </span>
              </div>
            </div>
            
            {/* Search and Filter bar */}
            <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
              
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-emerald-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  placeholder="নাম, ফোন বা অর্ডার ID দিয়ে খুঁজুন..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full bg-emerald-950 border border-emerald-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-emerald-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto text-xs">
                {['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg font-medium capitalize whitespace-nowrap cursor-pointer ${
                      orderStatusFilter === st
                        ? 'bg-emerald-500 text-emerald-950 font-bold'
                        : 'bg-emerald-950 text-emerald-300 hover:bg-emerald-800'
                    }`}
                  >
                    {st === 'all' && 'সবগুলো'}
                    {st === 'pending' && 'পেন্ডিং'}
                    {st === 'confirmed' && 'কনফার্মড'}
                    {st === 'shipped' && 'শিপড'}
                    {st === 'delivered' && 'ডেলিভার্ড'}
                    {st === 'cancelled' && 'ক্যান্সেলড'}
                  </button>
                ))}
              </div>

            </div>

            {/* Orders Table */}
            {filteredOrders.length === 0 ? (
              <div className="bg-emerald-900/40 border border-emerald-800/80 rounded-2xl p-12 text-center text-emerald-300 space-y-2">
                <ShoppingBag className="w-12 h-12 mx-auto text-emerald-500/50" />
                <p className="text-base font-bold font-serif">কোনো অর্ডার পাওয়া যায়নি</p>
                <p className="text-xs text-emerald-400/60">গ্রাহকরা ওয়েবসাইট থেকে অর্ডার করার সাথে সাথে এখানে দেখা যাবে।</p>
              </div>
            ) : (
              <div className="bg-emerald-900/60 border border-emerald-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-emerald-950 text-emerald-300 uppercase tracking-wider font-serif border-b border-emerald-800">
                      <tr>
                        <th className="p-3.5">অর্ডার ID & সময়</th>
                        <th className="p-3.5">গ্রাহকের নাম ও ফোন</th>
                        <th className="p-3.5">ঠিকানা</th>
                        <th className="p-3.5">প্রোডাক্ট ও পরিমাণ</th>
                        <th className="p-3.5">সর্বমোট</th>
                        <th className="p-3.5">স্ট্যাটাস</th>
                        <th className="p-3.5 text-right">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-800/60 text-emerald-100">
                      {filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-emerald-800/30 transition-colors">
                          <td className="p-3.5 whitespace-nowrap">
                            <span className="font-bold text-amber-300 block">{o.id}</span>
                            <span className="text-[10px] text-emerald-400/70">
                              {new Date(o.createdAt).toLocaleString('bn-BD')}
                            </span>
                          </td>

                          <td className="p-3.5">
                            <span className="font-bold text-white block">{o.customerName}</span>
                            <a
                              href={`tel:${o.phone}`}
                              className="text-xs text-emerald-300 hover:underline block font-mono"
                            >
                              {o.phone}
                            </a>
                          </td>

                          <td className="p-3.5 max-w-xs">
                            <p className="line-clamp-2 text-xs text-emerald-200/90">
                              {o.fullAddress}, {o.thana ? o.thana + ', ' : ''}{o.district}
                            </p>
                            <span className="inline-block mt-1 text-[10px] bg-emerald-950 px-2 py-0.5 rounded text-emerald-300 border border-emerald-800">
                              {o.deliveryArea === 'rangpur'
                                ? 'রংপুরের ভেতরে (৳৮০)'
                                : o.deliveryArea === 'inside_dhaka'
                                ? 'ঢাকার ভেতরে (৳১২০)'
                                : `সারাদেশে (৳${o.deliveryFee || 150})`}
                            </span>
                          </td>

                          <td className="p-3.5">
                            <span className="font-semibold text-white block">{o.productName}</span>
                            <span className="text-xs text-emerald-300">
                              {o.quantity} টি × ৳{o.productPrice}
                            </span>
                          </td>

                          <td className="p-3.5 font-bold text-amber-300 text-sm whitespace-nowrap">
                            ৳{o.totalAmount}
                          </td>

                          <td className="p-3.5 whitespace-nowrap">
                            <select
                              value={o.status}
                              onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                              className={`text-xs font-bold px-2.5 py-1 rounded-lg border focus:outline-none cursor-pointer ${
                                o.status === 'pending'
                                  ? 'bg-amber-950 text-amber-300 border-amber-600'
                                  : o.status === 'confirmed'
                                  ? 'bg-blue-950 text-blue-300 border-blue-600'
                                  : o.status === 'shipped'
                                  ? 'bg-purple-950 text-purple-300 border-purple-600'
                                  : o.status === 'delivered'
                                  ? 'bg-emerald-950 text-emerald-300 border-emerald-500'
                                  : 'bg-red-950 text-red-300 border-red-600'
                              }`}
                            >
                              <option value="pending">পেন্ডিং</option>
                              <option value="confirmed">কনফার্মড</option>
                              <option value="shipped">শিপড</option>
                              <option value="delivered">ডেলিভার্ড</option>
                              <option value="cancelled">ক্যান্সেলড</option>
                            </select>
                          </td>

                          <td className="p-3.5 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedOrderForModal(o)}
                                className="inline-flex items-center gap-1 text-xs bg-emerald-800 hover:bg-emerald-700 text-emerald-100 font-bold px-2.5 py-1.5 rounded-lg border border-emerald-600 transition-colors cursor-pointer"
                                title="বিস্তারিত তথ্য দেখুন"
                              >
                                <Eye className="w-3.5 h-3.5 text-amber-300" />
                                <span>বিস্তারিত</span>
                              </button>

                              <a
                                href={`https://wa.me/88${o.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                  `প্রিয় ${o.customerName}, রৌসা অর্গানিক শপ থেকে আপনার অর্ডার #${o.id} সম্পর্কে যোগাযোগের জন্য মেসেজ দেওয়া হয়েছে।`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1.5 rounded-lg shadow cursor-pointer"
                                title="WhatsApp এ মেসেজ পাঠান"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span className="hidden sm:inline">WhatsApp</span>
                              </a>

                              <button
                                type="button"
                                onClick={() => setDeleteConfirmOrder(o)}
                                className="inline-flex items-center justify-center p-1.5 text-xs bg-red-950 hover:bg-red-900 text-red-300 border border-red-800 font-bold rounded-lg transition-colors cursor-pointer"
                                title="অর্ডার ডিলিট করুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: PRODUCTS MANAGER */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold font-serif text-white">প্রোডাক্ট তালিকা</h2>
              <button
                onClick={() => {
                  setIsNewProduct(true);
                  setEditingProduct({
                    name: '',
                    price: 350,
                    originalPrice: 450,
                    description: '',
                    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=800',
                    badge: '',
                    category: 'Skin Care',
                    inStock: true,
                  });
                }}
                className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন প্রোডাক্ট যোগ করুন</span>
              </button>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-4 flex gap-4 items-center justify-between shadow"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-20 h-20 rounded-xl object-cover border border-emerald-700 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <h3 className="font-bold text-white text-sm truncate">{p.name}</h3>
                    <p className="text-xs text-amber-300 font-bold">
                      ৳{p.price} {p.originalPrice && <span className="line-through text-emerald-400/60 font-normal ml-1">৳{p.originalPrice}</span>}
                    </p>
                    <span className="text-[10px] bg-emerald-950 px-2 py-0.5 rounded text-emerald-300 border border-emerald-800">
                      ID: {p.id}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => {
                        setIsNewProduct(false);
                        setEditingProduct(p);
                      }}
                      className="p-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                      title="Edit Product"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-2 bg-red-950 hover:bg-red-900 text-red-300 rounded-lg transition-colors"
                      title="Delete Product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Product Edit/Add Modal */}
            {editingProduct && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                <div className="bg-emerald-950 border border-emerald-700 rounded-3xl p-6 max-w-xl w-full text-white shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
                  
                  <div className="flex justify-between items-center border-b border-emerald-800 pb-3">
                    <h3 className="text-lg font-bold font-serif">
                      {isNewProduct ? 'নতুন প্রোডাক্ট যোগ করুন' : 'প্রোডাক্ট এডিট করুন'}
                    </h3>
                    <button
                      onClick={() => setEditingProduct(null)}
                      className="p-1 text-emerald-400 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveProduct} className="space-y-4 text-xs sm:text-sm">
                    <div>
                      <label className="block text-emerald-200 mb-1 font-semibold">
                        প্রোডাক্টের নাম *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-emerald-200 mb-1 font-semibold">
                          বিক্রয় মূল্য (টাকা) *
                        </label>
                        <input
                          type="number"
                          required
                          value={editingProduct.price || 0}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                          }
                          className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-emerald-200 mb-1 font-semibold">
                          আগের মূল্য (ছাড় দেখানোর জন্য)
                        </label>
                        <input
                          type="number"
                          value={editingProduct.originalPrice || ''}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              originalPrice: e.target.value ? Number(e.target.value) : undefined,
                            })
                          }
                          className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-emerald-200 mb-1 font-semibold">
                        সংক্ষিপ্ত বিবরণ (২-৩ লাইন)
                      </label>
                      <textarea
                        rows={3}
                        value={editingProduct.description || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, description: e.target.value })
                        }
                        className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-emerald-200 mb-1 font-semibold">
                          ব্যাজ (যেমন: বেস্ট সেলার)
                        </label>
                        <input
                          type="text"
                          value={editingProduct.badge || ''}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, badge: e.target.value })
                          }
                          className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-emerald-200 mb-1 font-semibold">
                          ক্যাটাগরি
                        </label>
                        <input
                          type="text"
                          value={editingProduct.category || ''}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, category: e.target.value })
                          }
                          className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Image URL & File Upload */}
                    <div className="space-y-2">
                      <label className="block text-emerald-200 font-semibold">
                        প্রোডাক্ট ছবি (Image URL অথবা ফাইল আপলোড)
                      </label>
                      <input
                        type="text"
                        placeholder="Image URL..."
                        value={editingProduct.image || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, image: e.target.value })
                        }
                        className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                      />

                      <div className="flex items-center gap-3 pt-1">
                        <label className="cursor-pointer bg-emerald-800 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                          <Upload className="w-3.5 h-3.5" />
                          <span>কম্পিউটার/মোবাইল থেকে ছবি বেছে নিন</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleImageFileUpload(e, (url) =>
                                setEditingProduct({ ...editingProduct, image: url })
                              )
                            }
                            className="hidden"
                          />
                        </label>
                      </div>

                      {editingProduct.image && (
                        <div className="pt-2">
                          <span className="text-[10px] text-emerald-400 block mb-1">ছবি প্রিভিউ:</span>
                          <img
                            src={editingProduct.image}
                            alt="Preview"
                            className="w-24 h-24 object-cover rounded-xl border border-emerald-700"
                          />
                        </div>
                      )}
                    </div>

                    {/* Bundle Product Toggle & Sub-products Management */}
                    <div className="bg-emerald-900/50 p-4 rounded-xl border border-emerald-700/80 space-y-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingProduct.isBundle)}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              isBundle: e.target.checked,
                              subProducts: editingProduct.subProducts || [],
                            })
                          }
                          className="accent-emerald-400 w-4 h-4 rounded"
                        />
                        <span className="font-bold text-amber-300">এটি একটি কাস্টমাইজড কম্বো প্যাক (Bundle Card)</span>
                      </label>

                      {(editingProduct.isBundle || (editingProduct.subProducts && editingProduct.subProducts.length > 0)) && (
                        <div className="space-y-2 pt-2 border-t border-emerald-800">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-emerald-200">সাব-প্রোডাক্ট তালিকা (উপাদানসমূহ):</span>
                            <button
                              type="button"
                              onClick={() => {
                                const currentSubs = editingProduct.subProducts || [];
                                const newSub = {
                                  id: `sp-${Date.now()}`,
                                  name: 'নতুন উপাদান',
                                  price: 100,
                                  inStock: true,
                                };
                                setEditingProduct({
                                  ...editingProduct,
                                  isBundle: true,
                                  subProducts: [...currentSubs, newSub],
                                });
                              }}
                              className="text-[11px] bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>উপাদান যোগ করুন</span>
                            </button>
                          </div>

                          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                            {(editingProduct.subProducts || []).map((sp, idx) => (
                              <div key={sp.id || idx} className="flex items-center gap-2 bg-emerald-950 p-2 rounded-lg border border-emerald-800">
                                <input
                                  type="text"
                                  placeholder="উপাদানের নাম..."
                                  value={sp.name}
                                  onChange={(e) => {
                                    const updatedSubs = [...(editingProduct.subProducts || [])];
                                    updatedSubs[idx] = { ...sp, name: e.target.value };
                                    setEditingProduct({ ...editingProduct, subProducts: updatedSubs });
                                  }}
                                  className="flex-1 bg-emerald-900 border border-emerald-700 rounded px-2 py-1 text-xs text-white"
                                />
                                <input
                                  type="number"
                                  placeholder="দাম..."
                                  value={sp.price}
                                  onChange={(e) => {
                                    const updatedSubs = [...(editingProduct.subProducts || [])];
                                    updatedSubs[idx] = { ...sp, price: Number(e.target.value) };
                                    setEditingProduct({ ...editingProduct, subProducts: updatedSubs });
                                  }}
                                  className="w-20 bg-emerald-900 border border-emerald-700 rounded px-2 py-1 text-xs text-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updatedSubs = (editingProduct.subProducts || []).filter((_, i) => i !== idx);
                                    setEditingProduct({ ...editingProduct, subProducts: updatedSubs });
                                  }}
                                  className="text-red-400 hover:text-red-200 p-1 cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 flex justify-between items-center border-t border-emerald-800">
                      {!isNewProduct && editingProduct?.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(editingProduct.id)}
                          className="px-4 py-2 rounded-xl bg-red-950 hover:bg-red-900 text-red-300 font-bold border border-red-800 flex items-center gap-1.5 cursor-pointer text-xs"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                          <span>প্রোডাক্ট ডিলিট করুন</span>
                        </button>
                      ) : (
                        <div />
                      )}

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="px-4 py-2 rounded-xl bg-emerald-900 text-emerald-200 hover:bg-emerald-800 cursor-pointer"
                        >
                          বাতিল
                        </button>
                        <button
                          type="submit"
                          disabled={savingSection === 'product'}
                          className={`px-6 py-2 rounded-xl font-bold transition-all shadow flex items-center gap-2 cursor-pointer ${
                            savedSection === 'product'
                              ? 'bg-emerald-600 text-white border-2 border-emerald-300'
                              : 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950'
                          }`}
                        >
                          {savingSection === 'product' ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-emerald-950" />
                              <span>সেভ হচ্ছে...</span>
                            </>
                          ) : savedSection === 'product' ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-200" />
                              <span>সেভ হয়েছে! ✓</span>
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4" />
                              <span>সেভ করুন</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 3: HERO SECTION EDITOR */}
        {activeTab === 'hero' && (
          <div className="max-w-3xl mx-auto bg-emerald-900/60 border border-emerald-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-bold font-serif text-white">
              হিরো সেকশন ও প্রমোশনাল ব্যানার
            </h2>

            <form onSubmit={handleSaveHero} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-emerald-200 mb-1 font-semibold">
                  প্রধান শিরোনাম (Heading)
                </label>
                <textarea
                  rows={2}
                  required
                  value={hero.heading || ''}
                  onChange={(e) => setHero({ ...hero, heading: e.target.value })}
                  className="w-full bg-emerald-950 border border-emerald-700 rounded-xl p-3 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-emerald-200 mb-1 font-semibold">
                  উপ-শিরোনাম (Subheading)
                </label>
                <textarea
                  rows={3}
                  required
                  value={hero.subheading || ''}
                  onChange={(e) => setHero({ ...hero, subheading: e.target.value })}
                  className="w-full bg-emerald-950 border border-emerald-700 rounded-xl p-3 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-emerald-200 mb-1 font-semibold">
                  বাটন টেক্সট (CTA Button Label)
                </label>
                <input
                  type="text"
                  value={hero.ctaText || ''}
                  onChange={(e) => setHero({ ...hero, ctaText: e.target.value })}
                  className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              {/* Eye Pack Hero Image upload */}
              <div className="space-y-2">
                <label className="block text-emerald-200 font-semibold">
                  হিরো প্রোডাক্ট ছবি (Eye Pack Showcase Image)
                </label>
                <input
                  type="text"
                  placeholder="Image URL..."
                  value={hero.heroImage || ''}
                  onChange={(e) => setHero({ ...hero, heroImage: e.target.value })}
                  className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                />

                <div className="flex items-center gap-3">
                  <label className="cursor-pointer bg-emerald-800 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>নতুন Eye Pack এর ছবি আপলোড করুন</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleImageFileUpload(e, (url) => setHero({ ...hero, heroImage: url }))
                      }
                      className="hidden"
                    />
                  </label>
                </div>

                {hero.heroImage && (
                  <div className="pt-2">
                    <span className="text-[10px] text-emerald-400 block mb-1">বর্তমান হিরো ছবি:</span>
                    <img
                      src={hero.heroImage}
                      alt="Hero Showcase"
                      className="w-40 h-28 object-cover rounded-xl border border-emerald-700"
                    />
                  </div>
                )}
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={savingSection === 'hero'}
                  className={`px-6 py-3 rounded-xl font-bold transition-all shadow flex items-center gap-2 cursor-pointer text-sm ${
                    savedSection === 'hero'
                      ? 'bg-emerald-600 text-white border-2 border-emerald-300'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950'
                  }`}
                >
                  {savingSection === 'hero' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-950" />
                      <span>সেভ হচ্ছে...</span>
                    </>
                  ) : savedSection === 'hero' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-200" />
                      <span>হিরো কন্টেন্ট সেভ হয়েছে! ✓</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>হিরো কন্টেন্ট সেভ করুন</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* TAB 4: TESTIMONIALS MANAGER */}
        {activeTab === 'testimonials' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold font-serif text-white">কাস্টমার রিভিউ তালিকা</h2>
              <button
                onClick={() =>
                  setEditingTestimonial({
                    name: '',
                    location: 'ঢাকা',
                    rating: 5,
                    text: '',
                  })
                }
                className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন রিভিউ যোগ করুন</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="bg-emerald-900/60 border border-emerald-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-white text-sm">{t.name}</h3>
                        <span className="text-xs text-emerald-400">{t.location}</span>
                      </div>
                      <span className="text-xs text-amber-300 font-bold">★ {t.rating}/5</span>
                    </div>
                    <p className="text-xs text-emerald-200/80 italic">"{t.text}"</p>
                  </div>

                  <div className="pt-3 border-t border-emerald-800/80 flex justify-end gap-2">
                    <button
                      onClick={() => setEditingTestimonial(t)}
                      className="p-1.5 bg-emerald-800 text-white rounded-lg"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteTestimonial(t.id)}
                      className="p-1.5 bg-red-950 text-red-300 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Testimonial Edit Modal */}
            {editingTestimonial && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                <div className="bg-emerald-950 border border-emerald-700 rounded-3xl p-6 max-w-md w-full text-white shadow-2xl space-y-4">
                  <div className="flex justify-between items-center border-b border-emerald-800 pb-2">
                    <h3 className="text-base font-bold font-serif">
                      {editingTestimonial.id ? 'রিভিউ এডিট' : 'নতুন রিভিউ'}
                    </h3>
                    <button onClick={() => setEditingTestimonial(null)}>
                      <X className="w-5 h-5 text-emerald-400" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveTestimonial} className="space-y-3 text-xs sm:text-sm">
                    <div>
                      <label className="block text-emerald-200 mb-1 font-semibold">গ্রাহকের নাম *</label>
                      <input
                        type="text"
                        required
                        value={editingTestimonial.name || ''}
                        onChange={(e) =>
                          setEditingTestimonial({ ...editingTestimonial, name: e.target.value })
                        }
                        className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-emerald-200 mb-1 font-semibold">লোকেশন (যেমন: মিরপুর, ঢাকা)</label>
                      <input
                        type="text"
                        value={editingTestimonial.location || ''}
                        onChange={(e) =>
                          setEditingTestimonial({ ...editingTestimonial, location: e.target.value })
                        }
                        className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-emerald-200 mb-1 font-semibold">রেটিং (১-৫)</label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={editingTestimonial.rating || 5}
                        onChange={(e) =>
                          setEditingTestimonial({
                            ...editingTestimonial,
                            rating: Number(e.target.value),
                          })
                        }
                        className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-emerald-200 mb-1 font-semibold">রিভিউ টেক্সট</label>
                      <textarea
                        rows={3}
                        required
                        value={editingTestimonial.text || ''}
                        onChange={(e) =>
                          setEditingTestimonial({ ...editingTestimonial, text: e.target.value })
                        }
                        className="w-full bg-emerald-900 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                      />
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingTestimonial(null)}
                        className="px-3 py-1.5 bg-emerald-900 text-emerald-200 rounded-xl"
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={savingSection === 'testimonial'}
                        className={`px-5 py-2 rounded-xl font-bold transition-all shadow flex items-center gap-2 cursor-pointer text-xs ${
                          savedSection === 'testimonial'
                            ? 'bg-emerald-600 text-white border-2 border-emerald-300'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950'
                        }`}
                      >
                        {savingSection === 'testimonial' ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-950" />
                            <span>সেভ হচ্ছে...</span>
                          </>
                        ) : savedSection === 'testimonial' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-200" />
                            <span>সেভ হয়েছে! ✓</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-3.5 h-3.5" />
                            <span>সেভ করুন</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 6: BRANDING & THEME COLOR MANAGER */}
        {activeTab === 'theme' && (
          <div className="space-y-8 max-w-5xl mx-auto">
            
            {/* Intro Header Card */}
            <div className="bg-gradient-to-r from-emerald-900 to-emerald-950 border border-emerald-700/80 rounded-3xl p-6 sm:p-8 space-y-3 shadow-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                <Palette className="w-4 h-4" />
                <span>স্মার্ট অটোমেটিক অ্যান্ড ম্যানুয়াল থিম স্পেকট্রাম</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold font-serif text-white">
                ব্র্যান্ডিং লোগো ও ওয়েবসাইট কালার স্কিম সেটিংস
              </h2>
              <p className="text-xs sm:text-sm text-emerald-200/90 leading-relaxed">
                আপনার ব্র্যান্ডের লোগো আপলোড করার সাথে সাথে লোগোর প্রধান রঙসমূহ (Dominant Colors) নিজে থেকেই ডিটেক্ট হয়ে ওয়েবসাইটের হেডার, বাটন, কার্ড ব্যাকগ্রাউন্ড এবং অ্যাকসেন্ট অংশে সেট হয়ে যাবে। পছন্দমতো ম্যানুয়ালিও টিউন করতে পারবেন।
              </p>
            </div>

            <form onSubmit={handleSaveTheme} className="space-y-8">

              {/* 1. LOGO UPLOAD & AUTO COLOR EXTRACTION */}
              <div className="bg-emerald-900/60 border border-emerald-800 rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-3 border-b border-emerald-800 pb-4">
                  <div className="p-2.5 rounded-xl bg-amber-400/20 text-amber-300">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-serif text-white">
                      ১. ব্র্যান্ড লোগো ও অটোমেটিক কালার ডিটেকশন
                    </h3>
                    <p className="text-xs text-emerald-300/80">
                      লোগো আপলোড করলে সাথে সাথে ওয়েবসাইট থিম লোগোর রঙের সাথে মানানসই হয়ে যাবে।
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  
                  {/* Logo Preview */}
                  <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 bg-emerald-950 rounded-2xl border-2 border-dashed border-emerald-700 space-y-3 text-center">
                    {theme.logoUrl ? (
                      <div className="relative group">
                        <img
                          src={theme.logoUrl}
                          alt="Brand Logo Preview"
                          className="w-28 h-28 object-contain rounded-full bg-white p-2 border-2 border-amber-400 shadow-xl"
                        />
                        <button
                          type="button"
                          onClick={() => setTheme({ ...theme, logoUrl: '' })}
                          className="absolute -top-2 -right-2 p-1.5 bg-red-600 text-white rounded-full shadow hover:bg-red-500 cursor-pointer"
                          title="লোগো রিমুভ করুন"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-emerald-900 border border-emerald-700 flex items-center justify-center text-emerald-400">
                        <ImageIcon className="w-10 h-10" />
                      </div>
                    )}
                    <span className="text-xs font-bold text-emerald-200">
                      {theme.logoUrl ? 'বর্তমান লোগো' : 'কোনো লোগো আপলোড করা নেই'}
                    </span>
                  </div>

                  {/* Upload Controls */}
                  <div className="lg:col-span-8 space-y-4">
                    <div>
                      <label className="block text-emerald-200 mb-1.5 text-xs font-semibold">
                        লোগো ইমেজ ফাইল ডিভাইস থেকে আপলোড করুন:
                      </label>
                      <label className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-all border border-emerald-600 shadow">
                        <Upload className="w-4 h-4 text-amber-300" />
                        <span>কম্পিউটার/মোবাইল থেকে লোগো সিলেক্ট করুন</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="relative flex py-1 items-center">
                      <div className="flex-grow border-t border-emerald-800"></div>
                      <span className="flex-shrink mx-3 text-[11px] text-emerald-400 font-bold">অথবা URL দিন</span>
                      <div className="flex-grow border-t border-emerald-800"></div>
                    </div>

                    <div>
                      <label className="block text-emerald-200 mb-1 text-xs font-semibold">
                        অনলাইন লোগো ইমেজ লিঙ্ক (Image URL):
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="https://example.com/logo.png"
                          value={theme.logoUrl || ''}
                          onChange={(e) => setTheme({ ...theme, logoUrl: e.target.value })}
                          className="flex-1 bg-emerald-950 border border-emerald-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAutoExtractColors()}
                          className="bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow cursor-pointer whitespace-nowrap"
                        >
                          <Wand2 className="w-4 h-4" />
                          <span>কালার ডিটেক্ট করুন</span>
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* 2. CURATED THEME PRESETS */}
              <div className="bg-emerald-900/60 border border-emerald-800 rounded-3xl p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-3 border-b border-emerald-800 pb-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300">
                    <Palette className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-serif text-white">
                      ২. ১-ক্লিকে রেডিমেড থিম কালার প্যালেট
                    </h3>
                    <p className="text-xs text-emerald-300/80">
                      নিচের যেকোনো সুন্দর অর্গানিক কালার কম্বিনেশন থেকে ১-ক্লিকে ওয়েবসাইট সাজাতে পারেন:
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
                  {[
                    {
                      name: 'রৌসা ইমারাল্ড (ডিফল্ট)',
                      primary: '#059669',
                      dark: '#022c22',
                      accent: '#d97706',
                      light: '#f0fdf4',
                    },
                    {
                      name: 'ডিপ অলিভ ও অম্বার',
                      primary: '#4d7c0f',
                      dark: '#1a2e05',
                      accent: '#b45309',
                      light: '#f7fee7',
                    },
                    {
                      name: 'বোটানিক্যাল টিল',
                      primary: '#0f766e',
                      dark: '#042f2e',
                      accent: '#c2410c',
                      light: '#f0fdfa',
                    },
                    {
                      name: 'রয়্যাল ব্রাউন ও গোল্ড',
                      primary: '#b45309',
                      dark: '#2e1005',
                      accent: '#047857',
                      light: '#fffbeb',
                    },
                    {
                      name: 'অর্গানিক বেরি রোজি',
                      primary: '#be185d',
                      dark: '#3b071e',
                      accent: '#d97706',
                      light: '#fdf2f8',
                    },
                    {
                      name: 'মডার্ন স্লেট ও ব্লু',
                      primary: '#334155',
                      dark: '#0f172a',
                      accent: '#0284c7',
                      light: '#f8fafc',
                    },
                  ].map((preset) => {
                    const isActive =
                      theme.primaryColor.toLowerCase() === preset.primary.toLowerCase() &&
                      theme.primaryDark.toLowerCase() === preset.dark.toLowerCase();
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          setTheme({
                            ...theme,
                            primaryColor: preset.primary,
                            primaryDark: preset.dark,
                            accentColor: preset.accent,
                            lightBg: preset.light,
                          });
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                          isActive
                            ? 'bg-emerald-950 border-amber-400 ring-2 ring-amber-400'
                            : 'bg-emerald-950/60 border-emerald-800 hover:border-emerald-600'
                        }`}
                      >
                        <span className="text-[11px] font-bold text-white line-clamp-1">
                          {preset.name}
                        </span>
                        <div className="flex h-5 rounded-md overflow-hidden border border-white/20">
                          <div className="flex-1" style={{ backgroundColor: preset.primary }}></div>
                          <div className="flex-1" style={{ backgroundColor: preset.dark }}></div>
                          <div className="flex-1" style={{ backgroundColor: preset.accent }}></div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. DETAILED MANUAL COLOR PICKERS */}
              <div className="bg-emerald-900/60 border border-emerald-800 rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-emerald-800 pb-3">
                  <div>
                    <h3 className="text-lg font-bold font-serif text-white">
                      ৩. কাস্টম কালার নির্বাচন (Manual Color Customizer)
                    </h3>
                    <p className="text-xs text-emerald-300/80">
                      ওয়েবসাইটের সুনির্দিষ্ট প্রতিটি সেকশনের জন্য নিজস্ব রঙ পছন্দ করুন:
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setTheme({
                        logoUrl: theme.logoUrl,
                        primaryColor: '#059669',
                        primaryDark: '#022c22',
                        accentColor: '#d97706',
                        lightBg: '#f0fdf4',
                      });
                    }}
                    className="text-xs text-emerald-400 hover:text-emerald-200 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>ডিফল্ট কালারে রিসেট</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  {/* Primary Color */}
                  <div className="bg-emerald-950 p-4 rounded-2xl border border-emerald-800 space-y-2">
                    <label className="block text-xs font-bold text-emerald-200">
                      প্রাইমারি মূল কালার (Primary)
                    </label>
                    <p className="text-[10px] text-emerald-400/80">বাটন, কার্ড বর্ডার ও প্রধান হাইলাইট</p>
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="color"
                        value={theme.primaryColor || '#059669'}
                        onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                      />
                      <input
                        type="text"
                        value={theme.primaryColor || '#059669'}
                        onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                        className="flex-1 bg-emerald-900 border border-emerald-700 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase font-mono"
                      />
                    </div>
                  </div>

                  {/* Header/Footer Dark Color */}
                  <div className="bg-emerald-950 p-4 rounded-2xl border border-emerald-800 space-y-2">
                    <label className="block text-xs font-bold text-emerald-200">
                      হেডার ও ফুটার কালার (Header & Footer)
                    </label>
                    <p className="text-[10px] text-emerald-400/80">নেভবার ও ফুটারের গভীর ব্যাকগ্রাউন্ড</p>
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="color"
                        value={theme.primaryDark || '#022c22'}
                        onChange={(e) => setTheme({ ...theme, primaryDark: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                      />
                      <input
                        type="text"
                        value={theme.primaryDark || '#022c22'}
                        onChange={(e) => setTheme({ ...theme, primaryDark: e.target.value })}
                        className="flex-1 bg-emerald-900 border border-emerald-700 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase font-mono"
                      />
                    </div>
                  </div>

                  {/* Accent Color */}
                  <div className="bg-emerald-950 p-4 rounded-2xl border border-emerald-800 space-y-2">
                    <label className="block text-xs font-bold text-emerald-200">
                      অ্যাকসেন্ট কালার (Accent / CTA)
                    </label>
                    <p className="text-[10px] text-emerald-400/80">"Order Now" বাটন ও বিশেষ ব্যাজ</p>
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="color"
                        value={theme.accentColor || '#d97706'}
                        onChange={(e) => setTheme({ ...theme, accentColor: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                      />
                      <input
                        type="text"
                        value={theme.accentColor || '#d97706'}
                        onChange={(e) => setTheme({ ...theme, accentColor: e.target.value })}
                        className="flex-1 bg-emerald-900 border border-emerald-700 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase font-mono"
                      />
                    </div>
                  </div>

                  {/* Light Background Tint */}
                  <div className="bg-emerald-950 p-4 rounded-2xl border border-emerald-800 space-y-2">
                    <label className="block text-xs font-bold text-emerald-200">
                      হালকা শেইড ব্যাকগ্রাউন্ড (Light Tint)
                    </label>
                    <p className="text-[10px] text-emerald-400/80">সফ্ট সেকশন কার্ড ও ব্যাকগ্রাউন্ড</p>
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="color"
                        value={theme.lightBg || '#f0fdf4'}
                        onChange={(e) => setTheme({ ...theme, lightBg: e.target.value })}
                        className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                      />
                      <input
                        type="text"
                        value={theme.lightBg || '#f0fdf4'}
                        onChange={(e) => setTheme({ ...theme, lightBg: e.target.value })}
                        className="flex-1 bg-emerald-900 border border-emerald-700 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase font-mono"
                      />
                    </div>
                  </div>

                </div>
              </div>

              {/* 4. REAL-TIME LIVE PREVIEW CARD */}
              <div className="bg-emerald-900/60 border border-emerald-800 rounded-3xl p-6 sm:p-8 space-y-4">
                <h3 className="text-lg font-bold font-serif text-white border-b border-emerald-800 pb-2">
                  ৪. লাইভ থিম রিয়েল-টাইম প্রিভিউ (Live Preview)
                </h3>

                <div className="bg-slate-100 rounded-2xl overflow-hidden shadow-2xl border border-slate-300">
                  
                  {/* Simulated Header */}
                  <div
                    className="p-3 px-6 flex justify-between items-center text-white"
                    style={{ backgroundColor: theme.primaryDark }}
                  >
                    <div className="flex items-center gap-2">
                      {theme.logoUrl ? (
                        <img src={theme.logoUrl} alt="Logo" className="w-7 h-7 rounded-full object-cover bg-white" />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-amber-300 font-bold text-xs">
                          R
                        </div>
                      )}
                      <span className="font-serif font-bold text-sm tracking-wide">ROWSA ORGANIC</span>
                    </div>

                    <button
                      type="button"
                      className="px-3 py-1 rounded-full text-xs font-bold text-white shadow"
                      style={{ backgroundColor: theme.accentColor }}
                    >
                      Order Now
                    </button>
                  </div>

                  {/* Simulated Content Area */}
                  <div className="p-6 space-y-4 bg-slate-50">
                    <div className="flex justify-between items-center">
                      <div>
                        <span
                          className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                          style={{ backgroundColor: theme.lightBg, color: theme.primaryColor }}
                        >
                          কালেকশন প্রিভিউ
                        </span>
                        <h4 className="font-serif text-base font-bold text-slate-800 mt-1">
                          রৌসা অর্গানিক আই প্যাক
                        </h4>
                      </div>

                      <button
                        type="button"
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow"
                        style={{ backgroundColor: theme.primaryColor }}
                      >
                        অর্ডার করুন
                      </button>
                    </div>

                    <div className="p-3 rounded-xl border flex justify-between items-center text-xs" style={{ borderColor: theme.primaryColor, backgroundColor: theme.lightBg }}>
                      <span className="font-bold text-slate-800">সর্বমোট মূল্য (ক্যাশ অন ডেলিভারি):</span>
                      <span className="font-extrabold text-sm" style={{ color: theme.accentColor }}>৳৪৯০</span>
                    </div>
                  </div>

                  {/* Simulated Footer */}
                  <div
                    className="p-3 text-center text-[10px] text-white/70"
                    style={{ backgroundColor: theme.primaryDark }}
                  >
                    © ROWSA ORGANIC SHOP. All rights reserved.
                  </div>

                </div>
              </div>

              {/* SAVE THEME BUTTON */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingSection === 'theme'}
                  className={`px-8 py-4 rounded-2xl shadow-xl transition-all flex items-center gap-2 text-base font-black cursor-pointer transform hover:-translate-y-0.5 ${
                    savedSection === 'theme'
                      ? 'bg-emerald-600 text-white border-2 border-emerald-300'
                      : 'bg-amber-400 hover:bg-amber-300 text-amber-950'
                  }`}
                >
                  {savingSection === 'theme' ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-amber-950" />
                      <span>সেভ করা হচ্ছে...</span>
                    </>
                  ) : savedSection === 'theme' ? (
                    <>
                      <Check className="w-5 h-5 text-emerald-200" />
                      <span>ব্র্যান্ডিং সেভ সম্পন্ন হয়েছে! ✓</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      <span>ব্র্যান্ডিং ও থিম সেভ করুন</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        )}
        {activeTab === 'settings' && (
          <div className="max-w-3xl mx-auto bg-emerald-900/60 border border-emerald-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-bold font-serif text-white">
              যোগাযোগ ও অর্ডার নোটিফিকেশন সেটিংস
            </h2>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-emerald-200 mb-1 font-semibold">
                    হেল্পলাইন ফোন নম্বর
                  </label>
                  <input
                    type="text"
                    value={contact.phone || ''}
                    onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                    className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-emerald-200 mb-1 font-semibold">
                    WhatsApp বিজনেস নম্বর (অর্ডার গ্রহনের জন্য)
                  </label>
                  <input
                    type="text"
                    placeholder="8801700000000"
                    value={contact.whatsapp || ''}
                    onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })}
                    className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                  <p className="text-[10px] text-emerald-400/60 mt-1">
                    মোবাইল কান্ট্রি কোড সহ (যেমন: 88017xxxxxxxx)
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-emerald-200 mb-1 font-semibold">
                  ইমেইল এড্রেস (কাস্টমারদের সাথে যোগাযোগের জন্য)
                </label>
                <input
                  type="email"
                  value={contact.email || ''}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-emerald-200 mb-1 font-semibold">
                  দোকান / শোরুম ঠিকানা
                </label>
                <input
                  type="text"
                  value={contact.address || ''}
                  onChange={(e) => setContact({ ...contact, address: e.target.value })}
                  className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-emerald-200 mb-1 font-semibold">
                    Facebook পেজ লিংক
                  </label>
                  <input
                    type="text"
                    value={contact.facebook || ''}
                    onChange={(e) => setContact({ ...contact, facebook: e.target.value })}
                    className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-emerald-200 mb-1 font-semibold">
                    Instagram আইডি লিংক
                  </label>
                  <input
                    type="text"
                    value={contact.instagram || ''}
                    onChange={(e) => setContact({ ...contact, instagram: e.target.value })}
                    className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={savingSection === 'settings'}
                  className={`px-6 py-3 rounded-xl font-bold transition-all shadow flex items-center gap-2 cursor-pointer text-sm ${
                    savedSection === 'settings'
                      ? 'bg-emerald-600 text-white border-2 border-emerald-300'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950'
                  }`}
                >
                  {savingSection === 'settings' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-950" />
                      <span>সেভ হচ্ছে...</span>
                    </>
                  ) : savedSection === 'settings' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-200" />
                      <span>সেটিংস সেভ হয়েছে! ✓</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>সেটিংস তথ্য সেভ করুন</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* TAB 7: BACKGROUND MUSIC SETTINGS */}
        {activeTab === 'music' && (
          <div className="bg-emerald-900/60 border border-emerald-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold font-serif text-white flex items-center gap-2">
                <Music className="w-5 h-5 text-amber-300" />
                <span>ব্যাকগ্রাউন্ড মিউজিক সেটিং (Background Soothing Music)</span>
              </h2>
              <p className="text-xs text-emerald-300/80 mt-1">
                ওয়েবসাইটে ভিসিটরদের জন্য ব্যাকগ্রাউন্ডে অটোমেটিক প্রশান্তিদায়ক সুর চালু রাখা এবং মিউজিক পরিবর্তন করার অপশন।
              </p>
            </div>

            <form onSubmit={handleSaveMusic} className="space-y-6">
              
              {/* Music Enabled Toggle */}
              <div className="bg-emerald-950/80 border border-emerald-800 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-white text-sm">ব্যাকগ্রাউন্ড মিউজিক চালু রাখুন (Music Auto-Play)</h3>
                  <p className="text-xs text-emerald-300/70 mt-0.5">
                    চালু রাখলে ভিসিটর ওয়েবসাইটে প্রবেশ করলেই অটোমেটিক রিলাক্সিং সুর শুনতে পাবেন।
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={music.enabled}
                    onChange={(e) => setMusic({ ...music, enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-emerald-900 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-emerald-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-400"></div>
                </label>
              </div>

              {/* Preset Track Selector */}
              <div className="bg-emerald-950/80 border border-emerald-800 rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-amber-300 text-sm flex items-center gap-2">
                  <Music className="w-4 h-4 text-amber-400" />
                  <span>রেডিমেড প্রশান্তিদায়ক সুর নির্বাচন করুন (Presets)</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      title: "1. 432Hz Deep Meditation Calm",
                      url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=meditation-relaxing-music-112328.mp3",
                      desc: "প্রাকৃতিক গভীর মেডিটেশন ও শান্তিদায়ক টোন"
                    },
                    {
                      title: "2. Soft Flute & Ambient Melody",
                      url: "https://cdn.pixabay.com/download/audio/2021/09/06/audio_403ff2ea9d.mp3?filename=soft-flute-meditation-10928.mp3",
                      desc: "কোমল বাঁশি ও প্রাকৃতিক রিদম"
                    },
                    {
                      title: "3. Deep Spa & Yoga Relaxing",
                      url: "https://cdn.pixabay.com/download/audio/2022/03/10/audio_c2a41f64f4.mp3?filename=calm-meditation-10118.mp3",
                      desc: "স্পা ও যোগা সেন্টারের অর্গানিক আবাহ"
                    },
                    {
                      title: "4. Gentle Rain & Peace Harmony",
                      url: "https://cdn.pixabay.com/download/audio/2022/10/14/audio_9939af94a3.mp3?filename=gentle-rain-meditation-122852.mp3",
                      desc: "বৃষ্টির মিষ্টি শব্দ ও প্রশান্তিদায়ক সুর"
                    }
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setMusic({ ...music, audioUrl: preset.url })}
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                        music.audioUrl === preset.url
                          ? 'bg-amber-400/20 border-amber-400 text-amber-300 ring-1 ring-amber-400/50'
                          : 'bg-emerald-900/60 border-emerald-800 text-emerald-200 hover:bg-emerald-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white">{preset.title}</span>
                        {music.audioUrl === preset.url && (
                          <Check className="w-4 h-4 text-amber-400 shrink-0" />
                        )}
                      </div>
                      <span className="text-[11px] text-emerald-300/70 mt-1">{preset.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom MP3 Audio URL */}
              <div className="bg-emerald-950/80 border border-emerald-800 rounded-2xl p-5 space-y-3">
                <label className="block text-xs font-bold text-emerald-200">
                  অথবা কাস্টম অডিও (MP3/WAV) লিংক দিন:
                </label>
                <input
                  type="text"
                  placeholder="https://example.com/your-music.mp3"
                  value={music.audioUrl}
                  onChange={(e) => setMusic({ ...music, audioUrl: e.target.value })}
                  className="w-full bg-emerald-900/90 border border-emerald-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-emerald-600 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                
                {/* Custom File Upload Helper */}
                <div>
                  <label className="block text-[11px] text-emerald-400/80 mb-1">
                    অথবা কম্পিউটার/ফোন থেকে MP3 ফাইল আপলোড করুন (Max 15MB):
                  </label>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 15 * 1024 * 1024) {
                        alert('অডিও ফাইলের সাইজ ১৫ MB এর নিচে হতে হবে।');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        if (reader.result) {
                          setMusic({ ...music, audioUrl: reader.result as string });
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                    className="block w-full text-xs text-emerald-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-800 file:text-amber-300 hover:file:bg-emerald-700 cursor-pointer"
                  />
                </div>
              </div>

              {/* Sound Volume Slider & Test Player */}
              <div className="bg-emerald-950/80 border border-emerald-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-amber-300" />
                    <span>সাউন্ড ভলিউম (Sound Volume): {Math.round((music.volume ?? 0.4) * 100)}%</span>
                  </label>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={music.volume ?? 0.4}
                  onChange={(e) => setMusic({ ...music, volume: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-emerald-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />

                {/* Admin Live Test Audio Element */}
                <div className="pt-2 border-t border-emerald-800/60 flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs text-emerald-300/80">এডমিন টেস্ট প্লেয়ার (গান প্লে করে দেখতে পারেন):</span>
                  <audio
                    src={music.audioUrl}
                    controls
                    className="h-8 max-w-xs rounded-lg accent-amber-400"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingSection === 'music'}
                  className={`px-8 py-3.5 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 cursor-pointer text-sm ${
                    savedSection === 'music'
                      ? 'bg-emerald-600 text-white border-2 border-emerald-300'
                      : 'bg-amber-400 hover:bg-amber-300 text-amber-950'
                  }`}
                >
                  {savingSection === 'music' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-amber-950" />
                      <span>সেভ হচ্ছে...</span>
                    </>
                  ) : savedSection === 'music' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-200" />
                      <span>মিউজিক সেটিং সেভ হয়েছে! ✓</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>মিউজিক সেটিং সেভ করুন</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        )}

      </div>

      {/* REUSABLE PRODUCT DELETE CONFIRMATION MODAL */}
      {deleteConfirmProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-emerald-950 border border-red-500/50 rounded-3xl p-6 sm:p-8 max-w-md w-full text-white shadow-2xl space-y-6 transform transition-all scale-100">
            
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-2xl bg-red-950 border border-red-700/60 text-red-400 shrink-0 shadow-inner">
                <Trash2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-serif text-white">
                  প্রোডাক্ট ডিলিট নিশ্চিতকরণ
                </h3>
                <p className="text-xs text-red-300 font-semibold mt-0.5">
                  আপনি কি নিশ্চিত যে এই প্রোডাক্টটি মুছে ফেলতে চান?
                </p>
              </div>
            </div>

            <div className="bg-emerald-900/80 border border-emerald-800 rounded-2xl p-4 text-xs space-y-2">
              <p className="text-emerald-200">
                প্রোডাক্টের নাম: <strong className="text-amber-300 text-sm">{deleteConfirmProduct.name}</strong>
              </p>
              <p className="text-emerald-300/80 text-[11px] leading-relaxed">
                ⚠️ সতর্কবার্তা: এটি নিশ্চিত করলে ওয়েবসাইটের প্রোডাক্ট ক্যাটালগ এবং শপ পেজ থেকে প্রোডাক্টটি স্থায়ীভাবে মুছে যাবে।
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-emerald-900">
              <button
                type="button"
                onClick={() => setDeleteConfirmProduct(null)}
                className="px-5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-emerald-200 font-bold text-xs transition-colors cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={() => handleDeleteProduct(deleteConfirmProduct.id, true)}
                className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>হ্যাঁ, ডিলিট করুন</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {selectedOrderForModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto"
          onClick={() => setSelectedOrderForModal(null)}
        >
          <div
            className="relative bg-emerald-950 border border-emerald-700/80 rounded-3xl max-w-xl w-full text-white shadow-2xl overflow-hidden my-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-emerald-800 bg-emerald-900/60">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-amber-300 font-serif">অর্ডার #{selectedOrderForModal.id}</h3>
                  <p className="text-[11px] text-emerald-400/80 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3 text-emerald-400" />
                    <span>তারিখ: {new Date(selectedOrderForModal.createdAt).toLocaleString('bn-BD')}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrderForModal(null)}
                className="p-2 rounded-full bg-emerald-900 hover:bg-emerald-800 text-emerald-300 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs sm:text-sm">
              {/* Customer Info */}
              <div className="bg-emerald-900/40 border border-emerald-800/80 rounded-2xl p-4 space-y-3">
                <h4 className="font-bold text-emerald-300 text-xs uppercase tracking-wider border-b border-emerald-800/60 pb-1.5 flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                  <span>গ্ৰাহকের তথ্য (Customer Details)</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-emerald-400/70 text-[11px] block">গ্ৰাহকের নাম:</span>
                    <span className="font-bold text-white text-base">{selectedOrderForModal.customerName}</span>
                  </div>
                  <div>
                    <span className="text-emerald-400/70 text-[11px] block">ফোন নম্বর:</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <a
                        href={`tel:${selectedOrderForModal.phone}`}
                        className="font-mono font-bold text-amber-300 hover:underline text-sm"
                      >
                        {selectedOrderForModal.phone}
                      </a>
                      <a
                        href={`https://wa.me/88${selectedOrderForModal.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-2.5 h-2.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                  <div className="sm:col-span-2 pt-1 border-t border-emerald-800/40">
                    <span className="text-emerald-400/70 text-[11px] block">পূর্ণাঙ্গ ডেলিভারি ঠিকানা:</span>
                    <p className="text-white font-medium mt-0.5 text-xs sm:text-sm leading-relaxed">
                      {selectedOrderForModal.fullAddress}
                      {selectedOrderForModal.thana ? `, থানা/উপজিলা: ${selectedOrderForModal.thana}` : ''}
                      {selectedOrderForModal.district ? `, জেলা: ${selectedOrderForModal.district}` : ''}
                    </p>
                    <span className="inline-block mt-2 text-[11px] bg-emerald-950 px-3 py-1 rounded-lg text-emerald-300 border border-emerald-700 font-bold">
                      {selectedOrderForModal.deliveryArea === 'rangpur'
                        ? 'রংপুরের ভেতরে (ডেলিভারি চার্জ: ৳৮০)'
                        : selectedOrderForModal.deliveryArea === 'inside_dhaka'
                        ? 'ঢাকার ভেতরে (ডেলিভারি চার্জ: ৳১২০)'
                        : `সারাদেশে (ডেলিভারি চার্জ: ৳${selectedOrderForModal.deliveryFee || 150})`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Product Details */}
              <div className="bg-emerald-900/40 border border-emerald-800/80 rounded-2xl p-4 space-y-3">
                <h4 className="font-bold text-emerald-300 text-xs uppercase tracking-wider border-b border-emerald-800/60 pb-1.5 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-emerald-400" />
                  <span>অর্ডার করা প্রোডাক্টের বিবরণ</span>
                </h4>
                <div className="flex justify-between items-center bg-emerald-950/80 p-3.5 rounded-xl border border-emerald-800">
                  <div>
                    <span className="font-bold text-white text-sm sm:text-base block">{selectedOrderForModal.productName}</span>
                    <span className="text-xs text-emerald-400/80 font-medium">
                      একক মূল্য: ৳{selectedOrderForModal.productPrice} × {selectedOrderForModal.quantity} টি
                    </span>
                  </div>
                  <span className="font-bold text-amber-300 text-base sm:text-lg">
                    ৳{selectedOrderForModal.productPrice * selectedOrderForModal.quantity}
                  </span>
                </div>

                <div className="space-y-2 pt-2 text-xs border-t border-emerald-800/60">
                  <div className="flex justify-between text-emerald-200">
                    <span>প্রোডাক্ট মোট:</span>
                    <span className="font-semibold">৳{selectedOrderForModal.productPrice * selectedOrderForModal.quantity}</span>
                  </div>
                  <div className="flex justify-between text-emerald-200">
                    <span>ডেলিভারি চার্জ:</span>
                    <span className="font-semibold">৳{selectedOrderForModal.deliveryFee || (selectedOrderForModal.deliveryArea === 'rangpur' ? 80 : selectedOrderForModal.deliveryArea === 'inside_dhaka' ? 120 : 150)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-amber-300 pt-2 border-t border-emerald-700/80">
                    <span>সর্বমোট প্রদেয় মূল্য:</span>
                    <span className="text-base">৳{selectedOrderForModal.totalAmount}</span>
                  </div>
                </div>
              </div>

              {/* Status Selector */}
              <div className="bg-emerald-900/40 border border-emerald-800/80 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-emerald-200 block">বর্তমান অর্ডার স্ট্যাটাস:</span>
                  <span className="text-[11px] text-emerald-400/70">স্ট্যাটাস পরিবর্তন করতে সিলেক্ট করুন</span>
                </div>
                <select
                  value={selectedOrderForModal.status}
                  onChange={(e) => {
                    const newStatus = e.target.value as any;
                    handleUpdateOrderStatus(selectedOrderForModal.id, newStatus);
                    setSelectedOrderForModal({ ...selectedOrderForModal, status: newStatus });
                  }}
                  className="bg-emerald-950 text-amber-300 border border-emerald-700 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer"
                >
                  <option value="pending">পেন্ডিং (Pending)</option>
                  <option value="confirmed">কনফার্মড (Confirmed)</option>
                  <option value="shipped">শিপড (Shipped)</option>
                  <option value="delivered">ডেলিভার্ড (Delivered)</option>
                  <option value="cancelled">ক্যান্সেলড (Cancelled)</option>
                </select>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-emerald-900/80 border-t border-emerald-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmOrder(selectedOrderForModal);
                }}
                className="px-4 py-2 bg-red-950 hover:bg-red-900 text-red-300 border border-red-800 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>অর্ডার ডিলিট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedOrderForModal(null)}
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE ORDER CONFIRMATION MODAL */}
      {deleteConfirmOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setDeleteConfirmOrder(null)}
        >
          <div
            className="bg-emerald-950 border border-red-600/80 rounded-2xl p-6 max-w-md w-full text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-red-400">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-lg font-serif">অর্ডার মুছে ফেলার নিশ্চয়তা</h3>
            </div>
            <p className="text-xs text-emerald-200/90 leading-relaxed">
              আপনি কি নিশ্চিত যে অর্ডার <span className="font-bold text-amber-300">#{deleteConfirmOrder.id}</span> (গ্রাহক: {deleteConfirmOrder.customerName}) সম্পূর্ণ মুছে ফেলতে চান? এটি মুছে ফেললে অর্ডার হিস্টোরি থেকে স্থায়ীভাবে ডিলিট হয়ে যাবে।
            </p>
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-emerald-900">
              <button
                type="button"
                onClick={() => setDeleteConfirmOrder(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-900 hover:bg-emerald-800 text-emerald-200 transition-colors cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={() => handleDeleteOrder(deleteConfirmOrder.id)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white shadow transition-colors cursor-pointer"
              >
                হ্যাঁ, ডিলিট করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
