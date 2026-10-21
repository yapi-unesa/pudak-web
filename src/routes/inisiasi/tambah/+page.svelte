<script>
    import { db, dbActions } from '$lib/db.svelte.js';
    import { ArrowLeft, ChevronRight } from 'lucide-svelte';
    import { goto } from '$app/navigation';

    let pilar = $state('Ekonomi, Lingkungan');
    let namaProgram = $state('');
    let posAnggaran = $state('Bina Wilayah');
    let tanggal = $state(new Date().toISOString().split('T')[0]);
    let rencanaNilai = $state('75.000.000');
    let deskripsi = $state('Penguatan ekosistem pelaku usaha mikro kecil berbasis sentra pangan olahan di Ring 1 guna mendorong percepatan legalitas NIB dan standarisasi higienitas pasar regional.');
    let targetOutput = $state('30 UMKM binaan berfasilitas sertifikasi halal & kemasan modern');

    let kodeProgram = $state('Ekonomi-00001');

    $effect(() => {
        const prefix = pilar.split(',')[0].trim() || 'Ekonomi';
        const num = (db.inisiasi.length + 1).toString().padStart(5, '0');
        kodeProgram = `${prefix}-${num}`;
    });

    function formatRupiahInput(val) {
        if (!val) return '';
        const numberString = String(val).replace(/[^,\d]/g, '');
        return numberString ? Number(numberString).toLocaleString('id-ID') : '';
    }

    function onNilaiInput(e) {
        const val = e.target.value;
        rencanaNilai = formatRupiahInput(val);
    }

    function handleCancel() {
        goto('/inisiasi');
    }

    function handleSave(statusChoice = 'ONPROGRES') {
        if (!namaProgram.trim()) {
            alert('Mohon masukkan Nama Program Inisiasi terlebih dahulu!');
            return;
        }

        const rawNilai = rencanaNilai ? String(rencanaNilai).replace(/\D/g, '') : '0';
        const formattedNilai = rawNilai && Number(rawNilai) > 0 ? `Rp ${Number(rawNilai).toLocaleString('id-ID')}` : 'Rp 0';

        dbActions.addInisiasi({
            kode: kodeProgram,
            pilar: pilar,
            nama: namaProgram.trim(),
            posAnggaran: posAnggaran,
            tanggal: tanggal || new Date().toISOString().split('T')[0],
            realisasi: formattedNilai,
            status: statusChoice,
            deskripsi: deskripsi.trim(),
            targetOutput: targetOutput.trim()
        });

        goto('/inisiasi');
    }
</script>

