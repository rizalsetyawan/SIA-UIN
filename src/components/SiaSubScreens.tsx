import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  FileCheck2,
  FileText,
  Upload,
  User,
} from 'lucide-react';
import type { AuthenticatedStudent } from './LoginScreen';
import { TactileButton } from './TactileButton';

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
  'Surat aktif': [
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
  onGoToTracker: (submittedLetterType: string, domisili: string) => void;
  onBackToDashboard: () => void;
}

export function PengajuanSuratScreen({
  student,
  reduceMotion,
  onGoToTracker,
  onBackToDashboard,
}: PengajuanSuratScreenProps) {
  const [step, setStep] = useState<'form' | 'autofill' | 'success'>('form');
  const [letterType, setLetterType] = useState<string>('Surat aktif');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Screen 4 Auto-fill form state (defaults match KonfirmasiAutofill spec)
  const [nama, setNama] = useState(student.name);
  const [ttl, setTtl] = useState('');
  const [domisili, setDomisili] = useState('Nologaten');
  const [nim, setNim] = useState(student.nim);
  const [prodi, setProdi] = useState(student.programStudi);
  const [autofillError, setAutofillError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  const requirements = LETTER_REQUIREMENTS[letterType] ?? LETTER_REQUIREMENTS['Surat aktif'];

  const triggerShake = () => {
    if (reduceMotion) return;
    setIsShaking(false);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 450);
    });
  };

  const handleUploadBoxClick = () => {
    if (!uploadedFileName) {
      setUploadedFileName('berkas_persyaratan.pdf');
      setFormError(null);
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      setFormError(null);
    }
  };

  const handleContinueToAutofill = () => {
    if (!uploadedFileName) {
      setFormError('Unggah berkas persyaratan terlebih dahulu (ketuk kartu Upload Persyaratan).');
      triggerShake();
      return;
    }
    setFormError(null);
    setStep('autofill');
  };

  const handleSubmitAutofill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !ttl.trim() || !domisili.trim() || !nim.trim() || !prodi.trim()) {
      setAutofillError('* masih ada data yang belum diisi (lengkapi TTL terlebih dahulu).');
      triggerShake();
      return;
    }
    setAutofillError(null);
    setStep('success');
  };

  if (step === 'autofill' || step === 'success') {
    return (
      <div className="flex-1 flex flex-col justify-between min-h-0 relative">
        <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4">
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
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="flex-1 min-w-0 min-h-[42px] px-3 lg-glass-recessed rounded-xl text-[13.5px] font-medium text-[var(--text-primary)] focus:outline-none"
                />
                <span className="text-[13px] font-bold text-[var(--accent-gold)]">*</span>
              </label>

              <label className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-14 sm:w-16 shrink-0 text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  TTL
                </span>
                <input
                  type="text"
                  placeholder="Yogyakarta, 14 Mei 2006"
                  value={ttl}
                  onChange={(e) => {
                    setTtl(e.target.value);
                    if (autofillError) setAutofillError(null);
                  }}
                  className="flex-1 min-w-0 min-h-[42px] px-3 lg-glass-recessed rounded-xl text-[13.5px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
                />
                <span className="text-[13px] font-bold text-[var(--accent-gold)]">*</span>
              </label>

              <label className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-14 sm:w-16 shrink-0 text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  Domisili
                </span>
                <input
                  type="text"
                  value={domisili}
                  onChange={(e) => setDomisili(e.target.value)}
                  className="flex-1 min-w-0 min-h-[42px] px-3 lg-glass-recessed rounded-xl text-[13.5px] font-medium text-[var(--text-primary)] focus:outline-none"
                />
                <span className="text-[13px] font-bold text-[var(--accent-gold)]">*</span>
              </label>

              <label className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-14 sm:w-16 shrink-0 text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  NIM
                </span>
                <input
                  type="text"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                  className="flex-1 min-w-0 min-h-[42px] px-3 lg-glass-recessed rounded-xl text-[13.5px] font-medium text-[var(--text-primary)] font-mono-num focus:outline-none"
                />
                <span className="text-[13px] font-bold text-[var(--accent-gold)]">*</span>
              </label>

              <label className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-14 sm:w-16 shrink-0 text-[12.5px] font-semibold text-[var(--text-secondary)]">
                  Prodi
                </span>
                <input
                  type="text"
                  value={prodi}
                  onChange={(e) => setProdi(e.target.value)}
                  className="flex-1 min-w-0 min-h-[42px] px-3 lg-glass-recessed rounded-xl text-[13.5px] font-medium text-[var(--text-primary)] focus:outline-none"
                />
                <span className="text-[13px] font-bold text-[var(--accent-gold)]">*</span>
              </label>
            </form>

            {autofillError ? (
              <div
                role="alert"
                aria-live="polite"
                className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{autofillError}</span>
                </span>
                {!ttl.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setTtl('Yogyakarta, 14 Mei 2006');
                      setAutofillError(null);
                    }}
                    className="text-[12px] font-bold underline shrink-0"
                  >
                    Isi TTL
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between px-1">
                <p className="text-[12px] font-medium text-[var(--accent-gold)]">
                  {!ttl.trim()
                    ? '* masih ada data yang belum diisi'
                    : '* pastikan seluruh data sesuai KTP & KTM'}
                </p>
                {!ttl.trim() && (
                  <button
                    type="button"
                    onClick={() => setTtl('Yogyakarta, 14 Mei 2006')}
                    className="text-[12px] font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    Isi TTL Demo
                  </button>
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
        {step === 'success' && (
          <div
            className="absolute inset-0 z-30 bg-black/35 backdrop-blur-md px-4 sm:px-5 py-4 overflow-y-auto flex items-center justify-center lg-backdrop-enter"
            role="dialog"
            aria-modal="true"
            aria-labelledby="surat-success-title"
          >
            <div className="w-full max-w-[380px] lg-glass-elevated rounded-[28px] p-5 sm:p-6 flex flex-col items-center text-center gap-4 lg-sheet-enter">
              <div className="w-16 h-16 rounded-full bg-[var(--brand-soft)] border border-[var(--brand-primary)]/25 flex items-center justify-center text-[var(--brand-primary)]">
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
                    SIA-2026-0841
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
                  onClick={() => onGoToTracker(letterType, domisili)}
                  className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[15px] font-bold flex items-center justify-center"
                >
                  Live track
                </TactileButton>
                <TactileButton
                  type="button"
                  reduceMotion={reduceMotion}
                  onClick={onBackToDashboard}
                  className="w-full min-h-[48px] px-4 lg-glass rounded-2xl text-[14.5px] font-bold text-[var(--text-primary)] flex items-center justify-center"
                >
                  Kembali ke menu
                </TactileButton>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4">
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
              value={letterType}
              onChange={(e) => setLetterType(e.target.value)}
              className="w-full min-h-[44px] bg-transparent border-0 p-0 text-[14.5px] font-semibold text-[var(--text-primary)] appearance-none focus:outline-none"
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
        <div className="lg-enter lg-delay-2">
          <input
            ref={fileInputRef}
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
              uploadedFileName
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                : 'border-[var(--brand-primary)]/35'
            }`}
          >
            <div className="w-11 h-11 rounded-2xl bg-[var(--brand-soft)] border border-[var(--brand-primary)]/20 flex items-center justify-center text-[var(--brand-primary)]">
              {uploadedFileName ? (
                <FileCheck2 className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Upload className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <span className="text-[15px] font-bold text-[var(--text-primary)]">
              {uploadedFileName ? 'Berkas Terlampir' : 'Upload Persyaratan'}
            </span>
            <span
              className={`text-[12.5px] ${
                uploadedFileName
                  ? 'text-[var(--brand-primary)] font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {uploadedFileName
                ? `${uploadedFileName} · Ketuk untuk ganti file`
                : 'Ketuk untuk lampirkan berkas_persyaratan.pdf'}
            </span>
          </TactileButton>
        </div>

        {formError && (
          <div
            role="alert"
            aria-live="polite"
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

export interface TranscriptPayload {
  ipk: string;
  totalSks: string;
  courses: Array<[string, string, string]>;
}

const SEMESTER_DATA: Record<'sem1' | 'all', TranscriptPayload> = {
  sem1: {
    ipk: '3.74',
    totalSks: '20 SKS',
    courses: [
      ['1. Perancangan Algoritma', '4', 'A'],
      ['2. Matematika Diskrit', '3', 'B+'],
      ['3. Interaksi Manusia Komputer', '3', 'A'],
      ['4. Dasar Pemrograman', '4', 'A-'],
      ['5. Pancasila & Kewarganegaraan', '3', 'A'],
      ['6. Bahasa Indonesia Akademik', '3', 'B+'],
    ],
  },
  all: {
    ipk: '3.81',
    totalSks: '144 SKS',
    courses: [
      ['1. Perancangan Algoritma (Sem 1)', '4', 'A'],
      ['2. Struktur Data & Algoritma (Sem 2)', '4', 'A'],
      ['3. Basis Data Lanjut (Sem 3)', '3', 'A-'],
      ['4. Rekayasa Perangkat Lunak (Sem 4)', '4', 'A'],
      ['5. Kecerdasan Buatan (Sem 5)', '3', 'A'],
      ['6. Skripsi & Tugas Akhir (Sem 8)', '6', 'A'],
    ],
  },
};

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
    <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4 relative">
      <div className="flex flex-col gap-3.5">
        <div className="lg-glass rounded-2xl min-h-[48px] px-4 flex items-center justify-between lg-enter lg-delay-0">
          <select
            aria-label="Pilih semester transkrip"
            value={semester}
            onChange={(e) => setSemester(e.target.value as 'sem1' | 'all')}
            className="w-full min-h-[44px] bg-transparent border-0 p-0 text-[14.5px] font-semibold text-[var(--text-primary)] appearance-none focus:outline-none"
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
        Unduh Transkrip (PDF)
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
  const selectedItem = items.find((it) => it.id === selectedId) ?? null;

  if (selectedItem) {
    const steps = selectedItem.completed
      ? [
          { label: 'Masuk ke sistem (selesai)', time: '09:42 WIB', done: true },
          { label: 'Verifikasi TU (selesai)', time: '11:18 WIB', done: true },
          { label: 'Pembuatan QR (selesai)', time: '15:48 WIB', done: true },
          { label: 'Surat sudah selesai', time: '15:51 WIB', done: true },
        ]
      : [
          { label: 'Masuk ke sistem (selesai)', time: '09:41 WIB', done: true },
          { label: `${selectedItem.stage} (berjalan)`, time: 'Sedang diperiksa', done: false },
          { label: 'Pembuatan QR Digital', time: 'Menunggu tahap 2', done: false },
          { label: 'Dokumen siap diunduh', time: 'Estimasi 1–2 hari', done: false },
        ];

    return (
      <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4 relative">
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
                      st.done
                        ? 'bg-[var(--brand-primary)] text-white dark:text-[#09120E]'
                        : 'lg-glass-recessed text-[var(--text-tertiary)]'
                    }`}
                  >
                    {st.done ? (
                      <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-current" />
                    )}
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
              <span>Download</span>
            </TactileButton>
          ) : (
            <TactileButton
              type="button"
              reduceMotion={reduceMotion}
              onClick={() => onPreviewNotification(selectedItem.id)}
              className="flex-1 min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[14px] font-bold flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Simulasikan Selesai</span>
            </TactileButton>
          )}
        </div>
      </main>
    );
  }

  const activeCount = items.filter((item) => !item.completed).length;

  return (
    <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col gap-4">
      <div className="flex flex-col gap-1 lg-enter lg-delay-0">
        <h2 className="text-[20px] font-extrabold text-[var(--text-primary)]">
          Live tracker Pengajuan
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
            onClick={() => {
              if (item.completed) {
                onSelectId(item.id);
              } else {
                onPreviewNotification(item.id);
              }
            }}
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
    <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-5">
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
            <button
              type="button"
              role="switch"
              aria-checked={pushEnabled}
              aria-label="Aktifkan Notifikasi Push"
              onClick={() => setPushEnabled((prev) => !prev)}
              className={`w-12 h-7 rounded-full relative transition-colors flex items-center p-0.5 cursor-pointer ${
                pushEnabled ? 'bg-[var(--brand-primary)]' : 'bg-black/20 dark:bg-white/20'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                  pushEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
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
            aria-live="polite"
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
