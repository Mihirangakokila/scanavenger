export interface Product {
  id: number;
  slug: string;
  name: string;
  shortName: string;
  sku: string;
  price: number;
  regularPrice: number;
  onSale: boolean;
  inStock: boolean;
  isOpenBox: boolean;
  isAccessory: boolean;
  categories: string[];
  scannerTypes: string[]; // 'accessories' | 'with-stand' | 'without-stand' | 'mini'
  barcodeTypes: string[]; // '1d' | '1d-2d'
  priceBucket: string; // 'under-10' | '25-40' | '40-75' | 'over-75'
  images: string[];
  rating: number;
  reviewCountLabel: string; // e.g. "+1400 Reviews"
  reviewCount: number;
  starIcons?: string[];
  features: { icon?: string; text: string }[];
  descriptionHtml: string;
  shortDescription: string;
  highlights: { title: string; text: string }[];
  quickStartSteps: string[];
  includedItems: string[];
  specs: { label: string; value: string }[];
  manuals: { label: string; url: string }[];
  reviews: {
    author: string;
    date: string;
    rating: number;
    title?: string;
    body: string;
    source?: string;
  }[];
  warrantyAddonPrice: number;
  compatibleOS: string[];
  // Extended 1:1 PDP template fields (3746.css)
  pageTitle?: string;
  hasAddToCart?: boolean;
  hasStockBadge?: boolean;
  hasWarrantyAddon?: boolean;
  warrantyAddonLabel?: string;
  warrantyAddonDescription?: string;
  bulkTable?: { qty: string; price: string; discount: string }[];
  pdpBullets?: { icon: string; text: string }[];
  scannerTypeItems?: { icon: string; text: string }[];
  hasCompatibility?: boolean;
  hasCertifications?: boolean;
  shortHighlights?: { icon: string; title: string; html: string }[];
  descriptionBanner?: string;
  quickStartCards?: { icon: string; text: string }[];
  descFeaturesTop?: { icon: string; title: string; html: string }[];
  descriptionMidBanner?: string;
  descFeaturesBottom?: { icon: string; title: string; html: string }[];
  hasIncludedAccordion?: boolean;
  includedCards?: { icon: string; text: string }[];
  hasSpecsAccordion?: boolean;
  specDiagramImage?: string;
  specDimensions?: string[];
  specWeight?: string;
  specBarcodeCompat?: string[];
  hasManualsAccordion?: boolean;
  hasReviewsAccordion?: boolean;
  reviewsTotalAvailable?: number;
}

export interface ComparisonModel {
  id: number;
  slug: string;
  name: string;
  image: string;
  onSale: boolean;
  specs: Record<string, string>;
}

export interface HelpArticle {
  slug: string;
  path: string;
  title: string;
  category: string;
  excerpt: string;
  html: string;
}

export interface IndustryPageData {
  slug: string;
  title: string;
  group: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  heroIcon?: string;
  includesHeading: string;
  includesCards: { icon?: string; title: string; text: string }[];
  useCases: { title: string; text: string; image?: string }[];
  comparisonRows?: { label: string; values: string[] }[];
  rawSectionsHtml?: string;
}

export interface StaticPageData {
  slug: string;
  path: string;
  title: string;
  html: string;
}

export interface BlogPostData {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  featuredImage?: string;
  html: string;
}

export interface FaqItem {
  question: string;
  answerHtml: string;
}

export interface VideoItem {
  title: string;
  embedUrl: string;
  thumbnail?: string;
  model?: string;
}

export interface CartItem {
  key: string;
  productId: number;
  slug: string;
  name: string;
  sku: string;
  image: string;
  unitPrice: number;
  regularPrice: number;
  quantity: number;
  extendedWarranty: boolean;
  warrantyPrice: number;
}

export interface OrderRecord {
  orderNumber: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  bulkDiscount: number;
  couponDiscount: number;
  shippingCost: number;
  priorityHandling: boolean;
  shippingInsurance: boolean;
  total: number;
  savings: number;
  shippingMethod: 'free' | 'express';
  paymentMethod: 'card' | 'paypal';
  stripePaymentIntentId?: string;
  billing: {
    firstName: string;
    lastName: string;
    email: string;
    company?: string;
    country: string;
    street: string;
    apt?: string;
    state: string;
    city: string;
    zip: string;
    phone: string;
    notes?: string;
  };
}

export type RegionCode = 'US' | 'AU' | 'UK' | 'EU' | 'CA' | 'JP';
