import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  ChevronRight,
  Clock,
  FileText,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { parseHashRoute, serializeHashRoute } from '../App';
import { SEMESTER_DATA, type TranscriptPayload } from '../utils/siaHelpers';
import type { AuthenticatedStudent } from './LoginScreen';
import { AdministrasiScreen, type AdminServiceType } from './SiaAdministrasi';
import {
  NotificationLockscreenView,
  PratinjauTranskripScreen,
  SuratBerQrScreen,
} from './SiaDocuments';
import {
  LiveTrackerScreen,
  PengajuanSuratScreen,
  SettingScreen,
  type SiaRoute,
  type TrackerItem,
  TranskripScreen,
} from './SiaSubScreens';
import { TactileButton } from './TactileButton';

interface DashboardPreviewProps {
  student: AuthenticatedStudent;
  reduceMotion: boolean;
  isFullScreen?: boolean;
  onLogout: () => void;
}

interface SiaModuleNav {
  id: 'surat' | 'transkrip' | 'administrasi' | 'tracker';
  title: string;
  subtitle: string;
  accent?: 'gold';
  icon: React.ReactNode;
}

const TRACKER_SESSION_KEY = 'sia_tracker_items';
const UNREAD_NOTIF_SESSION_KEY = 'sia_unread_notif';

const SIA_MODULES: SiaModuleNav[] = [
  {
    id: 'surat',
    title: 'Pengajuan Surat',
    subtitle: 'Surat aktif, keterangan & riset',
    icon: <FileText className="w-5 h-5" aria-hidden="true" />,
  },
  {
    id: 'transkrip',
    title: 'Transkrip Nilai',
    subtitle: 'Rekap nilai & pratinjau dokumen',
    icon: <BookOpen className="w-5 h-5" aria-hidden="true" />,
  },
  {
    id: 'administrasi',
    title: 'Administrasi Akademik',
    subtitle: 'Cuti kuliah, sempro & keringanan UKT',
    icon: <LayoutGrid className="w-5 h-5" aria-hidden="true" />,
  },
  {
    id: 'tracker',
    title: 'Live Tracker',
    subtitle: '3 pengajuan sedang diproses',
    accent: 'gold',
    icon: <Clock className="w-5 h-5" aria-hidden="true" />,
  },
];

const ROUTE_TITLES: Record<SiaRoute, string> = {
  dashboard: 'SIA UIN Sunan Kalijaga',
  surat: 'Pengajuan Surat',
  transkrip: 'Transkrip Nilai',
  'transkrip-preview': 'Pratinjau Transkrip Resmi',
  administrasi: 'Administrasi Akademik',
  tracker: 'Live Tracker',
  'surat-qr': 'Surat ber-QR',
  notifikasi: 'Notifikasi Live Tracker',
  setting: 'Pengaturan Akun',
};

const ADMIN_SUB_TITLES: Record<AdminServiceType, string> = {
  menu: 'Administrasi Akademik',
  cuti: 'Pengajuan Cuti Kuliah',
  sempro: 'Pengajuan Sempro',
  ukt: 'Pengajuan Keringanan UKT',
};

const INITIAL_TRACKER_ITEMS: TrackerItem[] = [
  {
    id: 't-1',
    category: 'Persuratan',
    title: 'Surat Aktif Mahasiswa',
    stage: 'Verifikasi TU',
    completed: false,
    domisili: 'Nologaten',
    refCode: 'SIA-2026-0841',
  },
  {
    id: 't-2',
    category: 'Administrasi Akademik',
    title: 'Pengajuan Sempro',
    stage: 'Validasi Dosen Pembimbing',
    completed: false,
    refCode: 'ADM-2026-0319',
  },
  {
    id: 't-3',
    category: 'Administrasi Akademik',
    title: 'Keringanan UKT',
    stage: 'Pemeriksaan Berkas SKTM',
    completed: false,
    refCode: 'ADM-2026-0412',
  },
];

function readStoredTrackerItems(): TrackerItem[] {
  try {
    const raw = window.sessionStorage.getItem(TRACKER_SESSION_KEY);
    if (!raw) return INITIAL_TRACKER_ITEMS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as TrackerItem[];
    }
  } catch {
    // Ignore parse/storage errors
  }
  return INITIAL_TRACKER_ITEMS;
}

function readUnreadNotification(): boolean {
  try {
    const raw = window.sessionStorage.getItem(UNREAD_NOTIF_SESSION_KEY);
    if (raw === 'false') return false;
  } catch {
    // Ignore storage error
  }
  return true;
}

