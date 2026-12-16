import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FileCheck2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  formatFileSize,
  generateReferenceCode,
  validateFileSelection,
} from '../utils/siaHelpers';
import { AccessibleDialog } from './AccessibleDialog';
import type { AuthenticatedStudent } from './LoginScreen';
import { TactileButton } from './TactileButton';

export type AdminServiceType = 'menu' | 'cuti' | 'sempro' | 'ukt';

interface AdministrasiScreenProps {
  student: AuthenticatedStudent;
  subRoute: AdminServiceType;
  onChangeSubRoute: (sub: AdminServiceType) => void;
  reduceMotion: boolean;
  onSubmittedAdmin: (serviceTitle: string, stage: string, refCode: string) => void;
}

const DEFAULT_CUTI_PERIOD = 'Semester Genap 2026/2027 (1 Semester)';
const DEFAULT_UKT_CATEGORY = 'Penurunan Golongan UKT';

export function AdministrasiScreen({
  student,
  subRoute,
  onChangeSubRoute,
  reduceMotion,
  onSubmittedAdmin,
}: AdministrasiScreenProps) {
  const [cutiPeriod, setCutiPeriod] = useState(DEFAULT_CUTI_PERIOD);
  const [cutiReason, setCutiReason] = useState('');
  const [cutiFile, setCutiFile] = useState<{ name: string; size: number } | null>(null);

  const [semproTitle, setSemproTitle] = useState('');
  const [semproSupervisor, setSemproSupervisor] = useState('');
  const [semproFile, setSemproFile] = useState<{ name: string; size: number } | null>(null);

  const [uktCategory, setUktCategory] = useState(DEFAULT_UKT_CATEGORY);
  const [uktReason, setUktReason] = useState('');
  const [uktFile, setUktFile] = useState<{ name: string; size: number } | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});
  const [isShaking, setIsShaking] = useState(false);
  const [submittedModal, setSubmittedModal] = useState<{
    title: string;
    stage: string;
    ticket: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLElement | null>(null);
  const cutiReasonRef = useRef<HTMLTextAreaElement | null>(null);
  const semproTitleRef = useRef<HTMLTextAreaElement | null>(null);
  const semproSupervisorRef = useRef<HTMLSelectElement | null>(null);
  const uktReasonRef = useRef<HTMLTextAreaElement | null>(null);
  const modalCloseBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [subRoute]);

  const triggerShake = () => {
    if (reduceMotion) return;
    setIsShaking(false);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 450);
    });
  };

  const resetFormState = (next: AdminServiceType) => {
    setCutiPeriod(DEFAULT_CUTI_PERIOD);
    setCutiReason('');
    setCutiFile(null);
    setSemproTitle('');
    setSemproSupervisor('');
    setSemproFile(null);
    setUktCategory(DEFAULT_UKT_CATEGORY);
    setUktReason('');
    setUktFile(null);
    setFormError(null);
    setInvalidFields({});
    setSubmittedModal(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onChangeSubRoute(next);
  };

  /* --------------------------------------------------------------------------
     Screen 16: Pop-up Konfirmasi Administrasi
     -------------------------------------------------------------------------- */
  const renderConfirmationModal = () => (
    <AccessibleDialog
      open={Boolean(submittedModal)}
      onClose={() => setSubmittedModal(null)}
      labelledBy="admin-success-title"
      initialFocusRef={modalCloseBtnRef}
      className="w-full max-w-[380px] lg-glass-elevated rounded-[28px] p-5 sm:p-6 flex flex-col items-center text-center gap-4 lg-sheet-enter relative"
    >
      <TactileButton
        ref={modalCloseBtnRef}
        type="button"
        reduceMotion={reduceMotion}
        onClick={() => setSubmittedModal(null)}
        aria-label="Tutup dialog konfirmasi"
        className="min-w-[44px] min-h-[44px] absolute top-3 right-3 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
      >
        <X className="w-5 h-5" aria-hidden="true" />
      </TactileButton>

      <div className="w-16 h-16 rounded-full bg-[var(--brand-soft)] border border-[var(--brand-primary)]/25 flex items-center justify-center text-[var(--brand-primary)] mt-1">
        <Check className="w-8 h-8 stroke-[2.5]" aria-hidden="true" />
      </div>

      <div className="flex flex-col gap-1.5">
        <h2
          id="admin-success-title"
          className="text-[19px] font-extrabold text-[var(--text-primary)] text-balance"
        >
          Pengajuan berhasil dikirim
        </h2>
        <p className="text-[13.5px] text-[var(--text-secondary)]">
          No. Tiket:{' '}
          <span className="font-bold text-[var(--text-primary)] font-mono-num">
            {submittedModal?.ticket}
          </span>
        </p>
        <p className="text-[12px] font-semibold text-[var(--accent-gold)]">
          Status dapat dipantau melalui Live Tracker
        </p>
      </div>

      <div className="w-full flex flex-col gap-2.5 pt-1">
        <TactileButton
          type="button"
          reduceMotion={reduceMotion}
          onClick={() => {
            if (!submittedModal) return;
            const payload = submittedModal;
            resetFormState('menu');
            onSubmittedAdmin(payload.title, payload.stage, payload.ticket);
          }}
          className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center"
        >
          Live Tracker
        </TactileButton>
        <TactileButton
          type="button"
          reduceMotion={reduceMotion}
          onClick={() => resetFormState('menu')}
          className="w-full min-h-[48px] px-4 lg-glass rounded-2xl text-[14.5px] font-bold text-[var(--text-primary)] flex items-center justify-center"
        >
          Kembali ke Administrasi
        </TactileButton>
      </div>
    </AccessibleDialog>
  );

  /* --------------------------------------------------------------------------
     Screen 13: Form Pengajuan Cuti Kuliah
     -------------------------------------------------------------------------- */
  if (subRoute === 'cuti') {
    const handleCutiFile = (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const check = validateFileSelection(f, 5, ['.pdf']);
      if (!check.valid) {
        setCutiFile(null);
        setInvalidFields((p) => ({ ...p, cutiFile: true }));
        setFormError(check.error ?? 'Berkas PDF tidak valid.');
        e.target.value = '';
        triggerShake();
        return;
      }
      setCutiFile({ name: f.name, size: f.size });
      setInvalidFields((p) => ({ ...p, cutiFile: false }));
      setFormError(null);
    };

    const handleCutiSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const missing: string[] = [];
      const nextInvalid: Record<string, boolean> = {};

      if (cutiReason.trim().length < 20) {
        nextInvalid.cutiReason = true;
        missing.push('Alasan Pengajuan Cuti (minimal 20 karakter)');
      }
      if (!cutiFile) {
        nextInvalid.cutiFile = true;
        missing.push('Surat Persetujuan Orang Tua / Wali (PDF, maks. 5 MB)');
      }

      if (missing.length > 0) {
        setInvalidFields(nextInvalid);
        setFormError(`Lengkapi bagian berikut: ${missing.join(' dan ')}.`);
        if (nextInvalid.cutiReason) cutiReasonRef.current?.focus();
        triggerShake();
        return;
      }

      setInvalidFields({});
      setFormError(null);
      setSubmittedModal({
        title: 'Pengajuan Cuti Kuliah',
        stage: 'Validasi Dosen Wali',
        ticket: generateReferenceCode('ADM'),
      });
    };

    return (
      <main
        ref={scrollRef}
        className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4 relative"
      >
        <div className={`flex flex-col gap-3.5 ${isShaking ? 'lg-shake' : ''}`}>
          <section
            className="lg-glass rounded-[20px] px-4 divide-y divide-[var(--lg-hairline)] lg-enter lg-delay-0"
            aria-label="Identitas dan kelayakan akademik"
          >
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-secondary)] shrink-0">Nama</span>
              <span className="font-bold text-[var(--text-primary)] text-right min-w-0 break-words">{student.name}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-secondary)] shrink-0">NIM</span>
              <span className="font-bold text-[var(--text-primary)] font-mono-num text-right min-w-0">{student.nim}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-secondary)] shrink-0">Program Studi</span>
              <span className="font-bold text-[var(--text-primary)] text-right min-w-0 break-words">{student.programStudi}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-secondary)] shrink-0">Status Akademik Saat Ini</span>
              <span className="font-bold text-[var(--brand-primary)] text-right shrink-0">Mahasiswa Aktif</span>
            </div>
          </section>

          <form id="cuti-form" onSubmit={handleCutiSubmit} noValidate className="lg-glass rounded-[22px] p-4 flex flex-col gap-3.5 lg-enter lg-delay-1">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Periode Cuti <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <div className="lg-glass-recessed rounded-2xl min-h-[48px] px-3.5 flex items-center justify-between gap-2">
                <select
                  name="cutiPeriod"
                  value={cutiPeriod}
                  onChange={(e) => setCutiPeriod(e.target.value)}
                  className="w-full min-h-[48px] bg-transparent border-0 p-0 text-[13.5px] font-medium text-[var(--text-primary)] appearance-none focus:outline-none"
                >
                  <option className="bg-[var(--canvas)]">Semester Genap 2026/2027 (1 Semester)</option>
                  <option className="bg-[var(--canvas)]">Semester Gasal 2027/2028 (1 Semester)</option>
                  <option className="bg-[var(--canvas)]">2 Semester Berturut-turut</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0 pointer-events-none" aria-hidden="true" />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Alasan Pengajuan Cuti <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <textarea
                ref={cutiReasonRef}
                name="cutiReason"
                rows={3}
                value={cutiReason}
                aria-invalid={Boolean(invalidFields.cutiReason)}
                aria-describedby={formError ? 'cuti-form-error' : undefined}
                data-invalid={Boolean(invalidFields.cutiReason)}
                onChange={(e) => {
                  setCutiReason(e.target.value);
                  if (invalidFields.cutiReason) setInvalidFields((p) => ({ ...p, cutiReason: false }));
                  if (formError) setFormError(null);
                }}
                placeholder="Tuliskan alasan pengajuan cuti kuliah (minimal 20 karakter)..."
                className="w-full p-3 lg-glass-recessed rounded-2xl text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none resize-none"
              />
            </label>

            <div className="flex flex-col gap-2">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Surat Persetujuan Orang Tua / Wali (PDF) <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <input
                ref={fileInputRef}
                tabIndex={-1}
                type="file"
                accept=".pdf"
                className="sr-only"
                aria-label="Pilih berkas surat persetujuan wali PDF"
                onChange={handleCutiFile}
              />
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full lg-glass-recessed rounded-2xl border-[1.5px] border-dashed py-4 px-3 flex flex-col items-center justify-center gap-1.5 ${
                  cutiFile
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : invalidFields.cutiFile
                      ? 'border-[var(--danger)] bg-[var(--danger-bg)]'
                      : 'border-[var(--brand-primary)]/35'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-primary)]">
                  {cutiFile ? <FileCheck2 className="w-4 h-4" aria-hidden="true" /> : <Upload className="w-4 h-4" aria-hidden="true" />}
                </div>
                <span className="text-[13.5px] font-bold text-[var(--text-primary)]">
                  Upload Surat Persetujuan
                </span>
                <span className={`text-[12px] break-all ${cutiFile ? 'text-[var(--brand-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}>
                  {cutiFile
                    ? `${cutiFile.name} (${formatFileSize(cutiFile.size)}) · Ketuk untuk ganti`
                    : 'Format PDF, maks. 5 MB'}
                </span>
              </TactileButton>

              {cutiFile && (
                <div className="flex items-center justify-between gap-2 px-3 py-1 rounded-xl lg-glass">
                  <span className="text-[12px] font-medium text-[var(--text-primary)] truncate">
                    {cutiFile.name}
                  </span>
                  <TactileButton
                    type="button"
                    reduceMotion={reduceMotion}
                    onClick={() => {
                      setCutiFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="min-h-[44px] px-2.5 rounded-xl inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--danger)] hover:bg-[var(--danger-bg)] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </TactileButton>
                </div>
              )}
            </div>
          </form>

          {formError && (
            <div
              id="cuti-form-error"
              role="alert"
              className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}
        </div>

        <TactileButton
          type="submit"
          form="cuti-form"
          reduceMotion={reduceMotion}
          className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center"
        >
          Ajukan Cuti Kuliah
        </TactileButton>

        {renderConfirmationModal()}
      </main>
    );
  }

  /* --------------------------------------------------------------------------
     Screen 14: Form Pengajuan Sempro
     -------------------------------------------------------------------------- */
  if (subRoute === 'sempro') {
    const handleSemproFile = (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const check = validateFileSelection(f, 10, ['.pdf']);
      if (!check.valid) {
        setSemproFile(null);
        setInvalidFields((p) => ({ ...p, semproFile: true }));
        setFormError(check.error ?? 'Berkas proposal PDF tidak valid.');
        e.target.value = '';
        triggerShake();
        return;
      }
      setSemproFile({ name: f.name, size: f.size });
      setInvalidFields((p) => ({ ...p, semproFile: false }));
      setFormError(null);
    };

    const handleSemproSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const missing: string[] = [];
      const nextInvalid: Record<string, boolean> = {};

      if (semproTitle.trim().length < 20) {
        nextInvalid.semproTitle = true;
        missing.push('Judul Proposal Skripsi (minimal 20 karakter)');
      }
      if (!semproSupervisor) {
        nextInvalid.semproSupervisor = true;
        missing.push('Dosen Pembimbing');
      }
      if (!semproFile) {
        nextInvalid.semproFile = true;
        missing.push('Berkas Proposal PDF (maks. 10 MB)');
      }

      if (missing.length > 0) {
        setInvalidFields(nextInvalid);
        setFormError(`Lengkapi bagian berikut: ${missing.join(', ')}.`);
        if (nextInvalid.semproTitle) {
          semproTitleRef.current?.focus();
        } else if (nextInvalid.semproSupervisor) {
          semproSupervisorRef.current?.focus();
        }
        triggerShake();
        return;
      }

      setInvalidFields({});
      setFormError(null);
      setSubmittedModal({
        title: 'Pengajuan Sempro',
        stage: 'Validasi Dosen Pembimbing',
        ticket: generateReferenceCode('ADM'),
      });
    };

    return (
      <main
        ref={scrollRef}
        className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4 relative"
      >
        <div className={`flex flex-col gap-3.5 ${isShaking ? 'lg-shake' : ''}`}>
          <section
            className="lg-glass rounded-[20px] px-4 divide-y divide-[var(--lg-hairline)] lg-enter lg-delay-0"
            aria-label="Identitas mahasiswa"
          >
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-secondary)] shrink-0">Nama</span>
              <span className="font-bold text-[var(--text-primary)] text-right min-w-0 break-words">{student.name}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-secondary)] shrink-0">NIM</span>
              <span className="font-bold text-[var(--text-primary)] font-mono-num text-right min-w-0">{student.nim}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-secondary)] shrink-0">Prodi</span>
              <span className="font-bold text-[var(--text-primary)] text-right min-w-0 break-words">{student.programStudi}</span>
            </div>
          </section>

          <form id="sempro-form" onSubmit={handleSemproSubmit} noValidate className="lg-glass rounded-[22px] p-4 flex flex-col gap-3.5 lg-enter lg-delay-1">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Judul Proposal Skripsi <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <textarea
                ref={semproTitleRef}
                name="semproTitle"
                rows={3}
                value={semproTitle}
                aria-invalid={Boolean(invalidFields.semproTitle)}
                aria-describedby={formError ? 'sempro-form-error' : undefined}
                data-invalid={Boolean(invalidFields.semproTitle)}
                onChange={(e) => {
                  setSemproTitle(e.target.value);
                  if (invalidFields.semproTitle) setInvalidFields((p) => ({ ...p, semproTitle: false }));
                  if (formError) setFormError(null);
                }}
                placeholder="Masukkan judul proposal penelitian (minimal 20 karakter)..."
                className="w-full p-3 lg-glass-recessed rounded-2xl text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none resize-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Dosen Pembimbing <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <div
                className="lg-glass-recessed rounded-2xl min-h-[48px] px-3.5 flex items-center justify-between gap-2"
                data-invalid={Boolean(invalidFields.semproSupervisor)}
              >
                <select
                  ref={semproSupervisorRef}
                  name="semproSupervisor"
                  value={semproSupervisor}
                  aria-invalid={Boolean(invalidFields.semproSupervisor)}
                  aria-describedby={formError ? 'sempro-form-error' : undefined}
                  onChange={(e) => {
                    setSemproSupervisor(e.target.value);
                    if (invalidFields.semproSupervisor) {
                      setInvalidFields((p) => ({ ...p, semproSupervisor: false }));
                    }
                    if (formError) setFormError(null);
                  }}
                  className="w-full min-h-[48px] bg-transparent border-0 p-0 text-[13.5px] font-medium text-[var(--text-primary)] appearance-none focus:outline-none"
                >
                  <option value="" className="bg-[var(--canvas)]">Pilih dosen pembimbing</option>
                  <option className="bg-[var(--canvas)]">Dr. Ahmad Fauzi, M.Kom.</option>
                  <option className="bg-[var(--canvas)]">Siti Aminah, M.T.</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0 pointer-events-none" aria-hidden="true" />
              </div>
            </label>

            <div className="flex flex-col gap-2">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Unggah Berkas Proposal (PDF) <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <input
                ref={fileInputRef}
                tabIndex={-1}
                type="file"
                accept=".pdf"
                className="sr-only"
                aria-label="Pilih berkas proposal PDF"
                onChange={handleSemproFile}
              />
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full lg-glass-recessed rounded-2xl border-[1.5px] border-dashed py-4 px-3 flex flex-col items-center justify-center gap-1.5 ${
                  semproFile
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : invalidFields.semproFile
                      ? 'border-[var(--danger)] bg-[var(--danger-bg)]'
                      : 'border-[var(--brand-primary)]/35'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-primary)]">
                  {semproFile ? <FileCheck2 className="w-4 h-4" aria-hidden="true" /> : <Upload className="w-4 h-4" aria-hidden="true" />}
                </div>
                <span className="text-[13.5px] font-bold text-[var(--text-primary)]">
                  Upload Proposal
                </span>
                <span className={`text-[12px] break-all ${semproFile ? 'text-[var(--brand-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}>
                  {semproFile
                    ? `${semproFile.name} (${formatFileSize(semproFile.size)}) · Ketuk untuk ganti`
                    : 'Maks. 10 MB (Format PDF)'}
                </span>
              </TactileButton>

              {semproFile && (
                <div className="flex items-center justify-between gap-2 px-3 py-1 rounded-xl lg-glass">
                  <span className="text-[12px] font-medium text-[var(--text-primary)] truncate">
                    {semproFile.name}
                  </span>
                  <TactileButton
                    type="button"
                    reduceMotion={reduceMotion}
                    onClick={() => {
                      setSemproFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="min-h-[44px] px-2.5 rounded-xl inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--danger)] hover:bg-[var(--danger-bg)] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </TactileButton>
                </div>
              )}
            </div>
          </form>

          {formError && (
            <div
              id="sempro-form-error"
              role="alert"
              className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}
        </div>

        <TactileButton
          type="submit"
          form="sempro-form"
          reduceMotion={reduceMotion}
          className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center"
        >
          Ajukan Sempro
        </TactileButton>

        {renderConfirmationModal()}
      </main>
    );
  }

  /* --------------------------------------------------------------------------
     Screen 15: Form Pengajuan Keringanan UKT
     -------------------------------------------------------------------------- */
  if (subRoute === 'ukt') {
    const handleUktFile = (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const check = validateFileSelection(f, 5, ['.pdf']);
      if (!check.valid) {
        setUktFile(null);
        setInvalidFields((p) => ({ ...p, uktFile: true }));
        setFormError(check.error ?? 'Berkas pendukung PDF tidak valid.');
        e.target.value = '';
        triggerShake();
        return;
      }
      setUktFile({ name: f.name, size: f.size });
      setInvalidFields((p) => ({ ...p, uktFile: false }));
      setFormError(null);
    };

    const handleUktSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const missing: string[] = [];
      const nextInvalid: Record<string, boolean> = {};

      if (uktReason.trim().length < 20) {
        nextInvalid.uktReason = true;
        missing.push('Alasan Pengajuan (minimal 20 karakter)');
      }
      if (!uktFile) {
        nextInvalid.uktFile = true;
        missing.push('Dokumen Pendukung SKTM / Slip Gaji (PDF, maks. 5 MB)');
      }

      if (missing.length > 0) {
        setInvalidFields(nextInvalid);
        setFormError(`Lengkapi bagian berikut: ${missing.join(' dan ')}.`);
        if (nextInvalid.uktReason) uktReasonRef.current?.focus();
        triggerShake();
        return;
      }

      setInvalidFields({});
      setFormError(null);
      setSubmittedModal({
        title: 'Keringanan UKT',
        stage: 'Pemeriksaan Berkas SKTM',
        ticket: generateReferenceCode('ADM'),
      });
    };

    return (
      <main
        ref={scrollRef}
        className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4 relative"
      >
        <div className={`flex flex-col gap-3.5 ${isShaking ? 'lg-shake' : ''}`}>
          <section
            className="lg-glass rounded-[20px] px-4 divide-y divide-[var(--lg-hairline)] lg-enter lg-delay-0"
            aria-label="Ringkasan data mahasiswa dan UKT"
          >
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-secondary)] shrink-0">Nama</span>
              <span className="font-bold text-[var(--text-primary)] text-right min-w-0 break-words">{student.name}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-secondary)] shrink-0">NIM</span>
              <span className="font-bold text-[var(--text-primary)] font-mono-num text-right min-w-0">{student.nim}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-secondary)] shrink-0">Golongan UKT Saat Ini</span>
              <span className="font-bold text-[var(--brand-primary)] text-right shrink-0">UKT Golongan IV</span>
            </div>
          </section>

          <form id="ukt-form" onSubmit={handleUktSubmit} noValidate className="lg-glass rounded-[22px] p-4 flex flex-col gap-3.5 lg-enter lg-delay-1">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Kategori Keringanan <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <div className="lg-glass-recessed rounded-2xl min-h-[48px] px-3.5 flex items-center justify-between gap-2">
                <select
                  name="uktCategory"
                  value={uktCategory}
                  onChange={(e) => setUktCategory(e.target.value)}
                  className="w-full min-h-[48px] bg-transparent border-0 p-0 text-[13.5px] font-medium text-[var(--text-primary)] appearance-none focus:outline-none"
                >
                  <option className="bg-[var(--canvas)]">Penurunan Golongan UKT</option>
                  <option className="bg-[var(--canvas)]">Pembebasan UKT Sementara</option>
                  <option className="bg-[var(--canvas)]">Cicilan Pembayaran UKT</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0 pointer-events-none" aria-hidden="true" />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Alasan Pengajuan <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <textarea
                ref={uktReasonRef}
                name="uktReason"
                rows={3}
                value={uktReason}
                aria-invalid={Boolean(invalidFields.uktReason)}
                aria-describedby={formError ? 'ukt-form-error' : undefined}
                data-invalid={Boolean(invalidFields.uktReason)}
                onChange={(e) => {
                  setUktReason(e.target.value);
                  if (invalidFields.uktReason) setInvalidFields((p) => ({ ...p, uktReason: false }));
                  if (formError) setFormError(null);
                }}
                placeholder="Jelaskan kondisi ekonomi atau alasan pengajuan keringanan UKT (minimal 20 karakter)..."
                className="w-full p-3 lg-glass-recessed rounded-2xl text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none resize-none"
              />
            </label>

            <div className="flex flex-col gap-2">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Dokumen Pendukung (Slip Gaji / SKTM) <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <input
                ref={fileInputRef}
                tabIndex={-1}
                type="file"
                accept=".pdf"
                className="sr-only"
                aria-label="Pilih dokumen pendukung SKTM atau Slip Gaji PDF"
                onChange={handleUktFile}
              />
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full lg-glass-recessed rounded-2xl border-[1.5px] border-dashed py-4 px-3 flex flex-col items-center justify-center gap-1.5 ${
                  uktFile
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : invalidFields.uktFile
                      ? 'border-[var(--danger)] bg-[var(--danger-bg)]'
                      : 'border-[var(--brand-primary)]/35'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-primary)]">
                  {uktFile ? <FileCheck2 className="w-4 h-4" aria-hidden="true" /> : <Upload className="w-4 h-4" aria-hidden="true" />}
                </div>
                <span className="text-[13.5px] font-bold text-[var(--text-primary)]">
                  Upload Dokumen Pendukung
                </span>
                <span className={`text-[12px] break-all ${uktFile ? 'text-[var(--brand-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}>
                  {uktFile
                    ? `${uktFile.name} (${formatFileSize(uktFile.size)}) · Ketuk untuk ganti`
                    : 'Slip Gaji / SKTM (Format PDF, maks. 5 MB)'}
                </span>
              </TactileButton>

              {uktFile && (
                <div className="flex items-center justify-between gap-2 px-3 py-1 rounded-xl lg-glass">
                  <span className="text-[12px] font-medium text-[var(--text-primary)] truncate">
                    {uktFile.name}
                  </span>
                  <TactileButton
                    type="button"
                    reduceMotion={reduceMotion}
                    onClick={() => {
                      setUktFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="min-h-[44px] px-2.5 rounded-xl inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--danger)] hover:bg-[var(--danger-bg)] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </TactileButton>
                </div>
              )}
            </div>
          </form>

          {formError && (
            <div
              id="ukt-form-error"
              role="alert"
              className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}
        </div>

        <TactileButton
          type="submit"
          form="ukt-form"
          reduceMotion={reduceMotion}
          className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center"
        >
          Kirim Pengajuan
        </TactileButton>

        {renderConfirmationModal()}
      </main>
    );
  }

  /* --------------------------------------------------------------------------
     Screen 12: Administrasi Akademik Menu
     -------------------------------------------------------------------------- */
  const services = [
    {
      id: 'cuti' as const,
      title: 'Pengajuan Cuti Kuliah',
      subtitle: 'Penundaan masa studi resmi 1–2 semester',
      icon: <Calendar className="w-5 h-5" aria-hidden="true" />,
      gold: false,
    },
    {
      id: 'sempro' as const,
      title: 'Pengajuan Sempro',
      subtitle: 'Pendaftaran seminar proposal tugas akhir',
      icon: <BookOpen className="w-5 h-5" aria-hidden="true" />,
      gold: false,
    },
    {
      id: 'ukt' as const,
      title: 'Pengajuan Keringanan UKT',
      subtitle: 'Penurunan golongan, pembebasan, atau cicilan',
      icon: <CreditCard className="w-5 h-5" aria-hidden="true" />,
      gold: true,
    },
  ];

  return (
    <main
      ref={scrollRef}
      className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col gap-3.5"
    >
      <p className="text-[13.5px] text-[var(--text-secondary)] lg-enter lg-delay-0">
        Pilih layanan administrasi akademik yang ingin diajukan
      </p>

      <div className="flex flex-col gap-3">
        {services.map((srv, idx) => (
          <TactileButton
            key={srv.id}
            type="button"
            reduceMotion={reduceMotion}
            onClick={() => resetFormState(srv.id)}
            className={`w-full text-left lg-glass rounded-[22px] p-4 flex items-center justify-between gap-3 lg-enter lg-delay-${
              idx + 1
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${
                  srv.gold
                    ? 'bg-[var(--accent-gold-soft)] border-[var(--accent-gold)]/25 text-[var(--accent-gold)]'
                    : 'bg-[var(--brand-soft)] border-[var(--brand-primary)]/20 text-[var(--brand-primary)]'
                }`}
              >
                {srv.icon}
              </div>
              <div className="min-w-0">
                <div className="text-[14.5px] font-bold text-[var(--text-primary)] truncate">
                  {srv.title}
                </div>
                <div className="text-[12px] text-[var(--text-secondary)] truncate">{srv.subtitle}</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" aria-hidden="true" />
          </TactileButton>
        ))}
      </div>
    </main>
  );
}
