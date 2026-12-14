import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { IosActivityIndicator, UinSunanKalijagaEmblem } from './Icons';
import { TactileButton } from './TactileButton';

export interface AuthenticatedStudent {
  nim: string;
  name: string;
  programStudi: string;
  fakultas: string;
  ipk: string;
  totalSks: string;
  semester: string;
}

interface LoginScreenProps {
  reduceMotion: boolean;
  isFullScreen?: boolean;
  onLoginSuccess: (student: AuthenticatedStudent) => void;
}

export function LoginScreen({
  reduceMotion,
  isFullScreen = false,
  onLoginSuccess,
}: LoginScreenProps) {
  const [nim, setNim] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [nimError, setNimError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Subtle desktop pointer 3D tilt + specular sheen coordinates
  const cardRef = useRef<HTMLFormElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 15, active: false });

  // Secondary Liquid Glass sheets
  const [activeSheet, setActiveSheet] = useState<'forgot' | 'help' | null>(null);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoverySent, setRecoverySent] = useState(false);
  const [isRecoveryShaking, setIsRecoveryShaking] = useState(false);

  const nimInputRef = useRef<HTMLInputElement | null>(null);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const recoveryShakeTimerRef = useRef<number | null>(null);

  const triggerFormShake = () => {
    if (reduceMotion) return;
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    setIsShaking(false);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      shakeTimerRef.current = window.setTimeout(() => setIsShaking(false), 450);
    });
  };

  const triggerRecoveryShake = () => {
    if (reduceMotion) return;
    if (recoveryShakeTimerRef.current) window.clearTimeout(recoveryShakeTimerRef.current);
    setIsRecoveryShaking(false);
    window.requestAnimationFrame(() => {
      setIsRecoveryShaking(true);
      recoveryShakeTimerRef.current = window.setTimeout(() => setIsRecoveryShaking(false), 450);
    });
  };

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (recoveryShakeTimerRef.current) window.clearTimeout(recoveryShakeTimerRef.current);
    };
  }, []);

  // Close open sheet on Escape key for WCAG keyboard operability
  useEffect(() => {
    if (!activeSheet) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveSheet(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSheet]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLFormElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;

    // Restrained tilt capped strictly at +/- 2.4deg
    const ry = (xRatio - 0.5) * 4.8;
    const rx = -(yRatio - 0.5) * 4.8;

    setTilt({
      rx: Math.max(-2.4, Math.min(2.4, rx)),
      ry: Math.max(-2.4, Math.min(2.4, ry)),
      gx: Math.round(xRatio * 100),
      gy: Math.round(yRatio * 100),
      active: true,
    });
  };

  const handleCardPointerLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  const handleFillDemo = () => {
    setNim('26106050100');
    setPassword('kalijaga2026');
    setNimError(false);
    setPasswordError(false);
    setErrorMessage(null);
    nimInputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanNim = nim.trim();
    const cleanPassword = password.trim();

    if (!cleanNim || !cleanPassword) {
      setNimError(!cleanNim);
      setPasswordError(!cleanPassword);
      if (!cleanNim && !cleanPassword) {
        setErrorMessage('Mohon isi NIM dan Kata Sandi untuk melanjutkan.');
        nimInputRef.current?.focus();
      } else if (!cleanNim) {
        setErrorMessage('NIM wajib diisi sebelum masuk.');
        nimInputRef.current?.focus();
      } else {
        setErrorMessage('Kata Sandi tidak boleh kosong.');
        passwordInputRef.current?.focus();
      }
      triggerFormShake();
      return;
    }

    setNimError(false);
    setPasswordError(false);
    setErrorMessage(null);
    setIsSubmitting(true);

    // Simulated native authentication latency before iOS transition
    window.setTimeout(() => {
      setIsSubmitting(false);
      const isDefaultDemo = cleanNim === '26106050100';
      onLoginSuccess({
        nim: cleanNim,
        name: isDefaultDemo ? 'Nahrin' : `Mahasiswa ${cleanNim.slice(-4)}`,
        programStudi: 'Teknik Informatika',
        fakultas: 'Fakultas Sains dan Teknologi',
        ipk: '3.74',
        totalSks: '20 SKS',
        semester: 'Semester 1 Berjalan',
      });
    }, reduceMotion ? 260 : 850);
  };

  const handleRecoverySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanEmail = recoveryEmail.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setRecoveryError('Masukkan alamat email mahasiswa @student.uin-suka.ac.id yang valid.');
      triggerRecoveryShake();
      return;
    }
    setRecoveryError(null);
    setRecoverySent(true);
  };

  const openForgotSheet = () => {
    setRecoveryEmail(nim.trim() ? `${nim.trim()}@student.uin-suka.ac.id` : '');
    setRecoveryError(null);
    setRecoverySent(false);
    setActiveSheet('forgot');
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-5 pt-1 pb-[max(0.55rem,env(safe-area-inset-bottom))] relative z-10 min-h-0">
      {/* Main Vertical Stack (fits cleanly on mobile without scrolling; my-auto centers on taller screens) */}
      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col py-1 sm:py-2">
        <div
          className={`my-auto w-full flex flex-col ${
            isFullScreen ? 'max-w-[440px] mx-auto' : ''
          }`}
        >
          {/* Campus & SIA Header Mark */}
          <div className="flex flex-col items-center text-center mb-2.5 sm:mb-4 gap-1.5 sm:gap-2.5">
            <div
              className="w-[62px] h-[62px] sm:w-[78px] sm:h-[78px] rounded-[18px] sm:rounded-[22px] lg-glass bg-white/90 dark:bg-white/95 p-1.5 sm:p-2 flex items-center justify-center relative lg-enter lg-delay-0"
              aria-hidden="true"
            >
              <UinSunanKalijagaEmblem className="w-full h-full" />
            </div>

            <div className="flex flex-col items-center gap-0.5 lg-enter lg-delay-1">
              <span className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.12em] font-bold text-[var(--brand-primary)]">
                UIN Sunan Kalijaga
              </span>
              <h1 className="text-[20px] sm:text-[24px] leading-[1.18] tracking-[-0.025em] font-extrabold text-[var(--text-primary)] text-balance max-w-[270px]">
                Sistem Informasi Akademik
              </h1>
              <p className="text-[12px] sm:text-[13px] font-medium text-[var(--text-secondary)]">
                Fakultas Sains dan Teknologi
              </p>
            </div>
          </div>

          {/* Liquid Glass Login Card with subtle 3D specular tilt */}
          <form
            ref={cardRef}
            onSubmit={handleSubmit}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            noValidate
            style={{
              transform: reduceMotion
                ? undefined
                : `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: tilt.active
                ? 'transform 0.12s ease-out'
                : 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`lg-glass rounded-[22px] sm:rounded-[26px] p-3.5 sm:p-5 relative overflow-hidden lg-enter lg-delay-2 ${
              isShaking ? 'lg-shake' : ''
            }`}
            aria-label="Formulir masuk SIA UIN Sunan Kalijaga"
          >
            {/* Specular pointer-reactive sheen overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[22px] sm:rounded-[26px] transition-opacity duration-300"
              style={{
                opacity: tilt.active && !reduceMotion ? 1 : 0,
                background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.22), transparent 65%)`,
              }}
            />

            <div className="relative z-10 flex flex-col gap-2.5 sm:gap-3.5">
            {/* NIM Field */}
            <div className="flex flex-col gap-1.5 lg-enter lg-delay-3">
              <div className="flex items-center justify-between px-0.5">
                <label
                  htmlFor="nim-input"
                  className="text-[13px] font-semibold text-[var(--text-primary)]"
                >
                  NIM
                </label>
                <TactileButton
                  type="button"
                  reduceMotion={reduceMotion}
                  onClick={handleFillDemo}
                  className="min-h-[44px] -my-2.5 px-2.5 -mr-2 rounded-xl inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Isi NIM Demo</span>
                </TactileButton>
              </div>

              <div
                className="min-h-[44px] sm:min-h-[48px] px-3.5 lg-glass-recessed rounded-2xl flex items-center gap-3"
                data-invalid={nimError}
              >
                <User
                  className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                    nimError ? 'text-[var(--danger)]' : 'text-[var(--brand-primary)]'
                  }`}
                  aria-hidden="true"
                />
                <input
                  ref={nimInputRef}
                  id="nim-input"
                  name="nim"
                  type="text"
                  inputMode="numeric"
                  autoComplete="username"
                  placeholder="Contoh: 26106050100"
                  value={nim}
                  disabled={isSubmitting}
                  aria-invalid={nimError}
                  aria-describedby="login-feedback"
                  onChange={(e) => {
                    setNim(e.target.value);
                    if (nimError) setNimError(false);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full min-h-[44px] bg-transparent border-0 p-0 text-[16px] sm:text-[15px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] font-mono-num focus:outline-none focus:ring-0"
                />
              </div>
            </div>

            {/* Kata Sandi Field */}
            <div className="flex flex-col gap-1 lg-enter lg-delay-4">
              <label
                htmlFor="password-input"
                className="text-[12.5px] sm:text-[13px] font-semibold text-[var(--text-primary)] px-0.5"
              >
                Kata Sandi
              </label>

              <div
                className="min-h-[44px] sm:min-h-[48px] pl-3.5 pr-1.5 lg-glass-recessed rounded-2xl flex items-center gap-2.5"
                data-invalid={passwordError}
              >
                <Lock
                  className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                    passwordError ? 'text-[var(--danger)]' : 'text-[var(--brand-primary)]'
                  }`}
                  aria-hidden="true"
                />
                <input
                  ref={passwordInputRef}
                  id="password-input"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  disabled={isSubmitting}
                  aria-invalid={passwordError}
                  aria-describedby="login-feedback"
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(false);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full min-h-[44px] bg-transparent border-0 p-0 text-[16px] sm:text-[15px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-0"
                />

                {/* Password Visibility Toggle (44x44px Apple HIG target) */}
                <TactileButton
                  type="button"
                  reduceMotion={reduceMotion}
                  pressScale={0.92}
                  disabled={isSubmitting}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] shrink-0 relative"
                >
                  <span
                    className={`absolute inset-0 flex items-center justify-center transition-all duration-200 ${
                      showPassword ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
                    }`}
                  >
                    <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                  </span>
                  <span
                    className={`absolute inset-0 flex items-center justify-center transition-all duration-200 ${
                      showPassword ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                    }`}
                  >
                    <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                  </span>
                </TactileButton>
              </div>
            </div>

            {/* Secondary Action Links (>= 44px touch target height) */}
            <div className="flex items-center justify-between -my-1 lg-enter lg-delay-5">
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => setActiveSheet('help')}
                className="min-h-[44px] px-2 -ml-2 rounded-xl inline-flex items-center gap-1.5 text-[12.5px] sm:text-[13px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
                <span>Bantuan</span>
              </TactileButton>

              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={openForgotSheet}
                className="min-h-[44px] px-2 -mr-2 rounded-xl inline-flex items-center gap-1.5 text-[12.5px] sm:text-[13px] font-semibold text-[var(--brand-primary)] hover:underline"
              >
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lupa Kata Sandi?</span>
              </TactileButton>
            </div>

            {/* Reserved zero-jump accessible status/error slot */}
            <div
              id="login-feedback"
              role={errorMessage ? 'alert' : undefined}
              aria-live="polite"
              className={`min-h-[28px] sm:min-h-[34px] px-3 py-1 sm:py-1.5 rounded-xl flex items-center gap-2 text-[12px] sm:text-[12.5px] leading-snug font-medium transition-colors duration-200 ${
                errorMessage
                  ? 'bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)]'
                  : 'bg-transparent border border-transparent text-[var(--text-secondary)] px-0.5'
              }`}
            >
              {errorMessage ? (
                <>
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </>
              ) : (
                <span>Gunakan NIM dan kata sandi akun mahasiswa aktif Anda.</span>
              )}
            </div>

            {/* Primary "Masuk" CTA with native iOS spinner transition */}
            <TactileButton
              type="submit"
              reduceMotion={reduceMotion}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="w-full min-h-[46px] sm:min-h-[50px] px-5 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center gap-2.5 lg-enter lg-delay-5"
            >
              {isSubmitting ? (
                <>
                  <IosActivityIndicator className="w-5 h-5 text-white" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <span>Masuk</span>
              )}
            </TactileButton>
          </div>
        </form>
        </div>
      </main>

      {/* Subtle Institutional Footer & Home Indicator */}
      <footer className="pt-1.5 sm:pt-2 flex flex-col items-center gap-2 shrink-0">
        <p className="text-[11.5px] font-medium text-[var(--text-tertiary)] text-center">
          Portal Akademik Terpadu · UIN Sunan Kalijaga Yogyakarta
        </p>
        {!isFullScreen && (
          <div
            className="hidden sm:block w-[134px] h-[5px] rounded-full bg-[var(--text-primary)]/80"
            aria-hidden="true"
          />
        )}
      </footer>

      {/* Liquid Glass Bottom Sheet: Lupa Kata Sandi */}
      {activeSheet === 'forgot' && (
        <div
          className="absolute inset-0 z-30 bg-black/35 backdrop-blur-sm flex flex-col justify-end lg-backdrop-enter"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveSheet(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-sheet-title"
        >
          <div
            className={`lg-glass-elevated rounded-t-[30px] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-h-[88dvh] overflow-y-auto flex flex-col gap-4 lg-sheet-enter ${
              isFullScreen ? 'w-full max-w-[480px] mx-auto' : ''
            } ${isRecoveryShaking ? 'lg-shake' : ''}`}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--text-tertiary)]/40 mx-auto" aria-hidden="true" />

            <div className="flex items-center justify-between gap-3">
              <h2
                id="forgot-sheet-title"
                className="text-[19px] font-bold tracking-tight text-[var(--text-primary)]"
              >
                Pemulihan Kata Sandi
              </h2>
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => setActiveSheet(null)}
                aria-label="Tutup panel pemulihan kata sandi"
                className="min-w-[44px] min-h-[44px] -mr-2 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </TactileButton>
            </div>

            <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              Masukkan email mahasiswa resmi UIN Sunan Kalijaga untuk menerima tautan pengaturan ulang kata sandi.
            </p>

            <form onSubmit={handleRecoverySubmit} noValidate className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="recovery-email"
                  className="text-[13px] font-semibold text-[var(--text-primary)]"
                >
                  Email Mahasiswa
                </label>
                <div
                  className="min-h-[48px] px-3.5 lg-glass-recessed rounded-2xl flex items-center gap-3"
                  data-invalid={Boolean(recoveryError)}
                >
                  <Mail className="w-[18px] h-[18px] text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                  <input
                    id="recovery-email"
                    type="email"
                    placeholder="26106050100@student.uin-suka.ac.id"
                    value={recoveryEmail}
                    onChange={(e) => {
                      setRecoveryEmail(e.target.value);
                      if (recoveryError) setRecoveryError(null);
                      if (recoverySent) setRecoverySent(false);
                    }}
                    className="w-full min-h-[44px] bg-transparent border-0 p-0 text-[16px] sm:text-[14px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              {recoveryError && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{recoveryError}</span>
                </div>
              )}

              {recoverySent && (
                <div
                  role="status"
                  aria-live="polite"
                  className="px-3.5 py-2.5 rounded-xl bg-[var(--brand-soft)] border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] text-[13px] font-semibold flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Tautan pemulihan telah dikirim ke {recoveryEmail}.</span>
                </div>
              )}

              <TactileButton
                type="submit"
                reduceMotion={reduceMotion}
                className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center"
              >
                Kirim Tautan Pemulihan
              </TactileButton>
            </form>
          </div>
        </div>
      )}

      {/* Liquid Glass Bottom Sheet: Bantuan */}
      {activeSheet === 'help' && (
        <div
          className="absolute inset-0 z-30 bg-black/35 backdrop-blur-sm flex flex-col justify-end lg-backdrop-enter"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveSheet(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-sheet-title"
        >
          <div
            className={`lg-glass-elevated rounded-t-[30px] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-h-[88dvh] overflow-y-auto flex flex-col gap-4 lg-sheet-enter ${
              isFullScreen ? 'w-full max-w-[480px] mx-auto' : ''
            }`}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--text-tertiary)]/40 mx-auto" aria-hidden="true" />

            <div className="flex items-center justify-between gap-3">
              <h2
                id="help-sheet-title"
                className="text-[19px] font-bold tracking-tight text-[var(--text-primary)]"
              >
                Pusat Bantuan SIA
              </h2>
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => setActiveSheet(null)}
                aria-label="Tutup panel bantuan"
                className="min-w-[44px] min-h-[44px] -mr-2 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </TactileButton>
            </div>

            <div className="lg-glass-recessed rounded-2xl p-4 flex flex-col gap-2.5 text-[13.5px] text-[var(--text-secondary)]">
              <p>
                <strong className="text-[var(--text-primary)]">Format NIM:</strong> Masukkan 11 digit Nomor Induk Mahasiswa tanpa spasi (contoh: <span className="font-mono-num">26106050100</span>).
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">Layanan PTIPD:</strong> Hubungi <span className="font-semibold text-[var(--brand-primary)]">ptipd@uin-suka.ac.id</span> jika akun akademik terkunci.
              </p>
            </div>

            <div className="flex gap-2.5">
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => {
                  handleFillDemo();
                  setActiveSheet(null);
                }}
                className="flex-1 min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[14px] font-bold flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Gunakan NIM Demo</span>
              </TactileButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
