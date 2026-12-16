# SIA UIN Sunan Kalijaga — Prototipe Web Mobile

Prototipe interaktif layanan Sistem Informasi Akademik (SIA) Universitas Islam Negeri Sunan Kalijaga Yogyakarta dengan antarmuka **Liquid Glass (`lg-glass`)**, dukungan tema terang/gelap, mode Reduce Motion, mode Full Screen, dan standar aksesibilitas WCAG.

## Akun Demo Prototipe

- **NIM**: `26106050100`
- **Kata Sandi**: `kalijaga2026`

## Fitur & Layar

1. **Login Akademik**: Validasi NIM 11 digit, penolakan kata sandi kosong/salah, modal Lupa Kata Sandi (`@student.uin-suka.ac.id`), dan Pusat Bantuan.
2. **Dashboard Mahasiswa**: Ringkasan identitas, IPK kumulatif, total SKS, serta akses cepat 4 modul utama.
3. **Pengajuan Surat**: Pilihan jenis surat akademik dengan daftar persyaratan dinamis, unggah berkas asli (validasi tipe & ukuran), konfirmasi autofill data diri, serta nomor referensi sesi.
4. **Live Tracker & Notifikasi**: Pemantauan progres pengajuan (`Diproses` / `Selesai`), detail tahapan, pratinjau notifikasi lock screen dengan jam sistem aktual, dan pratinjau **Surat ber-QR**.
5. **Transkrip Nilai**: Pemilihan rentang semester, pratinjau lembar transkrip resmi ber-QR, dan pengunduhan dokumen HTML mandiri.
6. **Administrasi Akademik**: Pengajuan Cuti Kuliah, Seminar Proposal (Sempro), dan Keringanan UKT dengan validasi panjang keterangan dan ukuran berkas PDF.
7. **Pengaturan Akun & Sidebar Navigasi**: Pengaturan notifikasi push dan navigasi lintas modul dengan dukungan URL hash.

## Menjalankan Secara Lokal

```bash
npm install --legacy-peer-deps
npm run dev
```

Buka `http://localhost:3000` di peramban.

## Verifikasi Build & Tipe

```bash
npm run lint
npm run build
```

## Publikasi GitHub Pages

Proyek ini telah dikonfigurasi untuk build statis (`base: './'` dan salinan `404.html` di `dist/`) serta workflow otomatis di `.github/workflows/deploy.yml`.
