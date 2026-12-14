import React, { useEffect, useState } from 'react';
import { Accessibility, Maximize2, Minimize2, Moon, Sun } from 'lucide-react';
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
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);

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
      className={`h-[100dvh] w-full overflow-x-hidden flex flex-col items-center relative ${
        isFullScreen
          ? 'p-0'
          : 'sm:h-auto sm:min-h-[100dvh] sm:justify-center px-0 pt-[max(0.4rem,env(safe-area-inset-top))] pb-0 sm:px-3 sm:py-6'
      } ${reduceMotion ? 'reduce-motion' : ''}`}
      style={
        isFullScreen
          ? undefined
          : {
              backgroundImage:
                'radial-gradient(var(--workspace-grid) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }
      }
    >
      {/* Compact Workspace Prototype Controls (Theme, Reduce Motion & Full Screen) */}
      <div
        className={
          isFullScreen
            ? 'w-full px-3 sm:px-6 pt-[max(0.45rem,env(safe-area-inset-top))] pb-1.5 bg-[var(--canvas)] border-b border-[var(--lg-hairline)] flex items-center justify-center z-20 shrink-0'
            : 'w-full max-w-[402px] px-3 sm:px-0 flex items-center justify-between gap-1.5 sm:gap-2 mb-1.5 sm:mb-3 z-10 shrink-0'
        }
        role="toolbar"
        aria-label="Kontrol pratinjau prototipe"
      >
        <div
          className={`w-full flex items-center justify-between gap-1.5 sm:gap-2 ${
            isFullScreen ? 'max-w-[560px]' : ''
          }`}
        >
          <TactileButton
            type="button"
            reduceMotion={reduceMotion}
            aria-pressed={theme === 'dark'}
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            className="min-h-[44px] px-2.5 sm:px-3 rounded-2xl lg-glass inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12.5px] font-semibold text-[var(--text-primary)] shrink-0"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-[var(--accent-gold)] shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Light</span>
                <span className="hidden sm:inline">Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Dark</span>
                <span className="hidden sm:inline">Dark Mode</span>
              </>
            )}
          </TactileButton>

          <TactileButton
            type="button"
            reduceMotion={reduceMotion}
            aria-pressed={reduceMotion}
            onClick={() => setReduceMotion((prev) => !prev)}
            className={`min-h-[44px] px-2.5 sm:px-3 rounded-2xl lg-glass inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12.5px] font-semibold transition-colors shrink-0 ${
              reduceMotion
                ? 'text-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)]/40'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Accessibility className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">{reduceMotion ? 'Motion: On' : 'Motion'}</span>
            <span className="hidden sm:inline">
              {reduceMotion ? 'Reduce Motion: On' : 'Reduce Motion'}
            </span>
          </TactileButton>

          <TactileButton
            type="button"
            reduceMotion={reduceMotion}
            aria-pressed={isFullScreen}
            onClick={() => setIsFullScreen((prev) => !prev)}
            aria-label={isFullScreen ? 'Keluar dari mode Full Screen dan tampilkan border HP' : 'Aktifkan mode Full Screen tanpa border HP'}
            className={`min-h-[44px] px-2.5 sm:px-3 rounded-2xl lg-glass inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12.5px] font-semibold transition-colors shrink-0 ${
              isFullScreen
                ? 'text-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)]/40'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {isFullScreen ? (
              <>
                <Minimize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Frame HP</span>
                <span className="hidden sm:inline">Border HP</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Full Screen</span>
              </>
            )}
          </TactileButton>
        </div>
      </div>

      {/* App Shell: Edge-to-edge Full Screen OR Centered iOS Hardware Bezel */}
      <div
        className={
          isFullScreen
            ? 'w-full flex-1 min-h-0 relative flex flex-col'
            : 'w-full flex-1 min-h-0 sm:flex-none sm:max-w-[402px] sm:h-[min(852px,calc(100dvh-5.5rem))] p-0 sm:p-[10px] rounded-t-[28px] sm:rounded-[50px] relative shrink-0 transition-shadow duration-500 max-sm:!bg-transparent max-sm:!shadow-none'
        }
        style={
          isFullScreen
            ? undefined
            : {
                backgroundColor: 'var(--bezel-outer)',
                boxShadow: 'var(--bezel-shadow), inset 0 0 0 1px var(--bezel-rim)',
              }
        }
      >
        {/* Subtle Hardware Side Buttons (decorative, desktop hardware frame only) */}
        {!isFullScreen && (
          <>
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
          </>
        )}

        {/* Screen Canvas */}
        <div
          className={`w-full h-full bg-[var(--canvas)] relative overflow-hidden flex flex-col transition-colors duration-500 ${
            isFullScreen ? 'rounded-none' : 'rounded-t-[28px] sm:rounded-[40px]'
          }`}
          style={
            isFullScreen
              ? undefined
              : {
                  boxShadow: 'inset 0 0 0 0.5px rgba(255,255,255,0.1)',
                }
          }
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

          {/* Native iOS Status Bar (shown only inside desktop/tablet device frame) */}
          {!isFullScreen && (
            <div className="hidden sm:block shrink-0">
              <IosStatusBar />
            </div>
          )}

          {/* Active Screen View */}
          {authenticatedStudent ? (
            <DashboardPreview
              student={authenticatedStudent}
              reduceMotion={reduceMotion}
              isFullScreen={isFullScreen}
              onLogout={handleLogout}
            />
          ) : (
            <LoginScreen
              key={loginVisitKey}
              reduceMotion={reduceMotion}
              isFullScreen={isFullScreen}
              onLoginSuccess={(student) => setAuthenticatedStudent(student)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
