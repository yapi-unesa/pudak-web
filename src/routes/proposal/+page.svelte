<script>
	import { db, dbActions, formatProposalId } from '$lib/db.svelte.js';
	import { confirmModal } from '$lib/modal.svelte.js';
	import { toast } from '$lib/toast.svelte.js';
	import {
		Plus,
		Search,
		Trash2,
		Edit,
		Eye,
		Download,
		RefreshCw,
		FileCheck,
		ClipboardList,
		CheckCircle2,
		Clock3,
		ChevronDown,
		SlidersHorizontal
	} from 'lucide-svelte';

	// Filters state using Svelte 5 runes
	let searchQuery = $state('');
	let filterRegion = $state('');
	let filterCategory = $state('');

	let filterMonth = $state('');
	let filterYear = $state('');

	const months = [
		{ value: '01', label: 'Januari' },
		{ value: '02', label: 'Februari' },
		{ value: '03', label: 'Maret' },
		{ value: '04', label: 'April' },
		{ value: '05', label: 'Mei' },
		{ value: '06', label: 'Juni' },
		{ value: '07', label: 'Juli' },
		{ value: '08', label: 'Agustus' },
		{ value: '09', label: 'September' },
		{ value: '10', label: 'Oktober' },
		{ value: '11', label: 'November' },
		{ value: '12', label: 'Desember' }
	];

	const years = $derived([...new Set(db.proposals.map(p => new Date(p.date_received).getFullYear().toString()))].sort().reverse());

	let selectedStatus = $state('');

	const statusTabs = [
		{ value: '', label: 'Semua Proposal' },
		{ value: 'Berkas', label: 'Dalam Justifikasi' },
		{ value: 'Evaluasi', label: 'Tahap Evaluasi' },
		{ value: 'Realisasi', label: 'Siap Disalurkan' },
		{ value: 'Selesai', label: 'Selesai & LPJ' }
	];

	const activeProposalCount = $derived(
		db.proposals.filter((p) => p.flow_status !== 'Ditolak').length
	);
	const evaluationCount = $derived(
		db.proposals.filter((p) => p.flow_status === 'Berkas' || p.flow_status === 'Evaluasi').length
	);
	const completedCount = $derived(
		db.proposals.filter((p) => p.flow_status === 'Selesai' || p.flow_status === 'Selesai (Realisasi)' || p.status === 'Selesai').length
	);

	function getTabCount(value) {
		if (value === '') return db.proposals.length;
		if (value === 'Selesai') {
			return db.proposals.filter(
				(p) => p.flow_status === 'Selesai' || p.flow_status === 'Selesai (Realisasi)' || p.status === 'Selesai'
			).length;
		}
		if (value === 'Evaluasi') {
			return db.proposals.filter(
				(p) =>
					p.flow_status === 'Evaluasi' ||
					p.flow_status?.includes('Persetujuan') ||
					p.flow_status === 'Upload Dokumen'
			).length;
		}
		if (value === 'Berkas') {
			return db.proposals.filter((p) => p.flow_status === 'Berkas' || p.flow_status === 'Baru').length;
		}
		return db.proposals.filter((p) => p.flow_status === value).length;
	}

	// Dynamically filtered list of proposals
	const filteredProposals = $derived(
		db.proposals.filter((p) => {
			const normalizedSearch = searchQuery.toLowerCase();
			const matchesSearch =
				searchQuery === '' ||
				p.id.toLowerCase().includes(normalizedSearch) ||
				formatProposalId(p.id).toLowerCase().includes(normalizedSearch) ||
				p.institution_name.toLowerCase().includes(normalizedSearch);
			const matchesRegion = filterRegion === '' || p.region === filterRegion;
			const matchesCategory = filterCategory === '' || p.category === filterCategory;
			const matchesStatus =
				selectedStatus === '' ||
				(selectedStatus === 'Selesai' &&
					(p.flow_status === 'Selesai' || p.flow_status === 'Selesai (Realisasi)' || p.status === 'Selesai')) ||
				(selectedStatus === 'Evaluasi' &&
					(p.flow_status === 'Evaluasi' ||
						p.flow_status?.includes('Persetujuan') ||
						p.flow_status === 'Upload Dokumen')) ||
				(selectedStatus === 'Berkas' && (p.flow_status === 'Berkas' || p.flow_status === 'Baru')) ||
				p.flow_status === selectedStatus;
			
			const propDate = new Date(p.date_received);
			const propMonth = String(propDate.getMonth() + 1).padStart(2, '0');
			const propYear = propDate.getFullYear().toString();
			
			const matchesMonth = filterMonth === '' || propMonth === filterMonth;
			const matchesYear = filterYear === '' || propYear === filterYear;

			return matchesSearch && matchesRegion && matchesCategory && matchesStatus && matchesMonth && matchesYear;
		})
	);

	// Get list of unique regions and categories for filter dropdowns
	const regions = $derived([...new Set(db.proposals.map((p) => p.region))]);
	const categories = $derived([...new Set(db.proposals.map((p) => p.category))]);

	function formatRupiah(number) {
		return new Intl.NumberFormat('id-ID', {
			style: 'currency',
			currency: 'IDR',
			minimumFractionDigits: 0
		}).format(number);
	}

	function handleDelete(id) {
		confirmModal.open({
			title: 'Hapus Proposal',
			message: `Apakah Anda yakin ingin menghapus proposal ${id}? Data yang dihapus tidak dapat dikembalikan.`,
			confirmText: 'Ya, Hapus',
			danger: true,
			onConfirm: () => {
				dbActions.deleteProposal(id);
				toast.success(`Proposal ${id} berhasil dihapus.`);
			}
		});
	}

	function getEvaluationPath(item) {
		const typePath =
			{
				'Bantuan Dana / Sponsorship': 'sponsorship',
				'Sarana Prasarana': 'sarana-prasarana',
				'Kunjungan Industri': 'kunjungan-industri'
			}[item.proposal_type] || 'sponsorship';
		return `/proposal/${formatProposalId(item.id).replace('/', '-')}/evaluasi/${typePath}`;
	}

	function resetFilters() {
		searchQuery = '';
		filterRegion = '';
		filterCategory = '';
		filterMonth = '';
		filterYear = '';
		filterMonth = '';
		filterYear = '';
		selectedStatus = '';
	}
