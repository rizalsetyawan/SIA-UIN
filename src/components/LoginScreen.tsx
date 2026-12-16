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
import { AccessibleDialog } from './AccessibleDialog';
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

const UIN_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@student\.uin-suka\.ac\.id$/i;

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
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(max-width: 360px)').matches;
  });

  // 3D pointer tilt & specular sheen via DOM CSS variables + rAF (zero React re-renders)
  const cardRef = useRef<HTMLFormElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const tiltRafRef = useRef<number | null>(null);

  // Secondary Liquid Glass sheets
  const [activeSheet, setActiveSheet] = useState<'forgot' | 'help' | null>(null);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoverySent, setRecoverySent] = useState(false);
  const [isRecoveryShaking, setIsRecoveryShaking] = useState(false);

  const nimInputRef = useRef<HTMLInputElement | null>(null);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);
  const recoveryInputRef = useRef<HTMLInputElement | null>(null);
  const forgotCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const helpCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const recoveryShakeTimerRef = useRef<number | null>(null);
  const authTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 360px)');
    const onChange = (e: MediaQueryListEvent) => setIsNarrowViewport(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (recoveryShakeTimerRef.current) window.clearTimeout(recoveryShakeTimerRef.current);
      if (authTimerRef.current) window.clearTimeout(authTimerRef.current);
      if (tiltRafRef.current) window.cancelAnimationFrame(tiltRafRef.current);
    };
  }, []);

  useEffect(() => {
    if (reduceMotion && cardRef.current) {
      cardRef.current.style.transform = '';
      if (sheenRef.current) sheenRef.current.style.opacity = '0';
    }
  }, [reduceMotion]);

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

  const handleCardPointerMove = (e: React.PointerEvent<HTMLFormElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse' || !cardRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (tiltRafRef.current) window.cancelAnimationFrame(tiltRafRef.current);

    tiltRafRef.current = window.requestAnimationFrame(() => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const xRatio = (clientX - rect.left) / rect.width;
      const yRatio = (clientY - rect.top) / rect.height;

      const ry = Math.max(-2.4, Math.min(2.4, (xRatio - 0.5) * 4.8));
      const rx = Math.max(-2.4, Math.min(2.4, -(yRatio - 0.5) * 4.8));
      const gx = Math.round(xRatio * 100);
      const gy = Math.round(yRatio * 100);

      card.style.transition = 'transform 0.12s ease-out';
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      if (sheenRef.current) {
        sheenRef.current.style.opacity = '1';
        sheenRef.current.style.background = `radial-gradient(280px circle at ${gx}% ${gy}%, rgba(255, 255, 255, 0.22), transparent 65%)`;
      }
    });
  };

  const handleCardPointerLeave = () => {
    if (tiltRafRef.current) window.cancelAnimationFrame(tiltRafRef.current);
    const card = cardRef.current;
    if (card) {
      card.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  const handleFillDemo = () => {
    if (isSubmitting) return;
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

    if (!cleanNim && password.length === 0) {
      setNimError(true);
      setPasswordError(true);
      setErrorMessage('Mohon isi NIM dan Kata Sandi untuk melanjutkan.');
      nimInputRef.current?.focus();
      triggerFormShake();
      return;
    }

    if (!cleanNim) {
      setNimError(true);
      setPasswordError(false);
      setErrorMessage('NIM wajib diisi sebelum masuk.');
      nimInputRef.current?.focus();
      triggerFormShake();
      return;
    }

    if (!/^\d{11}$/.test(cleanNim)) {
      setNimError(true);
      setPasswordError(false);
      setErrorMessage('NIM harus tepat 11 digit angka tanpa spasi.');
      nimInputRef.current?.focus();
      triggerFormShake();
      return;
    }

    if (password.length === 0) {
      setNimError(false);
      setPasswordError(true);
      setErrorMessage('Kata Sandi tidak boleh kosong.');
      passwordInputRef.current?.focus();
      triggerFormShake();
      return;
    }

    setNimError(false);
    setPasswordError(false);
    setErrorMessage(null);
    setIsSubmitting(true);

    // Simulated authentication latency before iOS transition
    authTimerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);

      // TODO produksi: verifikasi ke SSO UIN
      const isValidDemo = cleanNim === '26106050100' && password === 'kalijaga2026';

      if (!isValidDemo) {
        setNimError(true);
        setPasswordError(true);
        setErrorMessage('NIM atau kata sandi salah.');
        nimInputRef.current?.focus();
        triggerFormShake();
        return;
      }

      onLoginSuccess({
        nim: cleanNim,
        name: 'Nahrin',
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
    if (!cleanEmail || !UIN_EMAIL_REGEX.test(cleanEmail)) {
      setRecoveryError('Masukkan alamat email mahasiswa @student.uin-suka.ac.id yang valid.');
      setRecoverySent(false);
      recoveryInputRef.current?.focus();
      triggerRecoveryShake();
      return;
    }
    setRecoveryError(null);
    setRecoverySent(true);
  };

  const openForgotSheet = () => {
    if (isSubmitting) return;
    setRecoveryEmail(nim.trim() ? `${nim.trim()}@student.uin-suka.ac.id` : '');
    setRecoveryError(null);
    setRecoverySent(false);
    setActiveSheet('forgot');
  };

  const openHelpSheet = () => {
    if (isSubmitting) return;
    setActiveSheet('help');
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-4 sm:px-5 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] relative z-10 min-h-0">
      {/* Main Vertical Stack (fits cleanly on mobile without scrolling; my-auto centers on taller screens) */}
      <main className="flex-1 min-h-0 overflow-y-auto lg-scroll-hidden flex flex-col py-0.5 sm:py-2">
        <div
          className={`my-auto w-full flex flex-col ${
            isFullScreen ? 'max-w-[440px] mx-auto' : ''
          }`}
        >
          {/* Campus & SIA Header Mark */}
          <div className="lg-login-header flex flex-col items-center text-center mb-2 sm:mb-4 gap-1.5 sm:gap-2.5">
            <div
              className="lg-login-logo w-[56px] h-[56px] sm:w-[78px] sm:h-[78px] rounded-[16px] sm:rounded-[22px] lg-glass bg-white/90 dark:bg-white/95 p-1.5 sm:p-2 flex items-center justify-center relative lg-enter lg-delay-0"
              aria-hidden="true"
            >
              <UinSunanKalijagaEmblem className="w-full h-full" />
            </div>

            <div className="flex flex-col items-center gap-0.5 lg-enter lg-delay-1">
              <span className="text-[11px] uppercase tracking-[0.12em] font-bold text-[var(--brand-primary)]">
                UIN Sunan Kalijaga
              </span>
              <h1 className="lg-login-title text-[20px] sm:text-[24px] leading-[1.18] tracking-[-0.025em] font-extrabold text-[var(--text-primary)] text-balance max-w-[270px]">
                Sistem Informasi Akademik
              </h1>
              <p className="lg-login-faculty text-[12px] sm:text-[13px] font-medium text-[var(--text-secondary)]">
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
            className={`lg-login-card lg-glass rounded-[22px] sm:rounded-[26px] p-3.5 sm:p-5 relative overflow-hidden lg-enter lg-delay-2 ${
              isShaking ? 'lg-shake' : ''
            }`}
            aria-label="Formulir masuk SIA UIN Sunan Kalijaga"
          >
            {/* Specular pointer-reactive sheen overlay */}
            <div
              ref={sheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[22px] sm:rounded-[26px] transition-opacity duration-300 opacity-0"
            />

            <div className="lg-login-card-inner relative z-10 flex flex-col gap-2 sm:gap-3.5">
              {/* NIM Field */}
              <div className="flex flex-col gap-1 lg-enter lg-delay-3">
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
                    disabled={isSubmitting}
                    onClick={handleFillDemo}
                    className="min-h-[44px] -my-2.5 px-2.5 -mr-2 rounded-xl inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Isi NIM Demo</span>
                  </TactileButton>
                </div>

                <div
                  className="min-h-[46px] sm:min-h-[48px] px-3.5 lg-glass-recessed rounded-2xl flex items-center gap-3"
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
                    maxLength={11}
                    autoComplete="username"
                    placeholder="Contoh: 26106050100"
                    value={nim}
                    disabled={isSubmitting}
                    aria-invalid={nimError}
                    aria-describedby="login-feedback"
                    onChange={(e) => {
                      const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 11);
                      setNim(digitsOnly);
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
                  className="text-[13px] font-semibold text-[var(--text-primary)] px-0.5"
                >
                  Kata Sandi
                </label>

                <div
                  className="min-h-[46px] sm:min-h-[48px] pl-3.5 pr-1.5 lg-glass-recessed rounded-2xl flex items-center gap-2.5"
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
                    placeholder={isNarrowViewport ? 'Kata sandi' : 'Masukkan kata sandi'}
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
                    className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] shrink-0 relative disabled:opacity-50"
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
                  disabled={isSubmitting}
                  onClick={openHelpSheet}
                  className="min-h-[44px] px-2 -ml-2 rounded-xl inline-flex items-center gap-1.5 text-[12.5px] sm:text-[13px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50"
                >
                  <HelpCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Bantuan</span>
                </TactileButton>

                <TactileButton
                  type="button"
                  reduceMotion={reduceMotion}
                  disabled={isSubmitting}
                  onClick={openForgotSheet}
                  className="min-h-[44px] px-2 -mr-2 rounded-xl inline-flex items-center gap-1.5 text-[12.5px] sm:text-[13px] font-semibold text-[var(--brand-primary)] hover:underline disabled:opacity-50"
                >
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Lupa Kata Sandi?</span>
                </TactileButton>
              </div>

              {/* Reserved zero-jump accessible status/error slot */}
              <div className="min-h-[28px] sm:min-h-[34px] flex items-center">
                {errorMessage ? (
                  <div
                    id="login-feedback"
                    role="alert"
                    className="w-full px-3 py-1 sm:py-1.5 rounded-xl flex items-center gap-2 text-[12px] sm:text-[12.5px] leading-snug font-medium bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                ) : (
                  <p
                    id="login-feedback"
                    className="w-full px-0.5 py-1 text-[12px] sm:text-[12.5px] leading-snug font-medium text-[var(--text-secondary)]"
                  >
                    Gunakan NIM dan kata sandi akun mahasiswa aktif Anda.
                  </p>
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
      <footer className="pt-1 sm:pt-2 flex flex-col items-center gap-1.5 shrink-0">
        <p className="text-[12px] font-medium text-[var(--text-tertiary)] text-center">
          Portal Akademik Terpadu · UIN Sunan Kalijaga Yogyakarta
        </p>
        {!isFullScreen && (
          <div
            className="w-[134px] h-[5px] rounded-full bg-[var(--text-primary)]/80"
            aria-hidden="true"
          />
        )}
      </footer>

      {/* Liquid Glass Bottom Sheet: Lupa Kata Sandi */}
      <AccessibleDialog
        open={activeSheet === 'forgot'}
        onClose={() => setActiveSheet(null)}
        labelledBy="forgot-sheet-title"
        variant="sheet"
        initialFocusRef={forgotCloseBtnRef}
        className={`lg-glass-elevated rounded-t-[30px] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-h-[88dvh] overflow-y-auto lg-scroll-hidden flex flex-col gap-4 lg-sheet-enter ${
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
            ref={forgotCloseBtnRef}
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
                ref={recoveryInputRef}
                id="recovery-email"
                name="recoveryEmail"
                type="email"
                autoComplete="email"
                placeholder="26106050100@student.uin-suka.ac.id"
                value={recoveryEmail}
                aria-invalid={Boolean(recoveryError)}
                aria-describedby={recoveryError ? 'recovery-email-error' : undefined}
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
              id="recovery-email-error"
              role="alert"
              className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{recoveryError}</span>
            </div>
          )}

          {recoverySent && (
            <div
              role="status"
              className="px-3.5 py-2.5 rounded-xl bg-[var(--brand-soft)] border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] text-[13px] font-semibold flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Permintaan pratinjau tercatat untuk {recoveryEmail.trim()}.</span>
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
      </AccessibleDialog>

      {/* Liquid Glass Bottom Sheet: Bantuan */}
      <AccessibleDialog
        open={activeSheet === 'help'}
        onClose={() => setActiveSheet(null)}
        labelledBy="help-sheet-title"
        variant="sheet"
        initialFocusRef={helpCloseBtnRef}
        className={`lg-glass-elevated rounded-t-[30px] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-h-[88dvh] overflow-y-auto lg-scroll-hidden flex flex-col gap-4 lg-sheet-enter ${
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
            ref={helpCloseBtnRef}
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
            <strong className="text-[var(--text-primary)]">Akun Demo Prototipe:</strong> NIM{' '}
            <span className="font-mono-num">26106050100</span> dengan kata sandi{' '}
            <span className="font-mono-num">kalijaga2026</span>.
          </p>
          <p>
            <strong className="text-[var(--text-primary)]">Layanan PTIPD:</strong> Hubungi{' '}
            <span className="font-semibold text-[var(--brand-primary)]">ptipd@uin-suka.ac.id</span> jika akun akademik terkunci.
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
            <span>Gunakan Akun Demo</span>
          </TactileButton>
        </div>
      </AccessibleDialog>
    </div>
  );
}
