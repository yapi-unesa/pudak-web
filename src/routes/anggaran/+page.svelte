<script>
	import { db, dbActions, formatProposalId } from '$lib/db.svelte.js';
	import { Pencil, Check, X, Calendar as CalIcon, Filter, ArrowUpDown } from 'lucide-svelte';

	// State
	let activeTab = $state('Bina Wilayah');
	
	// Derived Pagu
	const currentBudgetObj = $derived(db.budgets.find(b => b.account_name === activeTab) || { limit: activeTab === 'Bina Wilayah' ? 2500000000 : 1500000000 });
	const currentPagu = $derived(currentBudgetObj.limit || (activeTab === 'Bina Wilayah' ? 2500000000 : 1500000000));
	
	let isEditingPagu = $state(false);
	let editPaguString = $state('');

	let selectedMonth = $state(null);

	function startEditPagu() {
		editPaguString = currentPagu ? new Intl.NumberFormat('id-ID').format(currentPagu) : '';
		isEditingPagu = true;
	}

	function savePagu() {
		const newLimit = parseInt(editPaguString.replace(/\D/g, '')) || 0;
		dbActions.updateBudgetLimit(activeTab, newLimit);
		isEditingPagu = false;
	}
	
	// Base historical monthly disbursements (Tahun Anggaran 2026)
	const BASE_DISBURSEMENTS = [
		// Bina Wilayah (2026)
		{
			id: 'BW-01',
			registration_number: 'BW/2026/05-012',
			proposal_id: 'L012',
			institution_name: 'Pemerintah Desa Roomo',
			program_name: 'Bantuan Pavingisasi Jalan & Drainase Ring 1',
			category: 'Bina Wilayah',
			region: 'Ring 1',
			approved_value: 145000000,
			bank_name: 'BANK JATIM',
			bank_account: '0142-01-003819-50-1',
			posAnggaran: 'Bina Wilayah',
			transaction_date: '2026-05-18'
		},
		{
			id: 'BW-02',
			registration_number: 'BW/2026/06-031',
			proposal_id: 'L031',
			institution_name: 'Kelompok Tani Makmur Tlogopojok',
			program_name: 'Pengadaan Pompa Air & Sarana Irigasi Pertanian',
			category: 'Bina Wilayah',
			region: 'Ring 1',
			approved_value: 210000000,
			bank_name: 'BRI',
			bank_account: '0045-01-029481-50-8',
			posAnggaran: 'Bina Wilayah',
			transaction_date: '2026-06-22'
		},
		{
			id: 'BW-03',
			registration_number: 'BW/2026/07-048',
			proposal_id: 'L048',
			institution_name: 'Karang Taruna Kroman Mandiri',
			program_name: 'Renovasi Sarana Olahraga & Balai Pelatihan Pemuda',
			category: 'Bina Wilayah',
			region: 'Ring 1',
			approved_value: 315000000,
			bank_name: 'MANDIRI',
			bank_account: '142-00-1928374-1',
			posAnggaran: 'Bina Wilayah',
			transaction_date: '2026-07-15'
		},
		{
			id: 'BW-04',
			registration_number: 'BW/2026/08-062',
			proposal_id: 'L062',
			institution_name: 'Panitia Peringatan Kemerdekaan Ring 1',
			program_name: 'Dukungan Kegiatan HUT RI & Pesta Rakyat Warga',
			category: 'Bina Wilayah',
			region: 'Ring 1',
			approved_value: 280000000,
			bank_name: 'BRI',
			bank_account: '0045-01-039182-51-2',
			posAnggaran: 'Bina Wilayah',
			transaction_date: '2026-08-11'
		},
		{
			id: 'BW-05',
			registration_number: 'BW/2026/09-085',
			proposal_id: 'L085',
			institution_name: 'Yayasan Kesehatan Ibu & Anak Sukorame',
			program_name: 'Pengadaan Sarana Posyandu & Perlengkapan Gizi Balita',
			category: 'Bina Wilayah',
			region: 'Ring 2',
			approved_value: 175000000,
			bank_name: 'BNI',
			bank_account: '0382-918273-001',
			posAnggaran: 'Bina Wilayah',
			transaction_date: '2026-09-20'
		},
		// Kehumasan (2026)
		{
			id: 'KH-01',
			registration_number: 'KH/2026/05-008',
			proposal_id: 'K008',
			institution_name: 'Persatuan Wartawan Gresik',
			program_name: 'Kerjasama Publikasi & Sosialisasi Kebijakan Publik',
			category: 'Kehumasan',
			region: 'Luar Ring',
			approved_value: 85000000,
			bank_name: 'MANDIRI',
			bank_account: '142-00-9837261-2',
			posAnggaran: 'Kehumasan',
			transaction_date: '2026-05-25'
		},
		{
			id: 'KH-02',
			registration_number: 'KH/2026/06-024',
			proposal_id: 'K024',
			institution_name: 'Dewan Kebudayaan Daerah Gresik',
			program_name: 'Sponsorship Festival Budaya & Pariwisata Pesisir',
			category: 'Sponsorship',
			region: 'Ring 2',
			approved_value: 120000000,
			bank_name: 'BANK JATIM',
			bank_account: '0142-02-008172-50-9',
			posAnggaran: 'Kehumasan',
			transaction_date: '2026-06-16'
		},
		{
			id: 'KH-03',
			registration_number: 'KH/2026/07-039',
			proposal_id: 'K039',
			institution_name: 'KONI Kabupaten Gresik',
			program_name: 'Sponsorship Kejuaraan Antar-Pelajar Jawa Timur',
			category: 'Sponsorship',
			region: 'Luar Ring',
			approved_value: 140000000,
			bank_name: 'BRI',
			bank_account: '0045-01-082910-50-3',
			posAnggaran: 'Kehumasan',
			transaction_date: '2026-07-28'
		},
		{
			id: 'KH-04',
			registration_number: 'KH/2026/08-055',
			proposal_id: 'K055',
			institution_name: 'Sekretariat Humas Pemkab Gresik',
			program_name: 'Dukungan Media Publikasi & Promosi Kemitraan BUMN',
			category: 'Kehumasan',
			region: 'Ring 1',
			approved_value: 190000000,
			bank_name: 'BANK JATIM',
			bank_account: '0142-01-009928-50-4',
			posAnggaran: 'Kehumasan',
			transaction_date: '2026-08-19'
		},
		{
			id: 'KH-05',
			registration_number: 'KH/2026/09-073',
			proposal_id: 'K073',
			institution_name: 'Forum Komunikasi Media Surabaya & Gresik',
			program_name: 'Media Gathering & Evaluasi Liputan CSR Triwulan III',
			category: 'Kehumasan',
			region: 'Luar Ring',
			approved_value: 110000000,
			bank_name: 'BNI',
			bank_account: '0291-882736-002',
			posAnggaran: 'Kehumasan',
			transaction_date: '2026-09-14'
		}
	];

	// Real-time Proposal Realizations
	const userProposalRealizations = $derived(
		(db.realizations || [])
			.filter(r => r.status !== 'Dibatalkan' && (r.status === 'Selesai' || (parseFloat(r.disbursed_amount) || 0) > 0))
			.map(r => {
				const prop = (db.proposals || []).find(p => p.id === r.proposal_id);
				const amount = parseFloat(r.disbursed_amount) || parseFloat(prop?.approved_value) || parseFloat(prop?.proposed_value) || 0;
				const isKehumasan = prop?.category?.includes('Sponsorship') || prop?.category?.includes('Kehumasan') || (prop?.budget_account_code === '690110003');
				return {
					id: `real-${r.id}`,
					registration_number: prop?.registration_number || r.spk_number || `SPK-${r.id}`,
					proposal_id: r.proposal_id || '-',
					institution_name: prop?.institution_name || 'Lembaga Mitra Binaan',
					program_name: prop?.description || 'Bantuan Realisasi Proposal',
					category: prop?.category || (isKehumasan ? 'Kehumasan' : 'Bina Wilayah'),
					posAnggaran: isKehumasan ? 'Kehumasan' : 'Bina Wilayah',
					region: prop?.region || 'Ring 1',
					approved_value: amount,
					bank_name: 'BRI',
					bank_account: '0045-01-029481-50-8',
					transaction_date: r.realization_date || r.spk_date || (prop?.date_received) || new Date().toISOString().split('T')[0]
				};
			})
	);

	// Real-time Inisiasi Program Realizations
	const userInisiasiRealizations = $derived(
		(db.inisiasi || [])
			.filter(i => (i.status || '').toUpperCase() !== 'DRAFT')
			.map(i => {
				const rawAmount = typeof i.realisasi === 'number' ? i.realisasi : (parseFloat(String(i.realisasi || '0').replace(/\D/g, '')) || 0);
				const isKehumasan = i.posAnggaran === 'Kehumasan';
				return {
					id: `init-${i.id}`,
					registration_number: i.kode || `PROG-${i.id}`,
					proposal_id: i.kode || `PROG-${i.id}`,
					institution_name: 'Inisiasi Program Internal CSR',
					program_name: i.nama || 'Program Inisiasi Baru',
					category: i.pilar || 'Inisiasi',
					posAnggaran: isKehumasan ? 'Kehumasan' : 'Bina Wilayah',
					region: 'Ring 1',
					approved_value: rawAmount,
					bank_name: 'BANK MANDIRI',
					bank_account: '142-00-8827361-5',
					transaction_date: i.tanggal || new Date().toISOString().split('T')[0]
				};
			})
	);

	// Combined all active transactions for the current tab
	const allTransactions = $derived(
		[...BASE_DISBURSEMENTS, ...userProposalRealizations, ...userInisiasiRealizations]
			.filter(t => t.posAnggaran === activeTab)
	);

	// Filtered by selected month (if any)
	const filteredRealizations = $derived.by(() => {
		if (!selectedMonth) return allTransactions;
		return allTransactions.filter(r => {
			if (!r.transaction_date) return false;
			const d = new Date(r.transaction_date);
			return d.getMonth() === selectedMonth.monthIndex && d.getFullYear() === selectedMonth.yearIndex;
		});
	});

	// Totals & Percentages
	const totalTerpakai = $derived(
		allTransactions.reduce((sum, r) => sum + (r.approved_value || 0), 0)
	);
	const totalSisa = $derived(Math.max(0, currentPagu - totalTerpakai));
	const percentTerpakai = $derived(((totalTerpakai / currentPagu) * 100).toFixed(1));
	const percentTersisa = $derived(((totalSisa / currentPagu) * 100).toFixed(1));

	const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

	// 6 Months Timeline Data
	const monthlyData = $derived.by(() => {
		const realNow = new Date();
		const currentMonth = realNow.getMonth();
		const currentYear = realNow.getFullYear();
		
		let data = [];
		// Show 6 months up to current month (e.g. May to October)
		for (let i = 5; i >= 0; i--) {
			let d = new Date(currentYear, currentMonth - i, 1);
			let monthIndex = d.getMonth();
			let yearIndex = d.getFullYear();
			
			const monthSum = allTransactions.reduce((sum, r) => {
				if (r.transaction_date) {
					const td = new Date(r.transaction_date);
					if (td.getMonth() === monthIndex && td.getFullYear() === yearIndex) {
						return sum + (r.approved_value || 0);
					}
				}
				return sum;
			}, 0);

			let status = '-';
			if (yearIndex < realNow.getFullYear() || (yearIndex === realNow.getFullYear() && monthIndex < realNow.getMonth())) {
				status = 'Selesai';
			} else if (yearIndex === realNow.getFullYear() && monthIndex === realNow.getMonth()) {
				status = 'Berjalan';
			}

			data.push({
				month: monthNames[monthIndex] + (yearIndex !== realNow.getFullYear() ? ` '${yearIndex.toString().slice(-2)}` : ''),
				rawAmount: monthSum,
				status: status,
				isCurrent: monthIndex === realNow.getMonth() && yearIndex === realNow.getFullYear(),
				monthIndex: monthIndex,
				yearIndex: yearIndex
			});
		}
		return data;
	});

	function formatCurrencyShort(num) {
		if (num >= 1000000000) {
			return `Rp ${(num / 1000000000).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} M`;
		}
		if (num >= 1000000) {
			return `Rp ${(num / 1000000).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Jt`;
		}
		return `Rp ${Number(num || 0).toLocaleString('id-ID')}`;
	}

	function formatRupiah(number) {
		return new Intl.NumberFormat('id-ID', {
			style: 'currency',
			currency: 'IDR',
			minimumFractionDigits: 0,
			maximumFractionDigits: 0
		}).format(number);
	}
