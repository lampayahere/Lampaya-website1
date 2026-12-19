import React, { useEffect, useState } from 'react';

interface BrandLogoProps {
  className?: string;
  variant?: 'emblem' | 'full' | 'inline' | 'stacked';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  emblemRef?: React.RefObject<HTMLDivElement | null>;
}

const OFFICIAL_LOGO_SRC = '/assets/aistudio/lampaya_logo_without_name_c23e8ede.png';

let cachedTransparentLogoUrl: string | null = null;
let loadPromise: Promise<string> | null = null;

/**
 * Loads the official uploaded LAMPAYA emblem and strips its opaque dark background
 * cleanly via pixel luminance & warm-tone matting so the gold symbol floats
 * transparently without any black box on light or dark surfaces.
 */
function getTransparentLogoUrl(): Promise<string> {
  if (cachedTransparentLogoUrl) return Promise.resolve(cachedTransparentLogoUrl);
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 473;
        canvas.height = img.naturalHeight || 473;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(OFFICIAL_LOGO_SRC);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const lum = Math.max(r, g, b);
          const warm = Math.max(0, r - b);
          const signal = Math.max(lum, lum * 0.72 + warm * 0.55);

          let alpha = 0;
          if (signal <= 30) {
            alpha = 0;
          } else if (signal < 92) {
            const t = (signal - 30) / 62;
            alpha = Math.round(t * t * 255);
          } else {
            alpha = 255;
          }

          if (alpha > 0 && alpha < 255) {
            const aNorm = Math.max(alpha / 255, 0.25);
            data[i] = Math.min(255, Math.max(0, Math.round((r - 16 * (1 - aNorm)) / aNorm)));
            data[i + 1] = Math.min(255, Math.max(0, Math.round((g - 16 * (1 - aNorm)) / aNorm)));
            data[i + 2] = Math.min(255, Math.max(0, Math.round((b - 16 * (1 - aNorm)) / aNorm)));
          }
          data[i + 3] = alpha;
        }

        ctx.putImageData(imageData, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        cachedTransparentLogoUrl = dataUrl;

        // Also update the document favicon dynamically so it renders cleanly without a black box
        const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
        if (iconLink) {
          iconLink.href = dataUrl;
        }

        resolve(dataUrl);
      } catch {
        resolve(OFFICIAL_LOGO_SRC);
      }
    };
    img.onerror = () => resolve(OFFICIAL_LOGO_SRC);
    img.src = OFFICIAL_LOGO_SRC;
  });

  return loadPromise;
}

if (typeof window !== 'undefined') {
  void getTransparentLogoUrl();
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  variant = 'inline',
  size = 'md',
  showTagline = false,
  emblemRef,
}) => {
  const [logoSrc, setLogoSrc] = useState<string | null>(cachedTransparentLogoUrl);

  useEffect(() => {
    let mounted = true;
    if (!cachedTransparentLogoUrl) {
      getTransparentLogoUrl().then((url) => {
        if (mounted) setLogoSrc(url);
      });
    }
    return () => {
      mounted = false;
    };
  }, []);

  if (variant === 'full') {
    return (
      <div className={`flex flex-col items-center select-none ${className}`}>
        <div className="relative flex items-center justify-center max-w-[260px]">
          <img
            src={logoSrc || OFFICIAL_LOGO_SRC}
            alt="LAMPAYA — Where Brands Find Their Light"
            className={`w-full h-auto object-contain transition-opacity duration-150 ${
              logoSrc ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
        <span className="text-3xl font-black tracking-widest text-slate-900 dark:text-white font-display mt-2">
          LAMPAYA
        </span>
        {showTagline && (
          <span className="text-xs uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mt-1">
            Where Brands Find Their Light
          </span>
        )}
      </div>
    );
  }

  if (variant === 'emblem') {
    const sizeClasses = {
      xs: 'w-7 h-7',
      sm: 'w-9 h-9',
      md: 'w-11 h-11',
      lg: 'w-14 h-14',
      xl: 'w-20 h-20',
    }[size];

    return (
      <div
        className={`relative ${sizeClasses} flex items-center justify-center shrink-0 ${className}`}
      >
        <img
          src={logoSrc || OFFICIAL_LOGO_SRC}
          alt="LAMPAYA Logo"
          className={`w-full h-full object-contain transition-opacity duration-150 ${
            logoSrc ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center gap-2 select-none ${className}`}>
        <div className="w-16 h-16 flex items-center justify-center shrink-0">
          <img
            src={logoSrc || OFFICIAL_LOGO_SRC}
            alt="LAMPAYA Logo"
            className={`w-full h-full object-contain transition-opacity duration-150 ${
              logoSrc ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
        <div className="text-center">
          <span className="text-2xl font-black tracking-widest text-slate-900 dark:text-white font-display block">
            LAMPAYA
          </span>
          {showTagline && (
            <span className="text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold block mt-0.5">
              Where Brands Find Their Light
            </span>
          )}
        </div>
      </div>
    );
  }

  // Default 'inline' variant: transparent official logo emblem + crisp brand wordmark
  const badgeSize = {
    xs: 'w-8 h-8',
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  }[size];

  const textSize = {
    xs: 'text-lg',
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  }[size];

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <div
        ref={emblemRef}
        className={`${badgeSize} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
      >
        <img
          src={logoSrc || OFFICIAL_LOGO_SRC}
          alt="LAMPAYA Official Logo"
          className={`w-full h-full object-contain transition-opacity duration-150 ${
            logoSrc ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
      <div className="flex flex-col">
        <span className={`${textSize} font-black tracking-tight text-slate-900 dark:text-white font-display leading-none`}>
          LAMPAYA
        </span>
        {showTagline && (
          <span className="text-[9px] uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mt-1">
            Where Brands Find Their Light
          </span>
        )}
      </div>
    </div>
  );
};
