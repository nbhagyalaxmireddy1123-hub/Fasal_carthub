import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md', showTagline = true }) => {
  const sizeClasses = {
    sm: { icon: 'w-7 h-7', text: 'text-lg', tagline: 'text-[9px]' },
    md: { icon: 'w-9 h-9', text: 'text-2xl', tagline: 'text-[10px]' },
    lg: { icon: 'w-12 h-12', text: 'text-3xl', tagline: 'text-xs' },
    xl: { icon: 'w-16 h-16', text: 'text-4xl', tagline: 'text-sm' },
  }[size];

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Visual Logo Emblem matching FasalCart identity */}
      <div className={`relative ${sizeClasses.icon} flex items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-md shadow-emerald-900/20 p-1.5`}>
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Outer leaf circular arc */}
          <path
            d="M 50 10 C 72 10, 90 28, 90 50 C 90 72, 72 90, 50 90 C 28 90, 10 72, 10 50"
            stroke="#4ADE80"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Top leaf tip */}
          <path
            d="M 50 10 C 60 5, 75 12, 70 24 C 65 30, 52 20, 50 10 Z"
            fill="#22C55E"
          />
          {/* Farmer Silhouette / Head */}
          <circle cx="34" cy="30" r="7" fill="#FDE047" />
          <path
            d="M 24 28 Q 34 22 44 28"
            stroke="#15803D"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Shopping Cart Outline */}
          <path
            d="M 22 48 L 62 48 L 56 68 L 30 68 Z"
            fill="#F97316"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Cart Wheels */}
          <circle cx="34" cy="74" r="3.5" fill="#FFFFFF" />
          <circle cx="52" cy="74" r="3.5" fill="#FFFFFF" />
          {/* Golden Wheat Stalk on right */}
          <path
            d="M 68 76 Q 80 50 72 26"
            stroke="#FBBF24"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <ellipse cx="76" cy="34" rx="4" ry="2" transform="rotate(-30 76 34)" fill="#FBBF24" />
          <ellipse cx="73" cy="44" rx="4" ry="2" transform="rotate(30 73 44)" fill="#FBBF24" />
          <ellipse cx="78" cy="54" rx="4" ry="2" transform="rotate(-30 78 54)" fill="#FBBF24" />
        </svg>
      </div>

      <div className="flex flex-col leading-tight">
        <div className={`font-black tracking-tight flex items-baseline font-display ${sizeClasses.text}`}>
          <span className="text-emerald-800 dark:text-emerald-500">Fasal</span>
          <span className="text-amber-500">Cart</span>
        </div>
        {showTagline && (
          <div className={`font-semibold tracking-wider text-stone-500 uppercase flex items-center gap-1 ${sizeClasses.tagline}`}>
            <span>From Farm to Family</span>
          </div>
        )}
      </div>
    </div>
  );
};
