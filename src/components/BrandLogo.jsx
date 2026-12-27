import React, { useState } from 'react';

export default function BrandLogo({ size = 44, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 rounded-full overflow-hidden ring-2 ring-[#F59E0B]/70 bg-[#12100E] flex items-center justify-center shadow-sm ${className}`}
    >
      {!imgFailed ? (
        <img
          src="/logo.png"
          alt="شعار متجر معصم MAASSEM STORE"
          className="w-full h-full object-cover"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="w-full h-full"
          role="img"
          aria-label="MAASSEM STORE — متجر معصم"
        >
          <defs>
            <linearGradient id="msLogoBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#272017" />
              <stop offset="55%" stopColor="#1C1917" />
              <stop offset="100%" stopColor="#12100E" />
            </linearGradient>
            <linearGradient id="msLogoGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="32" fill="url(#msLogoBg)" />
          <circle cx="32" cy="32" r="28" fill="none" stroke="url(#msLogoGold)" strokeWidth="2.2" />
          <path
            d="M16 42V22h5.2l10.8 12.6L42.8 22H48v20h-4.8V29.3L33.5 40.5h-3L20.8 29.3V42H16z"
            fill="url(#msLogoGold)"
          />
          <circle cx="32" cy="14.5" r="2.2" fill="#FDE68A" />
        </svg>
      )}
    </div>
  );
}
