import {
  Product,
  Order,
  NewsletterSubscriber,
  NewsletterCampaignLog,
  StoreSettings,
} from '../types';

export const HERO_IMAGE_PATH =
  '/src/assets/images/hero_botanical_skincare_1796900825041.jpg';

export const PRESET_PRODUCT_IMAGES = [
  {
    label: 'Crema Viso & Siero Ialuronico',
    url: '/src/assets/images/product_serum_crema_viso_1796900824203.jpg',
  },
  {
    label: 'Integratore Perle & Compresse Collagene',
    url: '/src/assets/images/product_integratore_collagene_1796900825729.jpg',
  },
  {
    label: 'Rossetto Satin & Palette Ombretti Minerali',
    url: '/src/assets/images/product_trucco_rossetto_palette_1796900825873.jpg',
  },
  {
    label: 'Crema Notte Rigenerante in Ceramica',
    url: '/src/assets/images/product_crema_notte_rigenerante_1796900828890.jpg',
  },
  {
    label: 'Elisir Contorno Occhi Botanico Oro',
    url: '/src/assets/images/product_elisir_occhi_botanico_1796900833549.jpg',
  },
];

export const ITALIAN_REGIONS = [
  'Abruzzo',
  'Basilicata',
  'Calabria',
  'Campania',
  'Emilia-Romagna',
  'Friuli-Venezia Giulia',
  'Lazio',
  'Liguria',
  'Lombardia',
  'Marche',
  'Molise',
  'Piemonte',
  'Puglia',
  'Sardegna',
  'Sicilia',
  'Toscana',
  'Trentino-Alto Adige',
  'Umbria',
  "Valle d'Aosta",
  'Veneto',
];

