import React, { useEffect, useState } from 'react';
import { Accessibility, Maximize2, Minimize2, Moon, Sun } from 'lucide-react';
import { DashboardPreview } from './components/DashboardPreview';
import { IosStatusBar } from './components/Icons';
import { type AuthenticatedStudent, LoginScreen } from './components/LoginScreen';
import type { AdminServiceType } from './components/SiaAdministrasi';
import type { SiaRoute } from './components/SiaSubScreens';
import { TactileButton } from './components/TactileButton';

const THEME_STORAGE_KEY = 'sia_theme';
const MOTION_STORAGE_KEY = 'sia_reduce_motion';
const FULLSCREEN_STORAGE_KEY = 'sia_fullscreen';
const STUDENT_SESSION_KEY = 'sia_authenticated_student';

export interface ParsedHashRoute {
  route: SiaRoute;
  adminSubRoute: AdminServiceType;
}

export function parseHashRoute(hash: string): ParsedHashRoute {
  const clean = hash.replace(/^#\/?/, '').trim().toLowerCase();
  switch (clean) {
    case 'surat':
      return { route: 'surat', adminSubRoute: 'menu' };
    case 'transkrip':
      return { route: 'transkrip', adminSubRoute: 'menu' };
    case 'transkrip/pratinjau':
      return { route: 'transkrip-preview', adminSubRoute: 'menu' };
    case 'administrasi':
      return { route: 'administrasi', adminSubRoute: 'menu' };
    case 'administrasi/cuti':
      return { route: 'administrasi', adminSubRoute: 'cuti' };
    case 'administrasi/sempro':
      return { route: 'administrasi', adminSubRoute: 'sempro' };
    case 'administrasi/ukt':
      return { route: 'administrasi', adminSubRoute: 'ukt' };
    case 'tracker':
      return { route: 'tracker', adminSubRoute: 'menu' };
    case 'surat-qr':
      return { route: 'surat-qr', adminSubRoute: 'menu' };
    case 'notifikasi':
      return { route: 'notifikasi', adminSubRoute: 'menu' };
    case 'pengaturan':
      return { route: 'setting', adminSubRoute: 'menu' };
    case 'dashboard':
    default:
      return { route: 'dashboard', adminSubRoute: 'menu' };
  }
}

export function serializeHashRoute(route: SiaRoute, adminSubRoute: AdminServiceType): string {
  switch (route) {
    case 'surat':
      return '#/surat';
    case 'transkrip':
      return '#/transkrip';
    case 'transkrip-preview':
      return '#/transkrip/pratinjau';
    case 'administrasi':
      return adminSubRoute === 'menu' ? '#/administrasi' : `#/administrasi/${adminSubRoute}`;
    case 'tracker':
      return '#/tracker';
    case 'surat-qr':
      return '#/surat-qr';
    case 'notifikasi':
      return '#/notifikasi';
    case 'setting':
      return '#/pengaturan';
    case 'dashboard':
    default:
      return '#/dashboard';
  }
}

function readStoredBoolean(key: string, fallback: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch {
    // Ignore storage read errors
  }
  return fallback;
}

function readStoredStudent(): AuthenticatedStudent | null {
  try {
    const raw = window.sessionStorage.getItem(STUDENT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthenticatedStudent>;
    if (
      typeof parsed.nim === 'string' &&
      /^\d{11}$/.test(parsed.nim) &&
      typeof parsed.name === 'string' &&
      typeof parsed.programStudi === 'string' &&
      typeof parsed.fakultas === 'string'
    ) {
      return {
        nim: parsed.nim,
        name: parsed.name,
        programStudi: parsed.programStudi,
        fakultas: parsed.fakultas,
        ipk: typeof parsed.ipk === 'string' ? parsed.ipk : '3.74',
        totalSks: typeof parsed.totalSks === 'string' ? parsed.totalSks : '20 SKS',
        semester: typeof parsed.semester === 'string' ? parsed.semester : 'Semester 1 Berjalan',
      };
    }
  } catch {
    // Ignore invalid session payload
  }
  return null;
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage error
    }
    return 'light';
  });

  const [reduceMotion, setReduceMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const osReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    return readStoredBoolean(MOTION_STORAGE_KEY, osReduced);
  });

  const [isFullScreen, setIsFullScreen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return readStoredBoolean(FULLSCREEN_STORAGE_KEY, false);
  });

  const [authenticatedStudent, setAuthenticatedStudent] = useState<AuthenticatedStudent | null>(() =>
    readStoredStudent(),
  );
  const [loginVisitKey, setLoginVisitKey] = useState(0);

  // Sync Tailwind v4 `.dark` variant on <html> & persist theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write error
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, String(reduceMotion));
    } catch {
      // Ignore storage write error
    }
  }, [reduceMotion]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FULLSCREEN_STORAGE_KEY, String(isFullScreen));
    } catch {
      // Ignore storage write error
    }
  }, [isFullScreen]);

  // Listen to OS prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Sync login state with sessionStorage & URL hash
  useEffect(() => {
    try {
      if (authenticatedStudent) {
        window.sessionStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(authenticatedStudent));
      } else {
        window.sessionStorage.removeItem(STUDENT_SESSION_KEY);
        if (window.location.hash !== '#/login') {
          window.history.replaceState(null, '', '#/login');
        }
      }
    } catch {
      // Ignore storage/history errors
    }
  }, [authenticatedStudent]);

  const handleLoginSuccess = (student: AuthenticatedStudent) => {
    setAuthenticatedStudent(student);
    try {
      window.location.hash = '#/dashboard';
    } catch {
      // Ignore hash error
    }
  };

  const handleLogout = () => {
    setAuthenticatedStudent(null);
    setLoginVisitKey((prev) => prev + 1);
    try {
      window.location.hash = '#/login';
    } catch {
      // Ignore hash error
    }
  };

  return (
    <div
      className={`h-[100dvh] w-full overflow-hidden flex flex-col items-center relative ${
        isFullScreen
          ? 'p-0 pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]'
          : 'sm:justify-center pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))] pt-[max(0.45rem,env(safe-area-inset-top))] pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:px-3 sm:py-4'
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
            ? 'w-full px-3 sm:px-6 pt-[max(0.4rem,env(safe-area-inset-top))] pb-1.5 bg-[var(--canvas)] border-b border-[var(--lg-hairline)] flex items-center justify-center z-20 shrink-0'
            : 'w-full max-w-[402px] px-1 sm:px-0 flex items-center justify-between gap-1.5 sm:gap-2 mb-1.5 sm:mb-2.5 z-10 shrink-0'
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
            className="min-h-[44px] px-2.5 sm:px-3 rounded-2xl lg-glass inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-semibold text-[var(--text-primary)] shrink-0"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-[var(--accent-gold)] shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Terang</span>
                <span className="hidden sm:inline">Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Gelap</span>
                <span className="hidden sm:inline">Dark Mode</span>
              </>
            )}
          </TactileButton>

          <TactileButton
            type="button"
            reduceMotion={reduceMotion}
            aria-pressed={reduceMotion}
            onClick={() => setReduceMotion((prev) => !prev)}
            className={`min-h-[44px] px-2.5 sm:px-3 rounded-2xl lg-glass inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-semibold transition-colors shrink-0 ${
              reduceMotion
                ? 'text-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)]/40'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Accessibility className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">{reduceMotion ? 'Gerak: Mati' : 'Animasi'}</span>
            <span className="hidden sm:inline">
              {reduceMotion ? 'Reduce Motion: Aktif' : 'Reduce Motion'}
            </span>
          </TactileButton>

          <TactileButton
            type="button"
            reduceMotion={reduceMotion}
            aria-pressed={isFullScreen}
            onClick={() => setIsFullScreen((prev) => !prev)}
            aria-label={isFullScreen ? 'Keluar dari mode Full Screen dan tampilkan border HP' : 'Aktifkan mode Full Screen tanpa border HP'}
            className={`min-h-[44px] px-2.5 sm:px-3 rounded-2xl lg-glass inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-semibold transition-colors shrink-0 ${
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
            : 'w-full max-w-[402px] flex-1 min-h-0 sm:flex-none sm:h-[min(852px,calc(100dvh-6rem))] p-[7px] sm:p-[10px] rounded-[38px] sm:rounded-[50px] relative shrink-0 transition-shadow duration-500'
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
            isFullScreen ? 'rounded-none' : 'rounded-[31px] sm:rounded-[40px]'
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

          {/* Native iOS Status Bar (shown whenever hardware phone frame is active) */}
          {!isFullScreen && (
            <div className="shrink-0">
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
              onLoginSuccess={handleLoginSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
}
