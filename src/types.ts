export type CategorySlug = string;

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  description: string;
  imageUrl: string;
  order: number;
}

export interface ProductCropStyle {
  objectPosition: string;
  scale?: number;
  filter?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  categorySlug: CategorySlug;
  weight: string;
  price: number;
  promoPrice: number | null;
  stock: number;
  description: string;
  storageTips: string;
  imageUrl: string;
  cropStyle?: ProductCropStyle;
  isActive: boolean;
  isBestseller: boolean;
  isNew: boolean;
  createdAt: string;
}

export interface BundlePackage {
  id: string;
  name: string;
  tagline: string;
  description: string;
  targetAudience: string;
  itemsSummary: string[];
  originalPrice: number;
  promoPrice: number;
  imageUrl: string;
  cropStyle?: ProductCropStyle;
  isActive: boolean;
}

export interface CartItem {
  id: string; // product id or bundle id
  kind: 'product' | 'bundle';
  name: string;
  categoryLabel: string;
  weightOrSummary: string;
  unitPrice: number;
  originalPrice: number;
  imageUrl: string;
  cropStyle?: ProductCropStyle;
  quantity: number;
  maxStock: number;
}

export type InstantCourierId =
  | 'spx_instant'
  | 'grab_instant'
  | 'gojek_instant'
  | 'lalamove';

export type ShippingMethod =
  | 'pickup'
  | 'local_courier'
  | InstantCourierId
  | 'instant_confirm';

export type OrderStatus =
  | 'Menunggu Konfirmasi WA'
  | 'Dikonfirmasi'
  | 'Selesai'
  | 'Dibatalkan';

export type PaymentMethodId = 'qris' | 'bca' | 'bni';

export interface CustomerCheckoutInfo {
  fullName: string;
  whatsapp: string;
  address: string;
  district: string;
  city: string;
  notes: string;
  shippingMethod: ShippingMethod;
  paymentMethod?: PaymentMethodId;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  createdAt: string;
  customer: CustomerCheckoutInfo;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  shippingPendingConfirm: boolean;
  total: number;
  status: OrderStatus;
  whatsappMessage: string;
}

export interface StoreSettings {
  storeName: string;
  slogan: string;
  heroDescription: string;
  whatsappNumber: string; // e.g. 085875273824
  shopeeUrl: string;
  logoUrl: string;
  announcementText: string;
  showAnnouncement: boolean;
  localCourierFee: number;
  freeShippingThreshold: number;
  operatingHours: string;
  storeAddress: string;
  qrisNmid?: string;
  qrisImageUrl?: string;
  bankBcaAccount?: string;
  bankBniAccount?: string;
  paymentDeadlineText?: string;
}

export type PageView =
  | 'home'
  | 'products'
  | 'promo'
  | 'about'
  | 'guide'
  | 'contact'
  | 'checkout'
  | 'admin';

export type ProductSortOption =
  | 'all'
  | 'price_asc'
  | 'price_desc'
  | 'promo'
  | 'newest'
  | 'bestseller';
