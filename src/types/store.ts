export type MainCategory = 'sarees' | 'dresses';

export type MoreCollectionSlug =
  | 'new-arrivals'
  | 'premium-collection'
  | 'festive-specials'
  | 'wedding-collection'
  | 'exclusive-designs'
  | 'best-sellers';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: MainCategory;
  subcategory: string; // e.g. 'Designer Sarees', 'Anarkali Dresses'
  collections: MoreCollectionSlug[];
  price: number;
  mrp: number;
  fabric: string;
  colors: ProductColor[];
  sizes: string[];
  occasion: string;
  stock: number;
  featured: boolean;
  visible: boolean;
  images: string[];
  description: string;
  careInstructions: string;
  createdAt: string;
  popularity: number;
  isPlaceholder?: boolean;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  group: 'sarees' | 'dresses' | 'more';
  image: string;
  description: string;
  order: number;
}

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaPrimaryText: string;
  ctaPrimaryLink: string;
  ctaSecondaryText: string;
  ctaSecondaryLink: string;
  image: string;
}

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  rating: number;
  text: string;
  itemPurchased: string;
}

export interface GalleryItem {
  id: string;
  image: string;
  caption: string;
  link?: string;
}

export type HomeSectionId =
  | 'hero'
  | 'marquee'
  | 'shop-by-category'
  | 'saree-strip'
  | 'dress-strip'
  | 'new-arrivals'
  | 'premium-collection'
  | 'festive-wedding'
  | 'exclusive-bestsellers'
  | 'why-mahi'
  | 'testimonials'
  | 'gallery'
  | 'visit-store'
  | 'newsletter';

export interface HomepageConfig {
  heroSlides: HeroSlide[];
  marqueeText: string;
  sectionOrder: HomeSectionId[];
  hiddenSections: HomeSectionId[];
  festivalCountdownTarget: string; // ISO string
  festivalBannerTitle: string;
  festivalBannerSubtitle: string;
  weddingBannerTitle: string;
  weddingBannerSubtitle: string;
  testimonials: Testimonial[];
  galleryImages: GalleryItem[];
  storeAddress: string;
  storeMapEmbedUrl: string;
  storeMapLink: string;
}

export type OrderStatus = 'pending' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  color: string;
  size: string;
  image: string;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending_cod' | 'failed';
  razorpayPaymentId?: string;
  status: OrderStatus;
  emailDispatched: boolean;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  minOrder: number;
  active: boolean;
  description: string;
}

export interface PolicyContent {
  returnPolicy: string[];
  exchangePolicy: string[];
  refundPolicy: string[];
  cancellationPolicy: string[];
  shippingPolicy: string[];
  privacyPolicy: string[];
  termsConditions: string[];
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string; // 917382057157
  email: string;
  address: string;
  logoUrl: string;
  primaryColor: string;
  goldColor: string;
  accentColor: string;
  codEnabled: boolean;
  upiEnabled: boolean;
  cardEnabled: boolean;
  netbankingEnabled: boolean;
  freeShippingThreshold: number;
  flatShippingCharge: number;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  policies: PolicyContent;
}

export interface SavedAddress {
  id: string;
  label: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  addresses: SavedAddress[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor: string;
  selectedSize: string;
}
