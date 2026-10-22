<script>
	import { db, dbActions } from '$lib/db.svelte.js';
	import { confirmModal } from '$lib/modal.svelte.js';
	import { toast } from '$lib/toast.svelte.js';
	import {
		Search,
		Calendar as CalIcon,
		GraduationCap,
		Plus,
		Users,
		CircleCheck,
		ClipboardList,
		Phone,
		FileText,
		Clock,
		Bus,
		Edit,
		Trash2,
		Eye,
		ClipboardCheck,
		Printer,
		X
	} from 'lucide-svelte';

	let searchQuery = $state('');
	let filterStatus = $state('');
	let filterDate = $state('');
	let filterLevel = $state('');

	function handleDelete(id) {
		confirmModal.open({
			title: 'Hapus Kunjungan Industri',
			message: `Apakah Anda yakin ingin menghapus data kunjungan ini? Tindakan ini tidak dapat dibatalkan.`,
			confirmText: 'Ya, Hapus',
			danger: true,
			onConfirm: () => {
				dbActions.deleteVisit(id);
				toast.success('Data kunjungan berhasil dihapus.');
			}
		});
	}

	// Evaluasi / Surat Balasan Kunjungan
	let showEvalModal = $state(false);
	let evalVisit = $state(null);
	let evalStatus = $state('Diterima');
	let evalNoSurat = $state('0055/PG/PR/IX/2026');
	let evalWaktu = $state('08.00 WIB');
	let evalTempat = $state('Gedung Diklat PT Petrokimia Gresik');
	let evalTanggalSurat = $state(new Date().toISOString().split('T')[0]);
	let evalPicName = $state('Alfie Aulia (Bagian Komunitas & Lembaga)');
	let evalPicContact = $state('0812-3132-2624');
	let isPrintMode = $state(false);

	function openEvalModal(visit) {
		evalVisit = visit;
		evalStatus = visit.status === 'Menunggu Verifikasi' ? 'Diterima' : visit.status;
		evalNoSurat = visit.reply_letter_number || '0055/PG/PR/IX/2026';
		evalWaktu = visit.sesi || '08.00 WIB';
		evalTempat = visit.lokasi_penerimaan || 'Gedung Diklat PT Petrokimia Gresik';
		evalTanggalSurat = new Date().toISOString().split('T')[0];
		evalPicName = visit.pic_nama || 'Alfie Aulia (Bagian Komunitas & Lembaga)';
		evalPicContact = visit.pic_kontak || '0812-3132-2624';
		isPrintMode = false;
		showEvalModal = true;
	}

	function saveEvaluasi() {
		if (!evalVisit) return;
		// Update visit object
		const updatedVisit = {
			...evalVisit,
			status: evalStatus,
			reply_letter_number: evalNoSurat,
			sesi: evalWaktu,
			lokasi_penerimaan: evalTempat,
			pic_nama: evalPicName,
			pic_kontak: evalPicContact
		};
		// Save it
		dbActions.updateVisit(updatedVisit);
		showEvalModal = false;
	}

	function printSurat() {
		window.print();
	}

	const totalBulanIni = $derived(
		db.industry_visits.filter(v => {
			const d = new Date(v.tanggal || v.visit_date || Date.now());
			const now = new Date();
			return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
		}).length
	);
	
	const totalDisetujui = $derived(db.industry_visits.filter(v => ['Diterima', 'Dijadwalkan', 'Selesai'].includes(v.status)).length);
	const totalDitolak = $derived(db.industry_visits.filter(v => v.status === 'Ditolak').length);

	const TABS = $derived([
		{ id: '', label: 'Semua', count: db.industry_visits.length },
		{ id: 'Menunggu Verifikasi', label: 'Menunggu Verifikasi', count: db.industry_visits.filter(v => v.status === 'Menunggu Verifikasi').length, color: 'text-amber-500 bg-amber-50' },
		{ id: 'Diterima', label: 'Diterima', count: db.industry_visits.filter(v => v.status === 'Diterima').length, color: 'text-emerald-500 bg-emerald-50' },
		{ id: 'Selesai', label: 'Selesai', count: db.industry_visits.filter(v => v.status === 'Selesai').length, color: 'text-indigo-500 bg-indigo-50' },
		{ id: 'Ditolak', label: 'Ditolak', count: db.industry_visits.filter(v => v.status === 'Ditolak').length, color: 'text-red-500 bg-red-50' }
	]);

	let activeTab = $state('');

	const filteredVisits = $derived(
		db.industry_visits.filter((v) => {
			const matchesSearch =
				searchQuery === '' ||
				v.instansi?.toLowerCase()?.includes(searchQuery.toLowerCase()) ||
				v.institution_name?.toLowerCase()?.includes(searchQuery.toLowerCase()) ||
				v.pic_nama?.toLowerCase()?.includes(searchQuery.toLowerCase());

			const matchesStatus = activeTab === '' || v.status === activeTab;
			const matchesLevel = filterLevel === '' || v.tingkatan === filterLevel;
			const matchesDate = filterDate === '' || (() => {
				if (!v.tanggal && !v.visit_date) return false;
				const d = new Date(v.tanggal || v.visit_date);
				return (d.getMonth() + 1).toString() === filterDate;
			})();

			return matchesSearch && matchesStatus && matchesLevel && matchesDate;
		})
	);

	function formatMonthDate(dateString) {
		if (!dateString) return { month: 'N/A', day: '--' };
		const d = new Date(dateString);
		const month = d.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase();
		const day = d.toLocaleDateString('id-ID', { day: '2-digit' });
		const full = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
		return { month, day, full };
	}

	function getStatusColor(status) {
		if (status === 'Diterima') return 'bg-emerald-100 text-emerald-700 before:bg-emerald-500';
		if (status === 'Dijadwalkan') return 'bg-amber-100 text-amber-700 before:bg-amber-500'; // based on mockup
		if (status === 'Menunggu Verifikasi') return 'bg-yellow-100 text-yellow-700 before:bg-yellow-500';
		if (status === 'Selesai') return 'bg-blue-100 text-blue-700 before:bg-blue-500';
		if (status === 'Ditolak') return 'bg-red-100 text-red-700 before:bg-red-500';
		return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 before:bg-slate-500';
	}