export const INITIAL_SETTINGS: StoreSettings = {
  storeName: 'CARAMELLOLATTE',
  companyLegalName: 'CARAMELLOLATTE Cosmesi S.r.l.',
  vatNumber: 'IT04928170964',
  supportEmail: 'ordini@caramellolatte.it',
  supportPhone: '+39 02 8492 7100',
  bankAccountHolder: 'CARAMELLOLATTE Cosmesi S.r.l.',
  bankName: 'Intesa Sanpaolo — Filiale Principale',
  iban: 'IT60X0306909400100000012345',
  bicSwift: 'BCITITMM',
  stripeOrNexiPaymentLink: 'https://checkout.stripe.com/pay/caramellolatte',
  paypalMeOrBusinessEmail: 'pagamenti@caramellolatte.it',
  shippingStandardCost: 6.9,
  freeShippingThreshold: 69.0,
  cashOnDeliveryFee: 4.5,
  adminPassword: 'caramello2026',
  arubaSmtpSenderEmail: 'newsletter@caramellolatte.it',
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    sku: 'LB-CR-001',
    name: 'Althea Duo Crema & Siero Acido Ialuronico Triplo Peso',
    subtitle: 'Idratazione profonda e rimpolpante quotidiano per viso e collo',
    category: 'Creme & Trattamenti',
    price: 68.0,
    compareAtPrice: 82.0,
    format: '50 ml + 30 ml',
    description:
      'Trattamento combinato composto da crema vellutata a rapido assorbimento e siero concentrato con acido ialuronico a tre pesi molecolari, acqua distillata di malva biologica e ceramidi vegetali. Ideale per restituire tono, compattezza e luminosità immediata alla pelle.',
    ingredients:
      'Aqua, Malva Sylvestris Flower Water, Sodium Hyaluronate (Low/Medium/High MW), Ceramide NP, Squalane, Butyrospermum Parkii Butter, Tocopherol.',
    usageInstructions:
      'Applicare 3-4 gocce di siero mattina e sera su pelle detersa, seguite da un velo di crema massaggiando dal centro del viso verso l’esterno.',
    imageUrl: '/src/assets/images/product_serum_crema_viso_1796900824203.jpg',
    stock: 28,
    active: true,
    featured: true,
    createdAt: '2026-10-15T09:00:00Z',
  },
  {
    id: 'prod-2',
    sku: 'LB-IN-002',
    name: 'Pearl Glow Radiance — Compresse Collagene & Biotina',
    subtitle: 'Integratore alimentare in pastiglie per pelle, unghie e luminosità',
    category: 'Pastiglie & Integratori',
    price: 46.0,
    compareAtPrice: 54.0,
    format: '90 Compresse (45 giorni)',
    description:
      'Formula nutraceutica avanzata in pastiglie e perle vegetali a base di peptidi di collagene marino idrolizzato, vitamina C liposomiale da rosa canina, zinco chelato, biotina e acido ialuronico biodisponibile. Agisce dall’interno per contrastare lo stress ossidativo e sostenere l’elasticità cutanea.',
    ingredients:
      'Peptidi di Collagene Idrolizzato (1000 mg/dose), Rosa Canina E.S. tit. 70% Vitamina C, Sodio Ialuronato (150 mg), Zinco Bisglicinato, D-Biotina, Estratto di Bambù.',
    usageInstructions:
      'Assumere 2 pastiglie al giorno con un bicchiere d’acqua, preferibilmente durante la colazione o il pasto principale.',
    imageUrl:
      '/src/assets/images/product_integratore_collagene_1796900825729.jpg',
    stock: 42,
    active: true,
    featured: true,
    createdAt: '2026-10-18T11:30:00Z',
  },
  {
    id: 'prod-3',
    sku: 'LB-MK-003',
    name: 'Luna Minerals — Set Rossetto Terracotta & Palette 6 Ombretti',
    subtitle: 'Make-up minerale ad alta tenuta con burri botanici nutrienti',
    category: 'Trucchi & Make-up',
    price: 59.0,
    format: 'Rossetto 4g + Palette 12g',
    description:
      'Cofanetto trucco professionale composto dal rossetto satinato nutriente nella tonalità Terracotta Senese e dalla palette di 6 ombretti minerali pressati a freddo in scrigno d’ottone spazzolato. Privo di talco, siliconi pesanti e nickel tested.',
    ingredients:
      'Mica, Ricinus Communis Seed Oil, Candelilla Cera, Simmondsia Chinensis Seed Oil, Ci 77491, Ci 77492, Ci 77891, Tocopheryl Acetate.',
    usageInstructions:
      'Stendere gli ombretti con il pennello doppio incluso (asciutto per una sfumatura morbida, inumidito per un effetto metallico intenso).',
    imageUrl:
      '/src/assets/images/product_trucco_rossetto_palette_1796900825873.jpg',
    stock: 19,
    active: true,
    featured: true,
    createdAt: '2026-10-22T14:20:00Z',
  },
  {
    id: 'prod-4',
    sku: 'LB-CR-004',
    name: 'Aethel Night Repair — Crema Notte Rigenerante in Vaso Ceramico',
    subtitle: 'Balsamo notturno intensivo ai peptidi biomimetici e bakuchiol',
    category: 'Creme & Trattamenti',
    price: 74.0,
    compareAtPrice: 88.0,
    format: '50 ml con spatola dorata',
    description:
      'Emulsione ricca ad azione notturna formulata con Bakuchiol puro (alternativa botanica al retinolo ad alta tollerabilità), complesso di tetrapeptidi rigeneranti e burro di illipé. Durante il riposo notturno stimola il rinnovamento cellulare senza irritare.',
    ingredients:
      'Aqua, Shorea Stenoptera Seed Butter, Bakuchiol (1%), Palmitoyl Tetrapeptide-7, Niacinamide, Prunus Amygdalus Dulcis Oil, Panthenol.',
    usageInstructions:
      'Prelevare una piccola quantità con la spatola dorata inclusa e applicare ogni sera su viso, collo e décolleté.',
    imageUrl:
      '/src/assets/images/product_crema_notte_rigenerante_1796900828890.jpg',
    stock: 15,
    active: true,
    featured: true,
    createdAt: '2026-11-02T16:10:00Z',
  },
  {
    id: 'prod-5',
    sku: 'LB-SR-005',
    name: 'Aurora Botanicals — Elisir Contorno Occhi & Roll-On Decongestionante',
    subtitle: 'Trattamento mirato borse, occhiaie e micro-rughe d’espressione',
    category: 'Sieri & Elisir',
    price: 52.0,
    format: 'Flacone 15 ml + Roll-on Acciaio',
    description:
      'Elisir oleo-siero leggerissimo a base di rosa mosqueta spremuta a freddo, squalano vegetale, caffeina naturale ed estratto di elicriso italiano. Accompagnato dall’applicatore roll-on con sfera criogenica in acciaio chirurgico per drenare e illuminare lo sguardo.',
    ingredients:
      'Squalane, Rosa Canina Fruit Oil, Helichrysum Italicum Extract, Caffeine, Bisabolol, Tocopherol.',
    usageInstructions:
      'Depositare una goccia nella zona perioculare e massaggiare delicatamente dall’angolo interno verso le tempie con la sfera fredda del roll-on.',
    imageUrl:
      '/src/assets/images/product_elisir_occhi_botanico_1796900833549.jpg',
    stock: 31,
    active: true,
    featured: true,
    createdAt: '2026-11-10T10:00:00Z',
  },
  {
    id: 'prod-6',
    sku: 'LB-IN-006',
    name: 'Dermo-Detox Complex — Pastiglie Bardana, Carciofo & Vitamina E',
    subtitle: 'Integratore purificante per pelli miste e impurità cutanee',
    category: 'Pastiglie & Integratori',
    price: 38.0,
    format: '60 Compresse rivestite',
    description:
      'Ciclo mensile in pastiglie fitoterapiche ad alta concentrazione di estratto secco di Bardana, Carciofo e Vitamina E naturale per riequilibrare la produzione sebacea e donare purezza all’incarnato.',
    ingredients:
      'Arctium Lappa Root Extract (400 mg), Cynara Scolymus Leaf Extract (300 mg), D-Alpha Tocopheryl Acetate, Silice colloidale.',
    usageInstructions:
      'Assumere 1 pastiglia prima di pranzo e 1 pastiglia prima di cena con abbondante acqua.',
    imageUrl:
      '/src/assets/images/product_integratore_collagene_1796900825729.jpg',
    stock: 24,
    active: true,
    featured: false,
    createdAt: '2026-11-18T08:45:00Z',
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'LB-2026-1041',
    createdAt: '2026-12-08T15:24:00Z',
    customer: {
      firstName: 'Giulia',
      lastName: 'Ferretti',
      email: 'giulia.ferretti@esempio.it',
      phone: '+39 347 819 2044',
      region: 'Lombardia',
      province: 'MI',
      city: 'Milano',
      locality: 'Porta Venezia',
      postalCode: '20129',
      streetAddress: 'Via Malpighi 14, Scala B',
      taxCodeOrVat: 'FRTGLI88H52F205Z',
      deliveryNotes: 'Lasciare in portineria se assente (orario 9-18).',
    },
    items: [
      {
        productId: 'prod-1',
        sku: 'LB-CR-001',
        productName: 'Althea Duo Crema & Siero Acido Ialuronico Triplo Peso',
        category: 'Creme & Trattamenti',
        unitPrice: 68.0,
        quantity: 1,
        format: '50 ml + 30 ml',
      },
      {
        productId: 'prod-2',
        sku: 'LB-IN-002',
        productName: 'Pearl Glow Radiance — Compresse Collagene & Biotina',
        category: 'Pastiglie & Integratori',
        unitPrice: 46.0,
        quantity: 1,
        format: '90 Compresse (45 giorni)',
      },
    ],
    subtotal: 114.0,
    shippingCost: 0,
    codFee: 0,
    total: 114.0,
    paymentMethod: 'card_stripe_nexi',
    status: 'Pagato — Da Spedire',
  },
  {
    id: 'ord-1002',
    orderNumber: 'LB-2026-1042',
    createdAt: '2026-12-09T18:10:00Z',
    customer: {
      firstName: 'Elena',
      lastName: 'Marchetti',
      email: 'elena.marchetti@esempio.it',
      phone: '+39 339 402 1198',
      region: 'Toscana',
      province: 'FI',
      city: 'Firenze',
      locality: 'Oltrarno / Santo Spirito',
      postalCode: '50125',
      streetAddress: 'Via Maggio 38',
      deliveryNotes: 'Citofono Marchetti.',
    },
    items: [
      {
        productId: 'prod-3',
        sku: 'LB-MK-003',
        productName:
          'Luna Minerals — Set Rossetto Terracotta & Palette 6 Ombretti',
        category: 'Trucchi & Make-up',
        unitPrice: 59.0,
        quantity: 1,
        format: 'Rossetto 4g + Palette 12g',
      },
      {
        productId: 'prod-5',
        sku: 'LB-SR-005',
        productName:
          'Aurora Botanicals — Elisir Contorno Occhi & Roll-On Decongestionante',
        category: 'Sieri & Elisir',
        unitPrice: 52.0,
        quantity: 1,
        format: 'Flacone 15 ml + Roll-on Acciaio',
      },
    ],
    subtotal: 111.0,
    shippingCost: 0,
    codFee: 0,
    total: 111.0,
    paymentMethod: 'bank_transfer_iban',
    status: 'Spedito',
  },
  {
    id: 'ord-1003',
    orderNumber: 'LB-2026-1043',
    createdAt: '2026-12-10T10:05:00Z',
    customer: {
      firstName: 'Roberta',
      lastName: 'De Santis',
      email: 'r.desantis@esempio.it',
      phone: '+39 328 994 3102',
      region: 'Lazio',
      province: 'RM',
      city: 'Roma',
      locality: 'Prati',
      postalCode: '00192',
      streetAddress: 'Via Cola di Rienzo 180',
    },
    items: [
      {
        productId: 'prod-4',
        sku: 'LB-CR-004',
        productName:
          'Aethel Night Repair — Crema Notte Rigenerante in Vaso Ceramico',
        category: 'Creme & Trattamenti',
        unitPrice: 74.0,
        quantity: 1,
        format: '50 ml con spatola dorata',
      },
    ],
    subtotal: 74.0,
    shippingCost: 0,
    codFee: 4.5,
    total: 78.5,
    paymentMethod: 'cash_on_delivery',
    status: 'Da Verificare / In Attesa',
  },
];

