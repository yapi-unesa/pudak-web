<script>
    import { db, dbActions } from '$lib/db.svelte.js';
	import { confirmModal } from '$lib/modal.svelte.js';
	import { toast } from '$lib/toast.svelte.js';
    import { Search, Trash2, FileText, ChevronLeft, ChevronRight, Eye, Check } from 'lucide-svelte';

    let searchQuery = $state('');
    let entriesToShow = $state(10);
    let currentPage = $state(1);

    // Modal detail view
    let selectedItem = $state(null);

    let filteredData = $derived(
        (db.inisiasi || []).filter((item) => {
            if (!searchQuery.trim()) return true;
            const q = searchQuery.toLowerCase();
            return (
                (item.kode && item.kode.toLowerCase().includes(q)) ||
                (item.nama && item.nama.toLowerCase().includes(q)) ||
                (item.pilar && item.pilar.toLowerCase().includes(q)) ||
                (item.posAnggaran && item.posAnggaran.toLowerCase().includes(q)) ||
                (item.status && item.status.toLowerCase().includes(q))
            );
        })
    );

    let totalPages = $derived(Math.max(1, Math.ceil(filteredData.length / entriesToShow)));
    let paginatedData = $derived(
        filteredData.slice((currentPage - 1) * entriesToShow, currentPage * entriesToShow)
    );

    function handleDelete(row) {
        confirmModal.open({
            title: 'Hapus Program Inisiasi',
            message: `Apakah Anda yakin ingin menghapus program "${row.nama || row.kode}"?`,
            confirmText: 'Ya, Hapus',
            danger: true,
            onConfirm: () => {
                dbActions.deleteInisiasi(row.id);
                toast.success(`Program "${row.nama || row.kode}" berhasil dihapus.`);
            }
        });
    }

    function openDetail(row) {
        selectedItem = row;
    }

    function closeDetail() {
        selectedItem = null;
    }
</script>

