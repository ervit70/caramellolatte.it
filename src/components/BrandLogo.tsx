import React from 'react';

export const OFFICIAL_LOGO_PDF_PATH =
  '/assets/aistudio/CARAMELLOLATTE_LOGO_VETT_573f3916.pdf';
export const OFFICIAL_LOGO_FULL_PATH =
  '/assets/aistudio/caramellolatte_logo_full.png';
export const OFFICIAL_LOGO_WORDMARK_PATH =
  '/assets/aistudio/caramellolatte_logo_wordmark.png';
export const OFFICIAL_LOGO_MACARON_PATH =
  '/assets/aistudio/caramellolatte_logo_macaron.png';

interface BrandLogoProps {
  variant?: 'header' | 'hero' | 'banner' | 'footer' | 'compact' | 'modal';
  className?: string;
  onClick?: () => void;
}

/**
 * BrandLogo — Renders the official CARAMELLOLATTE vector logo in adaptive
 * resolutions and crops across the Home Page, Top Header, Newsletter, Footer,
 * Cart/Checkout Drawer, Product Modal, Admin Dashboard, and Aruba Guide.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'header',
  className = '',
  onClick,
}) => {
  if (variant === 'hero') {
    return (
      <div
        onClick={onClick}
        data-vector-logo={OFFICIAL_LOGO_PDF_PATH}
        className={`inline-flex flex-col items-center rounded-2xl overflow-hidden border-2 border-[#E8C5D0] bg-[#E2AACD] shadow-md transition-transform duration-200 hover:scale-[1.01] ${
          onClick ? 'cursor-pointer' : ''
        } ${className}`}
      >
        <img
          src={OFFICIAL_LOGO_FULL_PATH}
          alt="Logo Ufficiale CARAMELLOLATTE beauty — diventa anche tu una Elite Lover"
          className="w-full h-full object-contain select-none"
          loading="eager"
        />
      </div>
    );
  }

  if (variant === 'banner') {
    return (
      <div
        onClick={onClick}
        data-vector-logo={OFFICIAL_LOGO_PDF_PATH}
        className={`inline-flex items-center gap-3.5 px-3.5 py-2 rounded-2xl bg-[#E2AACD] border border-[#D492BC] shadow-xs ${
          onClick ? 'cursor-pointer' : ''
        } ${className}`}
      >
        <img
          src={OFFICIAL_LOGO_MACARON_PATH}
          alt="Emblema Macaron CARAMELLOLATTE"
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover border border-white/40 shrink-0 shadow-xs"
        />
        <img
          src={OFFICIAL_LOGO_WORDMARK_PATH}
          alt="Caramellolatte beauty — diventa anche tu una Elite Lover"
          className="h-11 sm:h-13 w-auto object-contain"
        />
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div
        onClick={onClick}
        data-vector-logo={OFFICIAL_LOGO_PDF_PATH}
        className={`inline-flex items-center gap-3.5 ${
          onClick ? 'cursor-pointer' : ''
        } ${className}`}
      >
        <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#E8C5D0] bg-[#E2AACD] shadow-xs shrink-0">
          <img
            src={OFFICIAL_LOGO_FULL_PATH}
            alt="Logo CARAMELLOLATTE beauty"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-[#E2AACD] border border-[#D492BC] shadow-2xs">
          <img
            src={OFFICIAL_LOGO_WORDMARK_PATH}
            alt="Caramellolatte beauty — diventa anche tu una Elite Lover"
            className="h-10 sm:h-11 w-auto object-contain"
          />
        </div>
      </div>
    );
  }

  if (variant === 'modal' || variant === 'compact') {
    return (
      <div
        onClick={onClick}
        data-vector-logo={OFFICIAL_LOGO_PDF_PATH}
        className={`inline-flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-[#E2AACD] border border-[#D492BC] shadow-2xs ${
          onClick ? 'cursor-pointer' : ''
        } ${className}`}
      >
        <img
          src={OFFICIAL_LOGO_FULL_PATH}
          alt="Logo CARAMELLOLATTE"
          className="w-9 h-9 rounded-lg object-cover border border-white/40 shrink-0"
        />
        <img
          src={OFFICIAL_LOGO_WORDMARK_PATH}
          alt="Caramellolatte beauty"
          className="h-7 sm:h-8 w-auto object-contain"
        />
      </div>
    );
  }

  // Default: 'header' variant — combines full square emblem + high-res cropped wordmark
  return (
    <div
      onClick={onClick}
      data-vector-logo={OFFICIAL_LOGO_PDF_PATH}
      className={`inline-flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-[#E2AACD] border border-[#D492BC] shadow-xs transition-transform duration-150 hover:scale-[1.01] ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <img
        src={OFFICIAL_LOGO_FULL_PATH}
        alt="Logo Ufficiale CARAMELLOLATTE"
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg object-cover border border-white/50 shrink-0 shadow-2xs"
        loading="eager"
      />
      <img
        src={OFFICIAL_LOGO_WORDMARK_PATH}
        alt="Caramellolatte beauty — diventa anche tu una Elite Lover"
        className="h-8 sm:h-10 w-auto object-contain"
        loading="eager"
      />
    </div>
  );
};
