<script>
    import { Search, Download, Eye, LayoutGrid, List, FileText, FileSpreadsheet, File, FolderDown, X, ExternalLink, Copy, Check } from 'lucide-svelte';

    let searchQuery = $state('');
    let selectedFormat = $state('Semua');
    let viewMode = $state('grid'); // 'grid' | 'list'

    // Modal preview state
    let previewFile = $state(null);
    let copiedText = $state(false);

    const documents = [
        {
            id: 1,
            title: 'Panduan Cara Membuka Web PUDAK',
            filename: 'PANDUAN_CARA_MEMBUKA_WEB_PUDAK.txt',
            format: 'TXT',
            size: '6.7 KB',
            category: 'Dokumentasi Sistem',
            url: '/dokumen/PANDUAN_CARA_MEMBUKA_WEB_PUDAK.txt',
            isReal: true,
            desc: 'Dokumentasi tutorial lengkap langkah-langkah menjalankan dan membuka website PUDAK.'
        },
        {
            id: 2,
            title: 'Daftar Yayasan & Pesantren - PUDAK',
            filename: 'Daftar Yayasan & Pesantren - PUDAK.pdf',
            format: 'PDF',
            size: '3.4 MB',
            category: 'Kelembagaan',
            url: '/dokumen/Daftar Yayasan & Pesantren - PUDAK.pdf',
            isReal: true,
            desc: 'Data direktori yayasan dan pesantren mitra binaan Petrokimia Gresik.'
        },
        {
            id: 3,
            title: 'Data Monografi Desa - PUDAK',
            filename: 'Data Monografi Desa - PUDAK.pdf',
            format: 'PDF',
            size: '4.0 MB',
            category: 'Monografi Wilayah',
            url: '/dokumen/Data Monografi Desa - PUDAK.pdf',
            isReal: true,
            desc: 'Profil monografi demografi wilayah binaan Ring 1 Petrokimia Gresik.'
        },
        {
            id: 4,
            title: 'Direktori Forkopimda - PUDAK',
            filename: 'Direktori Forkopimda - PUDAK.pdf',
            format: 'PDF',
            size: '2.7 MB',
            category: 'Pemerintahan',
            url: '/dokumen/Direktori Forkopimda - PUDAK.pdf',
            isReal: true,
            desc: 'Buku kontak dan data instansi Forkopimda Kabupaten Gresik.'
        },
        {
            id: 5,
            title: 'Template Berita Acara & Legalitas',
            filename: 'Template_Berita_Acara_Legalitas.docx',
            format: 'DOCX',
            size: '1.2 MB',
            category: 'Template Legal',
            url: '#',
            isReal: false,
            desc: 'Format baku berita acara serah terima bantuan sarana prasarana.'
        },
        {
            id: 6,
            title: 'Rekapitulasi Anggaran Bulanan',
            filename: 'Rekapitulasi_Anggaran_Bulanan.xlsx',
            format: 'XLSX',
            size: '4.8 MB',
            category: 'Anggaran & Keuangan',
            url: '#',
            isReal: false,
            desc: 'Tabel lembar kerja serapan pagu anggaran TJSL per bulan.'
        },
        {
            id: 7,
            title: 'Evaluasi Proposal & Verifikasi',
            filename: 'Evaluasi.pdf',
            format: 'PDF',
            size: '7.9 MB',
            category: 'Evaluasi Proposal',
            url: '/dokumen/Evaluasi.pdf',
            isReal: true,
            desc: 'Lembar evaluasi kelayakan usulan bantuan dana dan sarana prasarana.'
        },
        {
            id: 8,
            title: 'History & Riwayat Penyaluran',
            filename: 'History.pdf',
            format: 'PDF',
            size: '3.2 MB',
            category: 'Histori Penyaluran',
            url: '/dokumen/History.pdf',
            isReal: true,
            desc: 'Laporan rekam jejak penyaluran bantuan kemitraan tahun sebelumnya.'
        },
        {
            id: 9,
            title: 'Formulir Verifikasi Lapangan',
            filename: 'Formulir_Verifikasi_Lapangan.docx',
            format: 'DOCX',
            size: '2.4 MB',
            category: 'Dokumen Lapangan',
            url: '#',
            isReal: false,
            desc: 'Instrumen survei fisik kelayakan calon penerima manfaat program.'
        },
        {
            id: 10,
            title: 'Laporan Penyaluran Triwulan',
            filename: 'Laporan_Penyaluran_Triwulan.xlsx',
            format: 'XLSX',
            size: '3.1 MB',
            category: 'Laporan Keuangan',
            url: '#',
            isReal: false,
            desc: 'Laporan konsolidasi serapan dana bantuan bina wilayah triwulan.'
        },
        {
            id: 11,
            title: 'Justifikasi & Pelaksana Internal',
            filename: 'Justifikasi.pdf',
            format: 'PDF',
            size: '3.8 MB',
            category: 'Justifikasi Program',
            url: '/dokumen/Justifikasi.pdf',
            isReal: true,
            desc: 'Berkas justifikasi kebutuhan program inisiasi dan personil pelaksana.'
        },
        {
            id: 12,
            title: 'Kalender Kegiatan & Agenda TJSL',
            filename: 'KALENDER KEGIATAN.pdf',
            format: 'PDF',
            size: '3.7 MB',
            category: 'Agenda & Event',
            url: '/dokumen/KALENDER KEGIATAN.pdf',
            isReal: true,
            desc: 'Jadwal dan linimasa seluruh rangkaian kegiatan TJSL dan kehumasan.'
        },
        {
            id: 13,
            title: 'Info Anggaran TJSL',
            filename: 'INFO ANGGARAN.pdf',
            format: 'PDF',
            size: '4.9 MB',
            category: 'Anggaran & Keuangan',
            url: '/dokumen/INFO ANGGARAN.pdf',
            isReal: true,
            desc: 'Ringkasan pagu alokasi Bina Wilayah dan Kehumasan tahun berjalan.'
        },
        {
            id: 14,
            title: 'Inisiasi Program & Sub Program',
            filename: 'Inisiasi.pdf',
            format: 'PDF',
            size: '2.3 MB',
            category: 'Inisiasi',
            url: '/dokumen/Inisiasi.pdf',
            isReal: true,
            desc: 'Rancangan inisiasi program baru dan penetapan target manfaat.'
        },
        {
            id: 15,
            title: 'Laporan Kunjungan Industri',
            filename: 'Kunjungan Industri.pdf',
            format: 'PDF',
            size: '4.8 MB',
            category: 'Kunjungan Industri',
            url: '/dokumen/Kunjungan Industri.pdf',
            isReal: true,
            desc: 'Berkas rekapitulasi penerimaan studi ekskursi dan kunjungan pabrik.'
        },
        {
            id: 16,
            title: 'Laporan Penanganan Keluhan',
            filename: 'Laporan Keluhan.pdf',
            format: 'PDF',
            size: '5.4 MB',
            category: 'Aspirasi & Keluhan',
            url: '/dokumen/Laporan Keluhan.pdf',
            isReal: true,
            desc: 'Dokumentasi penanganan keluhan dan tindak lanjut aspirasi warga sekitar.'
        }
    ];

    let filteredDocs = $derived(
        documents.filter((doc) => {
            const matchesQuery =
                !searchQuery.trim() ||
                doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                doc.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
                doc.category.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesFormat =
                selectedFormat === 'Semua' || doc.format.toUpperCase() === selectedFormat.toUpperCase();

            return matchesQuery && matchesFormat;
        })
    );

    let tutorialContent = $state('');

    async function loadTutorialText() {
        if (!tutorialContent) {
            try {
                const res = await fetch('/dokumen/PANDUAN_CARA_MEMBUKA_WEB_PUDAK.txt');
                if (res.ok) {
                    tutorialContent = await res.text();
                }
            } catch (e) {
                tutorialContent = 'Gagal memuat isi dokumen tutorial.';
            }
        }
    }

    async function openPreview(doc) {
        previewFile = doc;
        copiedText = false;
        if (doc.format === 'TXT') {
            await loadTutorialText();
        }
    }

    function closePreview() {
        previewFile = null;
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text);
        copiedText = true;
        setTimeout(() => (copiedText = false), 2000);
    }

    function handleDownloadAll() {
        alert('Memulai pengunduhan seluruh arsip Dokumen KL (.ZIP)...');
    }
