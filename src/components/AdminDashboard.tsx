import React, { useState, useRef } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Printer,
  Download,
  RefreshCw,
  Mail,
  Copy,
  Check,
  Send,
  Database,
  BarChart3,
  Package,
  ShoppingBag,
  Settings,
  Users,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  Product,
  ProductCategory,
  Order,
  OrderStatus,
  NewsletterSubscriber,
  NewsletterCampaignLog,
  StoreSettings,
  FullStoreBackup,
} from '../types';
import { PRESET_PRODUCT_IMAGES } from '../data/initialStoreData';
import { ResilientImage } from './ResilientImage';
import { BrandLogo } from './BrandLogo';

interface AdminDashboardProps {
  products: Product[];
  onSaveProduct: (product: Product) => void;
  onToggleProductActive: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  subscribers: NewsletterSubscriber[];
  onAddSubscriber: (firstName: string, lastName: string, email: string) => boolean;
  onToggleSubscriberActive: (id: string) => void;
  onDeleteSubscriber: (id: string) => void;
  campaigns: NewsletterCampaignLog[];
  onLogCampaign: (subject: string, body: string, bccListText: string, count: number) => void;
  settings: StoreSettings;
  onSaveSettings: (newSettings: StoreSettings) => void;
  onRestoreBackup: (backup: FullStoreBackup) => void;
  onResetToDefaults: () => void;
  initialTab?:
    | 'products'
    | 'orders'
    | 'stats'
    | 'newsletter'
    | 'backup'
    | 'settings';
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  onSaveProduct,
  onToggleProductActive,
  onDeleteProduct,
  orders,
  onUpdateOrderStatus,
  subscribers,
  onAddSubscriber,
  onToggleSubscriberActive,
  onDeleteSubscriber,
  campaigns,
  onLogCampaign,
  settings,
  onSaveSettings,
  onRestoreBackup,
  onResetToDefaults,
  initialTab = 'products',
}) => {
  const [activeTab, setActiveTab] = useState<
    'products' | 'orders' | 'stats' | 'newsletter' | 'backup' | 'settings'
  >(initialTab);

  // --- PRODUCT FORM STATE ---
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodSubtitle, setProdSubtitle] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCategory, setProdCategory] =
    useState<ProductCategory>('Creme & Trattamenti');
  const [prodPrice, setProdPrice] = useState('45.00');
  const [prodComparePrice, setProdComparePrice] = useState('');
  const [prodFormat, setProdFormat] = useState('50 ml');
  const [prodStock, setProdStock] = useState('25');
  const [prodDescription, setProdDescription] = useState('');
  const [prodIngredients, setProdIngredients] = useState('');
  const [prodUsage, setProdUsage] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState(
    PRESET_PRODUCT_IMAGES[0].url
  );
  const [prodActive, setProdActive] = useState(true);
  const [productSavedNotice, setProductSavedNotice] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // --- NEWSLETTER COMPOSER STATE ---
  const [newsSubject, setNewsSubject] = useState(
    `Novità & Promozioni Esclusive — ${settings.storeName}`
  );
  const [newsBody, setNewsBody] = useState(
    `Gentile Cliente,\n\nTi scriviamo per presentarti i nuovi arrivi della linea cosmetica ${settings.storeName}: creme viso ad alta idratazione, integratori in pastiglie naturali e cofanetti make-up.\n\nPuoi acquistare direttamente dal nostro sito senza bisogno di registrarti o ricordare password, con spedizione gratuita per ordini superiori a € ${settings.freeShippingThreshold.toFixed(
      2
    )}.\n\nUn cordiale saluto,\nLo Staff di ${settings.storeName}`
  );
  const [copiedBcc, setCopiedBcc] = useState(false);
  const [campaignSentBanner, setCampaignSentBanner] = useState('');
  const [manualSubFirst, setManualSubFirst] = useState('');
  const [manualSubLast, setManualSubLast] = useState('');
  const [manualSubEmail, setManualSubEmail] = useState('');

  // --- SETTINGS FORM STATE ---
  const [formSettings, setFormSettings] = useState<StoreSettings>(settings);
  const [settingsSavedBanner, setSettingsSavedBanner] = useState(false);

  // --- BACKUP RESTORE STATE ---
  const backupFileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupStatusMessage, setBackupStatusMessage] = useState('');

  // --- HANDLERS FOR PRODUCT CRUD & PHOTO UPLOAD ---
  const openNewProductForm = () => {
    setEditingId(null);
    setProdName('');
    setProdSubtitle('');
    setProdSku(`LB-${Math.floor(100 + Math.random() * 900)}`);
    setProdCategory('Creme & Trattamenti');
    setProdPrice('48.00');
    setProdComparePrice('');
    setProdFormat('50 ml');
    setProdStock('30');
    setProdDescription('');
    setProdIngredients('Aqua, Glycerin, Sodium Hyaluronate, Tocopherol.');
    setProdUsage('Applicare mattina e sera su pelle pulita.');
    setProdImageUrl(PRESET_PRODUCT_IMAGES[0].url);
    setProdActive(true);
    setIsEditingProduct(true);
  };

  const openEditProductForm = (p: Product) => {
    setEditingId(p.id);
    setProdName(p.name);
    setProdSubtitle(p.subtitle);
    setProdSku(p.sku);
    setProdCategory(p.category);
    setProdPrice(p.price.toFixed(2));
    setProdComparePrice(p.compareAtPrice ? p.compareAtPrice.toFixed(2) : '');
    setProdFormat(p.format);
    setProdStock(String(p.stock));
    setProdDescription(p.description);
    setProdIngredients(p.ingredients);
    setProdUsage(p.usageInstructions || '');
    setProdImageUrl(p.imageUrl);
    setProdActive(p.active);
    setIsEditingProduct(true);
  };

  const handlePhotoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Compress & resize image to max 800px width so it fits comfortably in localStorage & JSON backups
        const canvas = document.createElement('canvas');
        const maxDim = 800;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          setProdImageUrl(compressedDataUrl);
        }
      };
      if (typeof event.target?.result === 'string') {
        img.src = event.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProductFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = parseFloat(prodPrice.replace(',', '.')) || 0;
    const parsedCompare = prodComparePrice
      ? parseFloat(prodComparePrice.replace(',', '.'))
      : undefined;
    const parsedStock = parseInt(prodStock, 10) || 0;

    const newProduct: Product = {
      id: editingId || `prod-${Date.now()}`,
      sku: prodSku.trim() || `LB-${Date.now()}`,
      name: prodName.trim(),
      subtitle: prodSubtitle.trim(),
      category: prodCategory,
      price: parsedPrice,
      compareAtPrice: parsedCompare,
      format: prodFormat.trim(),
      description: prodDescription.trim(),
      ingredients: prodIngredients.trim(),
      usageInstructions: prodUsage.trim(),
      imageUrl: prodImageUrl.trim(),
      stock: parsedStock,
      active: prodActive,
      featured: true,
      createdAt: new Date().toISOString(),
    };

    onSaveProduct(newProduct);
    setIsEditingProduct(false);
    setProductSavedNotice(
      editingId
        ? `Prodotto "${newProduct.name}" aggiornato con successo.`
        : `Nuovo prodotto "${newProduct.name}" inserito in catalogo.`
    );
    setTimeout(() => setProductSavedNotice(''), 3500);
  };

  // --- NEWSLETTER CCN CALCULATIONS ---
  const activeSubscribers = subscribers.filter((s) => s.active);
  const bccEmailString = activeSubscribers.map((s) => s.email).join(', ');
  const bccSemicolonString = activeSubscribers.map((s) => s.email).join('; ');

  const handleCopyBcc = () => {
    navigator.clipboard.writeText(bccEmailString);
    setCopiedBcc(true);
    setTimeout(() => setCopiedBcc(false), 2500);
  };

  const handleSendNewsletterBcc = () => {
    if (activeSubscribers.length === 0) return;

    onLogCampaign(
      newsSubject,
      newsBody,
      bccEmailString,
      activeSubscribers.length
    );

    const mailtoUrl = `mailto:${encodeURIComponent(
      settings.arubaSmtpSenderEmail
    )}?bcc=${encodeURIComponent(bccEmailString)}&subject=${encodeURIComponent(
      newsSubject
    )}&body=${encodeURIComponent(newsBody)}`;

    window.location.href = mailtoUrl;

    setCampaignSentBanner(
      `Campagna preparata per ${activeSubscribers.length} destinatari nel campo CCN (BCC) e registrata nello storico!`
    );
    setTimeout(() => setCampaignSentBanner(''), 5000);
  };

  const handleManualAddSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualSubFirst.trim() || !manualSubLast.trim() || !manualSubEmail.trim())
      return;
    onAddSubscriber(
      manualSubFirst.trim(),
      manualSubLast.trim(),
      manualSubEmail.trim()
    );
    setManualSubFirst('');
    setManualSubLast('');
    setManualSubEmail('');
  };

  // --- STATISTICS CALCULATIONS ---
  const validOrders = orders.filter((o) => o.status !== 'Annullato');
  const totalRevenue = validOrders.reduce((acc, o) => acc + o.total, 0);
  const avgOrderValue =
    validOrders.length > 0 ? totalRevenue / validOrders.length : 0;

  const categoryStats: Record<
    ProductCategory,
    { units: number; revenue: number }
  > = {
    'Creme & Trattamenti': { units: 0, revenue: 0 },
    'Pastiglie & Integratori': { units: 0, revenue: 0 },
    'Trucchi & Make-up': { units: 0, revenue: 0 },
    'Sieri & Elisir': { units: 0, revenue: 0 },
  };

  const regionStats: Record<string, { ordersCount: number; revenue: number }> =
    {};

  validOrders.forEach((ord) => {
    const reg = ord.customer.region || 'Non specificata';
    if (!regionStats[reg]) {
      regionStats[reg] = { ordersCount: 0, revenue: 0 };
    }
    regionStats[reg].ordersCount += 1;
    regionStats[reg].revenue += ord.total;

    ord.items.forEach((item) => {
      if (categoryStats[item.category]) {
        categoryStats[item.category].units += item.quantity;
        categoryStats[item.category].revenue += item.unitPrice * item.quantity;
      }
    });
  });

  const handleExportStatsCsv = () => {
    const rows = [
      [
        'Numero Ordine',
        'Data',
        'Nome Cliente',
        'Cognome Cliente',
        'Regione',
        'Provincia',
        'Citta',
        'CAP',
        'Metodo Pagamento',
        'Stato',
        'Totale EUR',
      ],
      ...orders.map((o) => [
        o.orderNumber,
        new Date(o.createdAt).toLocaleDateString('it-IT'),
        o.customer.firstName,
        o.customer.lastName,
        o.customer.region,
        o.customer.province,
        o.customer.city,
        o.customer.postalCode,
        o.paymentMethod,
        o.status,
        o.total.toFixed(2),
      ]),
    ];
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      rows.map((e) => e.map((v) => `"${v}"`).join(';')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `statistiche_vendite_${new Date().toISOString().slice(0, 10)}.csv`
    );
    link.click();
  };

  // --- BACKUP & ARUBA SQL EXPORT ---
  const handleDownloadJsonBackup = () => {
    const fullBackup: FullStoreBackup = {
      version: '1.0-aruba-ready',
      exportedAt: new Date().toISOString(),
      settings,
      products,
      orders,
      subscribers,
      campaigns,
    };
    const blob = new Blob([JSON.stringify(fullBackup, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_caramellolatte_${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatusMessage('Backup JSON completo scaricato con successo.');
  };

  const handleImportJsonBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(
          event.target?.result as string
        ) as FullStoreBackup;
        if (parsed && Array.isArray(parsed.products)) {
          onRestoreBackup(parsed);
          setFormSettings(parsed.settings || settings);
          setBackupStatusMessage(
            `Backup del ${new Date(parsed.exportedAt).toLocaleString(
              'it-IT'
            )} ripristinato con successo!`
          );
        } else {
          setBackupStatusMessage(
            'Errore: Il file selezionato non è un backup valido.'
          );
        }
      } catch {
        setBackupStatusMessage('Errore durante la lettura del file JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadArubaSql = () => {
    const esc = (str: string) => (str || '').replace(/'/g, "''");
    const sqlLines = [
      `-- ============================================================================`,
      `-- DUMP DATABASE MYSQL PER SERVER ARUBA (phpMyAdmin)`,
      `-- Generato da: ${settings.storeName} in data ${new Date().toLocaleString('it-IT')}`,
      `-- ============================================================================`,
      ``,
      `CREATE TABLE IF NOT EXISTS products (`,
      `  id VARCHAR(64) PRIMARY KEY,`,
      `  sku VARCHAR(64) NOT NULL,`,
      `  name VARCHAR(255) NOT NULL,`,
      `  subtitle VARCHAR(255),`,
      `  category VARCHAR(100) NOT NULL,`,
      `  price DECIMAL(10,2) NOT NULL,`,
      `  format VARCHAR(100),`,
      `  description TEXT,`,
      `  ingredients TEXT,`,
      `  stock INT DEFAULT 0,`,
      `  active TINYINT(1) DEFAULT 1,`,
      `  created_at DATETIME`,
      `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
      ``,
      `CREATE TABLE IF NOT EXISTS guest_orders (`,
      `  id VARCHAR(64) PRIMARY KEY,`,
      `  order_number VARCHAR(64) NOT NULL,`,
      `  first_name VARCHAR(100) NOT NULL,`,
      `  last_name VARCHAR(100) NOT NULL,`,
      `  email VARCHAR(150) NOT NULL,`,
      `  phone VARCHAR(50) NOT NULL,`,
      `  region VARCHAR(100) NOT NULL,`,
      `  province VARCHAR(50) NOT NULL,`,
      `  city VARCHAR(100) NOT NULL,`,
      `  locality VARCHAR(150) NOT NULL,`,
      `  postal_code VARCHAR(10) NOT NULL,`,
      `  street_address VARCHAR(255) NOT NULL,`,
      `  payment_method VARCHAR(50) NOT NULL,`,
      `  total DECIMAL(10,2) NOT NULL,`,
      `  status VARCHAR(64) NOT NULL,`,
      `  created_at DATETIME`,
      `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
      ``,
      `CREATE TABLE IF NOT EXISTS newsletter_subscribers (`,
      `  id VARCHAR(64) PRIMARY KEY,`,
      `  first_name VARCHAR(100) NOT NULL,`,
      `  last_name VARCHAR(100) NOT NULL,`,
      `  email VARCHAR(150) UNIQUE NOT NULL,`,
      `  active TINYINT(1) DEFAULT 1,`,
      `  subscribed_at DATETIME`,
      `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
      ``,
      `-- INSERIMENTO PRODOTTI`,
      ...products.map(
        (p) =>
          `INSERT INTO products (id, sku, name, subtitle, category, price, format, description, ingredients, stock, active, created_at) VALUES ('${esc(
            p.id
          )}', '${esc(p.sku)}', '${esc(p.name)}', '${esc(p.subtitle)}', '${esc(
            p.category
          )}', ${p.price.toFixed(2)}, '${esc(p.format)}', '${esc(
            p.description
          )}', '${esc(p.ingredients)}', ${p.stock}, ${
            p.active ? 1 : 0
          }, '${p.createdAt.slice(0, 19).replace('T', ' ')}');`
      ),
      ``,
      `-- INSERIMENTO ORDINI CLIENTI SENZA REGISTRAZIONE`,
      ...orders.map(
        (o) =>
          `INSERT INTO guest_orders (id, order_number, first_name, last_name, email, phone, region, province, city, locality, postal_code, street_address, payment_method, total, status, created_at) VALUES ('${esc(
            o.id
          )}', '${esc(o.orderNumber)}', '${esc(o.customer.firstName)}', '${esc(
            o.customer.lastName
          )}', '${esc(o.customer.email)}', '${esc(o.customer.phone)}', '${esc(
            o.customer.region
          )}', '${esc(o.customer.province)}', '${esc(o.customer.city)}', '${esc(
            o.customer.locality
          )}', '${esc(o.customer.postalCode)}', '${esc(
            o.customer.streetAddress
          )}', '${esc(o.paymentMethod)}', ${o.total.toFixed(2)}, '${esc(
            o.status
          )}', '${o.createdAt.slice(0, 19).replace('T', ' ')}');`
      ),
      ``,
      `-- INSERIMENTO ISCRITTI NEWSLETTER`,
      ...subscribers.map(
        (s) =>
          `INSERT INTO newsletter_subscribers (id, first_name, last_name, email, active, subscribed_at) VALUES ('${esc(
            s.id
          )}', '${esc(s.firstName)}', '${esc(s.lastName)}', '${esc(
            s.email
          )}', ${s.active ? 1 : 0}, '${s.subscribedAt
            .slice(0, 19)
            .replace('T', ' ')}');`
      ),
    ];

    const blob = new Blob([sqlLines.join('\n')], {
      type: 'application/sql;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `database_mysql_aruba_${new Date()
      .toISOString()
      .slice(0, 10)}.sql`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatusMessage(
      'File .SQL per MySQL Aruba (phpMyAdmin) generato e scaricato!'
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Admin Top Header */}
      <div className="bg-white p-6 rounded-xl border border-[#F0D6DD] flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <BrandLogo variant="banner" />
          <div>
            <div className="text-xs text-[#655E57]">
              Ambiente Amministrativo & Gestione E-Commerce
            </div>
            <h1 className="font-serif-display text-3xl font-semibold text-[#1C1917]">
              Pannello di Controllo Titolare — {settings.storeName}
            </h1>
            <p className="text-xs text-[#655E57] mt-1">
              Inserisci, modifica o disattiva prodotti con foto · Gestisci
              ordini senza registrazione · Stampa statistiche · Invia Newsletter
              in CCN · Esegui Backup
            </p>
          </div>
        </div>

        {/* Functional Tab Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F9EBEF] rounded-xl border border-[#F0D6DD]">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'products'
                ? 'bg-[#9E3B5A] text-white shadow-xs'
                : 'text-[#3F3A34] hover:bg-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Prodotti ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-[#9E3B5A] text-white shadow-xs'
                : 'text-[#3F3A34] hover:bg-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Ordini ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'stats'
                ? 'bg-[#9E3B5A] text-white shadow-xs'
                : 'text-[#3F3A34] hover:bg-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Stampa Statistiche
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('newsletter')}
            className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'newsletter'
                ? 'bg-[#9E3B5A] text-white shadow-xs'
                : 'text-[#3F3A34] hover:bg-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Newsletter CCN ({subscribers.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('backup')}
            className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'backup'
                ? 'bg-[#9E3B5A] text-white shadow-xs'
                : 'text-[#3F3A34] hover:bg-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Backup & Aruba
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-[#9E3B5A] text-white shadow-xs'
                : 'text-[#3F3A34] hover:bg-white'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Conto IBAN & Pagamenti
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: GESTIONE PRODOTTI (INSERIMENTO, MODIFICA, FOTO, DISATTIVAZIONE) */}
      {/* ===================================================================== */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                Catalogo Prodotti Cosmetici (Creme, Pastiglie, Trucchi, Sieri)
              </h2>
              <p className="text-xs text-[#655E57]">
                Puoi inserire nuovi prodotti con foto dal tuo computer,
                modificare prezzi e descrizioni, oppure disattivare
                temporaneamente un prodotto senza cancellarlo.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewProductForm}
              className="px-4 py-2.5 rounded-lg bg-[#9E3B5A] text-white text-xs font-semibold hover:bg-[#822D48] transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Inserisci Nuovo Prodotto
            </button>
          </div>

          {productSavedNotice && (
            <div className="p-4 rounded-xl bg-[#F9EBEF] border border-[#9E3B5A] text-xs text-[#9E3B5A] font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {productSavedNotice}
            </div>
          )}

          {/* Product Insert / Edit Form Modal or Panel */}
          {isEditingProduct && (
            <form
              onSubmit={handleProductFormSubmit}
              className="bg-white p-6 rounded-xl border border-[#9E3B5A] shadow-lg space-y-6"
            >
              <div className="flex items-center justify-between border-b border-[#F0D6DD] pb-3">
                <h3 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                  {editingId
                    ? 'Modifica Scheda Prodotto'
                    : 'Inserimento Nuovo Prodotto in Catalogo'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsEditingProduct(false)}
                  className="text-xs text-[#655E57] hover:text-[#1C1917] cursor-pointer"
                >
                  Annulla
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Photo Upload & Preview */}
                <div className="lg:col-span-4 space-y-4">
                  <label className="block text-xs font-semibold text-[#1C1917]">
                    Fotografia del Prodotto
                  </label>
                  <div className="aspect-4/3 rounded-xl overflow-hidden bg-[#F9EBEF] border border-[#F0D6DD]">
                    <ResilientImage
                      src={prodImageUrl}
                      alt={prodName || 'Anteprima Prodotto'}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFileUpload}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#9E3B5A] text-white text-xs font-medium hover:bg-[#822D48] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Carica Foto dal tuo Computer (JPG / PNG)
                  </button>

                  <div>
                    <label className="block text-xs text-[#655E57] mb-1">
                      Oppure scegli una foto studio predefinita:
                    </label>
                    <select
                      value={
                        PRESET_PRODUCT_IMAGES.some((p) => p.url === prodImageUrl)
                          ? prodImageUrl
                          : ''
                      }
                      onChange={(e) => {
                        if (e.target.value) setProdImageUrl(e.target.value);
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    >
                      <option value="">-- Seleziona dalla galleria studio --</option>
                      {PRESET_PRODUCT_IMAGES.map((img) => (
                        <option key={img.url} value={img.url}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#655E57] mb-1">
                      Oppure incolla link URL immagine:
                    </label>
                    <input
                      type="text"
                      value={prodImageUrl}
                      onChange={(e) => setProdImageUrl(e.target.value)}
                      placeholder="/src/assets/images/..."
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] font-mono-tabular"
                    />
                  </div>
                </div>

                {/* Right Column: Fields */}
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Nome del Prodotto *
                    </label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="Es. Crema Viso Antietà alle Ceramidi Vegetali"
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Sottotitolo Breve *
                    </label>
                    <input
                      type="text"
                      required
                      value={prodSubtitle}
                      onChange={(e) => setProdSubtitle(e.target.value)}
                      placeholder="Es. Azione nutriente e illuminante per pelli sensibili"
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Categoria Merceologica *
                    </label>
                    <select
                      value={prodCategory}
                      onChange={(e) =>
                        setProdCategory(e.target.value as ProductCategory)
                      }
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    >
                      <option value="Creme & Trattamenti">
                        Creme & Trattamenti
                      </option>
                      <option value="Pastiglie & Integratori">
                        Pastiglie & Integratori
                      </option>
                      <option value="Trucchi & Make-up">
                        Trucchi & Make-up
                      </option>
                      <option value="Sieri & Elisir">Sieri & Elisir</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Codice Articolo (SKU) *
                    </label>
                    <input
                      type="text"
                      required
                      value={prodSku}
                      onChange={(e) => setProdSku(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Prezzo di Vendita (€) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Prezzo di Listino Barrato (€ - Opzionale)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={prodComparePrice}
                      onChange={(e) => setProdComparePrice(e.target.value)}
                      placeholder="Es. 65.00"
                      className="w-full px-3.5 py-2 text-sm font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Formato / Confezione *
                    </label>
                    <input
                      type="text"
                      required
                      value={prodFormat}
                      onChange={(e) => setProdFormat(e.target.value)}
                      placeholder="Es. 50 ml oppure 60 Compresse"
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Disponibilità Magazzino (Pezzi) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Descrizione Completa del Prodotto *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={prodDescription}
                      onChange={(e) => setProdDescription(e.target.value)}
                      placeholder="Descrivi i benefici della crema, dell'integratore in pastiglie o del trucco..."
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Ingredienti / INCI / Composizione *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={prodIngredients}
                      onChange={(e) => setProdIngredients(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Modalità d’Uso
                    </label>
                    <input
                      type="text"
                      value={prodUsage}
                      onChange={(e) => setProdUsage(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2 flex items-center justify-between border-t border-[#F0D6DD]">
                    <label className="flex items-center gap-2 text-xs font-medium text-[#1C1917] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prodActive}
                        onChange={(e) => setProdActive(e.target.checked)}
                      />
                      Prodotto Attivo e Visibile nella Vetrina Clienti
                    </label>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setIsEditingProduct(false)}
                        className="px-4 py-2 rounded-lg border border-[#D5CEC4] text-xs font-medium text-[#3F3A34] hover:bg-[#F9EBEF] cursor-pointer"
                      >
                        Annulla
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-[#9E3B5A] text-white text-xs font-semibold hover:bg-[#822D48] cursor-pointer"
                      >
                        {editingId
                          ? 'Salva Modifiche Prodotto'
                          : 'Pubblica Nuovo Prodotto'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Products Table */}
          <div className="bg-white rounded-xl border border-[#F0D6DD] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F0D6DD] bg-[#F9EBEF] text-xs font-semibold text-[#3F3A34]">
                    <th className="py-3.5 px-4">Foto & Prodotto</th>
                    <th className="py-3.5 px-4">Categoria & Formato</th>
                    <th className="py-3.5 px-4">Prezzo</th>
                    <th className="py-3.5 px-4">Magazzino</th>
                    <th className="py-3.5 px-4">Stato Vetrina</th>
                    <th className="py-3.5 px-4 text-right">Azioni Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0D6DD] text-sm">
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className={`transition-colors ${
                        product.active
                          ? 'bg-white hover:bg-[#FDF6F7]'
                          : 'bg-[#F5F2EC] opacity-75'
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#F9EBEF] border border-[#F0D6DD] shrink-0">
                            <ResilientImage
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="text-xs font-mono-tabular text-[#655E57]">
                              {product.sku}
                            </div>
                            <div className="font-semibold text-[#1C1917]">
                              {product.name}
                            </div>
                            <div className="text-xs text-[#655E57] line-clamp-1">
                              {product.subtitle}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#3F3A34]">
                        <div className="font-medium">{product.category}</div>
                        <div className="text-[#655E57]">{product.format}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-sm font-semibold text-[#1C1917]">
                        € {product.price.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#3F3A34]">
                        {product.stock} pz.
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {product.active ? (
                          <span className="font-semibold text-[#9E3B5A]">
                            Attivo in Vetrina
                          </span>
                        ) : (
                          <span className="font-semibold text-[#8C6239]">
                            Disattivato (Nascosto)
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleProductActive(product.id)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] hover:bg-[#F0D6DD] text-xs font-medium text-[#1C1917] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            title={
                              product.active
                                ? 'Disattiva prodotto (nascondi dalla vetrina)'
                                : 'Riattiva prodotto in vetrina'
                            }
                          >
                            {product.active ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5 text-[#8C6239]" />
                                Disattiva
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5 text-[#9E3B5A]" />
                                Attiva
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditProductForm(product)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#D5CEC4] bg-white hover:bg-[#F9EBEF] text-xs font-medium text-[#1C1917] flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Modifica
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteProduct(product.id)}
                            className="p-1.5 rounded-lg border border-[#F0D6DD] text-[#8A8178] hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer"
                            title="Elimina definitivamente"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: GESTIONE ORDINI CLIENTI (ACQUISTI SENZA REGISTRAZIONE)         */}
      {/* ===================================================================== */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                Archivio Ordini Ricevuti (Clienti Senza Registrazione)
              </h2>
              <p className="text-xs text-[#655E57]">
                Ogni ordine contiene tutti i dati di spedizione inseriti nella
                maschera di acquisto: Nome, Cognome, Regione, Provincia, Città,
                Località, CAP, Indirizzo e Telefono.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-lg border border-[#1C1917] text-xs font-medium text-[#1C1917] hover:bg-[#F9EBEF] flex items-center gap-2 cursor-pointer self-start"
            >
              <Printer className="w-4 h-4" />
              Stampa Elenco Ordini / Bolle Spedizione
            </button>
          </div>

          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white p-6 rounded-xl border border-[#F0D6DD] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0D6DD] pb-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#655E57]">
                      <span className="font-mono-tabular font-semibold text-[#1C1917]">
                        Ordine #{order.orderNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(order.createdAt).toLocaleString('it-IT')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Pagamento:{' '}
                        {order.paymentMethod === 'card_stripe_nexi' &&
                          'Carta di Credito (Stripe/Nexi)'}
                        {order.paymentMethod === 'bank_transfer_iban' &&
                          'Bonifico Bancario IBAN'}
                        {order.paymentMethod === 'paypal' && 'PayPal Business'}
                        {order.paymentMethod === 'cash_on_delivery' &&
                          'Contrassegno alla Consegna'}
                      </span>
                    </div>
                    <h3 className="font-serif-display text-xl font-semibold text-[#1C1917] mt-1">
                      {order.customer.firstName} {order.customer.lastName} —{' '}
                      {order.customer.city} ({order.customer.province}),{' '}
                      {order.customer.region}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="text-xs text-[#655E57]">
                      Stato Ordine:
                    </label>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(
                          order.id,
                          e.target.value as OrderStatus
                        )
                      }
                      className="px-3 py-1.5 rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] text-xs font-semibold text-[#1C1917]"
                    >
                      <option value="Da Verificare / In Attesa">
                        Da Verificare / In Attesa
                      </option>
                      <option value="Pagato — Da Spedire">
                        Pagato — Da Spedire
                      </option>
                      <option value="Spedito">Spedito</option>
                      <option value="Consegnato">Consegnato</option>
                      <option value="Annullato">Annullato</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                  {/* Dati Spedizione Completi */}
                  <div className="lg:col-span-6 p-4 rounded-lg bg-[#FDF6F7] border border-[#F0D6DD] space-y-1.5">
                    <div className="font-semibold text-[#1C1917] mb-2">
                      Etichetta Spedizione Corriere
                    </div>
                    <div>
                      <span className="text-[#655E57]">Nome e Cognome:</span>{' '}
                      <strong>
                        {order.customer.firstName} {order.customer.lastName}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#655E57]">Regione:</span>{' '}
                      <strong>{order.customer.region}</strong> ·{' '}
                      <span className="text-[#655E57]">Provincia:</span>{' '}
                      <strong>{order.customer.province}</strong>
                    </div>
                    <div>
                      <span className="text-[#655E57]">Città e Località:</span>{' '}
                      <strong>
                        {order.customer.city} — Località:{' '}
                        {order.customer.locality}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#655E57]">CAP e Indirizzo:</span>{' '}
                      <strong className="font-mono-tabular">
                        {order.customer.postalCode}
                      </strong>{' '}
                      — <strong>{order.customer.streetAddress}</strong>
                    </div>
                    <div>
                      <span className="text-[#655E57]">Telefono:</span>{' '}
                      <strong className="font-mono-tabular">
                        {order.customer.phone}
                      </strong>{' '}
                      · <span className="text-[#655E57]">Email:</span>{' '}
                      {order.customer.email}
                    </div>
                    {order.customer.taxCodeOrVat && (
                      <div>
                        <span className="text-[#655E57]">
                          Cod. Fiscale / P.IVA:
                        </span>{' '}
                        <span className="font-mono-tabular">
                          {order.customer.taxCodeOrVat}
                        </span>
                      </div>
                    )}
                    {order.customer.deliveryNotes && (
                      <div className="pt-1 text-[#8C6239]">
                        <strong>Note Corriere:</strong>{' '}
                        {order.customer.deliveryNotes}
                      </div>
                    )}
                  </div>

                  {/* Prodotti Ordinati */}
                  <div className="lg:col-span-6 flex flex-col justify-between p-4 rounded-lg bg-white border border-[#F0D6DD]">
                    <div className="space-y-2">
                      <div className="font-semibold text-[#1C1917] mb-2">
                        Articoli da Inserire nel Pacco
                      </div>
                      {order.items.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between py-1 border-b border-[#F9EBEF]"
                        >
                          <span>
                            <strong>{item.quantity}x</strong> {item.productName}{' '}
                            <span className="text-[#655E57]">
                              ({item.format} · {item.sku})
                            </span>
                          </span>
                          <span className="font-mono-tabular font-medium">
                            € {(item.unitPrice * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 mt-3 border-t border-[#F0D6DD] flex items-center justify-between text-sm font-semibold text-[#1C1917]">
                      <span>Totale Incassato / Da Incassare</span>
                      <span className="font-mono-tabular text-base text-[#9E3B5A]">
                        € {order.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: STAMPA STATISTICHE VENDITE & REPORT                            */}
      {/* ===================================================================== */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                Statistiche di Vendita & Report Stampabile
              </h2>
              <p className="text-xs text-[#655E57]">
                Analisi del fatturato, vendite per linea cosmetica, distribuzione
                regionale in Italia ed esportazione per il commercialista.
              </p>
            </div>
            <div className="flex items-center gap-2.5 no-print">
              <button
                type="button"
                onClick={handleExportStatsCsv}
                className="px-4 py-2 rounded-lg border border-[#D5CEC4] bg-white hover:bg-[#F9EBEF] text-xs font-medium text-[#1C1917] flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#9E3B5A]" />
                Esporta Excel / CSV
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-[#9E3B5A] text-white text-xs font-semibold hover:bg-[#822D48] flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Stampa Report Statistiche
              </button>
            </div>
          </div>

          {/* KPI Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-[#F0D6DD]">
              <div className="text-xs text-[#655E57]">
                Fatturato Totale Ordini
              </div>
              <div className="font-mono-tabular text-2xl font-semibold text-[#1C1917] mt-1">
                € {totalRevenue.toFixed(2)}
              </div>
              <div className="text-xs text-[#9E3B5A] mt-1">
                Su {validOrders.length} ordini confermati
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-[#F0D6DD]">
              <div className="text-xs text-[#655E57]">
                Valore Medio Carrello
              </div>
              <div className="font-mono-tabular text-2xl font-semibold text-[#1C1917] mt-1">
                € {avgOrderValue.toFixed(2)}
              </div>
              <div className="text-xs text-[#655E57] mt-1">
                Soglia sped. gratuita: €{' '}
                {settings.freeShippingThreshold.toFixed(2)}
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-[#F0D6DD]">
              <div className="text-xs text-[#655E57]">
                Prodotti in Catalogo
              </div>
              <div className="font-mono-tabular text-2xl font-semibold text-[#1C1917] mt-1">
                {products.filter((p) => p.active).length} Attivi
              </div>
              <div className="text-xs text-[#655E57] mt-1">
                {products.filter((p) => !p.active).length} disattivati in
                archivio
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-[#F0D6DD]">
              <div className="text-xs text-[#655E57]">
                Iscritti Newsletter CCN
              </div>
              <div className="font-mono-tabular text-2xl font-semibold text-[#1C1917] mt-1">
                {activeSubscribers.length} Contatti
              </div>
              <div className="text-xs text-[#655E57] mt-1">
                {campaigns.length} campagne inviate
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sales by Category */}
            <div className="bg-white p-6 rounded-xl border border-[#F0D6DD] space-y-4">
              <h3 className="font-serif-display text-xl font-semibold text-[#1C1917] border-b border-[#F0D6DD] pb-2">
                Vendite per Reparto Cosmetico
              </h3>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#F0D6DD] text-[#655E57]">
                    <th className="py-2">Categoria</th>
                    <th className="py-2 text-right">Pezzi Venduti</th>
                    <th className="py-2 text-right">Fatturato</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F9EBEF]">
                  {(
                    Object.keys(categoryStats) as Array<
                      keyof typeof categoryStats
                    >
                  ).map((cat) => (
                    <tr key={cat}>
                      <td className="py-2.5 font-medium text-[#1C1917]">
                        {cat}
                      </td>
                      <td className="py-2.5 text-right font-mono-tabular">
                        {categoryStats[cat].units} pz.
                      </td>
                      <td className="py-2.5 text-right font-mono-tabular font-semibold text-[#1C1917]">
                        € {categoryStats[cat].revenue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Sales by Italian Region */}
            <div className="bg-white p-6 rounded-xl border border-[#F0D6DD] space-y-4">
              <h3 className="font-serif-display text-xl font-semibold text-[#1C1917] border-b border-[#F0D6DD] pb-2">
                Distribuzione Ordini per Regione Italiana
              </h3>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#F0D6DD] text-[#655E57]">
                    <th className="py-2">Regione</th>
                    <th className="py-2 text-right">N. Ordini</th>
                    <th className="py-2 text-right">Valore Totale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F9EBEF]">
                  {Object.entries(regionStats).map(([reg, data]) => (
                    <tr key={reg}>
                      <td className="py-2.5 font-medium text-[#1C1917]">
                        {reg}
                      </td>
                      <td className="py-2.5 text-right font-mono-tabular">
                        {data.ordersCount}
                      </td>
                      <td className="py-2.5 text-right font-mono-tabular font-semibold text-[#1C1917]">
                        € {data.revenue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: GESTIONE NEWSLETTER & INVIO CONTEMPORANEO IN CAMPO CCN (BCC)   */}
      {/* ===================================================================== */}
      {activeTab === 'newsletter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Compositore Mail simultanea con campo CCN (BCC) */}
          <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-[#F0D6DD] space-y-5">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                Spedizione Newsletter Contemporanea in Campo CCN (BCC)
              </h2>
              <p className="text-xs text-[#655E57] mt-1">
                Tutti gli indirizzi email delle persone che hanno richiesto
                l’accesso alla newsletter vengono inseriti automaticamente nel
                campo <strong>CCN (Copia Conoscenza Nascosta)</strong>, così da
                inviare una sola comunicazione contemporanea proteggendo la
                privacy di ciascun destinatario.
              </p>
            </div>

            {campaignSentBanner && (
              <div className="p-3.5 rounded-lg bg-[#F9EBEF] border border-[#9E3B5A] text-xs text-[#9E3B5A] font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {campaignSentBanner}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[#1C1917]">
                    Campo CCN (Copia Conoscenza Nascosta —{' '}
                    {activeSubscribers.length} destinatari attivi)
                  </label>
                  <button
                    type="button"
                    onClick={handleCopyBcc}
                    className="text-xs font-medium text-[#9E3B5A] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {copiedBcc ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Indirizzi CCN Copiati!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copia tutti gli indirizzi per Webmail Aruba / Outlook
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={2}
                  value={bccEmailString}
                  className="w-full px-3.5 py-2 text-xs font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#F9EBEF] text-[#3F3A34]"
                />
                <p className="text-[11px] text-[#655E57] mt-1">
                  Formato con punto e virgola per Outlook:{' '}
                  <code className="font-mono-tabular">{bccSemicolonString}</code>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Oggetto della Mail Newsletter
                </label>
                <input
                  type="text"
                  value={newsSubject}
                  onChange={(e) => setNewsSubject(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Messaggio da inviare a tutti gli iscritti
                </label>
                <textarea
                  rows={6}
                  value={newsBody}
                  onChange={(e) => setNewsBody(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] leading-relaxed"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSendNewsletterBcc}
                  className="px-5 py-2.5 rounded-lg bg-[#9E3B5A] text-white text-xs font-semibold hover:bg-[#822D48] transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Invia Ora a Tutti ({activeSubscribers.length} indirizzi in
                  CCN)
                </button>
                <button
                  type="button"
                  onClick={handleCopyBcc}
                  className="px-4 py-2.5 rounded-lg border border-[#D5CEC4] bg-white hover:bg-[#F9EBEF] text-xs font-medium text-[#1C1917] flex items-center gap-2 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  Copia Lista CCN per Webmail Aruba
                </button>
              </div>
            </div>

            {/* Storico Invii Newsletter */}
            <div className="pt-6 border-t border-[#F0D6DD] space-y-3">
              <h3 className="font-serif-display text-lg font-semibold text-[#1C1917]">
                Storico Comunicazioni Newsletter Inviate
              </h3>
              {campaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="p-3.5 rounded-lg bg-[#FDF6F7] border border-[#F0D6DD] text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-semibold text-[#1C1917]">
                    <span>{camp.subject}</span>
                    <span className="font-mono-tabular text-[#9E3B5A]">
                      {camp.bccRecipientsCount} destinatari in CCN
                    </span>
                  </div>
                  <div className="text-[#655E57]">
                    Inviata il {new Date(camp.sentAt).toLocaleString('it-IT')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Lista Iscritti (Nome, Cognome, Indirizzo Mail) */}
          <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-[#F0D6DD] space-y-5">
            <div>
              <h3 className="font-serif-display text-xl font-semibold text-[#1C1917]">
                Elenco Persone Iscritte alla Newsletter
              </h3>
              <p className="text-xs text-[#655E57]">
                Ogni contatto include Nome, Cognome e Indirizzo Mail inseriti
                dal modulo pubblico del sito.
              </p>
            </div>

            {/* Aggiunta manuale iscritto */}
            <form
              onSubmit={handleManualAddSubscriber}
              className="p-3.5 rounded-lg bg-[#FDF6F7] border border-[#F0D6DD] space-y-2.5"
            >
              <div className="text-xs font-semibold text-[#1C1917]">
                Aggiungi Contatto Manualmente
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={manualSubFirst}
                  onChange={(e) => setManualSubFirst(e.target.value)}
                  placeholder="Nome"
                  className="px-2.5 py-1.5 text-xs rounded border border-[#D5CEC4] bg-white"
                />
                <input
                  type="text"
                  required
                  value={manualSubLast}
                  onChange={(e) => setManualSubLast(e.target.value)}
                  placeholder="Cognome"
                  className="px-2.5 py-1.5 text-xs rounded border border-[#D5CEC4] bg-white"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={manualSubEmail}
                  onChange={(e) => setManualSubEmail(e.target.value)}
                  placeholder="email@cliente.it"
                  className="flex-1 px-2.5 py-1.5 text-xs rounded border border-[#D5CEC4] bg-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-[#9E3B5A] text-white text-xs font-medium hover:bg-[#822D48] cursor-pointer whitespace-nowrap"
                >
                  Aggiungi
                </button>
              </div>
            </form>

            {/* Tabella Iscritti */}
            <div className="divide-y divide-[#F0D6DD] border border-[#F0D6DD] rounded-lg overflow-hidden max-h-96 overflow-y-auto">
              {subscribers.map((sub) => (
                <div
                  key={sub.id}
                  className="p-3 flex items-center justify-between gap-2 text-xs bg-white hover:bg-[#FDF6F7]"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#1C1917]">
                      {sub.firstName} {sub.lastName}
                    </div>
                    <div className="font-mono-tabular text-[#655E57] truncate">
                      {sub.email}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleSubscriberActive(sub.id)}
                      className={`px-2 py-1 rounded text-[11px] font-medium border cursor-pointer ${
                        sub.active
                          ? 'border-[#9E3B5A] text-[#9E3B5A] bg-[#F9EBEF]'
                          : 'border-[#D5CEC4] text-[#8A8178]'
                      }`}
                    >
                      {sub.active ? 'In CCN' : 'Escluso'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSubscriber(sub.id)}
                      className="text-[#8A8178] hover:text-red-700 cursor-pointer"
                      title="Rimuovi iscritto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: GESTIONE BACKUP & ESPORTAZIONE PER SERVER ARUBA                */}
      {/* ===================================================================== */}
      {activeTab === 'backup' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-[#F0D6DD] space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
              Gestione Backup Amministratore & Esportazione Database Aruba
            </h2>
            <p className="text-xs text-[#655E57] max-w-3xl leading-relaxed">
              Da questa schermata l’amministratore può salvare in qualsiasi
              momento una copia di sicurezza integrale sul proprio computer
              (comprensiva di prodotti, foto caricate, ordini clienti, iscritti
              newsletter e coordinate bancarie), ripristinare un backup
              precedente o esportare il tracciato SQL per il database MySQL di
              Aruba.
            </p>

            {backupStatusMessage && (
              <div className="p-3.5 rounded-lg bg-[#F9EBEF] border border-[#9E3B5A] text-xs font-medium text-[#9E3B5A] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {backupStatusMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              {/* Card 1: Scarica Backup Completo JSON */}
              <div className="p-5 rounded-xl bg-[#FDF6F7] border border-[#F0D6DD] flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#9E3B5A]">
                    01. Salvataggio Copia di Sicurezza
                  </div>
                  <h3 className="font-serif-display text-xl font-semibold text-[#1C1917]">
                    Scarica Backup Completo (.JSON)
                  </h3>
                  <p className="text-xs text-[#655E57] leading-relaxed">
                    Scarica un singolo file contenente tutti i{' '}
                    <strong>{products.length} prodotti</strong> (con foto), i{' '}
                    <strong>{orders.length} ordini</strong>, i{' '}
                    <strong>{subscribers.length} iscritti</strong> alla
                    newsletter e le impostazioni IBAN.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadJsonBackup}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#9E3B5A] text-white text-xs font-semibold hover:bg-[#822D48] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Scarica Backup sul Computer
                </button>
              </div>

              {/* Card 2: Ripristina da Backup */}
              <div className="p-5 rounded-xl bg-[#FDF6F7] border border-[#F0D6DD] flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#8C6239]">
                    02. Ripristino Archivio
                  </div>
                  <h3 className="font-serif-display text-xl font-semibold text-[#1C1917]">
                    Importa / Ripristina da File Backup
                  </h3>
                  <p className="text-xs text-[#655E57] leading-relaxed">
                    Se cambi computer o sposti il sito sul server Aruba,
                    seleziona il file <code>.json</code> salvato in precedenza
                    per ricaricare istantaneamente tutto il negozio.
                  </p>
                </div>
                <div>
                  <input
                    ref={backupFileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportJsonBackup}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => backupFileInputRef.current?.click()}
                    className="w-full py-2.5 px-4 rounded-lg border border-[#1C1917] bg-white text-[#1C1917] text-xs font-semibold hover:bg-[#F9EBEF] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Seleziona File Backup (.JSON)
                  </button>
                </div>
              </div>

              {/* Card 3: Esporta SQL per MySQL Aruba */}
              <div className="p-5 rounded-xl bg-[#FDF6F7] border border-[#F0D6DD] flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#9E3B5A]">
                    03. Database MySQL Aruba (phpMyAdmin)
                  </div>
                  <h3 className="font-serif-display text-xl font-semibold text-[#1C1917]">
                    Esporta Tracciato MySQL (.SQL)
                  </h3>
                  <p className="text-xs text-[#655E57] leading-relaxed">
                    Genera automaticamente lo script SQL con le istruzioni{' '}
                    <code>CREATE TABLE</code> e <code>INSERT INTO</code> di
                    tutti i tuoi prodotti, ordini e newsletter per il pannello{' '}
                    <em>mysql.aruba.it</em>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadArubaSql}
                  className="w-full py-2.5 px-4 rounded-lg border border-[#9E3B5A] bg-[#F9EBEF] text-[#9E3B5A] text-xs font-semibold hover:bg-[#F0D6DD] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Database className="w-4 h-4" />
                  Scarica Database .SQL per Aruba
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#F0D6DD] flex items-center justify-between text-xs text-[#655E57]">
              <span>
                Vuoi riportare il catalogo ai dati dimostrativi iniziali?
              </span>
              <button
                type="button"
                onClick={onResetToDefaults}
                className="px-3 py-1.5 rounded border border-[#D5CEC4] hover:bg-[#F9EBEF] text-[#3F3A34] flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Ripristina Catalogo Demo Iniziale
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 6: CONFIGURAZIONE CONTO CORRENTE (IBAN TITOLARE) & IMPOSTAZIONI   */}
      {/* ===================================================================== */}
      {activeTab === 'settings' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveSettings(formSettings);
            setSettingsSavedBanner(true);
            setTimeout(() => setSettingsSavedBanner(false), 3000);
          }}
          className="bg-white p-6 rounded-xl border border-[#F0D6DD] space-y-6"
        >
          <div className="border-b border-[#F0D6DD] pb-4 flex items-center justify-between">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                Coordinate Conto Corrente del Titolare & Parametri E-Commerce
              </h2>
              <p className="text-xs text-[#655E57]">
                Configura l’IBAN e i canali di incasso affinché i pagamenti dei
                clienti arrivino direttamente sul conto corrente del titolare.
              </p>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#9E3B5A] text-white text-xs font-semibold hover:bg-[#822D48] cursor-pointer"
            >
              Salva Coordinate e Impostazioni
            </button>
          </div>

          {settingsSavedBanner && (
            <div className="p-3.5 rounded-lg bg-[#F9EBEF] border border-[#9E3B5A] text-xs font-medium text-[#9E3B5A] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Coordinate bancarie e impostazioni del negozio salvate con
              successo!
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                Nome Insegna E-Commerce
              </label>
              <input
                type="text"
                value={formSettings.storeName}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, storeName: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                Intestatario Conto Corrente (Titolare / Ragione Sociale) *
              </label>
              <input
                type="text"
                required
                value={formSettings.bankAccountHolder}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    bankAccountHolder: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                Codice IBAN del Conto Corrente del Titolare *
              </label>
              <input
                type="text"
                required
                value={formSettings.iban}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, iban: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                Nome della Banca e Filiale
              </label>
              <input
                type="text"
                value={formSettings.bankName}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, bankName: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                Link Gateway Carta (Stripe Payment Link / Nexi XPay collegato
                all’IBAN)
              </label>
              <input
                type="text"
                value={formSettings.stripeOrNexiPaymentLink}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    stripeOrNexiPaymentLink: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2 text-xs font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                Account PayPal Business (collegato all’IBAN del titolare)
              </label>
              <input
                type="text"
                value={formSettings.paypalMeOrBusinessEmail}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    paypalMeOrBusinessEmail: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2 text-xs font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                Email Mittente Newsletter su Dominio Aruba
              </label>
              <input
                type="email"
                value={formSettings.arubaSmtpSenderEmail}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    arubaSmtpSenderEmail: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2 text-xs font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                Soglia Spedizione Gratuita (€)
              </label>
              <input
                type="number"
                step="0.50"
                value={formSettings.freeShippingThreshold}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    freeShippingThreshold: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3.5 py-2 text-sm font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7]"
              />
            </div>

            <div className="md:col-span-2 pt-2 border-t border-[#F0D6DD]">
              <label className="block text-xs font-semibold text-[#9E3B5A] mb-1">
                Password Segreta Accesso Amministratore (Protezione Area Riservata)
              </label>
              <input
                type="text"
                required
                value={formSettings.adminPassword}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    adminPassword: e.target.value,
                  })
                }
                placeholder="Es. caramello2026"
                className="w-full sm:w-80 px-3.5 py-2 text-sm font-mono-tabular rounded-lg border border-[#F0D6DD] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
              />
              <p className="text-[11px] text-[#655E57] mt-1">
                Questa password protegge l’accesso nascosto all’Area Amministratore (raggiungibile tramite link <code className="font-mono-tabular">#admin</code>, scorciatoia <code className="font-mono-tabular">Ctrl+Shift+A</code> o lucchetto a fondo pagina).
              </p>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