<div class="p-8 max-w-5xl mx-auto space-y-6 font-sans">
    
    <!-- Header & Breadcrumbs -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <div class="flex items-center gap-2 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                <span>MODUL PROGRAM</span>
                <ChevronRight size={12} />
                <span>INISIASI PROGRAM</span>
                <ChevronRight size={12} />
                <span class="text-emerald-600">TAMBAH PROGRAM INISIASI</span>
            </div>
            <h1 class="text-2xl font-bold text-slate-800 dark:text-white">Tambah Program Baru</h1>
        </div>
        
        <a href="/inisiasi" class="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <ArrowLeft size={16} /> Kembali ke Daftar Inisiasi
        </a>
    </div>

    <!-- Section 1: Klasifikasi & Identitas Program (dengan tanggal & pagu) -->
    <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-6 mt-4">
        <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">1</div>
            <h2 class="text-lg font-bold text-slate-800 dark:text-white">Klasifikasi & Identitas Program</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700 dark:text-slate-300">Kode Program <span class="text-red-500">*</span></label>
                <input type="text" bind:value={kodeProgram} class="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/50 px-4 py-2.5 text-sm font-bold text-blue-800 dark:text-blue-400 focus:outline-none" />
            </div>

            <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700 dark:text-slate-300">Pilar / Kategori Utama CSR <span class="text-red-500">*</span></label>
                <select bind:value={pilar} class="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500">
                    <option value="Ekonomi, Lingkungan">Ekonomi, Lingkungan</option>
                    <option value="Sosial, Ekonomi">Sosial, Ekonomi</option>
                    <option value="Ekonomi">Ekonomi</option>
                    <option value="Lingkungan">Lingkungan</option>
                    <option value="Sosial">Sosial</option>
                    <option value="Hukum & Tata Kelola">Hukum & Tata Kelola</option>
                </select>
            </div>
        </div>

        <div class="space-y-1.5">
            <label class="text-xs font-bold text-slate-700 dark:text-slate-300">Nama Program Inisiasi <span class="text-red-500">*</span></label>
            <input type="text" bind:value={namaProgram} placeholder="Contoh: Bina Ekonomi Mandiri" class="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" />
        </div>

        <!-- Tanggal Pelaksanaan & Rencana Nilai Realisasi (Dipindah ke atas / Klasifikasi) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700 dark:text-slate-300">Tanggal Pelaksanaan Kegiatan <span class="text-red-500">*</span></label>
                <input type="date" bind:value={tanggal} class="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500" />
            </div>

            <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700 dark:text-slate-300">Rencana Nilai Realisasi / Pagu (Rp) <span class="text-red-500">*</span></label>
                <div class="flex items-center">
                    <span class="px-4 py-2.5 rounded-l-md border border-r-0 border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-sm font-semibold text-slate-500 dark:text-slate-400">Rp</span>
                    <input type="text" value={rencanaNilai} oninput={onNilaiInput} placeholder="75.000.000" class="w-full rounded-r-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                </div>
            </div>
        </div>

        <div class="space-y-3">
            <label class="text-xs font-bold text-slate-700 dark:text-slate-300">Pos Alokasi Anggaran (Divisi Induk) <span class="text-red-500">*</span></label>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label class="flex items-center gap-3 p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    <input type="radio" bind:group={posAnggaran} value="Bina Wilayah" class="w-4 h-4 text-emerald-600 border-slate-300 focus:ring-emerald-500" />
                    <span class="text-sm font-semibold text-slate-700 dark:text-slate-200">Bina Wilayah</span>
                </label>
                <label class="flex items-center gap-3 p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    <input type="radio" bind:group={posAnggaran} value="Kehumasan" class="w-4 h-4 text-emerald-600 border-slate-300 focus:ring-emerald-500" />
                    <span class="text-sm font-semibold text-slate-700 dark:text-slate-200">Kehumasan</span>
                </label>
            </div>
        </div>
    </div>

    <!-- Section 2: Rincian Justifikasi & Pelaksana Internal -->
    <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-6">
        <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">2</div>
            <h2 class="text-lg font-bold text-slate-800 dark:text-white">Rincian Justifikasi & Pelaksana Internal</h2>
        </div>

        <div class="space-y-1.5">
            <label class="text-xs font-bold text-slate-700 dark:text-slate-300">Deskripsi & Tujuan Inisiasi Program</label>
            <textarea bind:value={deskripsi} rows="3" placeholder="Masukkan deskripsi dan tujuan inisiasi program..." class="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed"></textarea>
        </div>

        <div class="space-y-1.5">
            <label class="text-xs font-bold text-slate-700 dark:text-slate-300">Target Output / Kuantitas Manfaat</label>
            <textarea bind:value={targetOutput} rows="2" placeholder="Masukkan target manfaat atau sasaran..." class="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed"></textarea>
            <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Parameter evaluasi kelayakan realisasi triwulan.</p>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-col sm:flex-row justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button type="button" onclick={handleCancel} class="px-6 py-2.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold rounded-lg text-sm transition-colors">
                Batal & Keluar
            </button>
            <div class="flex flex-col sm:flex-row gap-3">
                <button type="button" onclick={() => handleSave('DRAFT')} class="px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg text-sm transition-colors">
                    Simpan sebagai Draft
                </button>
                <button type="button" onclick={() => handleSave('ONPROGRES')} class="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm transition-colors shadow-sm">
                    Simpan & Daftarkan Program Inisiasi
                </button>
            </div>
        </div>
    </div>
</div>
