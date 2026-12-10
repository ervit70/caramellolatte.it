import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  Firestore,
  doc,
  getDocFromServer,
  setDoc,
  deleteDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  Product,
  Order,
  NewsletterSubscriber,
  NewsletterCampaignLog,
  StoreSettings,
} from './types';

const app = initializeApp(firebaseConfig);
let db: Firestore;
try {
  db = initializeFirestore(
    app,
    {
      experimentalForceLongPolling: true,
    },
    firebaseConfig.firestoreDatabaseId
  );
} catch {
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}
export { db };
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export async function signInAdminWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutAdmin() {
  return signOut(auth);
}

// Helper to sanitize ID to match ^[a-zA-Z0-9_\-]+$ and maxLength 128
export function sanitizeDocId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `doc-${Date.now()}`;
}

// 1. Save Product (Admin only) — strictly matches firebase-blueprint.json & firestore.rules
export async function saveProductToFirestore(product: Product): Promise<void> {
  const safeId = sanitizeDocId(product.id);
  const path = `products/${safeId}`;
  const payload: Record<string, unknown> = {
    id: safeId,
    sku: (product.sku || 'LB-000').slice(0, 64),
    name: (product.name || 'Prodotto').slice(0, 200),
    subtitle: (product.subtitle || '').slice(0, 300),
    category: product.category,
    price: Number(product.price) >= 0 ? Number(product.price) : 0,
    format: (product.format || '50 ml').slice(0, 100),
    description: (product.description || '').slice(0, 3000),
    ingredients: (product.ingredients || '').slice(0, 2000),
    imageUrl: (product.imageUrl || '').slice(0, 600000),
    stock: Math.max(0, Math.round(Number(product.stock) || 0)),
    active: Boolean(product.active),
    createdAt: (product.createdAt || new Date().toISOString()).slice(0, 64),
  };

  if (
    typeof product.compareAtPrice === 'number' &&
    product.compareAtPrice >= 0
  ) {
    payload.compareAtPrice = Number(product.compareAtPrice);
  }
  if (product.usageInstructions) {
    payload.usageInstructions = product.usageInstructions.slice(0, 1500);
  }
  if (typeof product.featured === 'boolean') {
    payload.featured = product.featured;
  }

  try {
    await setDoc(doc(db, 'products', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromFirestore(
  productId: string
): Promise<void> {
  const safeId = sanitizeDocId(productId);
  const path = `products/${safeId}`;
  try {
    await deleteDoc(doc(db, 'products', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 2. Create Guest Order (Unauthenticated Guest Allowed!)
export async function createGuestOrderInFirestore(order: Order): Promise<void> {
  const safeId = sanitizeDocId(order.id);
  const path = `orders/${safeId}`;
  const itemsSummary = JSON.stringify(order.items).slice(0, 5000);

  const payload: Record<string, unknown> = {
    id: safeId,
    orderNumber: order.orderNumber.slice(0, 64),
    createdAt: order.createdAt.slice(0, 64),
    firstName: order.customer.firstName.slice(0, 100),
    lastName: order.customer.lastName.slice(0, 100),
    email: order.customer.email.slice(0, 150),
    phone: order.customer.phone.slice(0, 50),
    region: order.customer.region.slice(0, 100),
    province: order.customer.province.slice(0, 60),
    city: order.customer.city.slice(0, 100),
    locality: order.customer.locality.slice(0, 150),
    postalCode: order.customer.postalCode.slice(0, 10),
    streetAddress: order.customer.streetAddress.slice(0, 250),
    itemsSummary,
    subtotal: Number(order.subtotal) || 0,
    shippingCost: Number(order.shippingCost) || 0,
    codFee: Number(order.codFee) || 0,
    total: Number(order.total) || 0,
    paymentMethod: order.paymentMethod,
    status: order.status,
  };

  if (order.customer.taxCodeOrVat) {
    payload.taxCodeOrVat = order.customer.taxCodeOrVat.slice(0, 50);
  }
  if (order.customer.deliveryNotes) {
    payload.deliveryNotes = order.customer.deliveryNotes.slice(0, 500);
  }

  try {
    await setDoc(doc(db, 'orders', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// 3. Create Public Newsletter Subscription (Unauthenticated Guest Allowed!)
export async function createSubscriberInFirestore(
  sub: NewsletterSubscriber
): Promise<void> {
  const safeId = sanitizeDocId(sub.id);
  const path = `newsletter_subscribers/${safeId}`;
  const payload = {
    id: safeId,
    firstName: sub.firstName.slice(0, 100),
    lastName: sub.lastName.slice(0, 100),
    email: sub.email.slice(0, 150),
    subscribedAt: sub.subscribedAt.slice(0, 64),
    active: Boolean(sub.active),
  };

  try {
    await setDoc(doc(db, 'newsletter_subscribers', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSubscriberFromFirestore(
  subId: string
): Promise<void> {
  const safeId = sanitizeDocId(subId);
  const path = `newsletter_subscribers/${safeId}`;
  try {
    await deleteDoc(doc(db, 'newsletter_subscribers', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 4. Log Newsletter Campaign (Admin only)
export async function createCampaignInFirestore(
  campaign: NewsletterCampaignLog
): Promise<void> {
  const safeId = sanitizeDocId(campaign.id);
  const path = `newsletter_campaigns/${safeId}`;
  const payload = {
    id: safeId,
    subject: campaign.subject.slice(0, 300),
    body: campaign.body.slice(0, 10000),
    bccRecipientsCount: Math.max(0, Math.round(campaign.bccRecipientsCount)),
    bccListText: (campaign.bccListText || ' ').slice(0, 10000),
    sentAt: campaign.sentAt.slice(0, 64),
  };

  try {
    await setDoc(doc(db, 'newsletter_campaigns', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// 5. Save Store Settings (Admin only)
export async function saveStoreSettingsToFirestore(
  settings: StoreSettings
): Promise<void> {
  const path = 'store_settings/main';
  const payload = {
    storeName: settings.storeName.slice(0, 150),
    companyLegalName: settings.companyLegalName.slice(0, 150),
    vatNumber: settings.vatNumber.slice(0, 50),
    supportEmail: settings.supportEmail.slice(0, 150),
    supportPhone: settings.supportPhone.slice(0, 50),
    bankAccountHolder: settings.bankAccountHolder.slice(0, 150),
    bankName: settings.bankName.slice(0, 150),
    iban: settings.iban.slice(0, 64),
    bicSwift: settings.bicSwift.slice(0, 32),
    stripeOrNexiPaymentLink: settings.stripeOrNexiPaymentLink.slice(0, 500),
    paypalMeOrBusinessEmail: settings.paypalMeOrBusinessEmail.slice(0, 150),
    shippingStandardCost: Number(settings.shippingStandardCost) || 0,
    freeShippingThreshold: Number(settings.freeShippingThreshold) || 0,
    cashOnDeliveryFee: Number(settings.cashOnDeliveryFee) || 0,
    arubaSmtpSenderEmail: settings.arubaSmtpSenderEmail.slice(0, 150),
  };

  try {
    await setDoc(doc(db, 'store_settings', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
