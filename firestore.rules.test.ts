/**
 * Phase 0: Security Rules Specification Test Suite
 * Verifies that all 12 "Dirty Dozen" adversarial payloads return PERMISSION_DENIED.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Guest Order',
    operation: 'create',
    path: '/orders/ord-101',
    auth: null,
    payload: {
      id: 'ord-101',
      orderNumber: 'LB-101',
      createdAt: '2026-12-10T00:00:00Z',
      firstName: 'Mario',
      lastName: 'Rossi',
      email: 'mario@esempio.it',
      phone: '3331234567',
      region: 'Lombardia',
      province: 'MI',
      city: 'Milano',
      locality: 'Centro',
      postalCode: '20121',
      streetAddress: 'Via Roma 1',
      itemsSummary: '1x Crema',
      subtotal: 50,
      shippingCost: 0,
      codFee: 0,
      total: 50,
      paymentMethod: 'bank_transfer_iban',
      status: 'Da Verificare / In Attesa',
      isAdminApproved: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Oversized String DoW Attack on Order Address',
    operation: 'create',
    path: '/orders/ord-102',
    auth: null,
    payload: {
      streetAddress: 'A'.repeat(5000),
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'PII Scraping on Orders by Non-Admin',
    operation: 'list',
    path: '/orders',
    auth: { uid: 'random-user', email: 'attacker@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'PII Scraping on Newsletter Subscribers by Non-Admin',
    operation: 'list',
    path: '/newsletter_subscribers',
    auth: null,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified Admin Email Spoofing',
    operation: 'delete',
    path: '/products/prod-1',
    auth: { uid: 'spoof-uid', email: 'ervit1970@gmail.com', email_verified: false },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unauthorized Product Creation by Guest',
    operation: 'create',
    path: '/products/prod-hack',
    auth: null,
    payload: { name: 'Fake Product', price: 0.01 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Reading Deactivated Product by Guest',
    operation: 'get',
    path: '/products/prod-inactive',
    auth: null,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Path ID Poisoning',
    operation: 'create',
    path: '/orders/invalid$id$with$special$chars',
    auth: null,
    payload: {},
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable Timestamp Tampering on Product Update',
    operation: 'update',
    path: '/products/prod-1',
    auth: { uid: 'admin-uid', email: 'ervit1970@gmail.com', email_verified: true },
    payload: { createdAt: '1999-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Invalid Order Status Injection',
    operation: 'create',
    path: '/orders/ord-110',
    auth: null,
    payload: { status: 'HACKED_STATUS' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value Poisoning on Product Update',
    operation: 'update',
    path: '/products/prod-1',
    auth: { uid: 'admin-uid', email: 'ervit1970@gmail.com', email_verified: true },
    payload: { price: 'free' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Store Settings IBAN Hijack by Non-Admin',
    operation: 'update',
    path: '/store_settings/main',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { iban: 'IT00HACKERIBAN000000000' },
    expectedResult: 'PERMISSION_DENIED',
  },
];
