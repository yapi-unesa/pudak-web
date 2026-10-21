# Arsitektur & Rencana Implementasi - PUDAK

## 1. Tech Stack

- **Frontend Framework**: Svelte 5 (SvelteKit _file-based routing_).
- **Styling**: Tailwind CSS + plugin `@tailwindcss/forms`.
- **Database**: Relational SQL (MySQL/PostgreSQL) dengan dukungan penyimpanan dokumen langsung.
- **Icons**: Lucide Svelte.
- **Package Manager**: npm.

## 2. Struktur Direktori Proyek (10 Menu Utama & SQL Ready)

```text
src/
├── routes/
│   ├── +layout.svelte             # Kerangka global (Sidebar Navy 10 Menu & Header)
│   ├── +page.svelte               # 1. Dashboard
│   ├── proposal/                  # 2. Manajemen Proposal
│   ├── realisasi/                 # 3. Realisasi & Detail Proposal (SQL Document Binding)
│   ├── data-kl/                   # 4. Data KL
│   ├── anggaran/                  # 5. Info Anggaran
│   ├── kunjungan/                 # 6. Kunjungan Industri
│   ├── keluhan/                   # 7. Laporan Keluhan
│   ├── kalender/                  # 8. Kalender Kegiatan
│   ├── inisiasi/                  # 9. Inisiasi
│   └── dokumen-kl/                # 10. Dokumen KL
└── lib/
    └── db/
        └── schema.sql             # Definisi skema tabel SQL & relasi file
```
