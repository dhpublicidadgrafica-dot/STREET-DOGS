import React, { useState } from 'react';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-11 h-9' }: BrandMarkProps) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#18181B" />
        <rect
          x="0.75"
          y="0.75"
          width="34.5"
          height="34.5"
          rx="8.25"
          stroke="#FACC15"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <rect x="6" y="13.5" width="24" height="9" rx="4.5" fill="#EF4444" />
        <path
          d="M8.5 14C11.5 10.2 24.5 10.2 27.5 14"
          stroke="#F4F4F5"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M8.5 22C11.5 25.8 24.5 25.8 27.5 22"
          stroke="#F4F4F5"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M9.5 18C11.2 16 12.8 20 14.5 18C16.2 16 17.8 20 19.5 18C21.2 16 22.8 20 24.5 18C25.5 17 26.2 17.4 26.8 18"
          stroke="#FACC15"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-lg bg-black shrink-0 ${className}`}
    >
      <img
        src="/assets/street_dogs_logo.png"
        alt="Logo STREET DOGS"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-contain"
      />
    </span>
  );
}
