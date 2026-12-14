import React, { useEffect, useState } from 'react';
import { Accessibility, Moon, Sun } from 'lucide-react';
import { DashboardPreview } from './components/DashboardPreview';
import { IosStatusBar } from './components/Icons';
import { type AuthenticatedStudent, LoginScreen } from './components/LoginScreen';
import { TactileButton } from './components/TactileButton';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [authenticatedStudent, setAuthenticatedStudent] = useState<AuthenticatedStudent | null>(null);
  const [loginVisitKey, setLoginVisitKey] = useState(0);

  // Sync Tailwind v4 `.dark` variant on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Listen to OS prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleLogout = () => {
    setAuthenticatedStudent(null);
    setLoginVisitKey((prev) => prev + 1);
  };

  return (
    <div
      className={`min-h-[100dvh] w-full overflow-x-hidden flex flex-col items-center justify-center px-3 py-3 sm:py-6 relative ${
        reduceMotion ? 'reduce-motion' : ''
      }`}
      style={{
        backgroundImage:
          'radial-gradient(var(--workspace-grid) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Compact Workspace Prototype Controls (Theme & Reduce Motion) */}
      <div
        className="w-full max-w-[402px] flex items-center justify-between gap-2 mb-3 z-10"
        role="toolbar"
        aria-label="Kontrol pratinjau prototipe"
      >
        <TactileButton
          type="button"
          reduceMotion={reduceMotion}
          aria-pressed={theme === 'dark'}
          onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          className="min-h-[44px] px-3.5 rounded-2xl lg-glass inline-flex items-center gap-2 text-[12.5px] font-semibold text-[var(--text-primary)]"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-[var(--accent-gold)]" aria-hidden="true" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>Dark Mode</span>
            </>
          )}
        </TactileButton>

        <TactileButton
          type="button"
          reduceMotion={reduceMotion}
          aria-pressed={reduceMotion}
          onClick={() => setReduceMotion((prev) => !prev)}
          className={`min-h-[44px] px-3.5 rounded-2xl lg-glass inline-flex items-center gap-2 text-[12.5px] font-semibold transition-colors ${
            reduceMotion
              ? 'text-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)]/40'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <Accessibility className="w-4 h-4" aria-hidden="true" />
          <span>{reduceMotion ? 'Reduce Motion: On' : 'Reduce Motion'}</span>
        </TactileButton>
      </div>

      {/* Centered iOS Mobile Device Hardware Bezel (393px–402px x 852px) */}
      <div
        className="w-full max-w-[402px] h-[min(852px,calc(100dvh-5.5rem))] min-h-[660px] p-[7px] sm:p-[10px] rounded-[40px] sm:rounded-[50px] relative shrink-0 transition-shadow duration-500"
        style={{
          backgroundColor: 'var(--bezel-outer)',
          boxShadow: 'var(--bezel-shadow), inset 0 0 0 1px var(--bezel-rim)',
        }}
      >
        {/* Subtle Hardware Side Buttons (decorative) */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[3px] top-[148px] w-[3px] h-[44px] rounded-l-sm bg-white/15"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[3px] top-[204px] w-[3px] h-[44px] rounded-l-sm bg-white/15"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -right-[3px] top-[172px] w-[3px] h-[68px] rounded-r-sm bg-white/15"
        />

        {/* iOS Screen Canvas */}
        <div
          className="w-full h-full rounded-[34px] sm:rounded-[40px] bg-[var(--canvas)] relative overflow-hidden flex flex-col transition-colors duration-500"
          style={{
            boxShadow: 'inset 0 0 0 0.5px rgba(255,255,255,0.1)',
          }}
        >
          {/* Ambient Organic Drifting Gradient Mesh (GPU-composited transform-only) */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div
              className="lg-orb-1 absolute -top-24 -left-20 w-[300px] h-[300px] rounded-full blur-3xl transition-colors duration-500"
              style={{ background: 'var(--orb-emerald)' }}
            />
            <div
              className="lg-orb-2 absolute -bottom-24 -right-16 w-[280px] h-[280px] rounded-full blur-3xl transition-colors duration-500"
              style={{ background: 'var(--orb-gold)' }}
            />
            <div
              className="lg-orb-3 absolute top-[36%] right-[-70px] w-[220px] h-[220px] rounded-full blur-3xl transition-colors duration-500"
              style={{ background: 'var(--orb-mint)' }}
            />
          </div>

          {/* Native iOS Status Bar */}
          <IosStatusBar />

          {/* Active Screen View */}
          {authenticatedStudent ? (
            <DashboardPreview
              student={authenticatedStudent}
              reduceMotion={reduceMotion}
              onLogout={handleLogout}
            />
          ) : (
            <LoginScreen
              key={loginVisitKey}
              reduceMotion={reduceMotion}
              onLoginSuccess={(student) => setAuthenticatedStudent(student)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
