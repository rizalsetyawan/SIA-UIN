import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FileCheck2,
  Upload,
} from 'lucide-react';
import type { AuthenticatedStudent } from './LoginScreen';
import { TactileButton } from './TactileButton';

export type AdminServiceType = 'menu' | 'cuti' | 'sempro' | 'ukt';

interface AdministrasiScreenProps {
  student: AuthenticatedStudent;
  subRoute: AdminServiceType;
  onChangeSubRoute: (sub: AdminServiceType) => void;
  reduceMotion: boolean;
  onSubmittedAdmin: (serviceTitle: string, stage: string) => void;
}

export function AdministrasiScreen({
  student,
  subRoute,
  onChangeSubRoute,
  reduceMotion,
  onSubmittedAdmin,
}: AdministrasiScreenProps) {
  const [cutiPeriod, setCutiPeriod] = useState('Semester Genap 2026/2027 (1 Semester)');
  const [cutiReason, setCutiReason] = useState('');
  const [cutiFile, setCutiFile] = useState<string | null>(null);

  const [semproTitle, setSemproTitle] = useState('');
  const [semproSupervisor, setSemproSupervisor] = useState('');
  const [semproFile, setSemproFile] = useState<string | null>(null);

  const [uktCategory, setUktCategory] = useState('Penurunan Golongan UKT');
  const [uktReason, setUktReason] = useState('');
  const [uktFile, setUktFile] = useState<string | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [submittedModal, setSubmittedModal] = useState<{ title: string; stage: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const triggerShake = () => {
    if (reduceMotion) return;
    setIsShaking(false);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      window.setTimeout(() => setIsShaking(false), 450);
    });
  };

  const resetFormState = (next: AdminServiceType) => {
    setFormError(null);
    setSubmittedModal(null);
    onChangeSubRoute(next);
  };

  /* --------------------------------------------------------------------------
     Screen 16: Pop-up Konfirmasi Administrasi
     -------------------------------------------------------------------------- */
  const renderConfirmationModal = () => {
    if (!submittedModal) return null;
    return (
      <div
        className="absolute inset-0 z-30 bg-black/35 backdrop-blur-md px-4 sm:px-5 py-4 overflow-y-auto flex items-center justify-center lg-backdrop-enter"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-success-title"
      >
        <div className="w-full max-w-[380px] lg-glass-elevated rounded-[28px] p-5 sm:p-6 flex flex-col items-center text-center gap-4 lg-sheet-enter">
          <div className="w-16 h-16 rounded-full bg-[var(--brand-soft)] border border-[var(--brand-primary)]/25 flex items-center justify-center text-[var(--brand-primary)]">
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
                ADM-2026-0319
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
                const payload = submittedModal;
                setSubmittedModal(null);
                onSubmittedAdmin(payload.title, payload.stage);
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
        </div>
      </div>
    );
  };

  /* --------------------------------------------------------------------------
     Screen 13: Form Pengajuan Cuti Kuliah
     -------------------------------------------------------------------------- */
  if (subRoute === 'cuti') {
    const handleCutiSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!cutiReason.trim() || !cutiFile) {
        setFormError('Lengkapi alasan cuti dan lampirkan surat persetujuan wali (PDF).');
        triggerShake();
        return;
      }
      setFormError(null);
      setSubmittedModal({ title: 'Pengajuan Cuti Kuliah', stage: 'Validasi Dosen Wali' });
    };

    return (
      <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4 relative">
        <div className={`flex flex-col gap-3.5 ${isShaking ? 'lg-shake' : ''}`}>
          {/* Student & Eligibility Card */}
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
              <div className="lg-glass-recessed rounded-2xl min-h-[46px] px-3.5 flex items-center justify-between gap-2">
                <select
                  value={cutiPeriod}
                  onChange={(e) => setCutiPeriod(e.target.value)}
                  className="w-full min-h-[42px] bg-transparent border-0 p-0 text-[13.5px] font-medium text-[var(--text-primary)] appearance-none focus:outline-none"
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
                rows={3}
                value={cutiReason}
                onChange={(e) => {
                  setCutiReason(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Tuliskan alasan pengajuan cuti kuliah secara singkat dan jelas..."
                className="w-full p-3 lg-glass-recessed rounded-2xl text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none resize-none"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Surat Persetujuan Orang Tua / Wali (PDF) <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setCutiFile(f.name);
                    setFormError(null);
                  }
                }}
              />
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => {
                  if (!cutiFile) {
                    setCutiFile('surat_persetujuan_wali.pdf');
                    setFormError(null);
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                className={`w-full lg-glass-recessed rounded-2xl border-[1.5px] border-dashed py-4 px-3 flex flex-col items-center justify-center gap-1.5 ${
                  cutiFile
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : 'border-[var(--brand-primary)]/35'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-primary)]">
                  {cutiFile ? <FileCheck2 className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                </div>
                <span className="text-[13.5px] font-bold text-[var(--text-primary)]">
                  Upload Surat Persetujuan
                </span>
                <span className={`text-[12px] ${cutiFile ? 'text-[var(--brand-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}>
                  {cutiFile ?? 'Format PDF, maks. 5 MB'}
                </span>
              </TactileButton>
            </div>
          </form>

          {formError && (
            <div role="alert" aria-live="polite" className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center gap-2">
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
    const handleSemproSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!semproTitle.trim() || !semproSupervisor || !semproFile) {
        setFormError('Lengkapi judul proposal, pilih dosen pembimbing, dan unggah proposal PDF.');
        triggerShake();
        return;
      }
      setFormError(null);
      setSubmittedModal({ title: 'Pengajuan Sempro', stage: 'Validasi Dosen Pembimbing' });
    };

    return (
      <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4 relative">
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
                Judul Proposal Skripsi
              </span>
              <textarea
                rows={3}
                value={semproTitle}
                onChange={(e) => {
                  setSemproTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Masukkan judul proposal penelitian..."
                className="w-full p-3 lg-glass-recessed rounded-2xl text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none resize-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Dosen Pembimbing
              </span>
              <div className="lg-glass-recessed rounded-2xl min-h-[46px] px-3.5 flex items-center justify-between gap-2">
                <select
                  value={semproSupervisor}
                  onChange={(e) => {
                    setSemproSupervisor(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="w-full min-h-[42px] bg-transparent border-0 p-0 text-[13.5px] font-medium text-[var(--text-primary)] appearance-none focus:outline-none"
                >
                  <option value="" className="bg-[var(--canvas)]">Pilih dosen pembimbing</option>
                  <option className="bg-[var(--canvas)]">Dr. Ahmad Fauzi, M.Kom.</option>
                  <option className="bg-[var(--canvas)]">Siti Aminah, M.T.</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0 pointer-events-none" aria-hidden="true" />
              </div>
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Unggah Berkas Proposal (PDF)
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setSemproFile(f.name);
                    setFormError(null);
                  }
                }}
              />
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => {
                  if (!semproFile) {
                    setSemproFile('proposal_skripsi_nahrin.pdf');
                    setFormError(null);
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                className={`w-full lg-glass-recessed rounded-2xl border-[1.5px] border-dashed py-4 px-3 flex flex-col items-center justify-center gap-1.5 ${
                  semproFile
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : 'border-[var(--brand-primary)]/35'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-primary)]">
                  {semproFile ? <FileCheck2 className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                </div>
                <span className="text-[13.5px] font-bold text-[var(--text-primary)]">
                  Upload Proposal
                </span>
                <span className={`text-[12px] ${semproFile ? 'text-[var(--brand-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}>
                  {semproFile ?? 'Maks. 10 MB (Format PDF)'}
                </span>
              </TactileButton>
            </div>
          </form>

          {formError && (
            <div role="alert" aria-live="polite" className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center gap-2">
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
    const handleUktSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!uktReason.trim() || !uktFile) {
        setFormError('Lengkapi alasan pengajuan dan lampirkan berkas SKTM / Slip Gaji (PDF).');
        triggerShake();
        return;
      }
      setFormError(null);
      setSubmittedModal({ title: 'Keringanan UKT', stage: 'Pemeriksaan Berkas SKTM' });
    };

    return (
      <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4 relative">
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
              <div className="lg-glass-recessed rounded-2xl min-h-[46px] px-3.5 flex items-center justify-between gap-2">
                <select
                  value={uktCategory}
                  onChange={(e) => setUktCategory(e.target.value)}
                  className="w-full min-h-[42px] bg-transparent border-0 p-0 text-[13.5px] font-medium text-[var(--text-primary)] appearance-none focus:outline-none"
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
                rows={3}
                value={uktReason}
                onChange={(e) => {
                  setUktReason(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Jelaskan kondisi ekonomi atau alasan pengajuan keringanan UKT..."
                className="w-full p-3 lg-glass-recessed rounded-2xl text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none resize-none"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                Dokumen Pendukung (Slip Gaji / SKTM) <span className="text-[var(--accent-gold)]">*</span>
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setUktFile(f.name);
                    setFormError(null);
                  }
                }}
              />
              <TactileButton
                type="button"
                reduceMotion={reduceMotion}
                onClick={() => {
                  if (!uktFile) {
                    setUktFile('sktm_pendukung_nahrin.pdf');
                    setFormError(null);
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                className={`w-full lg-glass-recessed rounded-2xl border-[1.5px] border-dashed py-4 px-3 flex flex-col items-center justify-center gap-1.5 ${
                  uktFile
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : 'border-[var(--brand-primary)]/35'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-primary)]">
                  {uktFile ? <FileCheck2 className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                </div>
                <span className="text-[13.5px] font-bold text-[var(--text-primary)]">
                  Upload Dokumen Pendukung
                </span>
                <span className={`text-[12px] ${uktFile ? 'text-[var(--brand-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}>
                  {uktFile ?? 'Slip Gaji / SKTM (Format PDF)'}
                </span>
              </TactileButton>
            </div>
          </form>

          {formError && (
            <div role="alert" aria-live="polite" className="px-3 py-2 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-[12.5px] font-medium flex items-center gap-2">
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
    <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col gap-3.5">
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
