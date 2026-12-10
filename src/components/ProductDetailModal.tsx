import React, { useState } from 'react';
import { X, ShoppingBag, Check, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { ResilientImage } from './ResilientImage';
import { BrandLogo } from './BrandLogo';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  freeShippingThreshold: number;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  freeShippingThreshold,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A181D]/50 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="relative w-full max-w-4xl bg-[#FDF6F7] border border-[#F0D6DD] rounded-xl shadow-2xl overflow-hidden my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-lg bg-white/90 text-[#2A181D] hover:bg-white border border-[#F0D6DD] transition-colors cursor-pointer"
          aria-label="Chiudi scheda prodotto"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Product Image Gallery */}
          <div className="lg:col-span-6 bg-[#F9EBEF] flex items-center justify-center p-6 lg:p-8">
            <div className="w-full aspect-4/3 rounded-lg overflow-hidden bg-white border border-[#F0D6DD]">
              <ResilientImage
                src={product.imageUrl}
                alt={product.name}
                fallbackTitle={product.name}
                fallbackSubtitle={product.category}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right: Contiguous Purchase Module (PDP) */}
          <div className="lg:col-span-6 p-6 lg:p-8 flex flex-col justify-between bg-[#FDF6F7]">
            <div>
              <div className="mb-3">
                <BrandLogo variant="compact" />
              </div>
              {/* Zero-Pill Metadata */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#785660] mb-2">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>Formato {product.format}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">Cod. {product.sku}</span>
              </div>

              <h2
                id="pdp-title"
                className="font-serif-display text-2xl lg:text-3xl font-semibold text-[#2A181D] leading-tight"
              >
                {product.name}
              </h2>
              <p className="text-sm text-[#785660] mt-1.5">{product.subtitle}</p>

              {/* Price & Availability */}
              <div className="mt-5 pb-5 border-b border-[#F0D6DD] flex items-baseline justify-between">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-tabular text-2xl font-semibold text-[#2A181D]">
                    € {product.price.toFixed(2)}
                  </span>
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <span className="font-mono-tabular text-sm text-[#A6838E] line-through">
                      € {product.compareAtPrice.toFixed(2)}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium text-[#9E3B5A]">
                  {product.stock > 0
                    ? `Disponibilità immediata (${product.stock} pz.)`
                    : 'Esaurito'}
                </span>
              </div>

              {/* Description & INCI */}
              <div className="mt-5 space-y-4 text-sm text-[#4A2E36] leading-relaxed">
                <p>{product.description}</p>

                <div className="pt-3 border-t border-[#F0D6DD]">
                  <p className="text-xs font-semibold text-[#2A181D] mb-1">
                    Attivi & Ingredienti (INCI)
                  </p>
                  <p className="text-xs text-[#785660] leading-relaxed">
                    {product.ingredients}
                  </p>
                </div>

                {product.usageInstructions && (
                  <div className="pt-3 border-t border-[#F0D6DD]">
                    <p className="text-xs font-semibold text-[#2A181D] mb-1">
                      Consigli d’Uso
                    </p>
                    <p className="text-xs text-[#785660] leading-relaxed">
                      {product.usageInstructions}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Purchase Controls */}
            <div className="mt-6 pt-5 border-t border-[#F0D6DD]">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#E5C1CC] rounded-lg bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-[#2A181D] hover:bg-[#F9EBEF] transition-colors cursor-pointer"
                    aria-label="Riduci quantità"
                  >
                    −
                  </button>
                  <span className="w-10 text-center font-mono-tabular text-sm font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                    }
                    className="w-10 h-10 flex items-center justify-center text-[#2A181D] hover:bg-[#F9EBEF] transition-colors cursor-pointer"
                    aria-label="Aumenta quantità"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleAdd}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-[#9E3B5A] text-white text-sm font-medium hover:bg-[#822D48] disabled:opacity-40 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      Aggiunto al Carrello
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      Aggiungi al Carrello
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => onBuyNow(product, quantity)}
                className="mt-2.5 w-full py-2.5 px-4 rounded-lg bg-white border border-[#9E3B5A] text-[#9E3B5A] text-sm font-semibold hover:bg-[#F9EBEF] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
              >
                Acquista Subito Senza Registrazione — €{' '}
                {(product.price * quantity).toFixed(2)}
              </button>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#785660]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9E3B5A]" />
                  Nessun account richiesto
                </span>
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#9E3B5A]" />
                  Spedizione gratuita da € {freeShippingThreshold.toFixed(2)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#9E3B5A]" />
                  Formula Dermatologica
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