</script>

<svelte:head>
    <title>Dokumen KL – Berkas & Arsip Resmi | PUDAK</title>
</svelte:head>

<div class="p-6 md:p-8 max-w-7xl mx-auto space-y-6 font-sans">
    
    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 class="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                Dokumen KL – Berkas & Arsip Resmi
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Pusat repositori digital monografi, regulasi, dan arsip pendukung program kemitraan & bantuan
            </p>
        </div>
        
        <button
            onclick={handleDownloadAll}
            class="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
        >
            <FolderDown size={16} class="text-blue-600 dark:text-blue-400" />
            <span>Unduh Semua (.ZIP)</span>
        </button>
    </div>

    <!-- Search & Filter Bar -->
    <div class="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700 p-3 md:p-4 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <!-- Search Input -->
        <div class="relative flex-1">
            <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                <Search size={16} class="text-slate-400" />
            </div>
            <input
                type="text"
                bind:value={searchQuery}
                placeholder="Cari nama dokumen, nomor SK, departemen, atau kata kunci arsip..."
                class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 py-2.5 pr-4 pl-10 text-sm text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all placeholder:text-slate-400"
            />
        </div>

        <!-- Format Filter & View Mode Switcher -->
        <div class="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
            <div class="flex items-center gap-2">
                <span class="text-xs font-medium text-slate-400">Format:</span>
                <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                    {#each ['Semua', 'PDF', 'DOCX', 'XLSX', 'TXT'] as fmt}
                        <button
                            onclick={() => (selectedFormat = fmt)}
                            class="px-3 py-1 rounded-lg text-xs font-semibold transition-all {selectedFormat === fmt
                                ? 'bg-slate-800 text-white dark:bg-blue-600 shadow-sm'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}"
                        >
                            {fmt}
                        </button>
                    {/each}
                </div>
            </div>

            <div class="h-6 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

            <!-- View Mode Switcher -->
            <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                <button
                    onclick={() => (viewMode = 'grid')}
                    title="Tampilan Grid"
                    class="p-1.5 rounded-lg transition-all {viewMode === 'grid'
                        ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}"
                >
                    <LayoutGrid size={16} />
                </button>
                <button
                    onclick={() => (viewMode = 'list')}
                    title="Tampilan Tabel / List"
                    class="p-1.5 rounded-lg transition-all {viewMode === 'list'
                        ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}"
                >
                    <List size={16} />
                </button>
            </div>
        </div>
    </div>

    <!-- Content: Grid or List -->
    {#if filteredDocs.length === 0}
        <div class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-16 text-center">
            <FileText size={40} class="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">Tidak ada dokumen yang sesuai dengan pencarian Anda.</p>
            <p class="text-xs text-slate-400 mt-1">Coba gunakan kata kunci lain atau ubah filter format.</p>
        </div>
    {:else if viewMode === 'grid'}
        <!-- Cards Grid View (Matching Screenshot Layout) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {#each filteredDocs as doc}
                <div class="group flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-600 transition-all">
                    <div class="space-y-4">
                        <!-- Icon Badge -->
                        <div class="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-xs {
                            doc.format === 'PDF' 
                                ? 'bg-red-50 text-red-500 border border-red-100 dark:bg-red-950/40 dark:border-red-900/40 dark:text-red-400' 
                                : doc.format === 'DOCX'
                                ? 'bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-950/40 dark:border-blue-900/40 dark:text-blue-400'
                                : doc.format === 'XLSX'
                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/40 dark:border-emerald-900/40 dark:text-emerald-400'
                                : 'bg-purple-50 text-purple-600 border border-purple-100 dark:bg-purple-950/40 dark:border-purple-900/40 dark:text-purple-400'
                        }">
                            {#if doc.format === 'PDF'}
                                <FileText size={20} />
                            {:else if doc.format === 'DOCX'}
                                <FileText size={20} />
                            {:else if doc.format === 'XLSX'}
                                <FileSpreadsheet size={20} />
                            {:else}
                                <File size={20} />
                            {/if}
                        </div>

                        <!-- Title & Meta -->
                        <div>
                            <h3 class="font-bold text-slate-800 dark:text-white text-base leading-snug line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" title={doc.title}>
                                {doc.title}
                            </h3>
                            <p class="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wider">
                                {doc.format} &bull; {doc.size}
                            </p>
                        </div>
                    </div>

                    <!-- Bottom Action Buttons (Matching Screenshot) -->
                    <div class="flex items-center gap-2.5 mt-6 pt-2 border-t border-slate-100 dark:border-slate-700/60">
                        <button
                            onclick={() => openPreview(doc)}
                            class="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                        >
                            <Eye size={14} class="text-blue-600 dark:text-blue-400" />
                            <span>Lihat</span>
                        </button>

                        {#if doc.isReal}
                            <a
                                href={doc.url}
                                download={doc.filename}
                                class="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-[#0b2b66] hover:bg-[#071d47] text-white transition-colors shadow-sm"
                            >
                                <Download size={14} />
                                <span>Unduh</span>
                            </a>
                        {:else}
                            <button
                                onclick={() => alert(`Mengunduh berkas template: ${doc.filename}`)}
                                class="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-[#0b2b66] hover:bg-[#071d47] text-white transition-colors shadow-sm"
                            >
                                <Download size={14} />
                                <span>Unduh</span>
                            </button>
                        {/if}
                    </div>
                </div>
            {/each}
        </div>
    {:else}
        <!-- List / Table View -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                    <thead class="bg-slate-50 dark:bg-slate-800/80 text-xs uppercase font-bold text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                            <th class="px-6 py-4">Format</th>
                            <th class="px-6 py-4">Nama Dokumen</th>
                            <th class="px-6 py-4">Kategori</th>
                            <th class="px-6 py-4 text-center">Ukuran</th>
                            <th class="px-6 py-4 text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                        {#each filteredDocs as doc}
                            <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold {
                                        doc.format === 'PDF' 
                                            ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' 
                                            : doc.format === 'DOCX'
                                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                                            : doc.format === 'XLSX'
                                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400'
                                            : 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400'
                                    }">
                                        {doc.format}
                                    </span>
                                </td>
                                <td class="px-6 py-4 font-bold text-slate-800 dark:text-white">
                                    {doc.title}
                                    <div class="text-xs font-normal text-slate-400 mt-0.5">{doc.filename}</div>
                                </td>
                                <td class="px-6 py-4 text-slate-500 dark:text-slate-400">
                                    {doc.category}
                                </td>
                                <td class="px-6 py-4 text-center text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                    {doc.size}
                                </td>
                                <td class="px-6 py-4 text-center whitespace-nowrap">
                                    <div class="flex items-center justify-center gap-2">
                                        <button
                                            onclick={() => openPreview(doc)}
                                            class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 transition-colors"
                                        >
                                            <Eye size={14} class="text-blue-600" />
                                            <span>Lihat</span>
                                        </button>
                                        {#if doc.isReal}
                                            <a
                                                href={doc.url}
                                                download={doc.filename}
                                                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0b2b66] text-white hover:bg-[#071d47] transition-colors"
                                            >
                                                <Download size={14} />
                                                <span>Unduh</span>
                                            </a>
                                        {:else}
                                            <button
                                                onclick={() => alert(`Mengunduh berkas: ${doc.filename}`)}
                                                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0b2b66] text-white hover:bg-[#071d47] transition-colors"
                                            >
                                                <Download size={14} />
                                                <span>Unduh</span>
                                            </button>
                                        {/if}
                                    </div>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        </div>
    {/if}
</div>

<!-- Modal Pratinjau Dokumen -->
{#if previewFile}
<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
        
        <!-- Modal Header -->
        <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4 bg-slate-50/50 dark:bg-slate-900/50">
            <div class="flex items-center gap-3">
                <span class="px-2.5 py-1 rounded-lg text-xs font-bold uppercase {
                    previewFile.format === 'PDF' ? 'bg-red-100 text-red-600' :
                    previewFile.format === 'DOCX' ? 'bg-blue-100 text-blue-600' :
                    previewFile.format === 'XLSX' ? 'bg-emerald-100 text-emerald-600' :
                    'bg-purple-100 text-purple-600'
                }">
                    {previewFile.format}
                </span>
                <div>
                    <h3 class="text-base font-bold text-slate-800 dark:text-white line-clamp-1">
                        {previewFile.title}
                    </h3>
                    <p class="text-xs text-slate-400">
                        {previewFile.filename} &bull; {previewFile.size}
                    </p>
                </div>
            </div>
            
            <button
                onclick={closePreview}
                class="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
                <X size={20} />
            </button>
        </div>

        <!-- Modal Body Content -->
        <div class="flex-1 overflow-y-auto p-6 space-y-4">
            {#if previewFile.format === 'TXT'}
                <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Isi Berkas Teks:</span>
                    <button
                        onclick={() => copyToClipboard(tutorialContent)}
                        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors"
                    >
                        {#if copiedText}
                            <Check size={14} class="text-emerald-500" />
                            <span class="text-emerald-600">Tersalin!</span>
                        {:else}
                            <Copy size={14} />
                            <span>Salin Teks</span>
                        {/if}
                    </button>
                </div>
                <pre class="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-[50vh] overflow-y-auto border border-slate-700 select-all">{tutorialContent || 'Memuat berkas panduan...'}</pre>
            {:else if previewFile.format === 'PDF'}
                <div class="space-y-4 text-center py-6">
                    <FileText size={48} class="mx-auto text-red-500 opacity-80" />
                    <div>
                        <h4 class="font-bold text-slate-800 dark:text-white">{previewFile.title}</h4>
                        <p class="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">{previewFile.desc}</p>
                    </div>
                    <div class="pt-2">
                        <a
                            href={previewFile.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm"
                        >
                            <ExternalLink size={16} />
                            <span>Buka Pratinjau PDF di Tab Baru</span>
                        </a>
                    </div>
                </div>
            {:else}
                <div class="space-y-3 text-center py-8">
                    {#if previewFile.format === 'DOCX'}
                        <FileText size={48} class="mx-auto text-blue-500 opacity-80" />
                    {:else}
                        <FileSpreadsheet size={48} class="mx-auto text-emerald-500 opacity-80" />
                    {/if}
                    <div>
                        <h4 class="font-bold text-slate-800 dark:text-white">{previewFile.title}</h4>
                        <p class="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">{previewFile.desc}</p>
                    </div>
                    <p class="text-xs text-slate-400">Berkas format {previewFile.format} dapat langsung diunduh ke komputer Anda.</p>
                </div>
            {/if}
        </div>

        <!-- Modal Footer -->
        <div class="border-t border-slate-100 dark:border-slate-700 px-6 py-4 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
            <span class="text-xs text-slate-400">Arsip Resmi PUDAK &bull; TA 2026</span>
            <div class="flex items-center gap-3">
                <button
                    onclick={closePreview}
                    class="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                >
                    Tutup
                </button>
                {#if previewFile.isReal}
                    <a
                        href={previewFile.url}
                        download={previewFile.filename}
                        class="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-[#0b2b66] hover:bg-[#071d47] text-white rounded-xl transition-colors shadow-sm"
                    >
                        <Download size={16} />
                        <span>Unduh Dokumen</span>
                    </a>
                {:else}
                    <button
                        onclick={() => alert(`Mengunduh berkas: ${previewFile.filename}`)}
                        class="flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-[#0b2b66] hover:bg-[#071d47] text-white rounded-xl transition-colors shadow-sm"
                    >
                        <Download size={16} />
                        <span>Unduh Dokumen</span>
                    </button>
                {/if}
            </div>
        </div>

    </div>
</div>
{/if}
