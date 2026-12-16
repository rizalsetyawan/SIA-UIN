import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, QrCode } from 'lucide-react';
import {
  buildOfficialLetterHtml,
  buildTranscriptHtml,
  downloadStandaloneHtml,
  formatIndonesianDayDate,
  formatIndonesianFullDate,
  formatLiveClock,
  generateOfficialLetterNumber,
  getOfficialLetterCopy,
  slugifyFilename,
} from '../utils/siaHelpers';
import { UinSunanKalijagaEmblem } from './Icons';
import type { AuthenticatedStudent } from './LoginScreen';
import { TactileButton } from './TactileButton';

/* ============================================================================
   Screen 7: Notifikasi Live Tracker (iOS Lock Screen Preview)
   ============================================================================ */

export function NotificationLockscreenView({
  reduceMotion,
  notificationTitle = 'Surat sudah selesai',
  onOpenCompletedTracker,
}: {
  reduceMotion: boolean;
  notificationTitle?: string;
  onOpenCompletedTracker: () => void;
}) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const liveTime = formatLiveClock(now);
  const liveDayDate = formatIndonesianDayDate(now);

  return (
    <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-6 flex flex-col items-center gap-8 sm:gap-10 relative">
      {/* Large Bold Centered iOS Lock-Screen Clock */}
      <div
        className="pt-4 flex flex-col items-center justify-center text-center lg-enter lg-delay-0"
        aria-label={`Jam ${liveTime}, ${liveDayDate}`}
      >
        <span className="text-[13px] font-semibold text-[var(--text-secondary)] capitalize">
          {liveDayDate}
        </span>
        <div className="text-[64px] sm:text-[72px] leading-none font-extrabold tracking-[-0.04em] text-[var(--text-primary)] font-mono-num mt-1">
          {liveTime}
        </div>
      </div>

      {/* Floating Liquid Glass Notification Banner */}
      <TactileButton
        type="button"
        reduceMotion={reduceMotion}
        onClick={onOpenCompletedTracker}
        aria-label={`Notifikasi SIA: ${notificationTitle}. Ketuk untuk membuka Live Tracker`}
        className="w-full text-left lg-glass-elevated rounded-[24px] p-4 flex items-center gap-3.5 lg-enter lg-delay-1"
      >
        <div
          className="w-11 h-11 rounded-2xl bg-[var(--brand-primary)] text-white dark:text-[#09120E] shrink-0 flex items-center justify-center shadow-sm"
          aria-hidden="true"
        >
          <span className="text-[12px] font-extrabold tracking-tight">SIA</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[15px] font-bold text-[var(--text-primary)]">SIA</span>
            <span className="text-[11px] font-medium text-[var(--text-secondary)] font-mono-num">
              baru saja
            </span>
          </div>
          <p className="text-[13.5px] font-medium text-[var(--text-secondary)]">
            {notificationTitle}
          </p>
        </div>
      </TactileButton>
    </main>
  );
}

/* ============================================================================
   Screen 9: Surat ber-QR (Official A4 Letter Preview)
   ============================================================================ */

