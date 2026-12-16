import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  FileCheck2,
  FileText,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  formatFileSize,
  generateReferenceCode,
  SEMESTER_DATA,
  type TranscriptPayload,
  validateFileSelection,
} from '../utils/siaHelpers';
import { AccessibleDialog } from './AccessibleDialog';
import { IosActivityIndicator } from './Icons';
import type { AuthenticatedStudent } from './LoginScreen';
import { TactileButton } from './TactileButton';

export type { TranscriptPayload };

export type SiaRoute =
  | 'dashboard'
  | 'surat'
  | 'transkrip'
  | 'transkrip-preview'
  | 'administrasi'
  | 'tracker'
  | 'surat-qr'
  | 'notifikasi'
  | 'setting';

const LETTER_REQUIREMENTS: Record<string, string[]> = {
  'Surat Aktif Mahasiswa': [
    'KTM',
    'Pas foto',
    'Bukti pembayaran UKT berjalan',
    'Surat keterangan studi aktif',
  ],
  'Surat Keterangan Lulus': [
    'KTM',
    'Berita acara yudisium fakultas',
    'Bebas pustaka perpustakaan UIN',
    'Bukti unggah mandiri tugas akhir',
  ],
  'Surat Izin Penelitian': [
    'KTM',
    'Proposal penelitian disetujui DPL',
    'Surat pengantar program studi',
  ],
  'Surat Pengantar Magang': [
    'KTM',
    'Transkrip nilai sementara',
    'Surat balasan / profil instansi tujuan',
  ],
};

/* ============================================================================
   1. PENGAJUAN SURAT (Screens 3, 4, 5)
   ============================================================================ */

interface PengajuanSuratScreenProps {
  student: AuthenticatedStudent;
  reduceMotion: boolean;
  onGoToTracker: (submittedLetterType: string, domisili: string, refCode: string) => void;
  onBackToDashboard: () => void;
}

type AutofillFieldKey = 'nama' | 'ttl' | 'domisili' | 'nim' | 'prodi';

