import React from 'react';

/**
 * Self-contained UIN Sunan Kalijaga / SIA Academic Emblem
 * Clean geometric Islamic 8-point star (Rub el Hizb) + open book motif in adaptive emerald & gold.
 */
export function UinSunanKalijagaEmblem({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Lambang SIA UIN Sunan Kalijaga"
    >
      <defs>
        <linearGradient id="uinEmeraldGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B8A5B" />
          <stop offset="100%" stopColor="#0A452C" />
        </linearGradient>
        <linearGradient id="uinGoldGrad" x1="18" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C374" />
          <stop offset="100%" stopColor="#9A7228" />
        </linearGradient>
      </defs>

      {/* Outer Octagonal Geometric Frame (Rub el Hizb inspired) */}
      <rect
        x="14"
        y="14"
        width="36"
        height="36"
        rx="6"
        stroke="url(#uinEmeraldGrad)"
        strokeWidth="2.4"
        fill="url(#uinEmeraldGrad)"
        fillOpacity="0.1"
      />
      <rect
        x="14"
        y="14"
        width="36"
        height="36"
        rx="6"
        transform="rotate(45 32 32)"
        stroke="url(#uinGoldGrad)"
        strokeWidth="2.1"
      />

      {/* Inner Emblem Core */}
      <circle
        cx="32"
        cy="32"
        r="14.5"
        fill="url(#uinEmeraldGrad)"
        stroke="url(#uinGoldGrad)"
        strokeWidth="1.4"
      />

      {/* Open Academic Book & Rising Light Ray */}
      <path
        d="M22.5 29.5C22.5 28.4 23.4 27.6 24.5 27.8C27.1 28.2 29.7 29.4 32 31.3C34.3 29.4 36.9 28.2 39.5 27.8C40.6 27.6 41.5 28.4 41.5 29.5V37.6C41.5 38.5 40.8 39.2 39.9 39.3C37.2 39.6 34.4 40.7 32 42.3C29.6 40.7 26.8 39.6 24.1 39.3C23.2 39.2 22.5 38.5 22.5 37.6V29.5Z"
        fill="#FFFFFF"
        fillOpacity="0.94"
      />
      <path
        d="M32 31.3V42"
        stroke="#0F5236"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Top Academic Star Accent */}
      <path
        d="M32 21.5L33.2 24.3L36 25.5L33.2 26.7L32 29.5L30.8 26.7L28 25.5L30.8 24.3L32 21.5Z"
        fill="url(#uinGoldGrad)"
      />
    </svg>
  );
}

/**
 * Native-style iOS Status Bar with Dynamic Island
 */
export function IosStatusBar() {
  return (
    <header
      className="pt-[max(0.65rem,env(safe-area-inset-top))] pb-2 px-6 flex items-center justify-between shrink-0 relative z-20 select-none"
      aria-label="Status bar iOS"
    >
      <span className="text-[14px] font-bold tracking-tight text-[var(--text-primary)] font-mono-num">
        09:41
      </span>

      {/* Dynamic Island Hardware Pill */}
      <div
        className="w-[104px] h-[28px] bg-[#0B0F0D] rounded-full shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.14),0_1px_4px_rgba(0,0,0,0.2)] flex items-center justify-end pr-2.5"
        aria-hidden="true"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-[#16241D] ring-1 ring-white/10 flex items-center justify-center">
          <span className="w-1 h-1 rounded-full bg-[#245C45]/80" />
        </span>
      </div>

      {/* Signal, Wi-Fi, Battery Indicators */}
      <div className="flex items-center gap-1.5 text-[var(--text-primary)]" aria-hidden="true">
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
          <rect x="1.5" y="7.5" width="2.2" height="3.5" rx="0.8" fill="currentColor" />
          <rect x="5" y="5.5" width="2.2" height="5.5" rx="0.8" fill="currentColor" />
          <rect x="8.5" y="3.5" width="2.2" height="7.5" rx="0.8" fill="currentColor" />
          <rect x="12" y="1.5" width="2.2" height="9.5" rx="0.8" fill="currentColor" />
        </svg>
        <svg width="15" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M2 4.4a8.5 8.5 0 0 1 12 0" />
          <path d="M4.8 7.3a4.6 4.6 0 0 1 6.4 0" />
          <circle cx="8" cy="10.2" r="1" fill="currentColor" stroke="none" />
        </svg>
        <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
          <rect x="1" y="1.5" width="19" height="9" rx="2.6" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <rect x="2.6" y="3.1" width="14.2" height="5.8" rx="1.4" fill="currentColor" />
          <path d="M21.5 4.2v3.6" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </header>
  );
}

/**
 * Native 12-tick iOS UIActivityIndicatorView SVG Spinner
 */
export function IosActivityIndicator({ className = 'w-5 h-5' }: { className?: string }) {
  const ticks = Array.from({ length: 12 }, (_, idx) => idx);
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} ios-spinner`}
      aria-hidden="true"
    >
      {ticks.map((i) => {
        const angle = i * 30;
        const opacity = 0.2 + (i / 11) * 0.8;
        return (
          <rect
            key={i}
            x="11"
            y="2.2"
            width="2"
            height="5.2"
            rx="1"
            fill="currentColor"
            opacity={opacity}
            transform={`rotate(${angle} 12 12)`}
          />
        );
      })}
    </svg>
  );
}