export function SuratBerQrScreen({
  student,
  letterTitle,
  domisili,
  refCode,
  reduceMotion,
}: {
  student: AuthenticatedStudent;
  letterTitle: string;
  domisili: string;
  refCode?: string;
  reduceMotion: boolean;
}) {
  const [savedFileName, setSavedFileName] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [letterNumber] = useState<string>(() => generateOfficialLetterNumber(refCode));
  const [issuedDate] = useState<string>(() => formatIndonesianFullDate());

  const letterCopy = getOfficialLetterCopy(letterTitle);

  const handleDownloadLetter = () => {
    const fileName = `surat_${slugifyFilename(letterTitle)}_${student.nim}.html`;
    const html = buildOfficialLetterHtml({
      student,
      letterTitle,
      letterNumber,
      domisili,
      issuedDate,
    });
    const ok = downloadStandaloneHtml(fileName, html);
    if (ok) {
      setDownloadError(null);
      setSavedFileName(fileName);
    } else {
      setSavedFileName(null);
      setDownloadError('Gagal memicu unduhan dokumen. Periksa izin unduhan peramban Anda.');
    }
  };

  return (
    <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4">
      {/* Crisp White A4 Official Letter Sheet (high-contrast paper document) */}
      <article
        className="shrink-0 sm:flex-1 bg-white text-[#101915] border border-[#DCE3DF] rounded-[16px] p-4 shadow-[0_14px_34px_-12px_rgba(16,25,21,0.14)] flex flex-col justify-between gap-4 lg-enter lg-delay-0"
        aria-label={`Pratinjau ${letterTitle}`}
      >
        <div className="flex flex-col gap-3.5">
          {/* 1. Kop Surat */}
          <header className="pb-2.5 border-b-2 border-[#0F5236]/80 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full border border-[#0F5236]/20 bg-white p-1 shrink-0 flex items-center justify-center">
              <UinSunanKalijagaEmblem className="w-8 h-8" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold tracking-[0.04em] text-[#0F5236] uppercase">
                Kementerian Agama Republik Indonesia
              </div>
              <div className="text-[12.5px] font-extrabold text-[#101915] leading-tight">
                UIN Sunan Kalijaga Yogyakarta
              </div>
              <div className="text-[11px] text-[#4E5D55]">
                {student.fakultas} · Jl. Marsda Adisucipto
              </div>
            </div>
          </header>

          {/* 2. Document Heading */}
          <div className="text-center flex flex-col gap-0.5">
            <h2 className="text-[13.5px] font-extrabold text-[#101915] underline underline-offset-4 uppercase">
              {letterCopy.heading}
            </h2>
            <span className="text-[11px] text-[#4E5D55] font-mono-num">
              Nomor: {letterNumber}
            </span>
          </div>

          {/* 3. Body */}
          <section className="flex flex-col gap-2.5 text-[12px] leading-[1.55] text-[#101915]">
            <p>{letterCopy.opening}</p>

            <div className="pl-3 flex flex-col gap-1 border-l-2 border-[#0F5236]/25">
              <div className="flex">
                <span className="w-16 text-[#4E5D55] shrink-0">Nama</span>
                <span className="font-semibold">: {student.name}</span>
              </div>
              <div className="flex">
                <span className="w-16 text-[#4E5D55] shrink-0">NIM</span>
                <span className="font-semibold font-mono-num">: {student.nim}</span>
              </div>
              <div className="flex">
                <span className="w-16 text-[#4E5D55] shrink-0">Prodi</span>
                <span>: {student.programStudi}</span>
              </div>
              <div className="flex">
                <span className="w-16 text-[#4E5D55] shrink-0">Domisili</span>
                <span>: {domisili}</span>
              </div>
            </div>

            <p>{letterCopy.closing}</p>
          </section>
        </div>

        {/* 4. QR Verification Stamp */}
        <div className="flex items-end justify-between pt-2.5 border-t border-[#DCE3DF]">
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] text-[#4E5D55] font-mono-num">
              Yogyakarta, {issuedDate}
            </span>
            <span className="text-[11.5px] font-bold text-[#0F5236]">
              Terverifikasi Digital TU FST
            </span>
          </div>
          <div
            className="w-14 h-14 border border-[#0F5236]/25 rounded-xl p-1.5 bg-[#F8FAF9] flex items-center justify-center text-[#0F5236] shrink-0"
            aria-label="QR Verifikasi Surat"
          >
            <QrCode className="w-10 h-10" aria-hidden="true" />
          </div>
        </div>
      </article>

      <div className="flex flex-col gap-2">
        <TactileButton
          type="button"
          reduceMotion={reduceMotion}
          onClick={handleDownloadLetter}
          className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[14.5px] font-bold flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Simpan Dokumen (.html)</span>
        </TactileButton>
        {savedFileName && (
          <p
            role="status"
            className="text-[12.5px] font-semibold text-[var(--brand-primary)] text-center flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Dokumen {savedFileName} berhasil diunduh.</span>
          </p>
        )}
        {downloadError && (
          <p
            role="alert"
            className="text-[12.5px] font-semibold text-[var(--danger)] text-center flex items-center justify-center gap-1.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{downloadError}</span>
          </p>
        )}
      </div>
    </main>
  );
}

/* ============================================================================
   Screen 11: Pratinjau Transkrip Resmi (Official A4 Transcript Sheet)
   ============================================================================ */

export function PratinjauTranskripScreen({
  student,
  ipk,
  totalSks,
  courses,
  reduceMotion,
}: {
  student: AuthenticatedStudent;
  ipk: string;
  totalSks: string;
  courses: Array<[string, string, string]>;
  reduceMotion: boolean;
}) {
  const [savedFileName, setSavedFileName] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [issuedDate] = useState<string>(() => formatIndonesianFullDate());

  const handleDownloadTranscript = () => {
    const fileName = `transkrip_${student.nim}.html`;
    const html = buildTranscriptHtml({
      student,
      ipk,
      totalSks,
      courses,
      issuedDate,
    });
    const ok = downloadStandaloneHtml(fileName, html);
    if (ok) {
      setDownloadError(null);
      setSavedFileName(fileName);
    } else {
      setSavedFileName(null);
      setDownloadError('Gagal memicu unduhan transkrip. Periksa izin unduhan peramban Anda.');
    }
  };

  return (
    <main className="flex-1 min-h-0 w-full max-w-[560px] mx-auto overflow-y-auto lg-scroll-hidden px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-between gap-4">
      <article
        className="shrink-0 sm:flex-1 bg-white text-[#101915] border border-[#DCE3DF] rounded-[16px] p-4 shadow-[0_14px_34px_-12px_rgba(16,25,21,0.14)] flex flex-col justify-between gap-4 lg-enter lg-delay-0"
        aria-label="Pratinjau Transkrip Nilai Sementara"
      >
        <div className="flex flex-col gap-3.5">
          {/* Kop */}
          <header className="pb-2.5 border-b-2 border-[#0F5236]/80 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full border border-[#0F5236]/20 bg-white p-1 shrink-0 flex items-center justify-center">
              <UinSunanKalijagaEmblem className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-extrabold text-[#101915] leading-tight">
                UIN Sunan Kalijaga Yogyakarta
              </div>
              <div className="text-[11px] text-[#4E5D55]">
                {student.fakultas} · {student.programStudi}
              </div>
            </div>
          </header>

          <div className="text-center flex flex-col gap-0.5">
            <h2 className="text-[14px] font-extrabold text-[#101915] tracking-tight">
              TRANSKRIP NILAI SEMENTARA
            </h2>
            <p className="text-[11.5px] text-[#4E5D55] font-mono-num">
              {student.name} — {student.nim}
            </p>
          </div>

          {/* Grade Table Grid */}
          <div className="border border-[#DCE3DF] rounded-xl overflow-hidden">
            <div className="grid grid-cols-[1fr_36px_42px] bg-[#F3F6F4] border-b border-[#DCE3DF] px-3 py-2 text-[11px] font-bold text-[#101915]">
              <span>Mata Kuliah</span>
              <span className="text-center">SKS</span>
              <span className="text-right">Nilai</span>
            </div>
            <div className="divide-y divide-[#DCE3DF]/60 px-3 text-[11.5px]">
              {courses.map(([name, sks, grade]) => (
                <div key={name} className="grid grid-cols-[1fr_36px_42px] items-center py-2">
                  <span className="truncate pr-2">{name.replace(/^\d+\.\s*/, '')}</span>
                  <span className="text-center font-mono-num">{sks}</span>
                  <span
                    className={`font-bold text-right ${
                      grade === 'A' ? 'text-[#0F5236]' : 'text-[#101915]'
                    }`}
                  >
                    {grade}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Footer + QR */}
        <div className="flex items-end justify-between pt-2.5 border-t border-[#DCE3DF]">
          <div className="flex flex-col gap-0.5">
            <span className="text-[12px] text-[#101915] font-bold font-mono-num">
              IPK: {ipk} | Total: {totalSks}
            </span>
            <span className="text-[11px] text-[#0F5236] font-semibold">
              Dokumen Sah Akademik Digital · {issuedDate}
            </span>
          </div>
          <div
            className="w-13 h-13 border border-[#0F5236]/25 rounded-xl p-1.5 bg-[#F8FAF9] flex items-center justify-center text-[#0F5236] shrink-0"
            aria-label="QR Verifikasi Transkrip"
          >
            <QrCode className="w-9 h-9" aria-hidden="true" />
          </div>
        </div>
      </article>

      <div className="flex flex-col gap-2">
        <TactileButton
          type="button"
          reduceMotion={reduceMotion}
          onClick={handleDownloadTranscript}
          className="w-full min-h-[48px] px-4 lg-btn-primary rounded-2xl text-[14.5px] font-bold flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Simpan Dokumen (.html)</span>
        </TactileButton>
        {savedFileName && (
          <p
            role="status"
            className="text-[12.5px] font-semibold text-[var(--brand-primary)] text-center flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Dokumen {savedFileName} berhasil diunduh.</span>
          </p>
        )}
        {downloadError && (
          <p
            role="alert"
            className="text-[12.5px] font-semibold text-[var(--danger)] text-center flex items-center justify-center gap-1.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{downloadError}</span>
          </p>
        )}
      </div>
    </main>
  );
}
