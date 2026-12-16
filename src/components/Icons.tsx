import React, { useEffect, useState } from 'react';
import { formatLiveClock } from '../utils/siaHelpers';

/**
 * Self-contained UIN Sunan Kalijaga / SIA Academic Emblem
 * Official UIN Sunan Kalijaga Yogyakarta emblem asset.
 */
export function UinSunanKalijagaEmblem({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}assets/aistudio/image_2a48be76.png`}
      alt="Logo UIN Sunan Kalijaga Yogyakarta"
      decoding="async"
      className={`${className} object-contain select-none`}
      draggable={false}
    />
  );
}

/**
 * Native-style iOS Status Bar with Dynamic Island (decorative mockup chrome)
 */
export function IosStatusBar() {
  const [timeText, setTimeText] = useState<string>(() => formatLiveClock());

  useEffect(() => {
    const updateClock = () => setTimeText(formatLiveClock());
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className="pt-2 pb-1 sm:pt-3 sm:pb-2 px-5 sm:px-6 flex items-center justify-between shrink-0 relative z-20 select-none"
      aria-hidden="true"
    >
      <span className="text-[13.5px] sm:text-[14px] font-bold tracking-tight text-[var(--text-primary)] font-mono-num">
        {timeText}
      </span>

      {/* Dynamic Island Hardware Pill */}
      <div className="w-[96px] sm:w-[104px] h-[25px] sm:h-[28px] bg-[#0B0F0D] rounded-full shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.14),0_1px_4px_rgba(0,0,0,0.2)] flex items-center justify-end pr-2.5">
        <span className="w-2.5 h-2.5 rounded-full bg-[#16241D] ring-1 ring-white/10 flex items-center justify-center">
          <span className="w-1 h-1 rounded-full bg-[#245C45]/80" />
        </span>
      </div>

      {/* Signal, Wi-Fi, Battery Indicators */}
      <div className="flex items-center gap-1.5 text-[var(--text-primary)]">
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
    </div>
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
