export interface SubProduct {
  id: string;
  name: string;
  price: number;
  inStock?: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  description: string;
  image: string;
  inStock: boolean;
  badge?: string;
  category?: string;
  isBundle?: boolean;
  subProducts?: SubProduct[];
}

export interface HeroContent {
  heading: string;
  subheading: string;
  ctaText: string;
  heroImage: string;
}

export interface WhyChooseUsItem {
  id: string;
  iconName: string;
  title: string;
  description: string;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  avatar?: string;
}

export interface ContactSettings {
  phone: string;
  email: string;
  whatsapp: string;
  address: string;
  facebook: string;
  instagram: string;
}

export interface ThemeSettings {
  logoUrl?: string;
  primaryColor: string;
  primaryDark: string;
  accentColor: string;
  lightBg: string;
}

export interface MusicSettings {
  enabled: boolean;
  audioUrl: string;
  volume?: number;
}

export interface SiteData {
  theme?: ThemeSettings;
  hero: HeroContent;
  products: Product[];
  whyChooseUs: WhyChooseUsItem[];
  testimonials: Testimonial[];
  contact: ContactSettings;
  music?: MusicSettings;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  district: string;
  thana: string;
  fullAddress: string;
  deliveryArea: 'rangpur' | 'inside_dhaka' | 'outside_dhaka' | string;
  deliveryFee: number;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface PlaceOrderPayload {
  customerName: string;
  phone: string;
  district: string;
  thana: string;
  fullAddress: string;
  deliveryArea: 'rangpur' | 'inside_dhaka' | 'outside_dhaka' | string;
  productId: string;
  quantity: number;
  customProductName?: string;
  customProductPrice?: number;
}
