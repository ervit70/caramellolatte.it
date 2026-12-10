export type ProductCategory =
  | 'Creme & Trattamenti'
  | 'Pastiglie & Integratori'
  | 'Trucchi & Make-up'
  | 'Sieri & Elisir';

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  format: string; // es. "50 ml", "90 Compresse", "Palette 6x2g"
  description: string;
  ingredients: string; // INCI / Principi attivi
  usageInstructions: string;
  imageUrl: string;
  stock: number;
  active: boolean; // Se false, il prodotto è disattivato e nascosto ai clienti
  featured?: boolean;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PaymentMethodType =
  | 'card_stripe_nexi'
  | 'bank_transfer_iban'
  | 'paypal'
  | 'cash_on_delivery';

export type OrderStatus =
  | 'Da Verificare / In Attesa'
  | 'Pagato — Da Spedire'
  | 'Spedito'
  | 'Consegnato'
  | 'Annullato';

export interface GuestCustomerDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  region: string;
  province: string;
  city: string;
  locality: string; // Località / Frazione
  postalCode: string; // CAP
  streetAddress: string; // Via / Piazza e Numero Civico
  taxCodeOrVat?: string; // Codice Fiscale o P.IVA opzionale per fattura
  deliveryNotes?: string;
}

export interface OrderItemRecord {
  productId: string;
  sku: string;
  productName: string;
  category: ProductCategory;
  unitPrice: number;
  quantity: number;
  format: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  customer: GuestCustomerDetails;
  items: OrderItemRecord[];
  subtotal: number;
  shippingCost: number;
  codFee: number;
  total: number;
  paymentMethod: PaymentMethodType;
  status: OrderStatus;
}

export interface NewsletterSubscriber {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  subscribedAt: string;
  active: boolean;
}

export interface NewsletterCampaignLog {
  id: string;
  subject: string;
  body: string;
  bccRecipientsCount: number;
  bccListText: string;
  sentAt: string;
}

export interface StoreSettings {
  storeName: string;
  companyLegalName: string;
  vatNumber: string;
  supportEmail: string;
  supportPhone: string;
  bankAccountHolder: string;
  bankName: string;
  iban: string;
  bicSwift: string;
  stripeOrNexiPaymentLink: string;
  paypalMeOrBusinessEmail: string;
  shippingStandardCost: number;
  freeShippingThreshold: number;
  cashOnDeliveryFee: number;
  adminPassword: string;
  arubaSmtpSenderEmail: string;
}

export interface FullStoreBackup {
  version: string;
  exportedAt: string;
  settings: StoreSettings;
  products: Product[];
  orders: Order[];
  subscribers: NewsletterSubscriber[];
  campaigns: NewsletterCampaignLog[];
}