export function PengajuanSuratScreen({
  student,
  reduceMotion,
  onGoToTracker,
  onBackToDashboard,
}: PengajuanSuratScreenProps) {
  const [step, setStep] = useState<'form' | 'autofill' | 'success'>('form');
  const [letterType, setLetterType] = useState<string>('Surat Aktif Mahasiswa');
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: number } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const successCloseBtnRef = useRef<HTMLButtonElement | null>(null);

  // Screen 4 Auto-fill form state
  const [nama, setNama] = useState(student.name);
  const [ttl, setTtl] = useState('');
  const [domisili, setDomisili] = useState('Nologaten');
  const [nim, setNim] = useState(student.nim);
  const [prodi, setProdi] = useState(student.programStudi);
  const [autofillError, setAutofillError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<AutofillFieldKey, boolean>>>({});
  const [isShaking, setIsShaking] = useState(false);
  const [generatedRefCode, setGeneratedRefCode] = useState<string>(() =>
    generateReferenceCode('SIA'),
  );

  const namaRef = useRef<HTMLInputElement | null>(null);
  const ttlRef = useRef<HTMLInputElement | null>(null);
  const domisiliRef = useRef<HTMLInputElement | null>(null);
  const nimRef = useRef<HTMLInputElement | null>(null);
  const prodiRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [step]);

  const requirements =
    LETTER_REQUIREMENTS[letterType] ?? LETTER_REQUIREMENTS['Surat Aktif Mahasiswa'];

  const triggerShake = () => {
    if (reduceMotion) return;
    setIsShaking(false);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 450);
    });
  };

  const handleLetterTypeChange = (nextType: string) => {
    setLetterType(nextType);
    setUploadedFile(null);
    setFormError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadBoxClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateFileSelection(file, 5, ['.pdf', '.jpg', '.jpeg', '.png']);
    if (!validation.valid) {
      setUploadedFile(null);
      setFormError(validation.error ?? 'Berkas tidak valid.');
      e.target.value = '';
      triggerShake();
      return;
    }

    setUploadedFile({ name: file.name, size: file.size });
    setFormError(null);
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setFormError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleContinueToAutofill = () => {
    if (!uploadedFile) {
      setFormError('Unggah berkas persyaratan terlebih dahulu (PDF, JPG, atau PNG, maks. 5 MB).');
      triggerShake();
      return;
    }
    setFormError(null);
    setStep('autofill');
  };

  const handleSubmitAutofill = (e: React.FormEvent) => {
    e.preventDefault();
    const missingLabels: string[] = [];
    const nextErrors: Partial<Record<AutofillFieldKey, boolean>> = {};
    let firstInvalidRef: React.RefObject<HTMLInputElement | null> | null = null;

    if (!nama.trim()) {
      nextErrors.nama = true;
      missingLabels.push('Nama');
      firstInvalidRef ??= namaRef;
    }

    const cleanTtl = ttl.trim();
    if (!cleanTtl || cleanTtl.length < 6 || !/[a-zA-Z]/.test(cleanTtl) || !/\d/.test(cleanTtl)) {
      nextErrors.ttl = true;
      missingLabels.push('TTL (contoh: Yogyakarta, 14 Mei 2006)');
      firstInvalidRef ??= ttlRef;
    }

    if (!domisili.trim()) {
      nextErrors.domisili = true;
      missingLabels.push('Domisili');
      firstInvalidRef ??= domisiliRef;
    }

    if (!/^\d{11}$/.test(nim.trim())) {
      nextErrors.nim = true;
      missingLabels.push('NIM (harus tepat 11 digit angka)');
      firstInvalidRef ??= nimRef;
    }

    if (!prodi.trim()) {
      nextErrors.prodi = true;
      missingLabels.push('Prodi');
      firstInvalidRef ??= prodiRef;
    }

    if (missingLabels.length > 0) {
      setFieldErrors(nextErrors);
      setAutofillError(`Periksa kembali kolom berikut: ${missingLabels.join(', ')}.`);
      firstInvalidRef?.current?.focus();
      triggerShake();
      return;
    }

    setFieldErrors({});
    setAutofillError(null);
    setGeneratedRefCode(generateReferenceCode('SIA'));
    setStep('success');
  };

  if (step === 'autofill' || step === 'success') {
    return (
      <div className="flex-1 flex flex-col justify-between min-h-0 relative">
        <main
          ref={mainScrollRef}
          className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4"
        >
          <div className="flex flex-col gap-3.5">
            {/* Student Profile Strip */}
            <div className="lg-glass rounded-[20px] p-4 flex items-center gap-3.5 lg-enter lg-delay-0">
              <div className="w-12 h-12 rounded-2xl bg-[var(--brand-soft)] border border-[var(--brand-primary)]/20 flex items-center justify-center text-[var(--brand-primary)] shrink-0">
                <User className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[15.5px] font-bold text-[var(--text-primary)]">
                  Data Terdeteksi Otomatis
                </h2>
                <p className="text-[12px] text-[var(--text-secondary)]">
                  Jenis: <span className="font-semibold text-[var(--brand-primary)]">{letterType}</span>
                </p>
              </div>
            </div>

            {/* Auto-Fill Form */}
            <form
              id="autofill-surat-form"
              onSubmit={handleSubmitAutofill}
              className={`lg-glass rounded-[22px] p-4 flex flex-col gap-3 lg-enter lg-delay-1 ${
                isShaking ? 'lg-shake' : ''
              }`}
              noValidate
            >
              <label className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-14 sm:w-16 shrink-0 text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  Nama
                </span>
                <input
                  ref={namaRef}
                  name="nama"
                  type="text"
                  autoComplete="name"
                  value={nama}
                  aria-invalid={Boolean(fieldErrors.nama)}
                  aria-describedby={autofillError ? 'autofill-error' : undefined}
                  onChange={(e) => {
                    setNama(e.target.value);
                    if (fieldErrors.nama) setFieldErrors((p) => ({ ...p, nama: false }));
                    if (autofillError) setAutofillError(null);
                  }}
                  className="flex-1 min-w-0 min-h-[48px] px-3 lg-glass-recessed rounded-xl text-[14px] font-medium text-[var(--text-primary)] focus:outline-none"
                  data-invalid={Boolean(fieldErrors.nama)}
                />
                <span className="text-[13px] font-bold text-[var(--accent-gold)]">*</span>
              </label>

              <label className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-14 sm:w-16 shrink-0 text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  TTL
                </span>
                <input
                  ref={ttlRef}
                  name="ttl"
                  type="text"
                  autoComplete="bday"
                  placeholder="Yogyakarta, 14 Mei 2006"
                  value={ttl}
                  aria-invalid={Boolean(fieldErrors.ttl)}
                  aria-describedby={autofillError ? 'autofill-error' : undefined}
                  onChange={(e) => {
                    setTtl(e.target.value);
                    if (fieldErrors.ttl) setFieldErrors((p) => ({ ...p, ttl: false }));
                    if (autofillError) setAutofillError(null);
                  }}
                  className="flex-1 min-w-0 min-h-[48px] px-3 lg-glass-recessed rounded-xl text-[14px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
                  data-invalid={Boolean(fieldErrors.ttl)}
                />
                <span className="text-[13px] font-bold text-[var(--accent-gold)]">*</span>
              </label>

              <label className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-14 sm:w-16 shrink-0 text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  Domisili
                </span>
                <input
                  ref={domisiliRef}
                  name="domisili"
                  type="text"
                  autoComplete="address-level2"
                  value={domisili}
                  aria-invalid={Boolean(fieldErrors.domisili)}
                  aria-describedby={autofillError ? 'autofill-error' : undefined}
                  onChange={(e) => {
                    setDomisili(e.target.value);
                    if (fieldErrors.domisili) setFieldErrors((p) => ({ ...p, domisili: false }));
                    if (autofillError) setAutofillError(null);
                  }}
                  className="flex-1 min-w-0 min-h-[48px] px-3 lg-glass-recessed rounded-xl text-[14px] font-medium text-[var(--text-primary)] focus:outline-none"
                  data-invalid={Boolean(fieldErrors.domisili)}
                />
                <span className="text-[13px] font-bold text-[var(--accent-gold)]">*</span>
              </label>

              <label className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-14 sm:w-16 shrink-0 text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  NIM
                </span>
                <input
                  ref={nimRef}
                  name="nim"
                  type="text"
                  inputMode="numeric"
                  maxLength={11}
                  autoComplete="username"
                  value={nim}
                  aria-invalid={Boolean(fieldErrors.nim)}
                  aria-describedby={autofillError ? 'autofill-error' : undefined}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 11);
                    setNim(digitsOnly);
                    if (fieldErrors.nim) setFieldErrors((p) => ({ ...p, nim: false }));
                    if (autofillError) setAutofillError(null);
                  }}
                  className="flex-1 min-w-0 min-h-[48px] px-3 lg-glass-recessed rounded-xl text-[14px] font-medium text-[var(--text-primary)] font-mono-num focus:outline-none"
                  data-invalid={Boolean(fieldErrors.nim)}
                />
                <span className="text-[13px] font-bold text-[var(--accent-gold)]">*</span>
              </label>

              <label className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-14 sm:w-16 shrink-0 text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  Prodi
                </span>
                <input
                  ref={prodiRef}
                  name="prodi"
                  type="text"
                  autoComplete="organization-title"
                  value={prodi}
                  aria-invalid={Boolean(fieldErrors.prodi)}
                  aria-describedby={autofillError ? 'autofill-error' : undefined}
                  onChange={(e) => {
                    setProdi(e.target.value);
                    if (fieldErrors.prodi) setFieldErrors((p) => ({ ...p, prodi: false }));
                    if (autofillError) setAutofillError(null);
                  }}
                  className="flex-1 min-w-0 min-h-[48px] px-3 lg-glass-recessed rounded-xl text-[14px] font-medium text-[var(--text-primary)] focus:outline-none"
                  data-invalid={Boolean(fieldErrors.prodi)}
                />
                <span className="text-[13px] font-bold text-[var(--accent-gold)]">*</span>
              </label>
            </form>

            {autofillError ? (
              <div
                id="autofill-error"
                role="alert"
                className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{autofillError}</span>
                </span>
                {!ttl.trim() && (
                  <TactileButton
                    type="button"
                    reduceMotion={reduceMotion}
                    onClick={() => {
                      setTtl('Yogyakarta, 14 Mei 2006');
                      setFieldErrors((p) => ({ ...p, ttl: false }));
                      setAutofillError(null);
                    }}
                    className="min-h-[44px] px-2.5 rounded-xl text-[12px] font-bold underline shrink-0"
                  >
                    Isi TTL Demo
                  </TactileButton>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 px-1">
                <p className="text-[12px] font-medium text-[var(--accent-gold)]">
                  {!ttl.trim()
                    ? '* masih ada data yang belum diisi'
                    : '* pastikan seluruh data sesuai KTP & KTM'}
                </p>
                {!ttl.trim() && (
                  <TactileButton
                    type="button"
                    reduceMotion={reduceMotion}
                    onClick={() => setTtl('Yogyakarta, 14 Mei 2006')}
                    className="min-h-[44px] px-2.5 -mr-1 rounded-xl text-[12px] font-semibold text-[var(--brand-primary)] hover:underline shrink-0"
                  >
                    Isi TTL Demo
                  </TactileButton>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2.5 pt-1">
            <TactileButton
              type="button"
              reduceMotion={reduceMotion}
              onClick={() => setStep('form')}
              className="min-h-[48px] px-4 lg-glass rounded-2xl text-[14px] font-bold text-[var(--text-primary)]"
            >
              Ubah Berkas
            </TactileButton>
            <TactileButton
              type="submit"
              form="autofill-surat-form"
              reduceMotion={reduceMotion}
              className="flex-1 min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center"
            >
              Konfirmasi
            </TactileButton>
          </div>
        </main>

        {/* Screen 5: Pop-up Selesai */}
        <AccessibleDialog
          open={step === 'success'}
          onClose={() => setStep('autofill')}
          labelledBy="surat-success-title"
          initialFocusRef={successCloseBtnRef}
          className="w-full max-w-[380px] lg-glass-elevated rounded-[28px] p-5 sm:p-6 flex flex-col items-center text-center gap-4 lg-sheet-enter relative"
        >
          <TactileButton
            ref={successCloseBtnRef}
            type="button"
            reduceMotion={reduceMotion}
            onClick={() => setStep('autofill')}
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
              id="surat-success-title"
              className="text-[19px] font-extrabold text-[var(--text-primary)] text-balance"
            >
              Surat telah berhasil diajukan
            </h2>
            <p className="text-[13.5px] text-[var(--text-secondary)]">
              No. Ref:{' '}
              <span className="font-bold text-[var(--text-primary)] font-mono-num">
                {generatedRefCode}
              </span>
            </p>
            <p className="text-[12px] font-semibold text-[var(--accent-gold)]">
              Estimasi verifikasi TU: 1–2 hari kerja
            </p>
          </div>

          <div className="w-full flex flex-col gap-2.5 pt-1">
            <TactileButton
              type="button"
              reduceMotion={reduceMotion}
              onClick={() => onGoToTracker(letterType, domisili, generatedRefCode)}
              className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center"
            >
              Live Tracker
            </TactileButton>
            <TactileButton
              type="button"
              reduceMotion={reduceMotion}
              onClick={onBackToDashboard}
              className="w-full min-h-[48px] px-4 lg-glass rounded-2xl text-[14.5px] font-bold text-[var(--text-primary)] flex items-center justify-center"
            >
              Kembali ke Menu
            </TactileButton>
          </div>
        </AccessibleDialog>
      </div>
    );
  }

  return (
    <main
      ref={mainScrollRef}
      className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4"
    >
      <div className={`flex flex-col gap-4 ${isShaking ? 'lg-shake' : ''}`}>
        {/* 1. Jenis Surat Dropdown */}
        <div className="lg-enter lg-delay-0">
          <label
            htmlFor="jenis-surat-select"
            className="block text-[12.5px] font-semibold text-[var(--text-secondary)] mb-1.5 px-0.5"
          >
            Jenis Surat Akademik
          </label>
          <div className="lg-glass rounded-2xl px-4 min-h-[48px] flex items-center justify-between gap-3">
            <FileText className="w-[18px] h-[18px] text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
            <select
              id="jenis-surat-select"
              name="letterType"
              value={letterType}
              onChange={(e) => handleLetterTypeChange(e.target.value)}
              className="w-full min-h-[48px] bg-transparent border-0 p-0 text-[14.5px] font-semibold text-[var(--text-primary)] appearance-none focus:outline-none"
            >
              {Object.keys(LETTER_REQUIREMENTS).map((type) => (
                <option key={type} value={type} className="bg-[var(--canvas)] text-[var(--text-primary)]">
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0 pointer-events-none" aria-hidden="true" />
          </div>
        </div>

        {/* 2. Persyaratan List */}
        <section className="lg-glass rounded-[20px] p-4 flex flex-col gap-3 lg-enter lg-delay-1">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-[var(--text-primary)]">Persyaratan</h2>
            <span className="text-[12px] font-semibold text-[var(--brand-primary)] font-mono-num">
              {requirements.length} Berkas
            </span>
          </div>
          <ol className="flex flex-col gap-2">
            {requirements.map((item, idx) => (
              <li key={item} className="flex items-center gap-2.5 text-[13.5px] text-[var(--text-primary)]">
                <span className="w-5 h-5 rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)] text-[11px] font-bold flex items-center justify-center shrink-0 font-mono-num">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* 3. Interactive Upload Persyaratan Dropzone */}
        <div className="flex flex-col gap-2 lg-enter lg-delay-2">
          <input
            ref={fileInputRef}
            tabIndex={-1}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Pilih file berkas persyaratan"
          />
          <TactileButton
            type="button"
            reduceMotion={reduceMotion}
            onClick={handleUploadBoxClick}
            className={`w-full lg-glass-recessed rounded-[20px] border-[1.5px] border-dashed p-5 flex flex-col items-center justify-center gap-2 text-center ${
              uploadedFile
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                : 'border-[var(--brand-primary)]/35'
            }`}
          >
            <div className="w-11 h-11 rounded-2xl bg-[var(--brand-soft)] border border-[var(--brand-primary)]/20 flex items-center justify-center text-[var(--brand-primary)]">
              {uploadedFile ? (
                <FileCheck2 className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Upload className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <span className="text-[15px] font-bold text-[var(--text-primary)]">
              {uploadedFile ? 'Berkas Terlampir' : 'Upload Persyaratan'}
            </span>
            <span
              className={`text-[12.5px] break-all ${
                uploadedFile
                  ? 'text-[var(--brand-primary)] font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {uploadedFile
                ? `${uploadedFile.name} (${formatFileSize(uploadedFile.size)}) · Ketuk untuk ganti`
                : 'Ketuk untuk memilih berkas (PDF, JPG, PNG · maks. 5 MB)'}
            </span>
          </TactileButton>

          {uploadedFile && (
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl lg-glass">
              <span className="text-[12.5px] font-medium text-[var(--text-primary)] truncate">
                {uploadedFile.name}
              </span>
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={handleRemoveFile}
                aria-label={`Hapus berkas ${uploadedFile.name}`}
                className="min-h-[44px] px-3 rounded-xl inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--danger)] hover:bg-[var(--danger-bg)] shrink-0"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Hapus</span>
              </TactileButton>
            </div>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <TactileButton
        type="button"
        reduceMotion={reduceMotion}
        onClick={handleContinueToAutofill}
        className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center lg-enter lg-delay-3"
      >
        Konfirmasi
      </TactileButton>
    </main>
  );
}

/* ============================================================================
   2. TRANSKRIP NILAI (Screen 10 -> routes to Screen 11 PratinjauTranskripScreen)
   ============================================================================ */

export function TranskripScreen({
  reduceMotion,
  onOpenPdfPreview,
}: {
  reduceMotion: boolean;
  onOpenPdfPreview: (payload: TranscriptPayload) => void;
}) {
  const [semester, setSemester] = useState<'sem1' | 'all'>('sem1');
  const data = SEMESTER_DATA[semester];

  return (
    <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4 relative">
      <div className="flex flex-col gap-3.5">
        <div className="lg-glass rounded-2xl min-h-[48px] px-4 flex items-center justify-between lg-enter lg-delay-0">
          <select
            aria-label="Pilih semester transkrip"
            name="semesterTranskrip"
            value={semester}
            onChange={(e) => setSemester(e.target.value as 'sem1' | 'all')}
            className="w-full min-h-[48px] bg-transparent border-0 p-0 text-[14.5px] font-semibold text-[var(--text-primary)] appearance-none focus:outline-none"
          >
            <option value="sem1" className="bg-[var(--canvas)] text-[var(--text-primary)]">
              Semester 1
            </option>
            <option value="all" className="bg-[var(--canvas)] text-[var(--text-primary)]">
              Semua Semester (1–8)
            </option>
          </select>
          <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0 pointer-events-none" aria-hidden="true" />
        </div>

        <section className="lg-glass rounded-[22px] p-4 flex flex-col gap-3 lg-enter lg-delay-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[var(--brand-soft)] border border-[var(--brand-primary)]/15 p-3 flex flex-col gap-0.5">
              <span className="text-[12px] font-medium text-[var(--text-secondary)]">Rata-rata IPK</span>
              <span className="text-[22px] font-extrabold text-[var(--brand-primary)] font-mono-num">
                {data.ipk}
              </span>
            </div>
            <div className="rounded-2xl lg-glass-recessed p-3 flex flex-col gap-0.5">
              <span className="text-[12px] font-medium text-[var(--text-secondary)]">Total SKS</span>
              <span className="text-[22px] font-extrabold text-[var(--text-primary)] font-mono-num">
                {data.totalSks}
              </span>
            </div>
          </div>

          <div className="flex flex-col">
            <div className="grid grid-cols-[1fr_42px_42px] items-center pb-2 border-b border-[var(--lg-hairline)] text-[12px] font-bold text-[var(--text-secondary)]">
              <span>Daftar Matkul</span>
              <span className="text-center">SKS</span>
              <span className="text-right">Nilai</span>
            </div>
            <div className="divide-y divide-[var(--lg-hairline)]">
              {data.courses.map(([name, sks, grade]) => (
                <div key={name} className="grid grid-cols-[1fr_42px_42px] items-center py-2.5 text-[13px]">
                  <span className="text-[var(--text-primary)] pr-2">{name}</span>
                  <span className="text-[var(--text-secondary)] text-center font-mono-num">{sks}</span>
                  <span
                    className={`font-bold text-right ${
                      grade === 'A' ? 'text-[var(--brand-primary)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {grade}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <TactileButton
        type="button"
        reduceMotion={reduceMotion}
        onClick={() => onOpenPdfPreview(data)}
        className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center lg-enter lg-delay-2"
      >
        Pratinjau &amp; Unduh Transkrip
      </TactileButton>
    </main>
  );
}

/* ============================================================================
   3. LIVE TRACKER TERPADU (Screen 6 Diproses & Screen 8 Selesai)
   ============================================================================ */

export interface TrackerItem {
  id: string;
  category: string;
  title: string;
  stage: string;
  completed: boolean;
  domisili?: string;
  refCode?: string;
}

export function LiveTrackerScreen({
  items,
  selectedId,
  onSelectId,
  onOpenSuratQr,
  onPreviewNotification,
  reduceMotion,
}: {
  items: TrackerItem[];
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  onOpenSuratQr: (item: TrackerItem) => void;
  onPreviewNotification: (itemId: string) => void;
  reduceMotion: boolean;
}) {
  const scrollRef = useRef<HTMLElement | null>(null);
  const selectedItem = items.find((it) => it.id === selectedId) ?? null;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [selectedId]);

  if (selectedItem) {
    const steps: Array<{
      label: string;
      time: string;
      status: 'done' | 'active' | 'pending';
    }> = selectedItem.completed
      ? [
          { label: 'Masuk ke sistem (selesai)', time: '09:42 WIB', status: 'done' },
          { label: 'Verifikasi TU (selesai)', time: '11:18 WIB', status: 'done' },
          { label: 'Pembuatan QR (selesai)', time: '15:48 WIB', status: 'done' },
          { label: 'Surat sudah selesai', time: '15:51 WIB', status: 'done' },
        ]
      : [
          { label: 'Masuk ke sistem (selesai)', time: '09:41 WIB', status: 'done' },
          { label: `${selectedItem.stage} (diproses)`, time: 'Sedang diperiksa', status: 'active' },
          { label: 'Pembuatan QR Digital (belum)', time: 'Menunggu tahap 2', status: 'pending' },
          { label: 'Surat selesai dibuat (belum)', time: 'Estimasi 1–2 hari', status: 'pending' },
        ];

    return (
      <main
        ref={scrollRef}
        className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4 relative"
      >
        <div className="flex flex-col gap-4">
          <div className="lg-enter lg-delay-0">
            <span className="text-[11px] uppercase tracking-[0.08em] font-bold text-[var(--brand-primary)]">
              {selectedItem.category}
            </span>
            <h2 className="text-[20px] font-extrabold text-[var(--text-primary)] mt-0.5">
              {selectedItem.title}
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              {selectedItem.completed
                ? 'Dokumen telah terverifikasi dan siap diunduh'
                : 'Pemantauan progres persetujuan secara real-time'}
            </p>
          </div>

          <section className="lg-glass rounded-[22px] p-5 lg-enter lg-delay-1">
            <ol className="relative flex flex-col gap-5">
              <div
                className="absolute left-[15px] top-4 bottom-4 w-[2px] bg-[var(--brand-primary)]/20 rounded-full"
                aria-hidden="true"
              />
              {steps.map((st) => (
                <li key={st.label} className="relative z-10 flex items-center gap-3.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      st.status === 'done'
                        ? 'bg-[var(--brand-primary)] text-white dark:text-[#09120E]'
                        : st.status === 'active'
                          ? 'lg-glass-recessed border border-[var(--accent-gold)]/55 text-[var(--accent-gold)]'
                          : 'lg-glass-recessed border border-[var(--lg-hairline)] text-[var(--text-tertiary)]'
                    }`}
                  >
                    {st.status === 'done' ? (
                      <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                    ) : st.status === 'active' ? (
                      <IosActivityIndicator className="w-[18px] h-[18px]" />
                    ) : null}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                      {st.label}
                    </span>
                    <span className="text-[12px] text-[var(--text-secondary)] font-mono-num">
                      {st.time}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="flex gap-2.5">
          <TactileButton
            type="button"
            reduceMotion={reduceMotion}
            onClick={() => onSelectId(null)}
            className="min-h-[48px] px-4 lg-glass rounded-2xl text-[14px] font-bold text-[var(--text-primary)]"
          >
            Semua Daftar
          </TactileButton>
          {selectedItem.completed ? (
            <TactileButton
              type="button"
              reduceMotion={reduceMotion}
              onClick={() => onOpenSuratQr(selectedItem)}
              className="flex-1 min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[14.5px] font-bold flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Lihat &amp; Unduh Surat</span>
            </TactileButton>
          ) : (
            <TactileButton
              type="button"
              reduceMotion={reduceMotion}
              onClick={() => onPreviewNotification(selectedItem.id)}
              className="flex-1 min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[14px] font-bold flex items-center justify-center gap-2"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              <span>Cek Notifikasi Status</span>
            </TactileButton>
          )}
        </div>
      </main>
    );
  }

  const activeCount = items.filter((item) => !item.completed).length;

  return (
    <main
      ref={scrollRef}
      className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1 lg-enter lg-delay-0">
        <h2 className="text-[20px] font-extrabold text-[var(--text-primary)]">
          Live Tracker Pengajuan
        </h2>
        <p className="text-[13px] text-[var(--text-secondary)]">
          Semua pengajuan surat &amp; administrasi ({activeCount} diproses · {items.length} total)
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {items.map((item, idx) => (
          <TactileButton
            key={item.id}
            type="button"
            reduceMotion={reduceMotion}
            onClick={() => onSelectId(item.id)}
            className={`w-full text-left lg-glass rounded-[20px] p-4 flex items-center justify-between gap-3 lg-enter lg-delay-${
              Math.min(idx + 1, 5)
            }`}
          >
            <div className="flex flex-col gap-1 min-w-0">
              <span className="text-[11px] uppercase tracking-[0.06em] font-bold text-[var(--brand-primary)]">
                {item.category}
              </span>
              <span className="text-[15px] font-bold text-[var(--text-primary)] truncate">
                {item.title}
              </span>
              <span className="text-[12.5px] text-[var(--text-secondary)]">
                Tahap: {item.stage}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-[12px] font-bold ${
                  item.completed ? 'text-[var(--brand-primary)]' : 'text-[var(--accent-gold)]'
                }`}
              >
                {item.completed ? 'Selesai' : 'Diproses'}
              </span>
              <ChevronRight className="w-4 h-4 text-[var(--text-tertiary)]" aria-hidden="true" />
            </div>
          </TactileButton>
        ))}
      </div>
    </main>
  );
}

/* ============================================================================
   4. PENGATURAN AKUN (Screen 17)
   ============================================================================ */

export function SettingScreen({
  student,
  reduceMotion,
  onLogout,
}: {
  student: AuthenticatedStudent;
  reduceMotion: boolean;
  onLogout: () => void;
}) {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  return (
    <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-5">
      <div className="flex flex-col gap-4">
        <section className="lg-glass rounded-[22px] p-4 flex items-center gap-3.5 lg-enter lg-delay-0">
          <div className="w-14 h-14 rounded-2xl bg-[var(--brand-primary)] text-white dark:text-[#09120E] shrink-0 flex items-center justify-center font-extrabold text-[20px]">
            {student.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex flex-col gap-0.5">
            <h2 className="text-[18px] font-bold text-[var(--text-primary)] truncate">
              {student.name}
            </h2>
            <p className="text-[13px] font-medium text-[var(--text-secondary)] font-mono-num">
              NIM: {student.nim}
            </p>
            <p className="text-[12px] font-semibold text-[var(--brand-primary)] truncate">
              {student.fakultas}
            </p>
          </div>
        </section>

        <section className="lg-glass rounded-[22px] divide-y divide-[var(--lg-hairline)] overflow-hidden lg-enter lg-delay-1">
          <TactileButton
            type="button"
            reduceMotion={reduceMotion}
            onClick={() =>
              setInfoMsg('Permintaan ubah kata sandi tersedia melalui Portal SSO UIN Sunan Kalijaga.')
            }
            className="w-full min-h-[54px] px-4 flex items-center justify-between text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
          >
            <span className="text-[14.5px] font-semibold text-[var(--text-primary)]">
              Ubah Kata Sandi
            </span>
            <ChevronRight className="w-4 h-4 text-[var(--text-tertiary)]" aria-hidden="true" />
          </TactileButton>

          <div className="w-full min-h-[54px] px-4 flex items-center justify-between">
            <span className="text-[14.5px] font-semibold text-[var(--text-primary)]">
              Notifikasi Push
            </span>
            <TactileButton
              type="button"
              reduceMotion={reduceMotion}
              role="switch"
              aria-checked={pushEnabled}
              aria-label="Aktifkan Notifikasi Push"
              onClick={() => setPushEnabled((prev) => !prev)}
              className="min-h-[44px] min-w-[52px] flex items-center justify-end"
            >
              <span
                className={`w-[52px] h-[32px] rounded-full relative transition-colors flex items-center p-0.5 ${
                  pushEnabled ? 'bg-[var(--brand-primary)]' : 'bg-black/20 dark:bg-white/20'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`w-7 h-7 rounded-full bg-white shadow-sm transition-transform ${
                    pushEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </span>
            </TactileButton>
          </div>

          <TactileButton
            type="button"
            reduceMotion={reduceMotion}
            onClick={() =>
              setInfoMsg('SIA Mobile Prototype · UIN Sunan Kalijaga Yogyakarta (Versi iOS Liquid Glass).')
            }
            className="w-full min-h-[54px] px-4 flex items-center justify-between text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
          >
            <span className="text-[14.5px] font-semibold text-[var(--text-primary)]">
              Tentang Aplikasi
            </span>
            <ChevronRight className="w-4 h-4 text-[var(--text-tertiary)]" aria-hidden="true" />
          </TactileButton>
        </section>

        {infoMsg && (
          <p
            role="status"
            className="px-3.5 py-2.5 rounded-2xl lg-glass-recessed text-[12.5px] font-medium text-[var(--text-secondary)]"
          >
            {infoMsg}
          </p>
        )}
      </div>

      <TactileButton
        type="button"
        reduceMotion={reduceMotion}
        onClick={onLogout}
        className="w-full min-h-[48px] px-4 lg-glass rounded-2xl text-[14.5px] font-bold text-[var(--danger)] flex items-center justify-center lg-enter lg-delay-2"
      >
        Keluar dari Akun
      </TactileButton>
    </main>
  );
}