<div class="p-8 max-w-7xl mx-auto space-y-6">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 class="text-2xl font-bold text-slate-800 dark:text-white">Inisiasi Program & Sub Program</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Daftar program inisiasi payung dan rencana realisasi kegiatan</p>
        </div>
        <a href="/inisiasi/tambah" class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-semibold text-sm transition-colors shadow-sm flex items-center gap-2">
            + Tambah Program Baru
        </a>
    </div>

    <!-- Data Table Card -->
    <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
        <div class="p-4 flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
            <div class="flex items-center gap-2">
                <span class="text-sm text-slate-600 dark:text-slate-400">Show</span>
                <select bind:value={entriesToShow} onchange={() => (currentPage = 1)} class="rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1 text-sm text-slate-700 dark:text-slate-200 focus:border-emerald-500 focus:outline-none">
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                </select>
                <span class="text-sm text-slate-600 dark:text-slate-400">Entries</span>
            </div>
            <div class="flex items-center gap-2 w-full sm:w-auto">
                <span class="text-sm text-slate-600 dark:text-slate-400">Search :</span>
                <input type="text" bind:value={searchQuery} placeholder="Ketik untuk mencari..." class="w-full sm:w-64 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" />
            </div>
        </div>

        <div class="overflow-x-auto">
            <table class="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead class="bg-slate-50 dark:bg-slate-800/80 text-xs uppercase font-bold text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                        <th class="px-4 py-4 text-center border-r border-slate-200 dark:border-slate-700 w-36">Kode Program</th>
                        <th class="px-4 py-4 border-r border-slate-200 dark:border-slate-700">Nama Program</th>
                        <th class="px-4 py-4 text-center border-r border-slate-200 dark:border-slate-700 w-36">Tanggal Kegiatan</th>
                        <th class="px-4 py-4 text-center border-r border-slate-200 dark:border-slate-700 w-44">Realisasi Bantuan / Program</th>
                        <th class="px-4 py-4 text-center border-r border-slate-200 dark:border-slate-700 w-32">Status</th>
                        <th class="px-4 py-4 text-center w-28">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
                    {#if paginatedData.length === 0}
                    <tr>
                        <td colspan="6" class="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                            Tidak ada data program inisiasi yang ditemukan.
                        </td>
                    </tr>
                    {:else}
                    {#each paginatedData as row}
                    <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                        <td class="px-4 py-3 text-center border-r border-slate-200 dark:border-slate-700 font-semibold text-slate-800 dark:text-slate-200">
                            {row.kode || '-'}
                        </td>
                        <td class="px-4 py-3 border-r border-slate-200 dark:border-slate-700">
                            <div class="font-bold text-slate-800 dark:text-white">{row.nama || '-'}</div>
                            {#if row.pilar}
                                <span class="inline-block text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                                    {row.pilar} {#if row.posAnggaran}• {row.posAnggaran}{/if}
                                </span>
                            {/if}
                        </td>
                        <td class="px-4 py-3 text-center border-r border-slate-200 dark:border-slate-700 whitespace-nowrap">
                            {row.tanggal || '-'}
                        </td>
                        <td class="px-4 py-3 text-right border-r border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-slate-200">
                            {row.realisasi || 'Rp 0'}
                        </td>
                        <td class="px-4 py-3 text-center border-r border-slate-200 dark:border-slate-700">
                            {#if (row.status || '').toUpperCase() === 'ACC' || (row.status || '').toUpperCase() === 'DISETUJUI'}
                                <span class="inline-flex items-center gap-1 rounded-full border border-emerald-500/50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 uppercase tracking-wider">
                                    <Check size={12} /> ACC
                                </span>
                            {:else if (row.status || '').toUpperCase() === 'ONPROGRES'}
                                <span class="inline-flex items-center rounded-full border border-amber-500/50 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 uppercase tracking-wider">
                                    ONPROGRES
                                </span>
                            {:else if (row.status || '').toUpperCase() === 'DRAFT'}
                                <span class="inline-flex items-center rounded-full border border-slate-400/50 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 uppercase tracking-wider">
                                    DRAFT
                                </span>
                            {:else}
                                <span class="inline-flex items-center rounded-full border border-emerald-500/50 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 uppercase tracking-wider">
                                    {row.status || 'AKTIF'}
                                </span>
                            {/if}
                        </td>
                        <td class="px-4 py-3 text-center">
                            <div class="flex items-center justify-center gap-2 text-slate-400">
                                <button onclick={() => openDetail(row)} title="Lihat Rincian" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors p-1">
                                    <Eye size={16} />
                                </button>
                                <button onclick={() => handleDelete(row)} title="Hapus Inisiasi" class="hover:text-red-600 dark:hover:text-red-400 transition-colors p-1">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </td>
                    </tr>
                    {/each}
                    {/if}
                </tbody>
            </table>
        </div>

        <div class="p-4 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700">
            <span class="text-sm text-slate-500 dark:text-slate-400">
                Menampilkan {filteredData.length === 0 ? 0 : (currentPage - 1) * entriesToShow + 1} - {Math.min(currentPage * entriesToShow, filteredData.length)} dari {filteredData.length} entri inisiasi program
            </span>
            <div class="flex items-center gap-1">
                <button onclick={() => (currentPage = Math.max(1, currentPage - 1))} disabled={currentPage === 1} class="px-3 py-1 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 disabled:opacity-40">
                    &lt; Sebelumnya
                </button>
                <span class="px-3 py-1 text-sm bg-emerald-600 text-white rounded font-medium">
                    {currentPage}
                </span>
                <button onclick={() => (currentPage = Math.min(totalPages, currentPage + 1))} disabled={currentPage >= totalPages} class="px-3 py-1 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 disabled:opacity-40">
                    Berikutnya &gt;
                </button>
            </div>
        </div>
    </div>
</div>

<!-- Modal Detail Inisiasi -->
{#if selectedItem}
<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
    <div class="bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 max-w-lg w-full p-6 space-y-4">
        <div class="flex justify-between items-start border-b border-slate-100 dark:border-slate-700 pb-3">
            <div>
                <span class="text-xs font-bold text-emerald-600 uppercase tracking-wider">{selectedItem.kode}</span>
                <h3 class="text-lg font-bold text-slate-800 dark:text-white mt-0.5">{selectedItem.nama}</h3>
            </div>
            <button onclick={closeDetail} class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xl font-bold">
                ✕
            </button>
        </div>

        <div class="space-y-3 text-sm">
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <span class="text-xs text-slate-400 block">Pilar Program</span>
                    <span class="font-semibold text-slate-700 dark:text-slate-200">{selectedItem.pilar || '-'}</span>
                </div>
                <div>
                    <span class="text-xs text-slate-400 block">Pos Anggaran</span>
                    <span class="font-semibold text-slate-700 dark:text-slate-200">{selectedItem.posAnggaran || '-'}</span>
                </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
                <div>
                    <span class="text-xs text-slate-400 block">Tanggal Pelaksanaan</span>
                    <span class="font-semibold text-slate-700 dark:text-slate-200">{selectedItem.tanggal || '-'}</span>
                </div>
                <div>
                    <span class="text-xs text-slate-400 block">Rencana Nilai Realisasi</span>
                    <span class="font-bold text-emerald-600 dark:text-emerald-400">{selectedItem.realisasi || 'Rp 0'}</span>
                </div>
            </div>

            {#if selectedItem.deskripsi}
            <div>
                <span class="text-xs text-slate-400 block">Deskripsi & Tujuan Inisiasi</span>
                <p class="text-slate-600 dark:text-slate-300 mt-1 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700 leading-relaxed">
                    {selectedItem.deskripsi}
                </p>
            </div>
            {/if}

            {#if selectedItem.targetOutput}
            <div>
                <span class="text-xs text-slate-400 block">Target Output / Manfaat</span>
                <p class="text-slate-600 dark:text-slate-300 mt-1 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700 leading-relaxed">
                    {selectedItem.targetOutput}
                </p>
            </div>
            {/if}
        </div>

        <div class="pt-3 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
            <div>
                {#if (selectedItem.status || '').toUpperCase() !== 'ACC'}
                    <button
                        onclick={async () => {
                            await dbActions.updateInisiasi(selectedItem.id, { status: 'ACC' });
                            selectedItem.status = 'ACC';
                            toast.success(`Program ${selectedItem.kode} berhasil disetujui / ACC!`);
                        }}
                        class="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
                    >
                        <Check size={14} /> ACC Program Ini
                    </button>
                {/if}
            </div>
            <button onclick={closeDetail} class="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold rounded-lg text-sm transition-colors">
                Tutup
            </button>
        </div>
    </div>
</div>
{/if}