</script>

<svelte:head>
	<title>Manajemen Proposal | PUDAK</title>
</svelte:head>

<div class="mx-auto w-full px-4 md:px-8 space-y-6 pb-10">
	<div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
		<div>
			<p class="text-xs font-bold tracking-widest text-blue-600 uppercase">
				Modul Bina Wilayah & Kehumasan
			</p>
			<h1 class="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
				Manajemen & Pelacakan Proposal
			</h1>
		</div>
		<a
			href="/proposal/tambah"
			class="flex items-center gap-2 self-start rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 md:self-auto"
		>
			<Plus size={18} />
			Tambah Proposal
		</a>
	</div>

	<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
		<div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
			<div class="flex items-start justify-between">
				<div>
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400">Total Usulan Aktif</p>
					<p class="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{activeProposalCount}</p>
					<p class="mt-1 text-xs font-semibold text-emerald-600">Proposal yang masih berjalan</p>
				</div>
				<div class="rounded-lg bg-blue-50 p-3 text-blue-700"><ClipboardList size={24} /></div>
			</div>
		</div>
		<div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
			<div class="flex items-start justify-between">
				<div>
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400">Perlu Evaluasi & Verifikasi</p>
					<p class="mt-2 text-3xl font-bold text-amber-500">{evaluationCount}</p>
					<p class="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">Berkas dan evaluasi tim</p>
				</div>
				<div class="rounded-lg bg-amber-50 p-3 text-amber-500"><Clock3 size={24} /></div>
			</div>
		</div>
		<div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
			<div class="flex items-start justify-between">
				<div>
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400">Selesai & LPJ Valid</p>
					<p class="mt-2 text-3xl font-bold text-emerald-500">{completedCount}</p>
					<p class="mt-1 text-xs font-semibold text-emerald-600">
						Tingkat serapan proposal selesai
					</p>
				</div>
				<div class="rounded-lg bg-emerald-50 p-3 text-emerald-500"><CheckCircle2 size={24} /></div>
			</div>
		</div>
	</div>

	<div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
		<div class="flex min-w-[720px] items-center gap-8 border-b border-slate-200 dark:border-slate-700 px-5 pt-1">
			{#each statusTabs as tab}
				<button
					onclick={() => (selectedStatus = tab.value)}
					class="border-b-2 px-1 py-4 text-sm font-semibold transition-colors {selectedStatus ===
					tab.value
						? 'border-blue-700 text-blue-700'
						: 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100'}"
				>
					{tab.label}
					<span class="ml-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-600 dark:text-slate-400"
						>{getTabCount(tab.value)}</span
					>
				</button>
			{/each}
		</div>
	</div>

	<!-- Filters & Search -->
	<div
		class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm"
	>
		<div class="flex flex-1 flex-wrap items-center gap-4">
			<div class="relative min-w-[280px] flex-1 md:max-w-xl">
				<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
					<Search size={16} class="text-slate-400" />
				</div>
				<input
					bind:value={searchQuery}
					type="text"
					placeholder="Cari no. registrasi, nama lembaga, desa, atau kontak..."
					class="w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2 pr-4 pl-9 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
				/>
			</div>

			<div class="hidden h-8 w-px bg-slate-200 dark:bg-slate-700 sm:block"></div>

			<select
				bind:value={filterRegion}
				class="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 pr-8 pl-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
			>
				<option value="">Semua Wilayah</option>
				{#each regions as region}
					<option value={region}>{region}</option>
				{/each}
			</select>

			<select
				bind:value={filterCategory}
				class="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 pr-8 pl-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
			>
				<option value="">Semua Kategori</option>
				{#each categories as cat}
					<option value={cat}>{cat}</option>
				{/each}
			</select>

			<div class="relative group">
				<button
					class="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
				>
					<SlidersHorizontal size={16} />
					Filter Lanjutan (Waktu)
				</button>
				<div class="absolute right-0 mt-2 w-64 origin-top-right rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all z-10">
					<div class="space-y-4">
						<div class="space-y-1.5">
							<label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bulan</label>
							<select
								bind:value={filterMonth}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 pl-3 pr-8 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
							>
								<option value="">Semua Bulan</option>
								{#each months as m}
									<option value={m.value}>{m.label}</option>
								{/each}
							</select>
						</div>
						<div class="space-y-1.5">
							<label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tahun</label>
							<select
								bind:value={filterYear}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 pl-3 pr-8 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
							>
								<option value="">Semua Tahun</option>
								{#each years as y}
									<option value={y}>{y}</option>
								{/each}
							</select>
						</div>
					</div>
				</div>
			</div>
		</div>

		{#if searchQuery || filterRegion || filterCategory || filterMonth || filterYear || selectedStatus}
			<button onclick={resetFilters} class="text-sm font-semibold text-red-600 hover:text-red-700">
				Reset Filter
			</button>
		{/if}
	</div>

	<div class="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
		<span class="font-semibold">Kriteria aktif:</span>
		{#if selectedStatus}<span class="rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-700"
				>Status: {selectedStatus}</span
			>{/if}
		{#if filterRegion}<span class="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 font-semibold"
				>Wilayah: {filterRegion}</span
			>{/if}
		{#if filterCategory}<span class="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 font-semibold"
				>Kategori: {filterCategory}</span
			>{/if}
		{#if filterMonth}<span class="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700"
				>Bulan: {months.find(m => m.value === filterMonth)?.label}</span
			>{/if}
		{#if filterYear}<span class="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700"
				>Tahun: {filterYear}</span
			>{/if}
		{#if filterMonth}<span class="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700"
				>Bulan: {months.find(m => m.value === filterMonth)?.label}</span
			>{/if}
		{#if filterYear}<span class="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700"
				>Tahun: {filterYear}</span
			>{/if}
		<span class="ml-auto font-semibold">Menampilkan {filteredProposals.length} baris usulan</span>
	</div>

	<!-- Table -->
	<div class="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
		<div class="overflow-x-auto">
			<table class="w-full border-collapse text-left">
				<thead>
					<tr
						class="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs tracking-wider text-slate-500 dark:text-slate-400 uppercase"
					>
						<th class="px-6 py-4 font-semibold">Id Proposal</th>
						<th class="px-6 py-4 font-semibold">No Registrasi</th>
						<th class="px-6 py-4 font-semibold">Tgl Masuk</th>
						<th class="px-6 py-4 font-semibold">Nama Lembaga</th>
						<th class="px-6 py-4 font-semibold">Jenis Proposal</th>
						<th class="px-6 py-4 font-semibold">Kategori</th>
						<th class="px-6 py-4 font-semibold">Nilai Usulan</th>
						<th class="px-6 py-4 font-semibold">Nilai Bantuan</th>
						<th class="px-6 py-4 text-center font-semibold">Status Alur</th>
						<th class="px-6 py-4 text-center font-semibold">Aksi</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
					{#if filteredProposals.length === 0}
						<tr>
							<td colspan="9" class="py-12 text-center text-slate-400">
								Tidak ada proposal yang cocok dengan kriteria pencarian atau filter Anda.
							</td>
						</tr>
					{:else}
						{#each filteredProposals as item}
							<tr class="group transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/50">
								<td class="px-6 py-4 font-medium whitespace-nowrap text-slate-900 dark:text-white">{formatProposalId(item.id)}</td>
								<td class="px-6 py-4 whitespace-nowrap text-slate-600 dark:text-slate-400">{item.registration_number || '-'}</td>
								<td class="px-6 py-4 whitespace-nowrap text-slate-600 dark:text-slate-400">{item.date_received}</td>
								<td class="px-6 py-4">
									<div class="font-medium text-slate-800 dark:text-slate-100">{item.institution_name}</div>
								</td>
								<td class="px-6 py-4">
									<span
										class="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700"
									>
										{item.proposal_type || (item.portions_count ? 'Konsumsi' : 'Bantuan Dana')}
									</span>
								</td>
								<td class="px-6 py-4">
									<span
										class="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-400"
									>
										{item.category}
									</span>
								</td>
								<td class="px-6 py-4 font-semibold whitespace-nowrap text-slate-700 dark:text-slate-300"
									>{formatRupiah(item.proposed_value)}</td
								>
								<td class="px-6 py-4">
									{#if item.recommendation_status === 'Disetujui'}
										<span class="font-semibold text-blue-600"
											>{formatRupiah(item.proposed_value)}</span
										>
										<p class="mt-1 text-[11px] text-emerald-600">Disetujui Penuh</p>
									{:else if item.recommendation_status === 'Ditolak'}
										<span class="font-semibold text-red-600">Ditolak</span>
									{:else}
										<span class="font-semibold text-amber-600">{item.recommendation_status}</span>
									{/if}
								</td>
								<td class="px-6 py-4 text-center">
									{#if item.flow_status === 'Selesai' || item.flow_status === 'Selesai (Realisasi)'}
										<span
											class="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 dark:bg-emerald-900/30 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
										>
											Selesai (Realisasi)
										</span>
									{:else if item.flow_status === 'Evaluasi'}
										<span
											class="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 dark:bg-amber-900/30 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400"
										>
											Evaluasi Tim
										</span>
									{:else if item.flow_status === 'Realisasi'}
										<span
											class="inline-flex items-center rounded-full border border-blue-200 bg-blue-100 dark:bg-blue-900/30 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-400"
										>
											Realisasi
										</span>
									{:else if item.flow_status === 'Persetujuan Bapak Doni' || item.flow_status === 'Persetujuan 3B'}
										<span
											class="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-100 dark:bg-indigo-900/30 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-400"
										>
											Persetujuan Bpk Doni
										</span>
									{:else if item.flow_status === 'Persetujuan Bapak Taufiq' || item.flow_status === 'Persetujuan 3C'}
										<span
											class="inline-flex items-center rounded-full border border-purple-200 bg-purple-100 dark:bg-purple-900/30 px-2.5 py-1 text-xs font-semibold text-purple-700 dark:text-purple-400"
										>
											Persetujuan Bpk Taufiq
										</span>
									{:else if item.flow_status === 'Persetujuan Bapak Ari'}
										<span
											class="inline-flex items-center rounded-full border border-pink-200 bg-pink-100 dark:bg-pink-900/30 px-2.5 py-1 text-xs font-semibold text-pink-700 dark:text-pink-400"
										>
											Persetujuan Bpk Ari
										</span>
									{:else if item.flow_status === 'Upload Dokumen'}
										<span
											class="inline-flex items-center rounded-full border border-cyan-200 bg-cyan-100 dark:bg-cyan-900/30 px-2.5 py-1 text-xs font-semibold text-cyan-700 dark:text-cyan-400"
										>
											Upload Dokumen
										</span>
									{:else if item.flow_status === 'Ditolak'}
										<span
											class="inline-flex items-center rounded-full border border-red-200 bg-red-100 dark:bg-red-900/30 px-2.5 py-1 text-xs font-semibold text-red-700 dark:text-red-400"
										>
											Ditolak
										</span>
									{:else}
										<span
											class="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300"
										>
											{item.flow_status}
										</span>
									{/if}
								</td>
								<td class="px-6 py-4 text-center">
									<div class="flex items-center justify-center gap-2">
										<a
											href={getEvaluationPath(item)}
											class="rounded-md p-1.5 text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600"
											title="Lihat detail proposal"
										>
											<Eye size={16} />
										</a>
										<a
											href="/proposal/tambah?edit={encodeURIComponent(item.id)}"
											class="rounded-md p-1.5 text-blue-600 transition-colors hover:bg-blue-50"
											title="Edit proposal"
										>
											<Edit size={16} />
										</a>
										<button
											onclick={() => handleDelete(item.id)}
											class="rounded-md p-1.5 text-red-400 transition-colors hover:bg-red-50 hover:text-red-600"
											title="Hapus Proposal"
										>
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

		<div
			class="flex items-center justify-between border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-6 py-4 text-sm text-slate-500 dark:text-slate-400"
		>
			<div>Menampilkan {filteredProposals.length} entri</div>
		</div>
	</div>
</div>
