import { useState } from 'react';
import { MEDIA_ASSETS } from '../data/partyplus';

interface BrandMarkProps {
  tone?: 'light' | 'dark';
  showSubtitle?: boolean;
}

export function BrandMark({ tone = 'light', showSubtitle = true }: BrandMarkProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const [logoSrc, setLogoSrc] = useState<string>(MEDIA_ASSETS.logo);

  const isLight = tone === 'light';
  const titleColor = isLight ? 'text-[#FAF7F2]' : 'text-[#181715]';
  const subtitleColor = isLight ? 'text-[#FAF7F2]/65' : 'text-[#5C5852]';
  const strokePrimary = isLight ? '#FAF7F2' : '#181715';
  const strokeAccent = isLight ? '#E85A34' : '#D9421E';

  const handleImageError = () => {
    if (logoSrc === MEDIA_ASSETS.logo) {
      setLogoSrc(MEDIA_ASSETS.logoFallback);
      return;
    }
    setLogoFailed(true);
  };

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0">
      {!logoFailed ? (
        <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#E5DDD2]/35 bg-white p-0.5 shadow-xs">
          <img
            src={logoSrc}
            alt="PartyPlus Rentals emblem"
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="h-full w-full object-contain"
          />
        </span>
      ) : (
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="1.25"
            y="1.25"
            width="33.5"
            height="33.5"
            rx="6"
            fill={isLight ? 'transparent' : '#FAF7F2'}
            stroke={strokePrimary}
            strokeWidth="1.4"
          />
          <path
            d="M8.5 23.5L18 11L27.5 23.5"
            stroke={strokePrimary}
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 23.5V18.5C12.5 16.567 14.9624 15 18 15C21.0376 15 23.5 16.567 23.5 18.5V23.5"
            stroke={strokeAccent}
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <line
            x1="8.5"
            y1="26"
            x2="27.5"
            y2="26"
            stroke={strokePrimary}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span className="flex flex-col leading-none">
        <span className={`font-serif text-base sm:text-[1.18rem] font-semibold tracking-tight ${titleColor}`}>
          PartyPlus Rentals
        </span>
        {showSubtitle && (
          <span className={`mt-0.5 text-[10px] font-semibold tracking-[0.16em] uppercase ${subtitleColor}`}>
            Aduwawa · Benin City
          </span>
        )}
      </span>
    </span>
  );
}