</script>

<svelte:head>
	<title>Informasi Anggaran | PUDAK</title>
</svelte:head>

<div class="min-h-screen bg-[#F8FAFC] dark:bg-slate-900 pb-12 pt-8">
	<div class="mx-auto max-w-[1600px] px-4 md:px-8 space-y-6">
		
		<!-- Header Section -->
		<div>
			<div class="flex items-center text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
				Sistem Akuntabilitas Keuangan <span class="mx-2">&rsaquo;</span> <span class="text-blue-600 dark:text-blue-400">Tahun Anggaran {new Date().getFullYear()}</span>
			</div>
			<div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h1 class="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Informasi & Realisasi Anggaran</h1>
					<p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Monitoring serapan pagu bulanan dan histori transaksi dana binaan per divisi</p>
				</div>
			</div>
		</div>

		<!-- Controls & Tab -->
		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
			<div class="flex bg-white dark:bg-slate-800 rounded-xl p-1 border border-slate-200 dark:border-slate-700 shadow-sm inline-flex">
				<button
					onclick={() => { activeTab = 'Bina Wilayah'; selectedMonth = null; }}
					class="px-6 py-2.5 text-sm font-bold rounded-lg transition-all {activeTab === 'Bina Wilayah' ? 'bg-[#001D4A] text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700'}"
				>
					BINA WILAYAH
				</button>
				<button
					onclick={() => { activeTab = 'Kehumasan'; selectedMonth = null; }}
					class="px-6 py-2.5 text-sm font-bold rounded-lg transition-all {activeTab === 'Kehumasan' ? 'bg-[#001D4A] text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700'}"
				>
					KEHUMASAN
				</button>
			</div>
			
			<div class="flex items-center gap-2 px-3.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 shadow-sm w-fit">
				<div class="w-2 h-2 rounded-full bg-emerald-500"></div>
				<span>Divisi Aktif: <strong class="text-slate-800 dark:text-white">{activeTab}</strong></span>
			</div>
		</div>

		<!-- Summary Cards -->
		<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
			<!-- Pagu -->
			<div class="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden flex flex-col justify-between">
				<div>
					<div class="flex justify-between items-start mb-3">
						<p class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pagu / Limit Alokasi (TA {new Date().getFullYear()})</p>
						{#if !isEditingPagu}
							<button onclick={startEditPagu} class="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors p-1" title="Ubah Pagu">
								<Pencil size={15} />
							</button>
						{/if}
					</div>
					
					{#if isEditingPagu}
						<div class="flex items-center gap-2 mb-2">
							<span class="text-xl font-bold text-slate-800 dark:text-slate-100">Rp</span>
							<input 
								type="text" 
								bind:value={editPaguString}
								oninput={(e) => {
									let digits = String(e.currentTarget.value).replace(/\D/g, '');
									e.currentTarget.value = digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : '';
									editPaguString = e.currentTarget.value;
								}}
								class="w-full text-2xl font-extrabold text-slate-800 dark:text-slate-100 border-b-2 border-blue-500 bg-blue-50/50 dark:bg-slate-900 px-2 py-1 outline-none"
							/>
						</div>
						<div class="flex gap-2 mb-4">
							<button onclick={savePagu} class="flex items-center gap-1 text-xs font-bold bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700">
								<Check size={14} /> Simpan
							</button>
							<button onclick={() => (isEditingPagu = false)} class="flex items-center gap-1 text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600">
								<X size={14} /> Batal
							</button>
						</div>
					{:else}
						<h2 class="text-3xl lg:text-4xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight mb-1">{formatCurrencyShort(currentPagu)}</h2>
						<p class="text-xs text-slate-500 dark:text-slate-400 mb-6 font-medium">Batas Plafon Divisi {activeTab}</p>
					{/if}
				</div>

				<div class="flex justify-between items-center text-xs font-semibold text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700">
					<span>Tahun Berjalan</span>
					<span class="text-slate-700 dark:text-slate-300">TA {new Date().getFullYear()}</span>
				</div>
			</div>

			<!-- Terpakai -->
			<div class="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
				<div>
					<div class="flex justify-between items-start mb-3">
						<p class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Realisasi Terpakai</p>
						<span class="px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-bold rounded-lg border border-blue-200 dark:border-blue-800">{percentTerpakai.replace('.', ',')}% Terpakai</span>
					</div>
					<h2 class="text-3xl lg:text-4xl font-extrabold text-[#001D4A] dark:text-blue-400 tracking-tight mb-1">{formatCurrencyShort(totalTerpakai)}</h2>
					<p class="text-xs text-slate-500 dark:text-slate-400 mb-6 font-medium">Total dana yang dicairkan ({allTransactions.length} transaksi keluar)</p>
				</div>

				<div class="flex justify-between items-center text-xs font-semibold text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700">
					<span>Periode</span>
					<span class="text-slate-700 dark:text-slate-300">Januari - Desember {new Date().getFullYear()}</span>
				</div>
			</div>

			<!-- Sisa -->
			<div class="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
				<div>
					<div class="flex justify-between items-start mb-3">
						<p class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Sisa Pagu Tersedia</p>
						<span class="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-lg border border-emerald-200 dark:border-emerald-800">{percentTersisa.replace('.', ',')}% Tersisa</span>
					</div>
					<h2 class="text-3xl lg:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight mb-1">{formatCurrencyShort(totalSisa)}</h2>
					<p class="text-xs text-slate-500 dark:text-slate-400 mb-6 font-medium">Dana siap pakai untuk program mendatang</p>
				</div>

				<div class="flex justify-between items-center text-xs font-semibold text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700">
					<span>Status Pagu</span>
					<span class="text-emerald-600 dark:text-emerald-400 font-bold">Aman / Terkendali</span>
				</div>
			</div>
		</div>

		<!-- Monthly Realization (Dynamic 6 Months Cards) -->
		<div class="space-y-3">
			<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
				<h3 class="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
					<span>Realisasi Anggaran Keluar Per Bulan</span>
					<span class="text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 px-2.5 py-0.5 rounded-full font-bold">
						6 Bulan Terakhir &bull; TA {new Date().getFullYear()}
					</span>
				</h3>
				<span class="text-xs text-slate-400">Klik salah satu bulan untuk memfilter tabel di bawah</span>
			</div>

			<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
				{#each monthlyData as data}
					{@const isSelected = selectedMonth && selectedMonth.monthIndex === data.monthIndex && selectedMonth.yearIndex === data.yearIndex}
					<button 
						onclick={() => {
							if (isSelected) {
								selectedMonth = null;
							} else {
								selectedMonth = { monthIndex: data.monthIndex, yearIndex: data.yearIndex, label: data.month, amount: data.rawAmount };
							}
						}}
						class="w-full text-left bg-white dark:bg-slate-800 rounded-2xl p-4 border shadow-sm outline-none transition-all hover:border-blue-400 hover:shadow-md {isSelected ? 'border-blue-600 ring-2 ring-blue-500 bg-blue-50/50 dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700'} {data.isCurrent && !isSelected ? 'border-blue-300 dark:border-blue-700' : ''}"
					>
						<div class="flex justify-between items-center mb-2">
							<p class="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">{data.month}</p>
							{#if data.isCurrent}
								<span class="text-[9px] font-bold bg-blue-600 text-white px-1.5 py-0.5 rounded-md uppercase tracking-wider">Bulan Ini</span>
							{/if}
						</div>

						<p class="text-lg font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight">
							{formatCurrencyShort(data.rawAmount)}
						</p>

						<div class="flex items-center gap-1.5 text-xs font-semibold">
							{#if data.rawAmount > 0}
								<div class="w-2 h-2 rounded-full {data.status === 'Selesai' ? 'bg-emerald-500' : 'bg-blue-500'}"></div>
								<span class={data.status === 'Selesai' ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'}>{data.status}</span>
							{:else}
								<div class="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600"></div>
								<span class="text-slate-400">Rp 0</span>
							{/if}
						</div>
					</button>
				{/each}
			</div>
		</div>

		<!-- Log Realisasi Table -->
		<div class="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
			<div class="p-6 border-b border-slate-100 dark:border-slate-700">
				<div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
					<div>
						<h3 class="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
							Log Realisasi Pemotongan Anggaran Otomatis
							{#if selectedMonth}
								<span class="text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/50 px-2.5 py-1 rounded-full">
									Filter: Bulan {selectedMonth.label} ({formatCurrencyShort(selectedMonth.amount)})
								</span>
							{/if}
						</h3>
						<p class="text-xs text-slate-400 mt-1">Daftar transaksi pencairan dana proposal dan inisiasi program pada divisi {activeTab}</p>
					</div>
					
					{#if selectedMonth}
						<button 
							onclick={() => (selectedMonth = null)} 
							class="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
						>
							<X size={14} />
							<span>Tampilkan Semua Bulan</span>
						</button>
					{/if}
				</div>
			</div>
			
			<div class="overflow-x-auto">
				<table class="w-full text-left text-sm text-slate-600 dark:text-slate-400">
					<thead class="bg-slate-50 dark:bg-slate-900 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
						<tr>
							<th class="px-6 py-4 whitespace-nowrap">Nomor Registrasi</th>
							<th class="px-6 py-4 whitespace-nowrap">ID Proposal / Program</th>
							<th class="px-6 py-4">Program & Penerima Manfaat</th>
							<th class="px-6 py-4 whitespace-nowrap">Rekening Tujuan</th>
							<th class="px-6 py-4 text-center">Zona Ring</th>
							<th class="px-6 py-4">Pos Alokasi</th>
							<th class="px-6 py-4 text-right">Nominal Keluar (Rp)</th>
							<th class="px-6 py-4 text-center">Tanggal Transaksi</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-100 dark:divide-slate-700">
						{#if filteredRealizations.length === 0}
							<tr>
								<td colspan="8" class="py-12 text-center text-slate-500 dark:text-slate-400">
									<p class="font-bold mb-1">Belum ada transaksi realisasi pada filter ini.</p>
									{#if selectedMonth}
										<p class="text-xs">Tidak ada pengeluaran dana pada bulan {selectedMonth.label}.</p>
									{/if}
								</td>
							</tr>
						{:else}
							{#each filteredRealizations as item}
								<tr class="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
									<td class="px-6 py-4 align-top">
										<div class="font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">{item.registration_number}</div>
									</td>
									<td class="px-6 py-4 align-top whitespace-nowrap">
										<span class="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">{formatProposalId(item.proposal_id)}</span>
									</td>
									<td class="px-6 py-4 align-top">
										<div class="font-bold text-slate-800 dark:text-slate-100 mb-0.5">{item.program_name}</div>
										<div class="text-xs text-slate-500 dark:text-slate-400">{item.institution_name}</div>
									</td>
									<td class="px-6 py-4 align-top whitespace-nowrap">
										<div class="flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-400 text-xs mb-0.5">
											<span class="text-[10px] bg-blue-100 dark:bg-blue-900/50 px-1 py-0.5 rounded">{item.bank_name || 'BANK'}</span>
											{item.bank_account || '0045-01-029481-50-8'}
										</div>
										<div class="text-[10px] text-slate-400">a.n {item.institution_name}</div>
									</td>
									<td class="px-6 py-4 align-top text-center whitespace-nowrap">
										<span class="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 px-2.5 py-0.5 rounded-full">
											{item.region || 'Ring 1'}
										</span>
									</td>
									<td class="px-6 py-4 align-top whitespace-nowrap">
										<span class="text-slate-700 dark:text-slate-300 font-semibold text-xs">{item.posAnggaran || item.category}</span>
									</td>
									<td class="px-6 py-4 align-top text-right font-extrabold text-slate-900 dark:text-white whitespace-nowrap text-base">
										{item.approved_value ? new Intl.NumberFormat('id-ID').format(item.approved_value) : '-'}
									</td>
									<td class="px-6 py-4 align-top text-center font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
										{item.transaction_date ? new Date(item.transaction_date).toLocaleDateString('id-ID', {day: '2-digit', month: 'short', year: 'numeric'}) : '-'}
									</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
		</div>

	</div>
</div>
