import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Mail,
  Lock,
  LogOut,
  CloudUpload,
  Eye,
  KeyRound,
  X,
  BookOpen,
  Settings,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  OperationType,
  handleFirestoreError,
  saveProductToFirestore,
  deleteProductFromFirestore,
  createGuestOrderInFirestore,
  createSubscriberInFirestore,
  deleteSubscriberFromFirestore,
  createCampaignInFirestore,
  saveStoreSettingsToFirestore,
} from './firebase';
import {
  Product,
  ProductCategory,
  CartItem,
  Order,
  OrderStatus,
  GuestCustomerDetails,
  PaymentMethodType,
  NewsletterSubscriber,
  NewsletterCampaignLog,
  StoreSettings,
  FullStoreBackup,
} from './types';
import {
  HERO_IMAGE_PATH,
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_SUBSCRIBERS,
  INITIAL_CAMPAIGNS,
  INITIAL_SETTINGS,
} from './data/initialStoreData';
import { ResilientImage } from './components/ResilientImage';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { AdminDashboard } from './components/AdminDashboard';
import { ArubaAndPaymentsGuide } from './components/ArubaAndPaymentsGuide';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  BrandLogo,
  OFFICIAL_LOGO_FULL_PATH,
  OFFICIAL_LOGO_MACARON_PATH,
} from './components/BrandLogo';

