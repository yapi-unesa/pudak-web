# Product Requirements Document (PRD): PUDAK (Pusat Administrasi Komunitas & Lembaga)

## 1. Latar Belakang & Tujuan

- **Konteks**: PUDAK adalah sistem informasi departemen komunikasi korporat di bawah ekosistem "Publika" yang dikelola oleh sekretaris perusahaan
- **Tujuan**: Membangun Minimum Viable Product (MVP) berstandar _enterprise_ yang merangkum seluruh administrasi CSR dan hubungan komunitas secara terpusat dalam kurun waktu 45 hari masa magang.

## 2. Target Pengguna

- **Internal**: Tim departemen komunikasi korporat dan Pimpinan Korporasi.

## 3. Cakupan 10 Menu Utama (Core Features)

1. **Dashboard**: Pusat kendali metrik real-time (total proposal, serapan anggaran, dan ringkasan status).
2. **Manajemen Proposal**: Pencatatan usulan baru, penyaringan wilayah (_Ring 1, 2, dst._), dan pelacakan alur verifikasi.
3. **Realisasi & Detail Proposal**: Halaman pemantauan pelaksanaan, lembar telaah, hingga cetak dokumen (SPK, Kuitansi, BAP).
4. **Data KL**: Monografi, profil, dan rekam jejak Komunitas & Lembaga mitra binaan.
5. **Info Anggaran**: Pemantauan pagu anggaran secara _real-time_ dan riwayat pemotongan per kode rekening.
6. **Kunjungan Industri**: Penjadwalan, kuota harian, dan perizinan kunjungan edukasi instansi/sekolah ke fasilitas perusahaan.
7. **Laporan Keluhan**: Portal penerimaan aduan masyarakat, eskalasi isu lingkungan, dan status penanganan investigasi.
8. **Kalender Kegiatan**: Agenda terpadu yang menyatukan jadwal rapat pleno, kegiatan komunitas, dan agenda pabrik.
9. **Inisiasi**: Modul perencanaan dan usulan rintisan program sosial/bina wilayah baru.
10. **Dokumen KL**: Arsip penyimpanan regulasi, SK, SOP, dan berkas legalitas Komunitas & Lembaga.

sesuai di folder figma

## 4. Perancangan Basis Data SQL (Relational Database)

Menggunakan database relasional (MySQL/PostgreSQL) dengan relasi entitas utama:

- `users`: Menyimpan kredensial admin dan staf verifikator.
- `proposals`: Menyimpan data usulan, jenis, kategori, nilai usulan, dan status alur.
- `community_institutions` (Data KL): Menyimpan informasi profil lembaga mitra.
- `budgets`: Mengelola pagu anggaran, sisa limit, dan transaksi keuangan.
- `industry_visits`: Menyimpan data kunjungan instansi dan kuota.
- `complaints`: Menyimpan riwayat keluhan warga dan status investigasi.
- `documents`: Menyimpan metadata arsip digital (Dokumen KL & berkas proposal).

## 5. Batasan Ruang Lingkup (Out of Scope untuk MVP 45 Hari)

- Integrasi _live API_ langsung ke server pusat BUMN (mock SQL lokal).
- Sistem notifikasi SMS/WhatsApp gateway komersial (disimulasikan via status antarmuka).
