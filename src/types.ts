export type CurrencyCode = 'MZN' | 'USD' | 'ZAR' | 'CNY';

export interface PriceTier {
  minQty: number;
  maxQty: number | null;
  priceMzn: number;
}

export interface Product {
  id: string;
  title: string;
  category: string;
  subCategory: string;
  image: string;
  gallery: string[];
  minPriceMzn: number;
  maxPriceMzn: number;
  priceTiers: PriceTier[];
  moq: number;
  moqUnit: string;
  soldCount: number;
  repurchaseRate: number;
  verified: boolean;
  supplierName: string;
  supplierYears: number;
  originCountry: 'CN' | 'MZ' | 'ZA' | 'PT' | 'TR' | 'AE';
  originCity: string;
  responseRate: number;
  rating: number;
  isSale?: boolean;
  hasCeBadge?: boolean;
  hasEcoBadge?: boolean;
  isDropshipping?: boolean;
  readyToShipMz?: boolean;
  variants: string[];
  specs: Record<string, string>;
  weightKg: number;
  cbmPerUnit: number;
  tags: string[];
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
  subCategories: string[];
  featuredImage: string;
}

export interface MozambiqueLocation {
  id: string;
  province: string;
  city: string;
  port: 'Porto de Maputo' | 'Porto da Beira' | 'Porto de Nacala';
  seaDays: string;
  airDays: string;
  localCourierDays: string;
  lastMileFeeMzn: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant: string;
  shippingMethod: 'sea' | 'air' | 'local';
}

export interface RfqRequest {
  id: string;
  productName: string;
  category: string;
  quantity: number;
  unit: string;
  targetPriceMzn: string;
  destinationCity: string;
  details: string;
  status: 'Aguardando Cotações' | '3 Cotações Recebidas' | 'Em Negociação';
  createdAt: string;
  quotesCount: number;
}

export interface Order {
  id: string;
  userEmail?: string;
  date: string;
  items: { title: string; qty: number; priceMzn: number; image: string }[];
  totalMzn: number;
  status: 'Em Trânsito Marítimo' | 'Desembaraço Aduaneiro (Maputo)' | 'Pronto para Levantamento' | 'Entregue' | 'Aguardando Pagamento';
  paymentMethod: string;
  paymentStatus?: 'Pago (Stripe)' | 'Pago (M-Pesa/e-Mola)' | 'Aguardando Confirmação' | 'Reembolsado';
  stripeSessionId?: string;
  trackingCode: string;
  port: string;
  eta: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'supplier';
  text: string;
  time: string;
}

export interface ChatThread {
  id: string;
  supplierName: string;
  originCountry: string;
  verified: boolean;
  productTitle: string;
  productImage: string;
  unread: number;
  messages: ChatMessage[];
}