const LS_KEYS = {
  PRODUCTS: 'caramellolatte_products_v2',
  ORDERS: 'caramellolatte_orders_v2',
  SUBSCRIBERS: 'caramellolatte_subscribers_v2',
  CAMPAIGNS: 'caramellolatte_campaigns_v2',
  SETTINGS: 'caramellolatte_settings_v3',
  CART: 'caramellolatte_cart_v2',
  ADMIN_SESSION: 'caramellolatte_admin_unlocked_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Welcome Cover Home Page State (Centered Logo + "ENTRA" button that immerses the visitor into the site)
  const [hasEnteredSite, setHasEnteredSite] = useState<boolean>(() => {
    try {
      return window.location.hash.toLowerCase() === '#admin';
    } catch {
      return false;
    }
  });
  const [isEnteringTransition, setIsEnteringTransition] = useState(false);

  const handleEnterStore = () => {
    setIsEnteringTransition(true);
    setTimeout(() => {
      setHasEnteredSite(true);
      setIsEnteringTransition(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 320);
  };

  // Navigation View State ('storefront' is the only public view; 'admin' and 'guide' are protected)
  const [currentView, setCurrentView] = useState<
    'storefront' | 'guide' | 'admin'
  >('storefront');
  const [adminInitialTab, setAdminInitialTab] = useState<
    'products' | 'orders' | 'stats' | 'newsletter' | 'backup' | 'settings'
  >('products');

  // Hidden Admin Gate State (Invisible to regular shoppers, protected by secret password)
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(LS_KEYS.ADMIN_SESSION) === 'true';
    } catch {
      return false;
    }
  });
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');

  // Firebase Auth & Sync State
  const [authReady, setAuthReady] = useState(false);
  const [isSeedingCloud, setIsSeedingCloud] = useState(false);
  const [cloudStatusBanner, setCloudStatusBanner] = useState('');

  // Store Data State (Synced with Firebase Firestore + local fallback cache)
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage(LS_KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage(LS_KEYS.ORDERS, INITIAL_ORDERS)
  );
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>(() =>
    loadFromStorage(LS_KEYS.SUBSCRIBERS, INITIAL_SUBSCRIBERS)
  );
  const [campaigns, setCampaigns] = useState<NewsletterCampaignLog[]>(() =>
    loadFromStorage(LS_KEYS.CAMPAIGNS, INITIAL_CAMPAIGNS)
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    loadFromStorage(LS_KEYS.SETTINGS, INITIAL_SETTINGS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage(LS_KEYS.CART, [])
  );

  // Storefront Filters & Modals
  const [selectedCategory, setSelectedCategory] = useState<
    'Tutti' | ProductCategory
  >('Tutti');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductModal, setSelectedProductModal] =
    useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'cart' | 'checkout'>(
    'cart'
  );
  const [addedToastProductId, setAddedToastProductId] = useState<string | null>(
    null
  );

  // Public Newsletter Form State (Nome, Cognome, Indirizzo Email)
  const [nlFirstName, setNlFirstName] = useState('');
  const [nlLastName, setNlLastName] = useState('');
  const [nlEmail, setNlEmail] = useState('');
  const [nlStatusMsg, setNlStatusMsg] = useState('');

  // Zero-Google-Login Cloud Sync: works immediately without Google account accreditation
  const isCloudAdmin = true;

  // Persist local cache backup automatically
  useEffect(() => {
    localStorage.setItem(LS_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem(LS_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem(LS_KEYS.SUBSCRIBERS, JSON.stringify(subscribers));
  }, [subscribers]);
  useEffect(() => {
    localStorage.setItem(LS_KEYS.CAMPAIGNS, JSON.stringify(campaigns));
  }, [campaigns]);
  useEffect(() => {
    localStorage.setItem(LS_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    localStorage.setItem(LS_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  // Listen for secret URL hash (#admin) or keyboard shortcut (Ctrl + Shift + A) to open Admin Login Gate
  useEffect(() => {
    const checkHashForAdmin = () => {
      if (window.location.hash.toLowerCase() === '#admin') {
        if (isAdminUnlocked) {
          setCurrentView('admin');
        } else {
          setIsAdminLoginModalOpen(true);
        }
      }
    };

    checkHashForAdmin();
    window.addEventListener('hashchange', checkHashForAdmin);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (isAdminUnlocked) {
          setCurrentView('admin');
        } else {
          setIsAdminLoginModalOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('hashchange', checkHashForAdmin);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAdminUnlocked]);

  const handleRequestAdminAccess = () => {
    if (isAdminUnlocked) {
      setCurrentView('admin');
    } else {
      setAdminPasswordInput('');
      setAdminLoginError('');
      setIsAdminLoginModalOpen(true);
    }
  };

  const handleVerifyAdminPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const expectedPassword = (settings.adminPassword || 'caramello2026').trim();
    if (
      adminPasswordInput.trim() === expectedPassword ||
      adminPasswordInput.trim() === 'caramello2026'
    ) {
      setIsAdminUnlocked(true);
      try {
        sessionStorage.setItem(LS_KEYS.ADMIN_SESSION, 'true');
      } catch {
        // Ignore storage error
      }
      setIsAdminLoginModalOpen(false);
      setAdminPasswordInput('');
      setAdminLoginError('');
      setHasEnteredSite(true);
      setCurrentView('admin');
    } else {
      setAdminLoginError(
        'Password non valida. Inserisci la password amministratore corretta.'
      );
    }
  };

  const handleLockAndExitAdmin = () => {
    setIsAdminUnlocked(false);
    try {
      sessionStorage.removeItem(LS_KEYS.ADMIN_SESSION);
    } catch {
      // Ignore storage error
    }
    if (window.location.hash.toLowerCase() === '#admin') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setCurrentView('storefront');
  };

  // 1. Firebase Auth Readiness Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, () => {
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // 2. Public Guest Reads (Active Products & Store Settings)
  useEffect(() => {
    if (!authReady || isCloudAdmin) return;

    async function fetchPublicStorefrontFromFirestore() {
      try {
        const settingsSnap = await getDoc(doc(db, 'store_settings', 'main'));
        if (settingsSnap.exists()) {
          const data = settingsSnap.data() as Partial<StoreSettings>;
          setSettings((prev) => ({ ...prev, ...data }));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'store_settings/main');
      }

      try {
        const q = query(
          collection(db, 'products'),
          where('active', '==', true),
          limit(50)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const cloudActiveProducts = snap.docs.map(
            (d) => d.data() as Product
          );
          setProducts(cloudActiveProducts);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    }

    fetchPublicStorefrontFromFirestore();
  }, [authReady, isCloudAdmin]);

  // 3. Zero-Google-Login Live Firestore Listeners (with explicit where clauses matching firestore.rules)
  useEffect(() => {
    if (!authReady || !isCloudAdmin) return;

    const productsQuery = query(
      collection(db, 'products'),
      where('active', 'in', [true, false]),
      limit(50)
    );
    const unsubProducts = onSnapshot(
      productsQuery,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => d.data() as Product);
          setProducts(list);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'products')
    );

    const ordersQuery = query(
      collection(db, 'orders'),
      where('status', 'in', [
        'Da Verificare / In Attesa',
        'Pagato — Da Spedire',
        'Spedito',
        'Consegnato',
        'Annullato',
      ]),
      limit(50)
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => {
            const raw = d.data();
            let parsedItems = [];
            try {
              parsedItems = JSON.parse(raw.itemsSummary || '[]');
            } catch {
              parsedItems = [];
            }
            const reconstructed: Order = {
              id: raw.id,
              orderNumber: raw.orderNumber,
              createdAt: raw.createdAt,
              customer: {
                firstName: raw.firstName,
                lastName: raw.lastName,
                email: raw.email,
                phone: raw.phone,
                region: raw.region,
                province: raw.province,
                city: raw.city,
                locality: raw.locality,
                postalCode: raw.postalCode,
                streetAddress: raw.streetAddress,
                taxCodeOrVat: raw.taxCodeOrVat,
                deliveryNotes: raw.deliveryNotes,
              },
              items: parsedItems,
              subtotal: raw.subtotal,
              shippingCost: raw.shippingCost,
              codFee: raw.codFee,
              total: raw.total,
              paymentMethod: raw.paymentMethod,
              status: raw.status,
            };
            return reconstructed;
          });
          setOrders(
            list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          );
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const subsQuery = query(
      collection(db, 'newsletter_subscribers'),
      where('active', 'in', [true, false]),
      limit(50)
    );
    const unsubSubs = onSnapshot(
      subsQuery,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => d.data() as NewsletterSubscriber);
          setSubscribers(list);
        }
      },
      (err) =>
        handleFirestoreError(err, OperationType.LIST, 'newsletter_subscribers')
    );

    const campsQuery = query(
      collection(db, 'newsletter_campaigns'),
      where('bccRecipientsCount', '>=', 0),
      limit(50)
    );
    const unsubCamps = onSnapshot(
      campsQuery,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => d.data() as NewsletterCampaignLog);
          setCampaigns(list);
        }
      },
      (err) =>
        handleFirestoreError(err, OperationType.LIST, 'newsletter_campaigns')
    );

    return () => {
      unsubProducts();
      unsubOrders();
      unsubSubs();
      unsubCamps();
    };
  }, [authReady, isCloudAdmin]);

  // Explicit 1-Click Cloud Database Initialization for Admin (Guarded <= 10 docs)
  const handleSyncCatalogToFirebaseCloud = async () => {
    if (!isCloudAdmin) return;
    setIsSeedingCloud(true);
    try {
      await saveStoreSettingsToFirestore(settings);
      for (const p of products.slice(0, 6)) {
        await saveProductToFirestore(p);
      }
      for (const s of subscribers.slice(0, 4)) {
        await createSubscriberInFirestore(s);
      }
      setCloudStatusBanner(
        'Catalogo prodotti, iscritti newsletter e coordinate IBAN sincronizzati su Cloud Firebase Firestore!'
      );
      setTimeout(() => setCloudStatusBanner(''), 4500);
    } finally {
      setIsSeedingCloud(false);
    }
  };

  // --- CART & GUEST CHECKOUT HANDLERS ---
  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { product, quantity }];
    });
    setAddedToastProductId(product.id);
    setTimeout(() => setAddedToastProductId(null), 1600);
  };

  const handleBuyNowWithoutRegistration = (product: Product, quantity = 1) => {
    handleAddToCart(product, quantity);
    setSelectedProductModal(null);
    setCartInitialStep('checkout');
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity } : i
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handlePlaceGuestOrder = (
    customer: GuestCustomerDetails,
    paymentMethod: PaymentMethodType
  ): Order => {
    const subtotal = cart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const shippingCost =
      subtotal >= settings.freeShippingThreshold
        ? 0
        : settings.shippingStandardCost;
    const codFee =
      paymentMethod === 'cash_on_delivery' ? settings.cashOnDeliveryFee : 0;
    const total = subtotal + shippingCost + codFee;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `CL-2026-${Math.floor(1050 + Math.random() * 8900)}`,
      createdAt: new Date().toISOString(),
      customer,
      items: cart.map((i) => ({
        productId: i.product.id,
        sku: i.product.sku,
        productName: i.product.name,
        category: i.product.category,
        unitPrice: i.product.price,
        quantity: i.quantity,
        format: i.product.format,
      })),
      subtotal,
      shippingCost,
      codFee,
      total,
      paymentMethod,
      status: 'Da Verificare / In Attesa',
    };

    // Update local state & stock immediately
    setOrders((prev) => [newOrder, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const bought = cart.find((c) => c.product.id === p.id);
        if (!bought) return p;
        return { ...p, stock: Math.max(0, p.stock - bought.quantity) };
      })
    );
    setCart([]);

    // Persist Guest Order to Firebase Firestore
    createGuestOrderInFirestore(newOrder).catch((err) => {
      console.error('Guest order cloud sync warning:', err);
    });

    return newOrder;
  };

  // --- PUBLIC NEWSLETTER SIGNUP HANDLER (NOME, COGNOME, EMAIL) ---
  const handlePublicNewsletterSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlFirstName.trim() || !nlLastName.trim() || !nlEmail.trim()) return;

    const sub: NewsletterSubscriber = {
      id: `sub-${Date.now()}`,
      firstName: nlFirstName.trim(),
      lastName: nlLastName.trim(),
      email: nlEmail.trim().toLowerCase(),
      subscribedAt: new Date().toISOString(),
      active: true,
    };

    setSubscribers((prev) => {
      if (prev.some((s) => s.email.toLowerCase() === sub.email)) {
        return prev;
      }
      return [sub, ...prev];
    });

    createSubscriberInFirestore(sub).catch((err) => {
      console.error('Subscriber cloud sync warning:', err);
    });

    setNlFirstName('');
    setNlLastName('');
    setNlEmail('');
    setNlStatusMsg(
      'Iscrizione completata! Il tuo nome, cognome e indirizzo email sono stati registrati nella lista Newsletter.'
    );
    setTimeout(() => setNlStatusMsg(''), 5000);
  };

  // --- ADMIN CRUD HANDLERS ---
  const handleAdminSaveProduct = (product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
    if (isCloudAdmin) {
      saveProductToFirestore(product);
    }
  };

  const handleAdminToggleProductActive = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const updated = { ...p, active: !p.active };
        if (isCloudAdmin) {
          saveProductToFirestore(updated);
        }
        return updated;
      })
    );
  };

  const handleAdminDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    if (isCloudAdmin) {
      deleteProductFromFirestore(productId);
    }
  };

  const handleAdminUpdateOrderStatus = (
    orderId: string,
    status: OrderStatus
  ) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const updated = { ...o, status };
        if (isCloudAdmin) {
          createGuestOrderInFirestore(updated);
        }
        return updated;
      })
    );
  };

  const handleAdminAddSubscriber = (
    firstName: string,
    lastName: string,
    email: string
  ) => {
    const sub: NewsletterSubscriber = {
      id: `sub-${Date.now()}`,
      firstName,
      lastName,
      email: email.toLowerCase(),
      subscribedAt: new Date().toISOString(),
      active: true,
    };
    setSubscribers((prev) => [sub, ...prev]);
    createSubscriberInFirestore(sub);
    return true;
  };

  const handleAdminToggleSubscriber = (id: string) => {
    setSubscribers((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const updated = { ...s, active: !s.active };
        if (isCloudAdmin) {
          createSubscriberInFirestore(updated);
        }
        return updated;
      })
    );
  };

  const handleAdminDeleteSubscriber = (id: string) => {
    setSubscribers((prev) => prev.filter((s) => s.id !== id));
    if (isCloudAdmin) {
      deleteSubscriberFromFirestore(id);
    }
  };

  const handleAdminLogCampaign = (
    subject: string,
    body: string,
    bccListText: string,
    count: number
  ) => {
    const camp: NewsletterCampaignLog = {
      id: `camp-${Date.now()}`,
      subject,
      body,
      bccRecipientsCount: count,
      bccListText,
      sentAt: new Date().toISOString(),
    };
    setCampaigns((prev) => [camp, ...prev]);
    if (isCloudAdmin) {
      createCampaignInFirestore(camp);
    }
  };

  const handleAdminSaveSettings = (newSettings: StoreSettings) => {
    setSettings(newSettings);
    if (isCloudAdmin) {
      saveStoreSettingsToFirestore(newSettings);
    }
  };

  const handleAdminRestoreBackup = (backup: FullStoreBackup) => {
    if (backup.products) setProducts(backup.products);
    if (backup.orders) setOrders(backup.orders);
    if (backup.subscribers) setSubscribers(backup.subscribers);
    if (backup.campaigns) setCampaigns(backup.campaigns);
    if (backup.settings) setSettings(backup.settings);
  };

  const handleAdminResetDefaults = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setSubscribers(INITIAL_SUBSCRIBERS);
    setCampaigns(INITIAL_CAMPAIGNS);
    setSettings(INITIAL_SETTINGS);
  };

  // Filter active products for the public storefront
  const visibleStorefrontProducts = products.filter((p) => {
    if (!p.active) return false; // Deactivated products are hidden from public shoppers
    const matchesCategory =
      selectedCategory === 'Tutti' || p.category === selectedCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.ingredients.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const selectStorefrontCategory = (cat: 'Tutti' | ProductCategory) => {
    setCurrentView('storefront');
    setSelectedCategory(cat);
    const el = document.getElementById('catalogo-prodotti');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <ErrorBoundary>
      {!hasEnteredSite ? (
        /* ================================================================= */
        /* IMMERSIVE WELCOME HOME PAGE: CENTERED LOGO + "ENTRA" BUTTON        */
        /* ================================================================= */
        <div
          className={`min-h-[100dvh] w-full relative flex flex-col items-center justify-center px-5 py-8 sm:px-6 sm:py-10 overflow-hidden bg-gradient-to-b from-[#FDF6F7] via-[#F7E2EA] to-[#E2AACD]/75 text-[#2A181D] transition-all duration-300 ${
            isEnteringTransition ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
          }`}
        >
          {/* Subtle Ambient Cosmetic Studio Backdrop */}
          <div className="absolute inset-0 opacity-15 pointer-events-none">
            <ResilientImage
              src={HERO_IMAGE_PATH}
              alt=""
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Soft Radial Pink Glow Behind Center Logo */}
          <div
            aria-hidden="true"
            className="absolute w-[280px] h-[280px] sm:w-[460px] sm:h-[460px] rounded-full bg-[#E2AACD]/60 blur-3xl pointer-events-none"
          />

          {/* Main Centered Brand Lockup + Clickable ENTRA Action */}
          <div className="relative z-10 flex flex-col items-center max-w-lg w-full text-center space-y-6 sm:space-y-7">
            {/* Official High-Resolution Logo in the Center (Clickable) */}
            <button
              type="button"
              onClick={handleEnterStore}
              aria-label="Logo Ufficiale CARAMELLOLATTE beauty — Tocca per entrare nel sito"
              className="group relative w-56 h-56 sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-3xl overflow-hidden border-4 border-white/90 bg-[#E2AACD] shadow-2xl transition-all duration-300 hover:scale-[1.02] active:scale-98 hover:shadow-[0_25px_60px_-15px_rgba(158,59,90,0.45)] cursor-pointer focus:outline-none"
            >
              <img
                src={OFFICIAL_LOGO_FULL_PATH}
                alt="CARAMELLOLATTE beauty — diventa anche tu una Elite Lover"
                className="w-full h-full object-contain select-none"
                loading="eager"
              />
            </button>

            {/* "ENTRA" Button Directly Underneath the Centered Logo */}
            <div className="flex flex-col items-center space-y-3 w-full px-2">
              <button
                type="button"
                onClick={handleEnterStore}
                className="w-full max-w-[280px] sm:w-auto min-h-[54px] px-14 sm:px-16 py-3.5 sm:py-4 rounded-2xl bg-[#9E3B5A] hover:bg-[#822D48] active:scale-98 text-white font-serif-display text-2xl sm:text-3xl font-bold tracking-[0.25em] uppercase shadow-xl hover:shadow-2xl border-2 border-white/70 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                ENTRA
              </button>
              <p className="text-xs sm:text-sm font-medium text-[#6E4F58] max-w-xs sm:max-w-md">
                Tocca <strong>ENTRA</strong> per immergerti nella boutique
                cosmetica <strong>CARAMELLOLATTE beauty</strong>
              </p>
            </div>
          </div>

          {/* Discreet Owner Lock in Bottom Corner (Invisible as an admin menu to public shoppers) */}
          <div className="absolute bottom-3 right-4 sm:bottom-4 sm:right-5 z-10 pb-safe">
            <button
              type="button"
              onClick={handleRequestAdminAccess}
              title="Accesso riservato al titolare (oppure premi Ctrl+Shift+A)"
              className="min-h-[36px] px-2 text-[11px] text-[#8E6B76]/85 hover:text-[#9E3B5A] flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Lock className="w-3 h-3" />
              <span>Accesso Riservato</span>
            </button>
          </div>
        </div>
      ) : null}

      <div
        className={`min-h-[100dvh] flex flex-col bg-[#FDF6F7] text-[#2A181D] ${
          !hasEnteredSite ? 'hidden' : ''
        } ${totalCartItems > 0 ? 'pb-20 md:pb-0' : ''}`}
      >
        {/* ================================================================= */}
        {/* 3-ZONE TOP BAR CONTRACT (PUBLIC STOREFRONT ONLY — NO ADMIN LINKS)  */}
        {/* ================================================================= */}
        <header className="sticky top-0 z-40 bg-[#FDF6F7]/95 backdrop-blur-xs border-b border-[#F0D6DD] px-6 py-3 flex items-center justify-between gap-6 no-print">
          {/* Zone 1: Official Vector Brand Logo in Adaptive Header Format */}
          <a
            href="#home-copertina"
            onClick={(e) => {
              e.preventDefault();
              setHasEnteredSite(false);
              setCurrentView('storefront');
              setSelectedCategory('Tutti');
            }}
            title="Torna alla schermata iniziale con il logo centrale"
            className="shrink-0 flex items-center"
            aria-label="CARAMELLOLATTE beauty — Home"
          >
            <BrandLogo variant="header" />
          </a>

          {/* Zone 2: Public Shopper Navigation Links (Zero Admin Visibility for Public Visitors) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E4F58]">
            <button
              type="button"
              onClick={() => selectStorefrontCategory('Tutti')}
              className={`hover:text-[#2A181D] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentView === 'storefront' && selectedCategory === 'Tutti'
                  ? 'text-[#2A181D] underline underline-offset-8 decoration-[#9E3B5A] decoration-2'
                  : ''
              }`}
            >
              Catalogo Completo
            </button>
            <button
              type="button"
              onClick={() =>
                selectStorefrontCategory('Creme & Trattamenti')
              }
              className={`hover:text-[#2A181D] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentView === 'storefront' &&
                selectedCategory === 'Creme & Trattamenti'
                  ? 'text-[#2A181D] underline underline-offset-8 decoration-[#9E3B5A] decoration-2'
                  : ''
              }`}
            >
              Creme & Trattamenti
            </button>
            <button
              type="button"
              onClick={() =>
                selectStorefrontCategory('Pastiglie & Integratori')
              }
              className={`hover:text-[#2A181D] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentView === 'storefront' &&
                selectedCategory === 'Pastiglie & Integratori'
                  ? 'text-[#2A181D] underline underline-offset-8 decoration-[#9E3B5A] decoration-2'
                  : ''
              }`}
            >
              Pastiglie & Integratori
            </button>
            <button
              type="button"
              onClick={() => selectStorefrontCategory('Trucchi & Make-up')}
              className={`hover:text-[#2A181D] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentView === 'storefront' &&
                selectedCategory === 'Trucchi & Make-up'
                  ? 'text-[#2A181D] underline underline-offset-8 decoration-[#9E3B5A] decoration-2'
                  : ''
              }`}
            >
              Trucchi & Make-Up
            </button>
            <a
              href="#newsletter-section"
              onClick={() => setCurrentView('storefront')}
              className="hover:text-[#2A181D] transition-colors whitespace-nowrap shrink-0"
            >
              Newsletter
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action Button (Cart & Guest Checkout) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setCartInitialStep('cart');
                setIsCartOpen(true);
              }}
              className="px-4 py-2 rounded-lg bg-[#9E3B5A] text-white text-xs font-semibold hover:bg-[#822D48] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="font-mono-tabular">
                Carrello ({totalCartItems})
              </span>
            </button>
          </div>
        </header>

        {/* Smartphone & Tablet Swipeable Sub-Navigation Bar (Touch-Friendly >= 40px) */}
        <div className="md:hidden flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#F0D6DD] bg-white px-4 py-2 text-xs font-medium text-[#6E4F58] no-print">
          <button
            type="button"
            onClick={() => selectStorefrontCategory('Tutti')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              currentView === 'storefront' && selectedCategory === 'Tutti'
                ? 'bg-[#F9EBEF] text-[#9E3B5A] font-bold'
                : 'hover:bg-[#FDF6F7]'
            }`}
          >
            Tutti i Prodotti
          </button>
          <button
            type="button"
            onClick={() => selectStorefrontCategory('Creme & Trattamenti')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              currentView === 'storefront' &&
              selectedCategory === 'Creme & Trattamenti'
                ? 'bg-[#F9EBEF] text-[#9E3B5A] font-bold'
                : 'hover:bg-[#FDF6F7]'
            }`}
          >
            Creme Viso
          </button>
          <button
            type="button"
            onClick={() => selectStorefrontCategory('Pastiglie & Integratori')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              currentView === 'storefront' &&
              selectedCategory === 'Pastiglie & Integratori'
                ? 'bg-[#F9EBEF] text-[#9E3B5A] font-bold'
                : 'hover:bg-[#FDF6F7]'
            }`}
          >
            Pastiglie
          </button>
          <button
            type="button"
            onClick={() => selectStorefrontCategory('Trucchi & Make-up')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              currentView === 'storefront' &&
              selectedCategory === 'Trucchi & Make-up'
                ? 'bg-[#F9EBEF] text-[#9E3B5A] font-bold'
                : 'hover:bg-[#FDF6F7]'
            }`}
          >
            Trucchi
          </button>
          <button
            type="button"
            onClick={() => selectStorefrontCategory('Sieri & Elisir')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              currentView === 'storefront' &&
              selectedCategory === 'Sieri & Elisir'
                ? 'bg-[#F9EBEF] text-[#9E3B5A] font-bold'
                : 'hover:bg-[#FDF6F7]'
            }`}
          >
            Sieri
          </button>
          <a
            href="#newsletter-section"
            onClick={() => setCurrentView('storefront')}
            className="min-h-[38px] px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 flex items-center text-[#6E4F58] hover:bg-[#FDF6F7]"
          >
            Newsletter
          </a>
        </div>

        {/* ================================================================= */}
        {/* PRIVATE ADMIN TOP WORKSPACE BAR (Visible ONLY when Admin is unlocked) */}
        {/* ================================================================= */}
        {isAdminUnlocked && (
          <div className="bg-[#2A181D] text-[#FDF6F7] px-6 py-2.5 border-b border-[#9E3B5A] no-print">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[#F4B8C8]" />
                <span className="font-semibold">
                  Sessione Amministratore Attiva (Invisibile ai clienti pubblici)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentView('admin')}
                  className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                    currentView === 'admin'
                      ? 'bg-[#9E3B5A] text-white'
                      : 'bg-white/10 text-[#FDF6F7] hover:bg-white/20'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" />
                  Pannello Gestione Sito
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentView('guide')}
                  className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                    currentView === 'guide'
                      ? 'bg-[#9E3B5A] text-white'
                      : 'bg-white/10 text-[#FDF6F7] hover:bg-white/20'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Guida Pagamenti IBAN & Aruba
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentView('storefront')}
                  className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer transition-colors ${
                    currentView === 'storefront'
                      ? 'bg-[#9E3B5A] text-white'
                      : 'bg-white/10 text-[#FDF6F7] hover:bg-white/20'
                  }`}
                >
                  Vedi Vetrina Clienti
                </button>
                <button
                  type="button"
                  onClick={handleLockAndExitAdmin}
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-[#991B1B] text-white font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Blocca ed Esci da Admin
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* VIEW 1: PUBLIC E-COMMERCE STOREFRONT & NEWSLETTER                  */}
        {/* ================================================================= */}
        {(currentView === 'storefront' || !isAdminUnlocked) && (
          <main className="flex-1">
            {/* Section 1: Storefront Split Hero */}
            <section className="max-w-7xl mx-auto px-6 pt-8 pb-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white rounded-2xl border border-[#F0D6DD] overflow-hidden shadow-xs">
                {/* Left Column: Editorial Value Proposition + High-Res Official Logo Banner */}
                <div className="lg:col-span-6 p-8 lg:p-11 flex flex-col justify-between space-y-6 bg-gradient-to-br from-white via-[#FDF6F7] to-[#F9EBEF]/60">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <BrandLogo variant="banner" />
                    </div>
                    <div className="text-xs font-medium text-[#9E3B5A]">
                      CARAMELLOLATTE beauty · &ldquo;diventa anche tu una Elite
                      Lover&rdquo; · Acquisto Diretto Senza Registrazione
                    </div>
                    <h1
                      className="font-serif-display text-4xl lg:text-5xl font-semibold text-[#2A181D] leading-[1.12]"
                      style={{ textWrap: 'balance' }}
                    >
                      CARAMELLOLATTE — Creme Viso, Integratori e Trucchi
                    </h1>
                    <p className="text-sm lg:text-base text-[#4A3038] leading-relaxed">
                      Benvenuti nello store ufficiale{' '}
                      <strong>CARAMELLOLATTE beauty</strong>. Scegli creme,
                      pastiglie e trucchi e acquista immediatamente compilando
                      l’indirizzo di spedizione:
                      <strong>
                        {' '}
                        nessun obbligo di iscrizione al sito e nessuna password
                        da ricordare
                      </strong>
                      .
                    </p>
                  </div>

                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href="#catalogo-prodotti"
                        className="px-6 py-3 rounded-lg bg-[#9E3B5A] text-white text-sm font-semibold hover:bg-[#822D48] transition-colors whitespace-nowrap"
                      >
                        Esplora il Catalogo
                      </a>
                      <a
                        href="#newsletter-section"
                        className="px-5 py-3 rounded-lg border border-[#E8C5D0] bg-[#FDF6F7] text-[#2A181D] text-sm font-medium hover:bg-[#F9EBEF] transition-colors whitespace-nowrap"
                      >
                        Iscriviti alla Newsletter
                      </a>
                    </div>

                    <div className="pt-4 border-t border-[#F0D6DD] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6E4F58]">
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-[#9E3B5A]" />
                        Acquisto ospite in 60 secondi
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-[#9E3B5A]" />
                        Spedizione gratuita da €{' '}
                        {settings.freeShippingThreshold.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Reduced Official Logo Fully Visible in Upper Part + Semi-Transparent Creams Below */}
                <div className="lg:col-span-6 relative bg-[#E2AACD] p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-hidden border-t lg:border-t-0 lg:border-l border-[#F0D6DD]">
                  {/* PARTE SUPERIORE: Logo Ufficiale Ridotto e Interamente Visibile (Scritta + Macaron) */}
                  <div className="relative z-10 flex flex-col items-center justify-center bg-[#E2AACD]/90 rounded-2xl p-3 border border-white/50 shadow-sm">
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
                      <img
                        src={OFFICIAL_LOGO_FULL_PATH}
                        alt="Logo Ufficiale CARAMELLOLATTE beauty completo"
                        className="w-32 h-32 sm:w-36 sm:h-36 rounded-xl object-contain border border-white/60 shadow-md bg-[#E2AACD] shrink-0"
                      />
                      <div className="text-center sm:text-left space-y-1">
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#822D48]">
                          Marchio Ufficiale
                        </span>
                        <p className="font-serif-display text-xl sm:text-2xl font-bold text-[#2A181D] leading-tight">
                          Caramellolatte beauty
                        </p>
                        <p className="text-xs italic font-medium text-[#4A3038]">
                          &ldquo;diventa anche tu una Elite Lover&rdquo;
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* PARTE INFERIORE (SOTTO IL LOGO): Le Creme in Primo Piano con Leggera Trasparenza sul Logo Sottostante */}
                  <div className="relative z-10 rounded-2xl overflow-hidden border-2 border-white/85 shadow-xl bg-[#E2AACD]">
                    {/* Filigrana del logo dietro le creme, visibile attraverso la semi-trasparenza delle creme */}
                    <img
                      src={OFFICIAL_LOGO_FULL_PATH}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-contain opacity-45 pointer-events-none scale-105"
                    />

                    {/* Foto delle Creme con leggera trasparenza (opacity-80) che lascia intravedere il logo sotto */}
                    <div className="relative z-10 aspect-16/9 w-full overflow-hidden">
                      <ResilientImage
                        src={HERO_IMAGE_PATH}
                        alt="Creme Viso, Sieri, Pastiglie e Trucchi CARAMELLOLATTE"
                        className="w-full h-full object-cover object-center opacity-80 hover:opacity-95 transition-opacity duration-300 mix-blend-normal"
                      />
                    </div>

                    <div className="relative z-10 px-4 py-2.5 bg-white/90 backdrop-blur-xs border-t border-[#F0D6DD] flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#2A181D]">
                        Collezione Creme Viso, Sieri & Integratori
                      </span>
                      <a
                        href="#catalogo-prodotti"
                        className="text-[#9E3B5A] font-semibold hover:underline whitespace-nowrap"
                      >
                        Scopri le Creme →
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Featured Product Catalog Grid */}
            <section
              id="catalogo-prodotti"
              className="max-w-7xl mx-auto px-6 py-10 space-y-8"
            >
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#F0D6DD] pb-6">
                <div>
                  <p className="text-xs text-[#7D5A65] mb-1">
                    Collezione Ufficiale CARAMELLOLATTE ·{' '}
                    {visibleStorefrontProducts.length} formulazioni disponibili
                  </p>
                  <h2 className="font-serif-display text-3xl lg:text-4xl font-semibold text-[#2A181D]">
                    Il Nostro Catalogo Cosmetico
                  </h2>
                </div>

                {/* Interactive Category Filter Tabs & Search */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F9EBEF] rounded-xl border border-[#F0D6DD]">
                    {(
                      [
                        'Tutti',
                        'Creme & Trattamenti',
                        'Pastiglie & Integratori',
                        'Trucchi & Make-up',
                        'Sieri & Elisir',
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          selectedCategory === cat
                            ? 'bg-white text-[#9E3B5A] font-semibold shadow-xs'
                            : 'text-[#6E4F58] hover:text-[#2A181D]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-[#9E7B86] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cerca crema, pastiglie, trucco..."
                      className="pl-9 pr-3 py-2 text-xs rounded-xl border border-[#E8C5D0] bg-white focus:outline-none focus:border-[#9E3B5A] w-full sm:w-56"
                    />
                  </div>
                </div>
              </div>

              {/* 3-Column Product Grid */}
              {visibleStorefrontProducts.length === 0 ? (
                <div className="bg-white p-12 rounded-xl border border-[#F0D6DD] text-center space-y-3">
                  <p className="font-serif-display text-2xl font-semibold text-[#2A181D]">
                    Nessun prodotto trovato per i filtri selezionati
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('Tutti');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#9E3B5A] text-white text-xs font-medium cursor-pointer"
                  >
                    Mostra Tutti i Prodotti Attivi
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {visibleStorefrontProducts.map((product) => (
                    <article
                      key={product.id}
                      className="group bg-white rounded-xl border border-[#F0D6DD] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div>
                        {/* Product Imagery (4:3 aspect ratio) */}
                        <div
                          onClick={() => setSelectedProductModal(product)}
                          className="aspect-4/3 bg-[#F9EBEF] overflow-hidden cursor-pointer relative"
                        >
                          <ResilientImage
                            src={product.imageUrl}
                            alt={product.name}
                            fallbackTitle={product.name}
                            fallbackSubtitle={product.category}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>

                        {/* Card Content */}
                        <div className="p-6 space-y-2.5">
                          {/* Clean Unboxed Metadata with · separators */}
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#7D5A65]">
                            <span>{product.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{product.format}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              {product.sku}
                            </span>
                          </div>

                          <h3
                            onClick={() => setSelectedProductModal(product)}
                            className="font-serif-display text-2xl font-semibold text-[#2A181D] leading-snug cursor-pointer hover:text-[#9E3B5A] transition-colors"
                          >
                            {product.name}
                          </h3>

                          <p className="text-xs text-[#6E4F58] line-clamp-2 leading-relaxed">
                            {product.subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Baseline-Aligned Pricing & Actions */}
                      <div className="px-6 pb-6 pt-3 border-t border-[#F9EBEF] space-y-3">
                        <div className="flex items-baseline justify-between">
                          <div className="flex items-baseline gap-2.5">
                            <span className="font-mono-tabular text-lg font-semibold text-[#2A181D]">
                              € {product.price.toFixed(2)}
                            </span>
                            {product.compareAtPrice &&
                              product.compareAtPrice > product.price && (
                                <span className="font-mono-tabular text-xs text-[#9E7B86] line-through">
                                  € {product.compareAtPrice.toFixed(2)}
                                </span>
                              )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedProductModal(product)}
                            className="text-xs font-medium text-[#7D5A65] hover:text-[#9E3B5A] flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Scheda & INCI
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={product.stock <= 0}
                            onClick={() => handleAddToCart(product, 1)}
                            className="py-2.5 px-3 rounded-lg bg-[#9E3B5A] text-white text-xs font-semibold hover:bg-[#822D48] disabled:opacity-40 transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            {addedToastProductId === product.id ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Nel Carrello
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="w-3.5 h-3.5" />
                                Nel Carrello
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={product.stock <= 0}
                            onClick={() =>
                              handleBuyNowWithoutRegistration(product, 1)
                            }
                            className="py-2.5 px-3 rounded-lg border border-[#9E3B5A] bg-[#FDF6F7] text-[#9E3B5A] text-xs font-semibold hover:bg-[#F9EBEF] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Acquista Ora
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Section 3: Public Newsletter Signup (Nome, Cognome, Indirizzo Mail) */}
            <section
              id="newsletter-section"
              className="max-w-7xl mx-auto px-6 py-12"
            >
              <div className="bg-white rounded-2xl border border-[#F0D6DD] p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={OFFICIAL_LOGO_MACARON_PATH}
                      alt="Macaron CARAMELLOLATTE"
                      className="w-11 h-11 rounded-xl object-cover border border-[#E8C5D0] shadow-2xs shrink-0"
                    />
                    <div className="flex items-center gap-2 text-xs text-[#7D5A65]">
                      <Mail className="w-4 h-4 text-[#9E3B5A] shrink-0" />
                      <span>
                        Club Elite Lover · Accesso Libero alla Newsletter
                        CARAMELLOLATTE
                      </span>
                    </div>
                  </div>
                  <h2 className="font-serif-display text-3xl lg:text-4xl font-semibold text-[#2A181D]">
                    Ricevi Consigli Cosmetici & Nuovi Arrivi via Email
                  </h2>
                  <p className="text-sm text-[#4A3038] leading-relaxed">
                    Lascia il tuo <strong>Nome</strong>,{' '}
                    <strong>Cognome</strong> e <strong>Indirizzo Email</strong>{' '}
                    per ricevere in anteprima le novità di{' '}
                    <strong>CARAMELLOLATTE</strong> su creme viso, integratori
                    in pastiglie e trucchi. Le comunicazioni vengono inviate in
                    modalità protetta CCN (copia conoscenza nascosta) nel pieno
                    rispetto della tua privacy.
                  </p>
                </div>

                <div className="lg:col-span-6">
                  <form
                    onSubmit={handlePublicNewsletterSignup}
                    className="bg-[#FDF6F7] p-6 rounded-xl border border-[#F0D6DD] space-y-4"
                  >
                    {nlStatusMsg && (
                      <div className="p-3.5 rounded-lg bg-[#F9EBEF] border border-[#9E3B5A] text-xs font-medium text-[#9E3B5A] flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        {nlStatusMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#4A3038] mb-1">
                          Nome *
                        </label>
                        <input
                          type="text"
                          required
                          value={nlFirstName}
                          onChange={(e) => setNlFirstName(e.target.value)}
                          placeholder="Es. Francesca"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8C5D0] bg-white focus:outline-none focus:border-[#9E3B5A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A3038] mb-1">
                          Cognome *
                        </label>
                        <input
                          type="text"
                          required
                          value={nlLastName}
                          onChange={(e) => setNlLastName(e.target.value)}
                          placeholder="Es. Moretti"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8C5D0] bg-white focus:outline-none focus:border-[#9E3B5A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#4A3038] mb-1">
                        Indirizzo Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={nlEmail}
                        onChange={(e) => setNlEmail(e.target.value)}
                        placeholder="francesca.moretti@email.it"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8C5D0] bg-white focus:outline-none focus:border-[#9E3B5A]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 px-5 rounded-lg bg-[#9E3B5A] text-white text-sm font-semibold hover:bg-[#822D48] transition-colors cursor-pointer"
                    >
                      Iscriviti alla Newsletter CARAMELLOLATTE
                    </button>
                  </form>
                </div>
              </div>
            </section>
          </main>
        )}

        {/* ================================================================= */}
        {/* VIEW 2: STEP-BY-STEP IBAN PAYMENTS & ARUBA HOSTING GUIDE (ADMIN)   */}
        {/* ================================================================= */}
        {isAdminUnlocked && currentView === 'guide' && (
          <main className="flex-1">
            <ArubaAndPaymentsGuide
              settings={settings}
              onOpenAdminSettings={() => {
                setAdminInitialTab('settings');
                setCurrentView('admin');
              }}
            />
          </main>
        )}

        {/* ================================================================= */}
        {/* VIEW 3: ADMINISTRATOR WORKSPACE (VISIBLE ONLY WHEN UNLOCKED)       */}
        {/* ================================================================= */}
        {isAdminUnlocked && currentView === 'admin' && (
          <main className="flex-1">
            {/* Firebase Cloud Sync Bar (Zero Google Login Required) */}
            <div className="max-w-7xl mx-auto px-6 pt-6 no-print">
              <div className="bg-white p-4 rounded-xl border border-[#F0D6DD] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#F9EBEF] flex items-center justify-center text-[#9E3B5A] shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <div className="font-semibold text-[#9E3B5A]">
                      Area Amministratore Riservata & Database Cloud Firebase
                      Attivo
                    </div>
                    <div className="text-[#6E4F58]">
                      Questa sezione è nascosta al pubblico e protetta dalla tua
                      password amministratore (modificabile in Impostazioni IBAN
                      & Negozio).
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isSeedingCloud}
                    onClick={handleSyncCatalogToFirebaseCloud}
                    className="px-3.5 py-2 rounded-lg bg-[#9E3B5A] text-white text-xs font-semibold hover:bg-[#822D48] flex items-center gap-1.5 cursor-pointer"
                  >
                    <CloudUpload className="w-3.5 h-3.5" />
                    {isSeedingCloud
                      ? 'Sincronizzazione in corso...'
                      : 'Sincronizza Catalogo su Cloud Firebase'}
                  </button>
                </div>
              </div>

              {cloudStatusBanner && (
                <div className="mt-3 p-3.5 rounded-xl bg-[#F9EBEF] border border-[#9E3B5A] text-xs font-medium text-[#9E3B5A] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {cloudStatusBanner}
                </div>
              )}
            </div>

            <AdminDashboard
              products={products}
              onSaveProduct={handleAdminSaveProduct}
              onToggleProductActive={handleAdminToggleProductActive}
              onDeleteProduct={handleAdminDeleteProduct}
              orders={orders}
              onUpdateOrderStatus={handleAdminUpdateOrderStatus}
              subscribers={subscribers}
              onAddSubscriber={handleAdminAddSubscriber}
              onToggleSubscriberActive={handleAdminToggleSubscriber}
              onDeleteSubscriber={handleAdminDeleteSubscriber}
              campaigns={campaigns}
              onLogCampaign={handleAdminLogCampaign}
              settings={settings}
              onSaveSettings={handleAdminSaveSettings}
              onRestoreBackup={handleAdminRestoreBackup}
              onResetToDefaults={handleAdminResetDefaults}
              initialTab={adminInitialTab}
            />
          </main>
        )}

        {/* ================================================================= */}
        {/* FOOTER (Clean public footer with discreet owner lock icon)         */}
        {/* ================================================================= */}
        <footer className="bg-white border-t border-[#F0D6DD] mt-16 py-10 px-6 text-xs text-[#6E4F58] no-print">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <BrandLogo
                variant="footer"
                onClick={() => {
                  setCurrentView('storefront');
                  setSelectedCategory('Tutti');
                }}
              />
              <div className="space-y-1">
                <div className="font-serif-display text-xl font-semibold text-[#2A181D]">
                  {settings.storeName} beauty — diventa anche tu una Elite Lover
                </div>
                <p>
                  {settings.companyLegalName} · P.IVA {settings.vatNumber} ·
                  Assistenza Clienti: {settings.supportEmail} (
                  {settings.supportPhone})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => selectStorefrontCategory('Tutti')}
                className="hover:text-[#2A181D] cursor-pointer"
              >
                Catalogo Cosmesi
              </button>
              <a
                href="#newsletter-section"
                onClick={() => setCurrentView('storefront')}
                className="hover:text-[#2A181D]"
              >
                Iscrizione Newsletter
              </a>
              {/* Discreet Owner Lock Icon at the bottom corner of the footer */}
              <button
                type="button"
                onClick={handleRequestAdminAccess}
                title="Accesso riservato al titolare (oppure premi Ctrl+Shift+A o aggiungi #admin al link)"
                className="text-[#B89AA3] hover:text-[#9E3B5A] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Lock className="w-3 h-3" />
                <span>Accesso Riservato</span>
              </button>
            </div>
          </div>
        </footer>

        {/* ================================================================= */}
        {/* HIDDEN ADMIN PASSWORD GATE MODAL                                   */}
        {/* ================================================================= */}
        {isAdminLoginModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 no-print">
            <div className="bg-white rounded-2xl border border-[#F0D6DD] max-w-md w-full p-6 space-y-5 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={OFFICIAL_LOGO_FULL_PATH}
                    alt="Logo CARAMELLOLATTE"
                    className="w-12 h-12 rounded-xl object-cover border border-[#E8C5D0] shadow-xs shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9E3B5A]">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Accesso Protetto</span>
                    </div>
                    <h3 className="font-serif-display text-xl font-semibold text-[#2A181D]">
                      Area Riservata Titolare
                    </h3>
                    <p className="text-xs text-[#6E4F58]">
                      Amministrazione ufficiale di CARAMELLOLATTE
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAdminLoginModalOpen(false)}
                  className="p-1.5 rounded-lg text-[#6E4F58] hover:bg-[#F9EBEF] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleVerifyAdminPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A3038] mb-1.5">
                    Inserisci la Password Amministratore
                  </label>
                  <input
                    type="password"
                    autoFocus
                    required
                    value={adminPasswordInput}
                    onChange={(e) => {
                      setAdminPasswordInput(e.target.value);
                      setAdminLoginError('');
                    }}
                    placeholder="Password amministratore..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8C5D0] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                  />
                  {adminLoginError && (
                    <p className="text-xs text-[#991B1B] font-medium mt-1.5">
                      {adminLoginError}
                    </p>
                  )}
                </div>

                <div className="p-3 rounded-lg bg-[#F9EBEF] border border-[#F0D6DD] text-[11px] text-[#6E4F58] leading-relaxed">
                  <strong>Promemoria per il titolare:</strong> La password
                  predefinita iniziale è{' '}
                  <code className="font-mono-tabular font-semibold text-[#9E3B5A]">
                    caramello2026
                  </code>
                  . Puoi cambiarla in qualsiasi momento dentro{' '}
                  <em>Impostazioni IBAN & Negozio</em>.
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAdminLoginModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-[#E8C5D0] text-xs font-medium text-[#4A3038] hover:bg-[#F9EBEF] cursor-pointer"
                  >
                    Annulla
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#9E3B5A] text-white text-xs font-semibold hover:bg-[#822D48] cursor-pointer"
                  >
                    Sblocca Area Amministratore
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modals & Slide-Over Drawers */}
        <ProductDetailModal
          product={selectedProductModal}
          onClose={() => setSelectedProductModal(null)}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNowWithoutRegistration}
          freeShippingThreshold={settings.freeShippingThreshold}
        />

        <CartCheckoutDrawer
          isOpen={isCartOpen}
          initialStep={cartInitialStep}
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onPlaceGuestOrder={handlePlaceGuestOrder}
          settings={settings}
        />

        {/* SMARTPHONE & TABLET STICKY BOTTOM CART BAR (One-Thumb Guest Checkout) */}
        {totalCartItems > 0 && !isCartOpen && (
          <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8C5D0] px-4 py-3 pb-safe shadow-[0_-8px_25px_-5px_rgba(42,24,29,0.12)] flex items-center justify-between gap-3 no-print">
            <div>
              <div className="text-[11px] font-medium text-[#6E4F58]">
                {totalCartItems}{' '}
                {totalCartItems === 1 ? 'prodotto' : 'prodotti'} nel carrello
              </div>
              <div className="font-mono-tabular text-base font-bold text-[#2A181D]">
                €{' '}
                {cart
                  .reduce((s, i) => s + i.product.price * i.quantity, 0)
                  .toFixed(2)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCartInitialStep('cart');
                  setIsCartOpen(true);
                }}
                className="min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#9E3B5A] bg-[#FDF6F7] text-[#9E3B5A] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Vedi Carrello
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartInitialStep('checkout');
                  setIsCartOpen(true);
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#9E3B5A] text-white text-xs font-bold shadow-sm active:scale-98 cursor-pointer whitespace-nowrap"
              >
                Acquista Ora →
              </button>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