export const INITIAL_SUBSCRIBERS: NewsletterSubscriber[] = [
  {
    id: 'sub-1',
    firstName: 'Chiara',
    lastName: 'Valenti',
    email: 'chiara.valenti@esempio.it',
    subscribedAt: '2026-11-12T10:15:00Z',
    active: true,
  },
  {
    id: 'sub-2',
    firstName: 'Sofia',
    lastName: 'Rinaldi',
    email: 'sofia.rinaldi@esempio.it',
    subscribedAt: '2026-11-24T17:40:00Z',
    active: true,
  },
  {
    id: 'sub-3',
    firstName: 'Martina',
    lastName: 'Colombo',
    email: 'martina.colombo@esempio.it',
    subscribedAt: '2026-12-01T12:05:00Z',
    active: true,
  },
  {
    id: 'sub-4',
    firstName: 'Alessandra',
    lastName: 'Greco',
    email: 'a.greco.beauty@esempio.it',
    subscribedAt: '2026-12-06T09:30:00Z',
    active: true,
  },
];

export const INITIAL_CAMPAIGNS: NewsletterCampaignLog[] = [
  {
    id: 'camp-1',
    subject: 'Nuova Collezione Invernale CARAMELLOLATTE: Crema Notte & Integratore Perle',
    body: 'Gentili iscritte e iscritti,\nSiamo felici di presentarvi la nuova linea cosmetica CARAMELLOLATTE. Spedizione gratuita per tutti gli ordini superiori a 69 € direttamente dal nostro sito senza obbligo di registrazione.',
    bccRecipientsCount: 4,
    bccListText:
      'chiara.valenti@esempio.it, sofia.rinaldi@esempio.it, martina.colombo@esempio.it, a.greco.beauty@esempio.it',
    sentAt: '2026-12-07T11:00:00Z',
  },
];
