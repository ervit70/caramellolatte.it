import React, { useState } from 'react';
import {
  X,
  Trash2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Building2,
  Banknote,
  Wallet,
  Printer,
  Copy,
  Check,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';
import {
  CartItem,
  GuestCustomerDetails,
  Order,
  PaymentMethodType,
  StoreSettings,
} from '../types';
import { ITALIAN_REGIONS } from '../data/initialStoreData';
import { ResilientImage } from './ResilientImage';
import { BrandLogo, OFFICIAL_LOGO_FULL_PATH } from './BrandLogo';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  initialStep?: 'cart' | 'checkout';
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onPlaceGuestOrder: (
    customer: GuestCustomerDetails,
    paymentMethod: PaymentMethodType
  ) => Order;
  settings: StoreSettings;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  initialStep = 'cart',
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceGuestOrder,
  settings,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmation'>(
    initialStep
  );
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copiedIban, setCopiedIban] = useState(false);

  // Guest Customer Form State (No registration / No password required!)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('Lombardia');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [taxCodeOrVat, setTaxCodeOrVat] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodType>('card_stripe_nexi');
  const [privacyAccepted, setPrivacyAccepted] = useState(true);
  const [formError, setFormError] = useState('');

  React.useEffect(() => {
    if (isOpen && step !== 'confirmation') {
      setStep(initialStep);
    }
  }, [isOpen, initialStep]);

  if (!isOpen) return null;

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingCost =
    subtotal === 0
      ? 0
      : subtotal >= settings.freeShippingThreshold
      ? 0
      : settings.shippingStandardCost;
  const codFee =
    paymentMethod === 'cash_on_delivery' && subtotal > 0
      ? settings.cashOnDeliveryFee
      : 0;
  const total = subtotal + shippingCost + codFee;

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !region.trim() ||
      !province.trim() ||
      !city.trim() ||
      !locality.trim() ||
      !postalCode.trim() ||
      !streetAddress.trim()
    ) {
      setFormError(
        'Compila tutti i campi obbligatori (Nome, Cognome, Email, Telefono, Regione, Provincia, Città, Località, CAP e Indirizzo) per la spedizione.'
      );
      return;
    }

    if (!/^\d{5}$/.test(postalCode.trim())) {
      setFormError(
        'Il Codice di Avviamento Postale (CAP) deve contenere esattamente 5 cifre (es. 20121).'
      );
      return;
    }

    if (!privacyAccepted) {
      setFormError(
        'Accetta il trattamento dei dati esclusivamente ai fini della spedizione e fatturazione dell’ordine.'
      );
      return;
    }

    const order = onPlaceGuestOrder(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        region: region.trim(),
        province: province.trim().toUpperCase(),
        city: city.trim(),
        locality: locality.trim(),
        postalCode: postalCode.trim(),
        streetAddress: streetAddress.trim(),
        taxCodeOrVat: taxCodeOrVat.trim() || undefined,
        deliveryNotes: deliveryNotes.trim() || undefined,
      },
      paymentMethod
    );

    setConfirmedOrder(order);
    setStep('confirmation');
  };

  const handleCopyIban = () => {
    navigator.clipboard.writeText(settings.iban);
    setCopiedIban(true);
    setTimeout(() => setCopiedIban(false), 2000);
  };

  const resetAndClose = () => {
    setStep('cart');
    setConfirmedOrder(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Carrello e Acquisto Rapido"
    >
      <div className="w-full max-w-2xl bg-[#FDF6F7] h-[100dvh] flex flex-col shadow-2xl border-l border-[#F0D6DD]">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#F0D6DD] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={OFFICIAL_LOGO_FULL_PATH}
              alt="Logo CARAMELLOLATTE"
              className="w-11 h-11 rounded-xl object-cover border border-[#E8C5D0] shadow-2xs shrink-0"
            />
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                {step === 'cart' && 'Il Tuo Carrello'}
                {step === 'checkout' && 'Acquisto Diretto Senza Registrazione'}
                {step === 'confirmation' &&
                  `Ordine Confermato #${confirmedOrder?.orderNumber}`}
              </h2>
              <p className="text-xs text-[#655E57]">
                {step === 'cart' &&
                  'Nessuna iscrizione richiesta: procedi direttamente alla spedizione'}
                {step === 'checkout' &&
                  'Inserisci i dati di recapito per il corriere e scegli come pagare'}
                {step === 'confirmation' &&
                  'Grazie per il tuo acquisto. La ricevuta è pronta per la stampa'}
              </p>
            </div>
          </div>
          <button
            onClick={resetAndClose}
            className="w-9 h-9 rounded-lg border border-[#F0D6DD] flex items-center justify-center text-[#1C1917] hover:bg-[#F9EBEF] transition-colors cursor-pointer"
            aria-label="Chiudi pannello"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* STEP 1: CART */}
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-[#8A8178] stroke-[1.25] mb-3" />
                  <h3 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                    Il carrello è vuoto
                  </h3>
                  <p className="text-sm text-[#655E57] max-w-sm mt-1">
                    Esplora le nostre creme viso, gli integratori in pastiglie e
                    i cofanetti make-up. Puoi acquistare subito senza creare
                    alcun account.
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 rounded-lg bg-[#9E3B5A] text-white text-sm font-medium hover:bg-[#822D48] transition-colors cursor-pointer"
                  >
                    Torna al Catalogo Prodotti
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Free shipping progress info */}
                  <div className="p-3.5 rounded-lg bg-[#F9EBEF] border border-[#F0D6DD] text-xs text-[#3F3A34] flex items-center justify-between">
                    {subtotal >= settings.freeShippingThreshold ? (
                      <span className="font-medium text-[#9E3B5A]">
                        Hai raggiunto la soglia per la Spedizione Gratuita con
                        corriere espresso!
                      </span>
                    ) : (
                      <span>
                        Aggiungi ancora{' '}
                        <strong className="font-mono-tabular">
                          € {(settings.freeShippingThreshold - subtotal).toFixed(2)}
                        </strong>{' '}
                        per ottenere la Spedizione Gratuita (soglia €{' '}
                        {settings.freeShippingThreshold.toFixed(2)}).
                      </span>
                    )}
                  </div>

                  {/* Items list */}
                  <div className="divide-y divide-[#F0D6DD] bg-white rounded-xl border border-[#F0D6DD] overflow-hidden">
                    {cart.map(({ product, quantity }) => (
                      <div
                        key={product.id}
                        className="p-4 flex items-center gap-4"
                      >
                        <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F9EBEF] shrink-0 border border-[#F0D6DD]">
                          <ResilientImage
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-[#655E57]">
                            {product.category} · {product.format}
                          </div>
                          <h4 className="text-sm font-semibold text-[#1C1917] truncate">
                            {product.name}
                          </h4>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center border border-[#D5CEC4] rounded-md bg-[#FDF6F7]">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(product.id, quantity - 1)
                                }
                                className="w-7 h-7 flex items-center justify-center text-xs hover:bg-[#F0D6DD] transition-colors cursor-pointer"
                              >
                                −
                              </button>
                              <span className="w-8 text-center font-mono-tabular text-xs font-medium">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(product.id, quantity + 1)
                                }
                                className="w-7 h-7 flex items-center justify-center text-xs hover:bg-[#F0D6DD] transition-colors cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="font-mono-tabular text-sm font-semibold text-[#1C1917]">
                                € {(product.price * quantity).toFixed(2)}
                              </span>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(product.id)}
                                className="text-[#8A8178] hover:text-red-700 transition-colors cursor-pointer"
                                aria-label={`Rimuovi ${product.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP 2: GUEST CHECKOUT FORM */}
          {step === 'checkout' && (
            <form
              id="guest-checkout-form"
              onSubmit={handleSubmitOrder}
              className="space-y-6"
            >
              <div className="p-3.5 rounded-lg bg-[#F9EBEF] border border-[#F0D6DD] flex items-center justify-between text-xs text-[#3F3A34]">
                <span>
                  Acquisto rapido come ospite: <strong>nessuna password</strong>{' '}
                  e nessuna registrazione al sito.
                </span>
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="text-[#9E3B5A] font-semibold hover:underline flex items-center gap-1 cursor-pointer shrink-0 ml-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Modifica carrello
                </button>
              </div>

              {formError && (
                <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                  {formError}
                </div>
              )}

              {/* Sezione 1: Dati Personali e Contatti */}
              <div className="bg-white p-5 rounded-xl border border-[#F0D6DD] space-y-4">
                <h3 className="font-serif-display text-lg font-semibold text-[#1C1917] border-b border-[#F0D6DD] pb-2">
                  1. Dati dell’Acquirente (Senza Iscrizione)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Nome *
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Es. Laura"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Cognome *
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="family-name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Es. Bianchi"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Indirizzo Email (per ricevuta e tracking) *
                    </label>
                    <input
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="laura.bianchi@email.it"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Telefono / Cellulare (per il corriere) *
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+39 340 1234567"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                </div>
              </div>

              {/* Sezione 2: Indirizzo Completo di Spedizione */}
              <div className="bg-white p-5 rounded-xl border border-[#F0D6DD] space-y-4">
                <h3 className="font-serif-display text-lg font-semibold text-[#1C1917] border-b border-[#F0D6DD] pb-2">
                  2. Indirizzo di Spedizione Completo
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Regione *
                    </label>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    >
                      {ITALIAN_REGIONS.map((reg) => (
                        <option key={reg} value={reg}>
                          {reg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Provincia (Sigla o Nome) *
                    </label>
                    <input
                      type="text"
                      required
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      placeholder="Es. MI oppure Milano"
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Città / Comune *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Es. Milano"
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Località / Quartiere / Frazione *
                    </label>
                    <input
                      type="text"
                      required
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="Es. Centro Storico / Brera"
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Codice Avviamento Postale (CAP) *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete="postal-code"
                      required
                      maxLength={5}
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="Es. 20121"
                      className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Codice Fiscale / P.IVA (Opzionale)
                    </label>
                    <input
                      type="text"
                      value={taxCodeOrVat}
                      onChange={(e) => setTaxCodeOrVat(e.target.value)}
                      placeholder="Solo se desideri fattura"
                      className="w-full px-3.5 py-2 text-sm font-mono-tabular rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Via / Piazza e Numero Civico *
                    </label>
                    <input
                      type="text"
                      required
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      placeholder="Es. Via Solferino 24, Interno 3"
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#3F3A34] mb-1">
                      Note per il Corriere (Citofono, Orari, Portineria)
                    </label>
                    <input
                      type="text"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder="Es. Citofono Bianchi, consegnare preferibilmente al mattino"
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D5CEC4] bg-[#FDF6F7] focus:outline-none focus:border-[#9E3B5A]"
                    />
                  </div>
                </div>
              </div>

              {/* Sezione 3: Metodo di Pagamento (Accredito sul Conto Corrente del Titolare) */}
              <div className="bg-white p-5 rounded-xl border border-[#F0D6DD] space-y-3">
                <h3 className="font-serif-display text-lg font-semibold text-[#1C1917] border-b border-[#F0D6DD] pb-2">
                  3. Metodo di Pagamento Sicuro
                </h3>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'card_stripe_nexi'
                      ? 'border-[#9E3B5A] bg-[#F9EBEF]'
                      : 'border-[#F0D6DD] bg-white hover:bg-[#FDF6F7]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'card_stripe_nexi'}
                    onChange={() => setPaymentMethod('card_stripe_nexi')}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1C1917] flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#9E3B5A]" />
                        Carta di Credito / Debito / Apple Pay / PostePay
                      </span>
                      <span className="text-xs text-[#655E57]">Immediato</span>
                    </div>
                    <p className="text-xs text-[#655E57] mt-1">
                      Transazione protetta tramite gateway Stripe / Nexi XPay con
                      accredito automatico diretto sull’IBAN del titolare (
                      {settings.bankAccountHolder}).
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'bank_transfer_iban'
                      ? 'border-[#9E3B5A] bg-[#F9EBEF]'
                      : 'border-[#F0D6DD] bg-white hover:bg-[#FDF6F7]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'bank_transfer_iban'}
                    onChange={() => setPaymentMethod('bank_transfer_iban')}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1C1917] flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#9E3B5A]" />
                        Bonifico Bancario Diretto (Ordinario o Istantaneo)
                      </span>
                      <span className="text-xs text-[#655E57]">
                        Zero Commissioni
                      </span>
                    </div>
                    <p className="text-xs text-[#655E57] mt-1">
                      Ricevi subito l’IBAN ufficiale ({settings.iban}) intestato
                      a {settings.bankAccountHolder}.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'paypal'
                      ? 'border-[#9E3B5A] bg-[#F9EBEF]'
                      : 'border-[#F0D6DD] bg-white hover:bg-[#FDF6F7]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'paypal'}
                    onChange={() => setPaymentMethod('paypal')}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1C1917] flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-[#9E3B5A]" />
                        PayPal / Paga in 3 Rate
                      </span>
                      <span className="text-xs text-[#655E57]">Rapido</span>
                    </div>
                    <p className="text-xs text-[#655E57] mt-1">
                      Pagamento indirizzato al conto PayPal Business collegato
                      al conto corrente aziendale ({settings.paypalMeOrBusinessEmail}).
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'cash_on_delivery'
                      ? 'border-[#9E3B5A] bg-[#F9EBEF]'
                      : 'border-[#F0D6DD] bg-white hover:bg-[#FDF6F7]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cash_on_delivery'}
                    onChange={() => setPaymentMethod('cash_on_delivery')}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1C1917] flex items-center gap-2">
                        <Banknote className="w-4 h-4 text-[#2C3E2D]" />
                        Contrassegno (Pagamento in Contanti alla Consegna)
                      </span>
                      <span className="font-mono-tabular text-xs font-medium text-[#8C6239]">
                        + € {settings.cashOnDeliveryFee.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-[#655E57] mt-1">
                      Paghi direttamente al corriere al momento della ricezione
                      del pacco; il corriere riversa l’incasso sull’IBAN del
                      titolare.
                    </p>
                  </div>
                </label>

                <div className="pt-2">
                  <label className="flex items-start gap-2.5 text-xs text-[#655E57] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={privacyAccepted}
                      onChange={(e) => setPrivacyAccepted(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      Autorizzo il trattamento dei dati inseriti esclusivamente
                      per l’evasione, la spedizione e la fatturazione di questo
                      ordine (ai sensi del GDPR UE 2016/679, senza creazione di
                      account).
                    </span>
                  </label>
                </div>
              </div>
            </form>
          )}

          {/* STEP 3: ORDER CONFIRMATION & PAYMENT INSTRUCTIONS */}
          {step === 'confirmation' && confirmedOrder && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl border border-[#E6E1DA] text-center">
                <CheckCircle2 className="w-12 h-12 text-[#2C3E2D] mx-auto mb-3 stroke-[1.5]" />
                <p className="text-xs uppercase tracking-wider text-[#655E57]">
                  Ricevuta Ordine E-Commerce
                </p>
                <h3 className="font-serif-display text-3xl font-semibold text-[#1C1917] mt-1">
                  Ordine #{confirmedOrder.orderNumber} Registrato
                </h3>
                <p className="text-sm text-[#655E57] mt-2">
                  Grazie <strong>{confirmedOrder.customer.firstName}</strong>! Il
                  tuo ordine è stato trasmesso al reparto spedizioni di{' '}
                  <strong>{settings.storeName}</strong>.
                </p>
                <div className="mt-3 flex justify-center">
                  <BrandLogo variant="compact" />
                </div>
              </div>

              {/* Dynamic Payment Settlement Box explaining how money reaches the owner's bank account */}
              <div className="bg-[#F2EFE9] p-5 rounded-xl border border-[#D5CEC4] space-y-3">
                <h4 className="font-serif-display text-lg font-semibold text-[#1C1917]">
                  Coordinate & Stato del Pagamento
                </h4>

                {confirmedOrder.paymentMethod === 'bank_transfer_iban' && (
                  <div className="space-y-2 text-xs text-[#3F3A34]">
                    <p>
                      Per completare il pagamento tramite{' '}
                      <strong>Bonifico Bancario Diretto</strong> sul conto
                      corrente del titolare, utilizza le seguenti coordinate:
                    </p>
                    <div className="bg-white p-3.5 rounded-lg border border-[#E6E1DA] space-y-1.5 font-mono-tabular">
                      <div>
                        <span className="text-[#655E57]">Intestatario:</span>{' '}
                        <strong>{settings.bankAccountHolder}</strong>
                      </div>
                      <div>
                        <span className="text-[#655E57]">Banca:</span>{' '}
                        {settings.bankName}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[#655E57]">IBAN:</span>{' '}
                          <strong className="text-[#2C3E2D]">
                            {settings.iban}
                          </strong>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyIban}
                          className="px-2.5 py-1 rounded bg-[#F2EFE9] hover:bg-[#E6E1DA] text-xs font-sans font-medium flex items-center gap-1 cursor-pointer"
                        >
                          {copiedIban ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#2C3E2D]" />
                              Copiato
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copia IBAN
                            </>
                          )}
                        </button>
                      </div>
                      <div>
                        <span className="text-[#655E57]">Causale:</span>{' '}
                        <strong>Ordine {confirmedOrder.orderNumber}</strong>
                      </div>
                      <div>
                        <span className="text-[#655E57]">Importo:</span>{' '}
                        <strong>€ {confirmedOrder.total.toFixed(2)}</strong>
                      </div>
                    </div>
                  </div>
                )}

                {confirmedOrder.paymentMethod === 'card_stripe_nexi' && (
                  <div className="space-y-2 text-xs text-[#3F3A34]">
                    <p>
                      Hai scelto il pagamento con{' '}
                      <strong>Carta di Credito / Debito (Stripe / Nexi)</strong>.
                      L’importo di{' '}
                      <strong className="font-mono-tabular">
                        € {confirmedOrder.total.toFixed(2)}
                      </strong>{' '}
                      viene accreditato automaticamente sul conto corrente IBAN{' '}
                      <span className="font-mono-tabular">{settings.iban}</span>{' '}
                      intestato a <strong>{settings.bankAccountHolder}</strong>.
                    </p>
                    <div className="pt-1">
                      <a
                        href={settings.stripeOrNexiPaymentLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2C3E2D] text-white text-xs font-medium hover:bg-[#1F2D20] transition-colors"
                      >
                        Apri Link Gateway Carta Configurato
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                )}

                {confirmedOrder.paymentMethod === 'paypal' && (
                  <div className="space-y-2 text-xs text-[#3F3A34]">
                    <p>
                      Hai scelto <strong>PayPal</strong>. Il pagamento di{' '}
                      <strong className="font-mono-tabular">
                        € {confirmedOrder.total.toFixed(2)}
                      </strong>{' '}
                      è destinato all’account PayPal Business{' '}
                      <strong>{settings.paypalMeOrBusinessEmail}</strong>,
                      collegato direttamente all’IBAN{' '}
                      <span className="font-mono-tabular">{settings.iban}</span>.
                    </p>
                  </div>
                )}

                {confirmedOrder.paymentMethod === 'cash_on_delivery' && (
                  <div className="space-y-1 text-xs text-[#3F3A34]">
                    <p>
                      Hai scelto il <strong>Contrassegno alla Consegna</strong>.
                      Pagherai l’importo totale di{' '}
                      <strong className="font-mono-tabular">
                        € {confirmedOrder.total.toFixed(2)}
                      </strong>{' '}
                      direttamente al corriere espresso al momento del recapito.
                    </p>
                  </div>
                )}
              </div>

              {/* Address & Item Summary */}
              <div className="bg-white p-5 rounded-xl border border-[#E6E1DA] space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#E6E1DA]">
                  <div>
                    <p className="font-semibold text-[#1C1917] mb-1">
                      Destinatario & Recapito
                    </p>
                    <p className="text-[#3F3A34]">
                      {confirmedOrder.customer.firstName}{' '}
                      {confirmedOrder.customer.lastName}
                    </p>
                    <p className="text-[#655E57]">
                      {confirmedOrder.customer.email} ·{' '}
                      {confirmedOrder.customer.phone}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#1C1917] mb-1">
                      Indirizzo di Consegna
                    </p>
                    <p className="text-[#3F3A34]">
                      {confirmedOrder.customer.streetAddress}
                    </p>
                    <p className="text-[#3F3A34]">
                      {confirmedOrder.customer.postalCode}{' '}
                      {confirmedOrder.customer.city} (
                      {confirmedOrder.customer.province}) — Loc.{' '}
                      {confirmedOrder.customer.locality}
                    </p>
                    <p className="text-[#655E57]">
                      Regione: {confirmedOrder.customer.region}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold text-[#1C1917]">
                    Prodotti Acquistati
                  </p>
                  {confirmedOrder.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between py-1 text-[#3F3A34]"
                    >
                      <span>
                        {item.quantity}x {item.productName} ({item.format})
                      </span>
                      <span className="font-mono-tabular font-medium">
                        € {(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-[#E6E1DA] flex items-center justify-between font-semibold text-sm text-[#1C1917]">
                    <span>Totale Ordine</span>
                    <span className="font-mono-tabular">
                      € {confirmedOrder.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals & CTA */}
        {step !== 'confirmation' && cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E6E1DA] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#655E57]">
                <span>Subtotale prodotti</span>
                <span className="font-mono-tabular">
                  € {subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[#655E57]">
                <span>Spedizione Corriere Espresso</span>
                <span className="font-mono-tabular">
                  {shippingCost === 0
                    ? 'Gratuita'
                    : `€ ${shippingCost.toFixed(2)}`}
                </span>
              </div>
              {step === 'checkout' && codFee > 0 && (
                <div className="flex justify-between text-[#8C6239]">
                  <span>Supplemento Contrassegno</span>
                  <span className="font-mono-tabular">
                    € {codFee.toFixed(2)}
                  </span>
                </div>
              )}
              <div className="pt-2 border-t border-[#E6E1DA] flex justify-between text-base font-semibold text-[#1C1917]">
                <span>Totale da Pagare</span>
                <span className="font-mono-tabular">
                  € {(step === 'checkout' ? total : subtotal + shippingCost).toFixed(2)}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-5 rounded-lg bg-[#2C3E2D] text-white text-sm font-semibold hover:bg-[#1F2D20] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                Procedi all’Acquisto Senza Registrazione
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                form="guest-checkout-form"
                className="w-full py-3 px-5 rounded-lg bg-[#2C3E2D] text-white text-sm font-semibold hover:bg-[#1F2D20] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                Conferma Ordine e Acquista Ora — € {total.toFixed(2)}
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {step === 'confirmation' && (
          <div className="p-6 bg-white border-t border-[#E6E1DA] flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 py-2.5 px-4 rounded-lg border border-[#1C1917] text-[#1C1917] text-sm font-medium hover:bg-[#F2EFE9] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Stampa Ricevuta Ordine
            </button>
            <button
              type="button"
              onClick={resetAndClose}
              className="flex-1 py-2.5 px-4 rounded-lg bg-[#2C3E2D] text-white text-sm font-medium hover:bg-[#1F2D20] transition-colors cursor-pointer"
            >
              Torna al Negozio
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