</script>

<div class="space-y-6 pb-20 print:hidden">
	<!-- Header -->
	<div class="flex items-start justify-between">
		<div>
			<h1 class="text-2xl font-extrabold text-slate-800 dark:text-slate-100">Kunjungan Industri</h1>
			<div class="mt-2 flex items-center gap-2">
				<span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
					<!-- <div class="h-1.5 w-1.5 rounded-full bg-emerald-500"></div> Gate Safety Aktif -->
				</span>
			</div>
		</div>
		<a href="/kunjungan/tambah" class="flex items-center gap-2 rounded-lg bg-[#001D4A] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-blue-900">
			<Plus size={18} />
			Daftar Kunjungan Baru
		</a>
	</div>

	<!-- Summary Cards -->
	<div class="grid gap-6 md:grid-cols-3">
		<!-- Card 1 -->
		<div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
			<div class="flex items-center justify-between">
				<p class="text-sm font-semibold text-slate-600 dark:text-slate-400">Total Kunjungan Masuk (Bulan Ini)</p>
				<div class="rounded-lg bg-blue-50 p-2 text-blue-600">
					<Users size={18} />
				</div>
			</div>
			<div class="mt-4 flex items-end gap-3">
				<h3 class="text-4xl font-extrabold text-slate-800 dark:text-slate-100">{totalBulanIni}</h3>
				<span class="mb-1 text-xs font-bold text-emerald-600 flex items-center gap-1">
					<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>
					+24% MoM
				</span>
			</div>
			<p class="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
				<span class="h-1.5 w-1.5 rounded-full bg-blue-500"></span> 6 kloter terjadwal & selesai
			</p>
		</div>

		<!-- Card 2 -->
		<div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
			<div class="flex items-center justify-between">
				<p class="text-sm font-semibold text-slate-600 dark:text-slate-400">Kunjungan Disetujui (ACC)</p>
				<div class="rounded-lg bg-emerald-50 p-2 text-emerald-600">
					<CircleCheck size={18} />
				</div>
			</div>
			<div class="mt-4 flex items-center gap-4">
				<h3 class="text-4xl font-extrabold text-slate-800 dark:text-slate-100">{totalDisetujui}</h3>
				<!-- <span class="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">Slot Penuh M3 & M4</span> -->
			</div>
			<p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Instansi</p>
			<div class="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
				<div class="h-1.5 w-2/3 rounded-full bg-emerald-500"></div>
			</div>
		</div>

		<!-- Card 3 -->
		<div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
			<div class="flex items-center justify-between">
				<p class="text-sm font-semibold text-slate-600 dark:text-slate-400">Kunjungan Ditolak</p>
				<div class="rounded-lg bg-red-50 p-2 text-red-600">
					<ClipboardList size={18} />
				</div>
			</div>
			<div class="mt-4 flex items-center gap-4">
				<h3 class="text-4xl font-extrabold text-slate-800 dark:text-slate-100">{totalDitolak}</h3>
				<span class="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">Ditolak / Batal</span>
			</div>
			<p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Kunjungan</p>
		</div>
	</div>

	<!-- Controls: Tabs -->
	<div class="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-700 pb-4">
		{#each TABS as tab}
			<button
				onclick={() => (activeTab = tab.id)}
				class="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors {activeTab === tab.id ? 'bg-[#001D4A] text-white' : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}"
			>
				{#if tab.id !== '' && activeTab !== tab.id}
					<span class="h-2 w-2 rounded-full {tab.id === 'Menunggu Verifikasi' ? 'bg-amber-400' : tab.id === 'Diterima' ? 'bg-emerald-400' : tab.id === 'Selesai' ? 'bg-indigo-400' : 'bg-red-400'}"></span>
				{/if}
				{tab.label}
				<span class="ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold {activeTab === tab.id ? 'bg-white dark:bg-slate-800/20 text-white' : tab.color || 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}">
					{tab.count}
				</span>
			</button>
		{/each}
	</div>

	<!-- Controls: Filters -->
	<div class="flex flex-wrap items-center gap-3">
		<div class="relative flex-1 min-w-[300px]">
			<Search size={16} class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
			<input
				bind:value={searchQuery}
				placeholder="Cari nama institusi, nomor surat izin, atau PIC..."
				class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2.5 pl-9 pr-4 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500"
			/>
		</div>
		<div class="relative w-48">
			<CalIcon size={16} class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
			<select bind:value={filterDate} class="w-full appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2.5 pl-9 pr-8 text-sm text-slate-600 dark:text-slate-400 outline-none focus:border-blue-500 focus:bg-white">
				<option value="">Semua Bulan</option>
				<option value="1">Januari</option>
				<option value="2">Februari</option>
				<option value="3">Maret</option>
				<option value="4">April</option>
				<option value="5">Mei</option>
				<option value="6">Juni</option>
				<option value="7">Juli</option>
				<option value="8">Agustus</option>
				<option value="9">September</option>
				<option value="10">Oktober</option>
				<option value="11">November</option>
				<option value="12">Desember</option>
			</select>
			<div class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
				<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-slate-400"><path d="m6 9 6 6 6-6"/></svg>
			</div>
		</div>
		<div class="relative w-64">
			<GraduationCap size={16} class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
			<select bind:value={filterLevel} class="w-full appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2.5 pl-9 pr-8 text-sm text-slate-600 dark:text-slate-400 outline-none focus:border-blue-500 focus:bg-white">
				<option value="">Semua Tingkatan (SMK, PT, Umum)</option>
				<option value="SMK">SMK</option>
				<option value="Perguruan Tinggi">Perguruan Tinggi</option>
				<option value="Vokasi / PT">Vokasi / PT</option>
				<option value="Organisasi Umum">Organisasi Umum</option>
			</select>
			<div class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
				<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-slate-400"><path d="m6 9 6 6 6-6"/></svg>
			</div>
		</div>
	</div>

	<!-- Table list -->
	<div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
		<div class="overflow-x-auto">
			<table class="w-full border-collapse text-left text-sm">
								<thead>
					<tr class="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
						<th class="px-6 py-4 whitespace-nowrap">ID Proposal</th>
						<th class="px-6 py-4 whitespace-nowrap">No Registrasi</th>
						<th class="px-6 py-4 whitespace-nowrap">Tanggal Kunjungan</th>
						<th class="px-6 py-4 min-w-[200px]">Instansi/Lembaga</th>
						<th class="px-6 py-4 min-w-[180px]">Prodi/Jurusan</th>
						<th class="px-6 py-4 whitespace-nowrap">Jumlah Peserta</th>
						<th class="px-6 py-4 whitespace-nowrap">PIC</th>
						<th class="px-6 py-4 min-w-[150px]">Lokasi Penerimaan</th>
						<th class="px-6 py-4 whitespace-nowrap">Ket/Status Proposal</th>
						<th class="px-6 py-4 text-center">Aksi</th>
					</tr>
				</thead>
								<tbody class="divide-y divide-slate-100 dark:divide-slate-700 border-l-[3px] border-l-blue-400">
					{#each filteredVisits as visit}
						{@const dt = formatMonthDate(visit.tanggal || visit.visit_date)}
						<tr class="group transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/50">
							<td class="px-6 py-4 align-middle">
								<span class="font-mono text-sm font-bold text-slate-700 dark:text-slate-300">{visit.id}</span>
							</td>
							<td class="px-6 py-4 align-middle">
								<span class="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">{visit.registration_number || '-'}</span>
							</td>
							<td class="px-6 py-4 align-middle">
								<div class="font-semibold text-slate-800 dark:text-slate-100">{dt.full}</div>
								{#if visit.sesi}
									<div class="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
										<Clock size={12} /> {visit.sesi}
									</div>
								{/if}
							</td>
							<td class="px-6 py-4 align-middle">
								<div class="font-bold text-slate-800 dark:text-slate-100">{visit.instansi || visit.institution_name || 'Tanpa Nama'}</div>
								<div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{visit.tingkatan || '-'}</div>
							</td>
							<td class="px-6 py-4 align-middle">
								<span class="text-sm font-medium text-slate-700 dark:text-slate-300">{visit.jurusan || '-'}</span>
							</td>
							<td class="px-6 py-4 align-middle">
								<div class="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
									<Users size={14} class="text-slate-400" /> {visit.jumlah_peserta || visit.visitor_count || 0} Orang
								</div>
							</td>
							<td class="px-6 py-4 align-middle">
								<div class="font-bold text-slate-800 dark:text-slate-100 text-sm">{visit.pic_nama || 'Tidak Diketahui'}</div>
								<div class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
									<Phone size={10} /> {visit.pic_kontak || '-'}
								</div>
							</td>
							<td class="px-6 py-4 align-middle">
								<span class="text-sm text-slate-600 dark:text-slate-400">{visit.lokasi_penerimaan || '-'}</span>
							</td>
							<td class="px-6 py-4 align-middle">
								<span class="relative pl-3 text-xs font-bold before:absolute before:left-0 before:top-1.5 before:h-1.5 before:w-1.5 before:rounded-full {getStatusColor(visit.status).replace(/bg-[a-z]+-100/,'').replace(/text-[a-z]+-700/,'').trim()} {getStatusColor(visit.status).split(' ')[1]}">
									{visit.status}
								</span>
							</td>
							<td class="px-6 py-4 align-middle">
								<div class="flex items-center justify-center gap-1">
									<button
										onclick={() => openEvalModal(visit)}
										class="rounded-md p-1.5 transition-colors {visit.status === 'Menunggu Verifikasi' ? 'text-amber-500 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'}"
										title={visit.status === 'Menunggu Verifikasi' ? 'Evaluasi Kunjungan' : 'Lihat Surat Balasan'}
									>
										<ClipboardCheck size={16} />
									</button>
									
									<a
										href="/kunjungan/tambah?edit={encodeURIComponent(visit.id)}"
										class="rounded-md p-1.5 text-blue-600 transition-colors hover:bg-blue-50"
										title="Edit Kunjungan"
									>
										<Edit size={16} />
									</a>
									<button
										onclick={() => handleDelete(visit.id)}
										class="rounded-md p-1.5 text-red-400 transition-colors hover:bg-red-50 hover:text-red-600"
										title="Hapus Kunjungan"
									>
										<Trash2 size={16} />
									</button>
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<div class="flex items-center justify-end border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-6 py-3">
			<div class="flex items-center gap-1">
				<button class="flex h-8 w-8 items-center justify-center rounded text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-slate-600 dark:text-slate-400"><path d="m15 18-6-6 6-6"/></svg>
				</button>
				<button class="flex h-8 w-8 items-center justify-center rounded bg-[#001D4A] text-sm font-bold text-white">1</button>
				<button class="flex h-8 w-8 items-center justify-center rounded text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-slate-600 dark:text-slate-400"><path d="m9 18 6-6-6-6"/></svg>
				</button>
			</div>
		</div>
	</div>
</div>


{#if showEvalModal && evalVisit}
	<div class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/80 p-4 backdrop-blur-sm print:static print:block print:h-auto print:bg-white print:p-0 print:overflow-visible">
		<div class="my-8 flex w-full max-w-3xl flex-col rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xl print:my-0 print:max-w-none print:border-none print:shadow-none print:block">
			<!-- Header (Hidden in Print) -->
			<div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 p-4 print:hidden">
				<div class="flex items-center gap-2">
					<ClipboardCheck size={18} class="text-blue-600" />
					<span class="font-bold text-slate-700 dark:text-slate-300">{isPrintMode ? 'Preview Surat Balasan' : 'Evaluasi Kunjungan Industri'}</span>
				</div>
				<div class="flex gap-2">
					{#if isPrintMode}
						<button onclick={printSurat} class="flex items-center gap-2 rounded-lg bg-[#001D4A] px-4 py-2 text-sm font-semibold text-white shadow transition-colors hover:bg-blue-900">
							<Printer size={14} /> Cetak Surat
						</button>
					{/if}
					<button onclick={() => (showEvalModal = false)} class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-400">
						<X size={18} />
					</button>
				</div>
			</div>

			<!-- Body -->
			{#if !isPrintMode}
				<div class="p-6">
					<div class="space-y-4">
						<div class="space-y-2">
							<label class="block text-sm font-medium text-slate-700 dark:text-slate-300">Status Kunjungan</label>
							<select bind:value={evalStatus} class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none">
								<option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
								<option value="Diterima">Diterima</option>
								<option value="Ditolak">Ditolak</option>
							</select>
						</div>

						{#if evalStatus === 'Diterima'}
							<div class="rounded-lg bg-slate-50 dark:bg-slate-900 p-4 border border-slate-100 dark:border-slate-700">
								<div class="space-y-2">
									<label class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Lokasi Penerimaan</label>
									<input bind:value={evalTempat} placeholder="Masukkan lokasi penerimaan kunjungan" class="w-full rounded-md border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm outline-none focus:border-blue-500" />
								</div>
							</div>
						{/if}
					</div>
					<div class="mt-6 flex justify-end gap-3">
						<button onclick={() => (showEvalModal = false)} class="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900">
							Batal
						</button>
						<button onclick={saveEvaluasi} class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
							Simpan Perubahan
						</button>
					</div>
				</div>
			{:else}
				<!-- Print Layout -->
				<div class="max-h-[80vh] overflow-y-auto p-12 font-sans text-[10px] text-black leading-snug print:max-h-none print:overflow-visible print:p-0 print:block">
					<div class="flex mb-3">
						<img src="/logo-petrokimia.jpeg" alt="Logo Petrokimia Gresik" class="h-20 w-auto" />
					</div>

					<div class="mb-2">
						<p>Gresik, {new Date(evalTanggalSurat).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
					</div>

					<table class="mb-2">
						<tbody>
							<tr><td class="w-24">Nomor</td><td class="w-4">:</td><td>{evalNoSurat}</td></tr>
							<tr><td>Lampiran</td><td>:</td><td>-</td></tr>
							<tr><td>Perihal</td><td>:</td><td>Konfirmasi Kunjungan</td></tr>
						</tbody>
					</table>

					<div class="mb-2">
						<p>Kepada Yth,</p>
						<p class="font-bold">{evalVisit.instansi || evalVisit.institution_name}</p>
						<p>{evalVisit.applicant_address || 'Jl. Contoh Alamat No. 1'}</p>
						<p>{evalVisit.regency || 'Kota/Kabupaten'}</p>
					</div>

					<div class="mb-2 text-justify">
						<p class="mb-1">Dengan hormat,</p>
						<p>
							Menanggapi surat Saudara nomor {evalVisit.tujuan || '---'} perihal Permohonan Kunjungan Industri, dengan ini kami sampaikan bahwa kami dapat menerima kunjungan tersebut pada:
						</p>
					</div>

					<table class="mb-2 ml-4">
						<tbody>
							<tr><td class="w-32">Hari, Tanggal</td><td class="w-4">:</td><td>{formatMonthDate(evalVisit.tanggal || evalVisit.visit_date).full}</td></tr>
							<tr><td>Waktu</td><td>:</td><td>{evalWaktu}</td></tr>
							<tr><td>Tempat</td><td>:</td><td>{evalTempat}</td></tr>
							<tr><td>Jumlah</td><td>:</td><td>{evalVisit.jumlah_peserta || evalVisit.visitor_count || 0} orang</td></tr>
						</tbody>
					</table>

					<div class="mb-2 text-justify">
						<p class="mb-1">Sebagai Objek Vital Nasional, maka seluruh tamu Petrokimia Gresik (PG) wajib mematuhi persyaratan Sistem Manajemen Pengamanan, Sistem Manajemen Keselamatan dan Kesehatan Kerja, Kebijakan Komunikasi Perusahaan, dengan ketentuan sebagai berikut:</p>
						<ol class="list-[lower-alpha] ml-6 mb-1 space-y-0.5">
							<li>Peserta Kunjungan Industri dilarang mengambil dan/atau menyebarluaskan gambar di kawasan PG yang bertanda larangan pengambilan gambar/video.</li>
							<li>Peserta Kunjungan Industri tidak diperkenankan meninggalkan ruangan kunjungan tanpa izin, tanpa tanda pengenal dan tanpa pendampingan dari pihak PG.</li>
							<li>Dalam mendukung program "Zero Plastic" semua peserta kunjungan industri wajib membawa botol minum pribadi yang dapat diisi ulang di tempat yang telah disediakan.</li>
							<li>Apabila ada kepentingan yang bersifat mendadak, maka PT Petrokimia Gresik berhak menangguhkan atau membatalkan rencana kunjungan tersebut melalui komunikasi kepada perwakilan peserta secara lisan dan akan disusulkan dengan surat pemberitahuan.</li>
						</ol>
						<p>Untuk keperluan informasi lebih lanjut dapat menghubungi Sdr. Alfie Aulia (Bagian Komunitas & Lembaga) di nomor 0812-3132-2624.</p>
					</div>

					<div class="mb-8 text-justify">
						<p>Demikian, atas perhatian dan kerjasama yang baik disampaikan terimakasih.</p>
					</div>

					<div class="mb-12">
						<p>Hormat kami,</p>
						<p>PT Petrokimia Gresik (Persero)</p>
						<div class="my-8 flex gap-4">
							<div class="border-2 border-dashed border-gray-400 p-4 text-gray-400 font-bold tracking-widest">[ S I G N A T U R E ]</div>
							<div class="border-2 border-dashed border-gray-400 p-4 text-gray-400 font-bold tracking-widest">[ S T A M P ]</div>
						</div>
						<p class="font-bold underline">Nuril Huda</p>
						<p>Sekretaris Perusahaan</p>
					</div>

					<div class="pt-2 text-[10px] text-justify leading-tight">
						Sesuai dengan ketentuan peraturan perundang-undangan yang berlaku, surat ini telah ditandatangani secara elektronik oleh pihak yang tersertifikasi sebagai Penyelenggara Sertifikasi Elektronik (PSrE) Indonesia sehingga tidak diperlukan tanda tangan dan stempel basah.
					</div>
					<div class="mt-2 border-l-[3px] border-green-600 pl-3 text-[10px] text-justify leading-tight text-gray-800 font-sans tracking-wide">
						<strong class="font-bold text-black">PT Petrokimia Gresik (Persero)</strong><br>
						Petrokimia Gresik Building<br>
						Jln. Jenderal A. Yani - Gresik 61119 - Indonesia<br>
						P. +62 31 3982100, 3982200<br>
						F. +62 31 3981722, 3982272<br>
						E. pkg@petrokimia-gresik.com<br>
						www.petrokimia-gresik.com
					</div>
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	@media print {
		@page { size: A4 portrait; margin: 10mm; }
		:global(body), :global(html), :global(#app), :global(main), :global(.overflow-hidden), :global(.overflow-y-auto) {
			height: auto !important;
			max-height: none !important;
			overflow: visible !important;
		}
		::-webkit-scrollbar {
			display: none !important;
		}
	}
</style>