export interface StudentSummary {
  nim: string;
  name: string;
  programStudi: string;
  fakultas: string;
  ipk: string;
  totalSks: string;
  semester: string;
}

export interface TranscriptPayload {
  ipk: string;
  totalSks: string;
  courses: Array<[string, string, string]>;
}

export const SEMESTER_DATA: Record<'sem1' | 'all', TranscriptPayload> = {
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

let sessionCounter = 0;

function nextSessionDigits(): string {
  sessionCounter = (sessionCounter + 1) % 100;
  const timePart = Math.floor((Date.now() % 100000) / 10);
  const combined = (timePart + sessionCounter * 37) % 10000;
  return String(combined).padStart(4, '0');
}

export function generateReferenceCode(prefix: 'SIA' | 'ADM'): string {
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${nextSessionDigits()}`;
}

export function generateOfficialLetterNumber(refCode?: string): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const suffix = refCode?.split('-').pop() ?? nextSessionDigits();
  return `B-${suffix}/Un.02/FST/PP.00.9/${month}/${year}`;
}

export function formatLiveClock(date: Date = new Date()): string {
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatIndonesianDayDate(date: Date = new Date()): string {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatIndonesianFullDate(date: Date = new Date()): string {
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateFileSelection(
  file: File,
  maxSizeMb: number,
  allowedExtensions: string[],
): FileValidationResult {
  const fileNameLower = file.name.toLowerCase();
  const hasValidExt = allowedExtensions.some((ext) => fileNameLower.endsWith(ext.toLowerCase()));
  if (!hasValidExt) {
    return {
      valid: false,
      error: `Format berkas "${file.name}" tidak didukung. Gunakan format ${allowedExtensions.join(', ').toUpperCase()}.`,
    };
  }

  const maxBytes = maxSizeMb * 1024 * 1024;
  if (file.size > maxBytes) {
    const actualMb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `Ukuran berkas "${file.name}" (${actualMb} MB) melebihi batas maksimal ${maxSizeMb} MB.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: `Berkas "${file.name}" kosong (0 byte). Pilih berkas yang valid.`,
    };
  }

  return { valid: true };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function slugifyFilename(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export interface LetterCopy {
  heading: string;
  opening: string;
  closing: string;
}

export function getOfficialLetterCopy(letterTitle: string): LetterCopy {
  switch (letterTitle) {
    case 'Surat Keterangan Lulus':
      return {
        heading: 'SURAT KETERANGAN LULUS',
        opening:
          'Dekan Fakultas Sains dan Teknologi UIN Sunan Kalijaga Yogyakarta menerangkan bahwa mahasiswa di bawah ini telah menyelesaikan seluruh beban studi dan dinyatakan lulus pada Sidang Yudisium:',
        closing:
          'Surat keterangan lulus sementara ini diterbitkan sambil menunggu pencetakan ijazah dan transkrip akademik resmi untuk dipergunakan sebagaimana mestinya.',
      };
    case 'Surat Izin Penelitian':
      return {
        heading: 'SURAT IZIN PENELITIAN',
        opening:
          'Dekan Fakultas Sains dan Teknologi UIN Sunan Kalijaga Yogyakarta mengajukan permohonan izin pelaksanaan penelitian tugas akhir/skripsi bagi mahasiswa berikut:',
        closing:
          'Besar harapan kami agar instansi/lembaga terkait dapat memberikan izin dan akses data penelitian yang diperlukan sesuai ketentuan akademik yang berlaku.',
      };
    case 'Surat Pengantar Magang':
      return {
        heading: 'SURAT PENGANTAR MAGANG',
        opening:
          'Dekan Fakultas Sains dan Teknologi UIN Sunan Kalijaga Yogyakarta merekomendasikan dan mengantarkan mahasiswa di bawah ini untuk melaksanakan program Praktik Kerja Lapangan / Magang:',
        closing:
          'Demikian surat pengantar magang ini diterbitkan untuk dapat dipertimbangkan dan dipergunakan sebagaimana mestinya.',
      };
    case 'Surat Aktif Mahasiswa':
    default:
      return {
        heading: 'SURAT KETERANGAN AKTIF KULIAH',
        opening:
          'Dekan Fakultas Sains dan Teknologi UIN Sunan Kalijaga Yogyakarta menerangkan bahwa:',
        closing:
          'Adalah benar-benar mahasiswa aktif pada Semester Gasal Tahun Akademik 2026/2027. Surat keterangan aktif kuliah ini dibuat untuk dipergunakan sebagaimana mestinya.',
      };
  }
}

export function downloadStandaloneHtml(filename: string, htmlContent: string): boolean {
  try {
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}

export function buildOfficialLetterHtml(params: {
  student: StudentSummary;
  letterTitle: string;
  letterNumber: string;
  domisili: string;
  issuedDate: string;
}): string {
  const { student, letterTitle, letterNumber, domisili, issuedDate } = params;
  const copy = getOfficialLetterCopy(letterTitle);
  const safeName = escapeHtml(student.name);
  const safeNim = escapeHtml(student.nim);
  const safeProdi = escapeHtml(student.programStudi);
  const safeFakultas = escapeHtml(student.fakultas);
  const safeDomisili = escapeHtml(domisili);
  const safeHeading = escapeHtml(copy.heading);
  const safeNomor = escapeHtml(letterNumber);
  const safeDate = escapeHtml(issuedDate);

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeHeading} — ${safeNim}</title>
  <style>
    body { font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif; margin: 0; padding: 32px 16px; background: #F3F6F4; color: #101915; }
    .sheet { max-width: 720px; margin: 0 auto; background: #FFFFFF; border: 1px solid #DCE3DF; border-radius: 16px; padding: 36px; box-shadow: 0 14px 34px -12px rgba(16, 25, 21, 0.14); }
    .kop { border-bottom: 2px solid #0F5236; padding-bottom: 14px; margin-bottom: 24px; }
    .kementerian { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; color: #0F5236; text-transform: uppercase; }
    .kampus { font-size: 16px; font-weight: 800; margin-top: 2px; }
    .alamat { font-size: 12px; color: #4E5D55; margin-top: 2px; }
    .judul-wrap { text-align: center; margin-bottom: 24px; }
    .judul { font-size: 16px; font-weight: 800; text-decoration: underline; text-underline-offset: 4px; margin: 0 0 6px; }
    .nomor { font-size: 12px; color: #4E5D55; font-family: ui-monospace, Menlo, monospace; }
    .isi { font-size: 14px; line-height: 1.65; }
    .biodata { margin: 16px 0; padding-left: 14px; border-left: 3px solid rgba(15, 82, 54, 0.3); }
    .row { display: flex; margin-bottom: 6px; }
    .label { width: 110px; color: #4E5D55; flex-shrink: 0; }
    .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #DCE3DF; }
    .ttd-date { font-size: 12px; color: #4E5D55; }
    .ttd-role { font-size: 13px; font-weight: 700; color: #0F5236; margin-top: 4px; }
    .qr-box { border: 1px solid rgba(15, 82, 54, 0.3); background: #F8FAF9; border-radius: 10px; padding: 10px 14px; font-size: 11px; font-family: ui-monospace, Menlo, monospace; color: #0F5236; text-align: center; }
    @media print { body { background: #FFFFFF; padding: 0; } .sheet { border: none; box-shadow: none; } }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="kop">
      <div class="kementerian">Kementerian Agama Republik Indonesia</div>
      <div class="kampus">UIN Sunan Kalijaga Yogyakarta</div>
      <div class="alamat">${safeFakultas} · Jl. Marsda Adisucipto, Yogyakarta</div>
    </header>
    <div class="judul-wrap">
      <h1 class="judul">${safeHeading}</h1>
      <div class="nomor">Nomor: ${safeNomor}</div>
    </div>
    <section class="isi">
      <p>${escapeHtml(copy.opening)}</p>
      <div class="biodata">
        <div class="row"><span class="label">Nama</span><span><strong>: ${safeName}</strong></span></div>
        <div class="row"><span class="label">NIM</span><span><strong>: ${safeNim}</strong></span></div>
        <div class="row"><span class="label">Prodi</span><span>: ${safeProdi}</span></div>
        <div class="row"><span class="label">Domisili</span><span>: ${safeDomisili}</span></div>
      </div>
      <p>${escapeHtml(copy.closing)}</p>
    </section>
    <footer class="footer">
      <div>
        <div class="ttd-date">Yogyakarta, ${safeDate}</div>
        <div class="ttd-role">Terverifikasi Digital TU FST</div>
      </div>
      <div class="qr-box">QR VERIFIED<br/>${safeNomor}</div>
    </footer>
  </main>
</body>
</html>`;
}

export function buildTranscriptHtml(params: {
  student: StudentSummary;
  ipk: string;
  totalSks: string;
  courses: Array<[string, string, string]>;
  issuedDate: string;
}): string {
  const { student, ipk, totalSks, courses, issuedDate } = params;
  const safeName = escapeHtml(student.name);
  const safeNim = escapeHtml(student.nim);
  const safeProdi = escapeHtml(student.programStudi);
  const safeFakultas = escapeHtml(student.fakultas);
  const safeIpk = escapeHtml(ipk);
  const safeSks = escapeHtml(totalSks);
  const safeDate = escapeHtml(issuedDate);

  const rowsHtml = courses
    .map(([courseName, sks, grade]) => {
      const cleanName = escapeHtml(courseName.replace(/^\d+\.\s*/, ''));
      const cleanSks = escapeHtml(sks);
      const cleanGrade = escapeHtml(grade);
      return `<tr><td>${cleanName}</td><td style="text-align:center">${cleanSks}</td><td style="text-align:right;font-weight:700;color:${grade === 'A' ? '#0F5236' : '#101915'}">${cleanGrade}</td></tr>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Transkrip Nilai Sementara — ${safeNim}</title>
  <style>
    body { font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif; margin: 0; padding: 32px 16px; background: #F3F6F4; color: #101915; }
    .sheet { max-width: 720px; margin: 0 auto; background: #FFFFFF; border: 1px solid #DCE3DF; border-radius: 16px; padding: 36px; box-shadow: 0 14px 34px -12px rgba(16, 25, 21, 0.14); }
    .kop { border-bottom: 2px solid #0F5236; padding-bottom: 14px; margin-bottom: 22px; }
    .kampus { font-size: 16px; font-weight: 800; }
    .sub { font-size: 12px; color: #4E5D55; margin-top: 2px; }
    .judul-wrap { text-align: center; margin-bottom: 20px; }
    .judul { font-size: 16px; font-weight: 800; margin: 0 0 4px; }
    .mhs { font-size: 13px; color: #4E5D55; font-family: ui-monospace, Menlo, monospace; }
    table { width: 100%; border-collapse: collapse; border: 1px solid #DCE3DF; font-size: 13px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #DCE3DF; text-align: left; }
    th { background: #F3F6F4; font-weight: 700; }
    .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 24px; padding-top: 14px; border-top: 1px solid #DCE3DF; }
    .summary { font-size: 14px; font-weight: 800; font-family: ui-monospace, Menlo, monospace; }
    .note { font-size: 12px; font-weight: 600; color: #0F5236; margin-top: 4px; }
    .qr-box { border: 1px solid rgba(15, 82, 54, 0.3); background: #F8FAF9; border-radius: 10px; padding: 10px 14px; font-size: 11px; font-family: ui-monospace, Menlo, monospace; color: #0F5236; text-align: center; }
    @media print { body { background: #FFFFFF; padding: 0; } .sheet { border: none; box-shadow: none; } }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="kop">
      <div class="kampus">UIN Sunan Kalijaga Yogyakarta</div>
      <div class="sub">${safeFakultas} · ${safeProdi}</div>
    </header>
    <div class="judul-wrap">
      <h1 class="judul">TRANSKRIP NILAI SEMENTARA</h1>
      <div class="mhs">${safeName} — ${safeNim}</div>
    </div>
    <table>
      <thead>
        <tr><th>Mata Kuliah</th><th style="text-align:center;width:64px">SKS</th><th style="text-align:right;width:64px">Nilai</th></tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
    <footer class="footer">
      <div>
        <div class="summary">IPK: ${safeIpk} | Total: ${safeSks}</div>
        <div class="note">Dokumen Sah Akademik Digital · ${safeDate}</div>
      </div>
      <div class="qr-box">QR VERIFIED<br/>NIM ${safeNim}</div>
    </footer>
  </main>
</body>
</html>`;
}