const DRAWER_FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function DashboardPreview({
  student,
  reduceMotion,
  isFullScreen = false,
  onLogout,
}: DashboardPreviewProps) {
  const initialHash =
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { route: 'dashboard' as SiaRoute, adminSubRoute: 'menu' as AdminServiceType };

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [route, setRoute] = useState<SiaRoute>(initialHash.route);
  const [adminSubRoute, setAdminSubRoute] = useState<AdminServiceType>(initialHash.adminSubRoute);
  const [trackerItems, setTrackerItems] = useState<TrackerItem[]>(() => readStoredTrackerItems());
  const [selectedTrackerId, setSelectedTrackerId] = useState<string | null>(null);
  const [notifTargetId, setNotifTargetId] = useState<string>('t-1');
  const [hasUnreadNotification, setHasUnreadNotification] = useState<boolean>(() =>
    readUnreadNotification(),
  );
  const [qrDoc, setQrDoc] = useState<{ title: string; domisili: string; refCode?: string }>({
    title: 'Surat Aktif Mahasiswa',
    domisili: 'Nologaten',
    refCode: 'SIA-2026-0841',
  });
  const [transcriptPreview, setTranscriptPreview] = useState<TranscriptPayload>(() => ({
    ...SEMESTER_DATA.sem1,
    ipk: student.ipk,
    totalSks: student.totalSks,
  }));

  const routeHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const dashboardMainRef = useRef<HTMLElement | null>(null);
  const drawerContainerRef = useRef<HTMLDivElement | null>(null);
  const drawerPanelRef = useRef<HTMLElement | null>(null);
  const sidebarCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevSidebarOpenRef = useRef(false);

  // Sync tracker state & unread notification indicator with sessionStorage
  useEffect(() => {
    try {
      window.sessionStorage.setItem(TRACKER_SESSION_KEY, JSON.stringify(trackerItems));
    } catch {
      // Ignore storage error
    }
  }, [trackerItems]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(UNREAD_NOTIF_SESSION_KEY, String(hasUnreadNotification));
    } catch {
      // Ignore storage error
    }
  }, [hasUnreadNotification]);

  // Sync URL hash on route changes
  useEffect(() => {
    const targetHash = serializeHashRoute(route, adminSubRoute);
    try {
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
    } catch {
      // Ignore history error
    }
  }, [route, adminSubRoute]);

  // Handle browser Back/Forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      setRoute(parsed.route);
      setAdminSubRoute(parsed.adminSubRoute);
      setSidebarOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Reset scrollTop and focus route heading on view transitions
  useEffect(() => {
    if (dashboardMainRef.current) {
      dashboardMainRef.current.scrollTop = 0;
    }
    const rafId = window.requestAnimationFrame(() => {
      routeHeadingRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [route, adminSubRoute]);

  // Sidebar drawer inert + focus trap + Escape close + trigger focus restoration
  useEffect(() => {
    const drawerContainer = drawerContainerRef.current;
    if (drawerContainer) {
      drawerContainer.inert = !sidebarOpen;
    }

    if (sidebarOpen) {
      const rafId = window.requestAnimationFrame(() => {
        sidebarCloseBtnRef.current?.focus();
      });

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          setSidebarOpen(false);
          return;
        }
        if (e.key !== 'Tab') return;
        const panel = drawerPanelRef.current;
        if (!panel) return;
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>(DRAWER_FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !panel.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !panel.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      };

      window.addEventListener('keydown', onKeyDown);
      prevSidebarOpenRef.current = true;
      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
      };
    }

    if (prevSidebarOpenRef.current) {
      prevSidebarOpenRef.current = false;
      menuBtnRef.current?.focus();
    }
    return undefined;
  }, [sidebarOpen]);

  const navigateTo = (target: SiaRoute) => {
    setRoute(target);
    if (target === 'administrasi') {
      setAdminSubRoute('menu');
    }
    if (target === 'tracker') {
      setSelectedTrackerId(null);
    }
    setSidebarOpen(false);
  };

  const handleBack = () => {
    if (route === 'transkrip-preview') {
      setRoute('transkrip');
      return;
    }
    if (route === 'surat-qr') {
      setRoute('tracker');
      return;
    }
    if (route === 'notifikasi') {
      setRoute('tracker');
      return;
    }
    if (route === 'administrasi' && adminSubRoute !== 'menu') {
      setAdminSubRoute('menu');
      return;
    }
    if (route === 'tracker' && selectedTrackerId !== null) {
      setSelectedTrackerId(null);
      return;
    }
    navigateTo('dashboard');
  };

  const handleSubmittedLetter = (letterType: string, domisili: string, refCode: string) => {
    const id = `surat-${Date.now()}`;
    const newItem: TrackerItem = {
      id,
      category: 'Persuratan',
      title: letterType,
      stage: 'Verifikasi TU',
      completed: false,
      domisili,
      refCode,
    };
    setTrackerItems((prev) => [newItem, ...prev]);
    setNotifTargetId(id);
    setHasUnreadNotification(true);
    setSelectedTrackerId(id);
    setRoute('tracker');
  };

  const handleSubmittedAdmin = (serviceTitle: string, stage: string, refCode: string) => {
    const id = `admin-${Date.now()}`;
    const newItem: TrackerItem = {
      id,
      category: 'Administrasi Akademik',
      title: serviceTitle,
      stage,
      completed: false,
      refCode,
    };
    setTrackerItems((prev) => [newItem, ...prev]);
    setNotifTargetId(id);
    setHasUnreadNotification(true);
    setAdminSubRoute('menu');
    setSelectedTrackerId(id);
    setRoute('tracker');
  };

  const handleOpenNotification = (itemId: string) => {
    setNotifTargetId(itemId);
    setHasUnreadNotification(false);
    setRoute('notifikasi');
    setSidebarOpen(false);
  };

  const handleOpenCompletedFromNotification = () => {
    setTrackerItems((prev) =>
      prev.map((item) =>
        item.id === notifTargetId
          ? { ...item, completed: true, stage: 'Surat sudah selesai' }
          : item,
      ),
    );
    setSelectedTrackerId(notifTargetId);
    setRoute('tracker');
  };

  const activeCount = trackerItems.filter((item) => !item.completed).length;
  const selectedTrackerItem = trackerItems.find((item) => item.id === selectedTrackerId) ?? null;
  const notifTargetItem = trackerItems.find((item) => item.id === notifTargetId);

  const headerTitle =
    route === 'administrasi'
      ? ADMIN_SUB_TITLES[adminSubRoute]
      : ROUTE_TITLES[route];

  const isSidebarRouteActive = (modId: SiaModuleNav['id']) => {
    if (modId === 'transkrip') return route === 'transkrip' || route === 'transkrip-preview';
    if (modId === 'tracker') return route === 'tracker' || route === 'surat-qr' || route === 'notifikasi';
    return route === modId;
  };

  return (
    <div className="flex-1 flex flex-col justify-between min-h-0 relative z-10 lg-sheet-enter">
      {/* Liquid Glass Top Navigation Bar */}
      <div className="px-3 sm:px-4 py-2 sm:py-2.5 border-b border-[var(--lg-hairline)] shrink-0">
        <div
          className={`w-full flex items-center justify-between gap-2 ${
            isFullScreen ? 'max-w-[560px] mx-auto' : ''
          }`}
        >
          <div className="flex items-center gap-0.5 shrink-0">
            {route !== 'dashboard' && (
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                aria-label="Kembali"
                onClick={handleBack}
                className="min-w-[44px] min-h-[44px] -ml-1 rounded-2xl flex items-center justify-center text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </TactileButton>
            )}
            <TactileButton
              ref={menuBtnRef}
              type="button"
              reduceMotion={reduceMotion}
              aria-expanded={sidebarOpen}
              aria-controls="sia-sidebar-drawer"
              aria-label="Buka menu navigasi sidebar"
              onClick={() => setSidebarOpen(true)}
              className={`min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] ${
                route === 'dashboard' ? '-ml-1' : ''
              }`}
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </TactileButton>
          </div>

          <div className="min-w-0 text-center flex-1">
            <h1
              ref={routeHeadingRef}
              tabIndex={-1}
              className="text-[15px] font-bold text-[var(--text-primary)] truncate focus:outline-none"
            >
              {headerTitle}
            </h1>
            {route === 'dashboard' && (
              <p className="text-[11px] font-medium text-[var(--text-secondary)] truncate">
                {student.fakultas}
              </p>
            )}
          </div>

          {/* Right Header Contextual Action */}
          <div className="shrink-0 flex items-center justify-end min-w-[44px]">
            {route === 'tracker' ? (
              <span
                className={`text-[12px] font-bold font-mono-num ${
                  selectedTrackerItem?.completed
                    ? 'text-[var(--brand-primary)]'
                    : 'text-[var(--accent-gold)]'
                }`}
              >
                {selectedTrackerItem
                  ? selectedTrackerItem.completed
                    ? 'Selesai'
                    : 'Diproses'
                  : `${activeCount} Diproses`}
              </span>
            ) : route !== 'notifikasi' ? (
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => handleOpenNotification(notifTargetId)}
                aria-label="Notifikasi"
                className="min-w-[44px] min-h-[44px] -mr-1 rounded-2xl flex items-center justify-center relative text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
              >
                <Bell className="w-5 h-5" aria-hidden="true" />
                {hasUnreadNotification && (
                  <span
                    className="w-2 h-2 rounded-full bg-[var(--accent-gold)] absolute top-2.5 right-2.5"
                    aria-hidden="true"
                  />
                )}
              </TactileButton>
            ) : null}
          </div>
        </div>
      </div>

      {/* Active Route View */}
      {route === 'dashboard' && (
        <main
          ref={dashboardMainRef}
          className="flex-1 min-h-0 overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4"
        >
          <div className="w-full max-w-[560px] mx-auto flex flex-col gap-3.5 sm:gap-4">
            {/* Student Identity Card — clean unboxed metadata (zero-pill discipline) */}
            <section
              className="lg-glass-elevated rounded-[22px] p-4 flex items-center gap-3.5 lg-enter lg-delay-0"
              aria-label="Ringkasan profil mahasiswa"
            >
              <div
                className="w-12 h-12 rounded-2xl bg-[var(--brand-soft)] border border-[var(--brand-primary)]/20 flex items-center justify-center shrink-0 text-[var(--brand-primary)] font-extrabold text-[18px]"
                aria-hidden="true"
              >
                {student.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[18px] font-bold text-[var(--text-primary)] truncate">
                    {student.name}
                  </h2>
                  <span className="text-[12px] font-semibold text-[var(--brand-primary)] shrink-0">
                    Status: Aktif
                  </span>
                </div>
                <p className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate mt-0.5">
                  <span className="font-mono-num">NIM {student.nim}</span> · {student.programStudi}
                </p>
              </div>
            </section>

            {/* Academic Metrics */}
            <section
              className="grid grid-cols-2 gap-3 lg-enter lg-delay-1"
              aria-label="Metrik akademik mahasiswa"
            >
              <div className="lg-glass rounded-[20px] p-4 flex flex-col gap-1">
                <span className="text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  IPK Kumulatif
                </span>
                <span className="text-[28px] leading-tight font-extrabold text-[var(--brand-primary)] font-mono-num">
                  {student.ipk}
                </span>
                <span className="text-[11px] font-semibold text-[var(--accent-gold)]">
                  Predikat Sangat Memuaskan
                </span>
              </div>

              <div className="lg-glass rounded-[20px] p-4 flex flex-col gap-1">
                <span className="text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  Total SKS
                </span>
                <span className="text-[28px] leading-tight font-extrabold text-[var(--text-primary)] font-mono-num">
                  {student.totalSks}
                </span>
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  {student.semester}
                </span>
              </div>
            </section>

            {/* Layanan Utama List */}
            <section className="flex flex-col gap-2.5 lg-enter lg-delay-2" aria-label="Layanan utama SIA">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-[15px] font-bold text-[var(--text-primary)]">Layanan Utama</h2>
                <span className="text-[12px] font-medium text-[var(--text-secondary)]">4 Modul</span>
              </div>

              <div className="flex flex-col gap-2.5">
                {SIA_MODULES.map((mod) => {
                  const isGold = mod.accent === 'gold';
                  const dynamicSubtitle =
                    mod.id === 'tracker'
                      ? `${activeCount} pengajuan sedang diproses`
                      : mod.subtitle;

                  return (
                    <TactileButton
                      key={mod.id}
                      type="button"
                      reduceMotion={reduceMotion}
                      onClick={() => navigateTo(mod.id)}
                      className="w-full text-left lg-glass rounded-[20px] p-3.5 min-h-[64px] flex items-center justify-between gap-3 hover:brightness-[1.03]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${
                            isGold
                              ? 'bg-[var(--accent-gold-soft)] border-[var(--accent-gold)]/25 text-[var(--accent-gold)]'
                              : 'bg-[var(--brand-soft)] border-[var(--brand-primary)]/20 text-[var(--brand-primary)]'
                          }`}
                        >
                          {mod.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[14.5px] font-bold text-[var(--text-primary)] truncate">
                            {mod.title}
                          </div>
                          <div
                            className={`text-[12px] truncate ${
                              isGold
                                ? 'text-[var(--accent-gold)] font-semibold'
                                : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            {dynamicSubtitle}
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        className="w-4 h-4 text-[var(--text-tertiary)] shrink-0"
                        aria-hidden="true"
                      />
                    </TactileButton>
                  );
                })}
              </div>
            </section>
          </div>
        </main>
      )}

      {route === 'surat' && (
        <PengajuanSuratScreen
          student={student}
          reduceMotion={reduceMotion}
          onGoToTracker={handleSubmittedLetter}
          onBackToDashboard={() => navigateTo('dashboard')}
        />
      )}

      {route === 'transkrip' && (
        <TranskripScreen
          reduceMotion={reduceMotion}
          onOpenPdfPreview={(payload) => {
            setTranscriptPreview(payload);
            setRoute('transkrip-preview');
          }}
        />
      )}

      {route === 'transkrip-preview' && (
        <PratinjauTranskripScreen
          student={student}
          ipk={transcriptPreview.ipk}
          totalSks={transcriptPreview.totalSks}
          courses={transcriptPreview.courses}
          reduceMotion={reduceMotion}
        />
      )}

      {route === 'administrasi' && (
        <AdministrasiScreen
          student={student}
          subRoute={adminSubRoute}
          onChangeSubRoute={setAdminSubRoute}
          reduceMotion={reduceMotion}
          onSubmittedAdmin={handleSubmittedAdmin}
        />
      )}

      {route === 'tracker' && (
        <LiveTrackerScreen
          items={trackerItems}
          selectedId={selectedTrackerId}
          onSelectId={setSelectedTrackerId}
          onOpenSuratQr={(item) => {
            setQrDoc({
              title: item.title,
              domisili: item.domisili ?? 'Nologaten',
              refCode: item.refCode,
            });
            setRoute('surat-qr');
          }}
          onPreviewNotification={handleOpenNotification}
          reduceMotion={reduceMotion}
        />
      )}

      {route === 'surat-qr' && (
        <SuratBerQrScreen
          student={student}
          letterTitle={qrDoc.title}
          domisili={qrDoc.domisili}
          refCode={qrDoc.refCode}
          reduceMotion={reduceMotion}
        />
      )}

      {route === 'notifikasi' && (
        <NotificationLockscreenView
          reduceMotion={reduceMotion}
          notificationTitle={
            notifTargetItem ? `${notifTargetItem.title} sudah selesai` : 'Surat sudah selesai'
          }
          onOpenCompletedTracker={handleOpenCompletedFromNotification}
        />
      )}

      {route === 'setting' && (
        <SettingScreen
          student={student}
          reduceMotion={reduceMotion}
          onLogout={onLogout}
        />
      )}

      {/* Bottom Replay Action (on Dashboard) + Home Indicator */}
      <footer className="px-4 sm:px-5 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col items-center gap-2.5 shrink-0">
        {route === 'dashboard' && (
          <TactileButton
            type="button"
            reduceMotion={reduceMotion}
            onClick={onLogout}
            className="w-full max-w-[560px] min-h-[46px] px-4 lg-glass-elevated rounded-2xl text-[13.5px] font-bold text-[var(--text-primary)] flex items-center justify-center gap-2 hover:text-[var(--brand-primary)]"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Keluar / Kembali ke Login</span>
          </TactileButton>
        )}

        {!isFullScreen && (
          <div
            className="w-[134px] h-[5px] rounded-full bg-[var(--text-primary)]/80"
            aria-hidden="true"
          />
        )}
      </footer>

      {/* Liquid Glass Left Navigation Sidebar Drawer */}
      <div
        ref={drawerContainerRef}
        id="sia-sidebar-drawer"
        aria-hidden={!sidebarOpen}
        className={`absolute inset-0 z-30 flex ${
          sidebarOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* Dimmed blurred backdrop */}
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            opacity: sidebarOpen ? 1 : 0,
            transition: reduceMotion ? 'none' : 'opacity 0.3s ease',
          }}
          className="absolute inset-0 bg-black/30 backdrop-blur-[3px]"
        />

        {/* Sliding Liquid Glass Drawer */}
        <aside
          ref={drawerPanelRef}
          aria-label="Menu navigasi sidebar SIA"
          style={{
            transform: sidebarOpen ? 'translate3d(0, 0, 0)' : 'translate3d(-104%, 0, 0)',
            transition: reduceMotion
              ? 'none'
              : 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative z-10 w-[82%] max-w-[320px] h-full overflow-y-auto lg-scroll-hidden lg-glass-elevated border-r border-[var(--lg-border)] px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col justify-between"
        >
          <div className="flex flex-col gap-4 min-w-0">
            {/* Profile Identity Header + Close Button */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0 flex-1 p-2 rounded-2xl bg-[var(--brand-soft)] border border-[var(--brand-primary)]/15">
                <div
                  className="w-10 h-10 rounded-xl bg-[var(--brand-primary)] text-white dark:text-[#09120E] shrink-0 flex items-center justify-center font-extrabold text-[15px]"
                  aria-hidden="true"
                >
                  {student.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-[14.5px] font-bold text-[var(--text-primary)] truncate">
                    {student.name}
                  </div>
                  <div
                    title={student.nim}
                    className="text-[11.5px] font-medium text-[var(--text-secondary)] font-mono-num truncate"
                  >
                    {student.nim}
                  </div>
                </div>
              </div>

              <TactileButton
                ref={sidebarCloseBtnRef}
                type="button"
                reduceMotion={reduceMotion}
                tabIndex={sidebarOpen ? 0 : -1}
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup menu navigasi"
                className="min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center text-[var(--text-secondary)] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </TactileButton>
            </div>

            <div className="h-px w-full bg-[var(--lg-hairline)]" aria-hidden="true" />

            {/* Primary Sidebar Navigation Items */}
            <nav className="flex flex-col gap-1" aria-label="Navigasi modul SIA">
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                tabIndex={sidebarOpen ? 0 : -1}
                onClick={() => navigateTo('dashboard')}
                className={`w-full min-h-[46px] px-3.5 rounded-2xl flex items-center gap-3 text-[14px] font-semibold text-left ${
                  route === 'dashboard'
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                    : 'text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                }`}
              >
                <LayoutDashboard className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                <span>Dashboard</span>
              </TactileButton>

              {SIA_MODULES.map((mod) => {
                const isActive = isSidebarRouteActive(mod.id);
                const isTracker = mod.id === 'tracker';
                return (
                  <TactileButton
                    key={mod.id}
                    type="button"
                    reduceMotion={reduceMotion}
                    tabIndex={sidebarOpen ? 0 : -1}
                    onClick={() => navigateTo(mod.id)}
                    className={`w-full min-h-[46px] px-3.5 rounded-2xl flex items-center justify-between gap-2 text-[14px] font-semibold text-left ${
                      isActive
                        ? 'bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                        : 'text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="text-[var(--text-secondary)] shrink-0">{mod.icon}</span>
                      <span className="truncate">{mod.title}</span>
                    </span>
                    {isTracker && (
                      <span className="text-[12px] font-bold text-[var(--accent-gold)] font-mono-num shrink-0">
                        {activeCount}
                      </span>
                    )}
                  </TactileButton>
                );
              })}
            </nav>
          </div>

          {/* Bottom-pinned Utility Items: Pengaturan & Keluar */}
          <div className="pt-3 border-t border-[var(--lg-hairline)] flex flex-col gap-1">
            <TactileButton
              type="button"
              reduceMotion={reduceMotion}
              tabIndex={sidebarOpen ? 0 : -1}
              onClick={() => navigateTo('setting')}
              className={`w-full min-h-[46px] px-3.5 rounded-2xl flex items-center gap-3 text-[14px] font-semibold ${
                route === 'setting'
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                  : 'text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
              }`}
            >
              <Settings className="w-[18px] h-[18px] text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
              <span>Pengaturan</span>
            </TactileButton>

            <TactileButton
              type="button"
              reduceMotion={reduceMotion}
              tabIndex={sidebarOpen ? 0 : -1}
              onClick={() => {
                setSidebarOpen(false);
                onLogout();
              }}
              className="w-full min-h-[46px] px-3.5 rounded-2xl flex items-center gap-3 text-[14px] font-semibold text-[var(--danger)] hover:bg-[var(--danger-bg)]"
            >
              <LogOut className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>Keluar</span>
            </TactileButton>
          </div>
        </aside>
      </div>
    </div>
  );
}
