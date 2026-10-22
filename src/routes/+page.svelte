<script>
	import { db } from '$lib/db.svelte.js';
	import {
		Files,
		CheckCircle,
		MessageSquare,
		MapPin,
		Megaphone,
		Banknote,
		Building2,
		Clock,
		ChevronDown,
		ChevronLeft,
		ChevronRight,
		TrendingUp,
		FileText
	} from 'lucide-svelte';

	let dateFilter = $state('Semua Waktu');
	let currentViewDate = $state(new Date());

	// Helper function for date filtering (for the 8 boxes)
	function isDateInFilter(dateString) {
		if (dateFilter === 'Semua Waktu') return true;
		if (!dateString) return false;

		const date = new Date(dateString);
		const today = new Date();

		if (dateFilter === 'Bulan Ini') {
			return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
		}
		if (dateFilter === 'Bulan Lalu') {
			const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
			return date.getMonth() === lastMonth.getMonth() && date.getFullYear() === lastMonth.getFullYear();
		}
		if (dateFilter === 'Tahun Ini') {
			return date.getFullYear() === today.getFullYear();
		}
		return true;
	}

	// ============================================
	// 1. DATA KOTAK METRIK (8 BOXES)
	// ============================================
	const totalProposalsCount = $derived(db.proposals.filter(p => isDateInFilter(p.date_received)).length);
	
	const approvedProposalsCount = $derived(
		db.proposals.filter((p) => p.recommendation_status === 'Disetujui' && isDateInFilter(p.date_received)).length
	);
	
	const totalComplaintsCount = $derived(db.complaints.filter(c => isDateInFilter(c.created_at || new Date().toISOString())).length);
	
	const binaWilayahCount = $derived(
		db.proposals.filter((p) => p.category?.toLowerCase() === 'bina wilayah' && isDateInFilter(p.date_received)).length
	);
	
	const kehumasanCount = $derived(
		db.proposals.filter((p) => p.category?.toLowerCase() === 'kehumasan' && isDateInFilter(p.date_received)).length
	);
	
	const totalDisbursedAmount = $derived.by(() => {
		// Proposals realization
		const propDisbursed = (db.realizations || [])
			.filter(r => r.status !== 'Dibatalkan' && (r.status === 'Selesai' || (parseFloat(r.disbursed_amount) || 0) > 0))
			.filter(r => isDateInFilter(r.realization_date || r.spk_date || r.date_disbursed || new Date().toISOString()))
			.reduce((acc, curr) => {
				const prop = (db.proposals || []).find(p => p.id === curr.proposal_id);
				const amt = parseFloat(curr.disbursed_amount) || parseFloat(prop?.approved_value) || 0;
				return acc + amt;
			}, 0);
		
		// Inisiasi programs
		const initDisbursed = (db.inisiasi || [])
			.filter(i => (i.status || '').toUpperCase() !== 'DRAFT')
			.filter(i => isDateInFilter(i.tanggal || i.date || new Date().toISOString()))
			.reduce((acc, curr) => {
				const raw = typeof curr.realisasi === 'number' ? curr.realisasi : (parseFloat(String(curr.realisasi || '0').replace(/\D/g, '')) || 0);
				return acc + raw;
			}, 0);
		
		return propDisbursed + initDisbursed;
	});
	
	const totalIndustryVisitsCount = $derived(db.industry_visits.filter(v => isDateInFilter((v.tanggal || v.visit_date))).length);

	const inProcessProposalsCount = $derived(
		db.proposals.filter((p) => (p.recommendation_status === 'Sedang Diproses' || p.recommendation_status === 'Dalam Review') && isDateInFilter(p.date_received)).length
	);

	function formatRupiah(number) {
		return new Intl.NumberFormat('id-ID', {
			style: 'currency',
			currency: 'IDR',
			minimumFractionDigits: 0,
			maximumFractionDigits: 0
		}).format(number);
	}

	function formatShortRupiah(number) {
		if (number >= 1000000000) {
			return 'Rp ' + (number / 1000000000).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + ' M';
		}
		if (number >= 1000000) {
			return 'Rp ' + (number / 1000000).toFixed(0) + ' Jt';
		}
		return formatRupiah(number);
	}

	function formatDate(dateStr) {
		const date = new Date(dateStr);
		return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
	}

	// ============================================
	// 2. DATA CHART & TABLE PERBANDINGAN ANGGARAN
	// ============================================
	let activeSemester = $state(1); // 1: Semester I (Jan-Jun), 2: Semester II (Jul-Des)
	const targetPaguBulan = 435000000;
	
	const monthlyStats = $derived(() => {
		const stats = [];
		const currentYear = currentViewDate.getFullYear();
		const allMonths = [
			'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
			'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
		];
		const startMonthIndex = activeSemester === 1 ? 0 : 6;
		const endMonthIndex = activeSemester === 1 ? 6 : 12;

		const fallbackDataSem1 = [
			{ bw: 150000000, kh: 80000000 },
			{ bw: 175000000, kh: 95000000 },
			{ bw: 210000000, kh: 120000000 },
			{ bw: 140000000, kh: 85000000 },
			{ bw: 200000000, kh: 115000000 },
			{ bw: 175000000, kh: 110000000 }
		];
		const fallbackDataSem2 = [
			{ bw: 315000000, kh: 140000000 }, // Juli
			{ bw: 280000000, kh: 190000000 }, // Agustus
			{ bw: 175000000, kh: 110000000 }, // September
			{ bw: 0, kh: 0 },                  // Oktober
			{ bw: 0, kh: 0 },                  // November
			{ bw: 0, kh: 0 }                   // Desember
		];

		const fallbackList = activeSemester === 1 ? fallbackDataSem1 : fallbackDataSem2;

		for (let i = startMonthIndex; i < endMonthIndex; i++) {
			const idxInSemester = i - startMonthIndex;
			let binaWilayahTotal = fallbackList[idxInSemester].bw;
			let kehumasanTotal = fallbackList[idxInSemester].kh;

			// Add real-time proposal realizations
			const monthRealizations = (db.realizations || []).filter(r => {
				if (r.status === 'Dibatalkan') return false;
				const dateStr = r.realization_date || r.spk_date || r.date_disbursed;
				if (!dateStr) return false;
				const date = new Date(dateStr);
				return date.getMonth() === i && date.getFullYear() === currentYear;
			});

			monthRealizations.forEach(r => {
				const prop = (db.proposals || []).find(p => p.id === r.proposal_id);
				const amt = parseFloat(r.disbursed_amount) || parseFloat(prop?.approved_value) || 0;
				const isKehumasan = prop?.category?.toLowerCase().includes('kehumasan') || prop?.category?.toLowerCase().includes('sponsorship') || (prop?.budget_account_code === '690110003');
				if (isKehumasan) {
					kehumasanTotal += amt;
				} else {
					binaWilayahTotal += amt;
				}
			});

			// Add real-time inisiasi programs
			const monthInisiasi = (db.inisiasi || []).filter(init => {
				if ((init.status || '').toUpperCase() === 'DRAFT') return false;
				const dateStr = init.tanggal || init.date;
				if (!dateStr) return false;
				const date = new Date(dateStr);
				return date.getMonth() === i && date.getFullYear() === currentYear;
			});

			monthInisiasi.forEach(init => {
				const amt = typeof init.realisasi === 'number' ? init.realisasi : (parseFloat(String(init.realisasi || '0').replace(/\D/g, '')) || 0);
				if (init.posAnggaran === 'Kehumasan') {
					kehumasanTotal += amt;
				} else {
					binaWilayahTotal += amt;
				}
			});

			const totalSerap = binaWilayahTotal + kehumasanTotal;
			const percent = Math.round((totalSerap / targetPaguBulan) * 100) || 0;
			
			let status = 'Normal';
			let badgeClass = 'border-emerald-200 bg-emerald-50 text-emerald-600';
			
			if (percent > 70) {
				status = 'Puncak Serap';
				badgeClass = 'border-blue-200 bg-blue-50 text-blue-600';
			}
			else if (percent > 60) {
				status = 'Optimal';
				badgeClass = 'border-blue-200 bg-blue-50 text-blue-600';
			}
			else if (percent > 40) {
				status = 'Normal';
				badgeClass = 'border-emerald-200 bg-emerald-50 text-emerald-600';
			}
			else if (totalSerap === 0) {
				status = 'Belum Ada';
				badgeClass = 'border-slate-200 bg-slate-50 text-slate-500';
			}
			else {
				status = 'Terkendali';
				badgeClass = 'border-emerald-200 bg-emerald-50 text-emerald-600';
			}
			
			// Specific status for Juni on fallback Sem 1
			if (activeSemester === 1 && i === 5 && monthRealizations.length === 0 && monthInisiasi.length === 0) {
				status = 'On Track';
				badgeClass = 'border-emerald-200 bg-emerald-50 text-emerald-600';
			}

			const realNow = new Date();
			const isCurrentMonth = i === realNow.getMonth() && currentYear === realNow.getFullYear();

			stats.push({
				monthIndex: i,
				monthName: allMonths[i],
				shortMonth: allMonths[i].substring(0, 3),
				binaWilayah: binaWilayahTotal,
				kehumasan: kehumasanTotal,
				total: totalSerap,
				percent,
				status,
				badgeClass,
				isCurrentMonth,
				bwHeight: Math.min(100, (binaWilayahTotal / (targetPaguBulan/1.5)) * 100),
				khHeight: Math.min(100, (kehumasanTotal / (targetPaguBulan/1.5)) * 100)
			});
		}
		return stats;
	});

	const totalSemester = $derived(monthlyStats().reduce((acc, curr) => acc + curr.total, 0));

	// ============================================
	// 3. DATA CALENDAR & AGENDA TERJADWAL
	// ============================================
		const upcomingActivities = $derived.by(() => {
		let activities = [];
		
		if (db.industry_visits && db.industry_visits.length > 0) {
			db.industry_visits.filter(v => ['Diterima', 'Dijadwalkan', 'Selesai'].includes(v.status)).forEach(v => {
				activities.push({
					type: 'Kunjungan Industri',
					badgeClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800',
					date: new Date((v.tanggal || v.visit_date)),
					title: (v.instansi || v.institution_name) + ((v.jumlah_peserta || v.visitor_count || 0) ? ` (${(v.jumlah_peserta || v.visitor_count || 0)} Siswa)` : ''),
					time: v.sesi || '08:30 - 12:00 WIB',
					location: v.lokasi_penerimaan || 'Plant A & Auditorium'
				});
			});
		}
		
		if (db.internal_events && db.internal_events.length > 0) {
			db.internal_events.forEach(e => {
				activities.push({
					type: 'Kegiatan Internal',
					badgeClass: 'bg-blue-50 text-blue-600 border-blue-200',
					date: new Date(e.date),
					title: e.title,
					time: e.time || '09:00 - 12:00 WIB',
					location: e.location || 'Ruang Rapat Utama'
				});
			});
		}

		return activities.sort((a,b) => a.date - b.date).filter(a => a.date >= new Date(new Date().setHours(0,0,0,0))).slice(0, 5);
	});

	// Calendar Grid logic
	const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
	const currentMonthName = $derived(monthNames[currentViewDate.getMonth()]);
	
	// Create calendar array
	const calendarDays = $derived.by(() => {
		const year = currentViewDate.getFullYear();
		const month = currentViewDate.getMonth();
		
		const firstDay = new Date(year, month, 1).getDay(); // 0 is Sunday
		const daysInMonth = new Date(year, month + 1, 0).getDate();
		const daysInPrevMonth = new Date(year, month, 0).getDate();
		
		const grid = [];
		// Adjust so Monday is first (index 0)
		let startOffset = firstDay === 0 ? 6 : firstDay - 1;
		
		// Prev month days
		for (let i = startOffset - 1; i >= 0; i--) {
			grid.push({ day: daysInPrevMonth - i, isCurrentMonth: false });
		}
		
		// Current month days
		for (let i = 1; i <= daysInMonth; i++) {
			let isHighlight = false;
			let highlightClass = '';
			
			// Map activities to calendar highlights
						const dayActivities = upcomingActivities.filter(a => a.date.getDate() === i && a.date.getMonth() === month);
			if (dayActivities.length > 0) {
				isHighlight = true;
				const type = dayActivities[0].type;
				if (type === 'Kunjungan Industri') highlightClass = 'font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/90 dark:bg-emerald-950/80 border border-emerald-400 dark:border-emerald-700 rounded-lg shadow-xs';
				else if (type === 'Kegiatan Internal') highlightClass = 'font-bold text-blue-600 bg-blue-50 border border-blue-200 rounded shadow-sm';
				else highlightClass = 'font-bold text-amber-600 bg-amber-50 border border-amber-200 rounded shadow-sm';
			}
			
			grid.push({ 
				day: i, 
				isCurrentMonth: true, 
				isHighlight, 
				highlightClass,
				isSunday: (startOffset + i - 1) % 7 === 6
			});
		}
		
		// Next month days to fill 35 or 42 grid
		const remaining = 35 - grid.length;
		for (let i = 1; i <= (remaining > 0 ? remaining : 42 - grid.length); i++) {
			grid.push({ day: i, isCurrentMonth: false });
		}
		
		return grid;
	});

	function nextMonth() {
		currentViewDate = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() + 1, 1);
	}
	
	function prevMonth() {
		currentViewDate = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() - 1, 1);
	}
</script>

<svelte:head>
	<title>Dashboard - CSR Petrokimia Gresik</title>
</svelte:head>

<div class="space-y-8 p-4 lg:p-8 bg-slate-50 dark:bg-slate-900 min-h-screen">
	<!-- Header -->
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
				Dashboard UTAMA
			</h1>
			<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
				Pantau aktivitas surat, keluhan, dan kunjungan di wilayah perusahaan.
			</p>
		</div>
		<div class="flex items-center gap-3">
			<div class="relative">
				<select
					bind:value={dateFilter}
					class="appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2 pl-4 pr-10 text-sm font-semibold text-slate-700 dark:text-slate-300 shadow-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
				>
					<option value="Bulan Ini">Bulan Ini</option>
					<option value="Bulan Lalu">Bulan Lalu</option>
					<option value="Tahun Ini">Tahun Ini</option>
					<option value="Semua Waktu">Semua Waktu</option>
				</select>
				<ChevronDown class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-400" size={16} />
			</div>
		</div>
	</div>

	<!-- 8 Metric Boxes -->
	<div class="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
		
		<!-- Box 1: Proposal Masuk -->
		<a href="/proposal" class="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm flex flex-col justify-between overflow-hidden hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition-all cursor-pointer">
			<div class="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-500"></div>
			<div class="pl-2">
				<div class="flex justify-between items-start">
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Proposal Masuk</p>
					<div class="rounded-lg bg-blue-50 p-2 text-blue-500 group-hover:scale-110 transition-transform">
						<Files size={20} />
					</div>
				</div>
				{#if db.isLoading && db.proposals.length === 0}<div class="h-9 w-16 bg-slate-200 dark:bg-slate-700/60 rounded-lg animate-pulse my-1"></div>{:else}<h3 class="mt-1 text-3xl font-bold text-slate-800 dark:text-slate-100">{totalProposalsCount}</h3>{/if}
				<div class="mt-3 flex items-center text-xs text-slate-500 dark:text-slate-400">
					<span class="text-emerald-500 flex items-center font-semibold mr-1"><TrendingUp size={14} class="mr-0.5" /> 100%</span> aktif terdaftar
				</div>
			</div>
		</a>

		<!-- Box 2: Disetujui -->
		<a href="/proposal" class="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm flex flex-col justify-between overflow-hidden hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-600 transition-all cursor-pointer">
			<div class="absolute left-0 top-0 bottom-0 w-1.5 bg-emerald-500"></div>
			<div class="pl-2">
				<div class="flex justify-between items-start">
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">Disetujui & Direkomendasikan</p>
					<div class="rounded-lg bg-emerald-50 p-2 text-emerald-500 group-hover:scale-110 transition-transform">
						<CheckCircle size={20} />
					</div>
				</div>
				{#if db.isLoading && db.proposals.length === 0}<div class="h-9 w-16 bg-slate-200 dark:bg-slate-700/60 rounded-lg animate-pulse my-1"></div>{:else}<h3 class="mt-1 text-3xl font-bold text-slate-800 dark:text-slate-100">{approvedProposalsCount}</h3>{/if}
				<div class="mt-3 flex items-center text-xs text-slate-500 dark:text-slate-400">
					<span class="text-emerald-500 font-semibold mr-1">40%</span> dari total proposal
				</div>
			</div>
		</a>

		<!-- Box 3: Keluhan Masuk -->
		<a href="/keluhan" class="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm flex flex-col justify-between overflow-hidden hover:shadow-md hover:border-orange-300 dark:hover:border-orange-600 transition-all cursor-pointer">
			<div class="absolute left-0 top-0 bottom-0 w-1.5 bg-orange-500"></div>
			<div class="pl-2">
				<div class="flex justify-between items-start">
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">Keluhan Masuk</p>
					<div class="rounded-lg bg-orange-50 p-2 text-orange-500 group-hover:scale-110 transition-transform">
						<MessageSquare size={20} />
					</div>
				</div>
				{#if db.isLoading && db.complaints.length === 0}<div class="h-9 w-16 bg-slate-200 dark:bg-slate-700/60 rounded-lg animate-pulse my-1"></div>{:else}<h3 class="mt-1 text-3xl font-bold text-slate-800 dark:text-slate-100">{totalComplaintsCount}</h3>{/if}
				<div class="mt-3 flex items-center text-xs text-slate-500 dark:text-slate-400">
					Total laporan dari masyarakat
				</div>
			</div>
		</a>

		<!-- Box 4: Bina Wilayah -->
		<a href="/proposal" class="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm flex flex-col justify-between overflow-hidden hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-600 transition-all cursor-pointer">
			<div class="absolute left-0 top-0 bottom-0 w-1.5 bg-indigo-700"></div>
			<div class="pl-2">
				<div class="flex justify-between items-start">
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">Proposal Bina Wilayah</p>
					<div class="rounded-lg bg-indigo-50 p-2 text-indigo-700 group-hover:scale-110 transition-transform">
						<MapPin size={20} />
					</div>
				</div>
				{#if db.isLoading && db.proposals.length === 0}<div class="h-9 w-16 bg-slate-200 dark:bg-slate-700/60 rounded-lg animate-pulse my-1"></div>{:else}<h3 class="mt-1 text-3xl font-bold text-slate-800 dark:text-slate-100">{binaWilayahCount}</h3>{/if}
				<div class="mt-3 flex items-center text-xs text-slate-500 dark:text-slate-400">
					Usulan pembangunan area ring
				</div>
			</div>
		</a>

		<!-- Box 5: Kehumasan -->
		<a href="/proposal" class="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm flex flex-col justify-between overflow-hidden hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition-all cursor-pointer">
			<div class="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-600"></div>
			<div class="pl-2">
				<div class="flex justify-between items-start">
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Proposal Kehumasan</p>
					<div class="rounded-lg bg-blue-50 p-2 text-blue-600 group-hover:scale-110 transition-transform">
						<Megaphone size={20} />
					</div>
				</div>
				{#if db.isLoading && db.proposals.length === 0}<div class="h-9 w-16 bg-slate-200 dark:bg-slate-700/60 rounded-lg animate-pulse my-1"></div>{:else}<h3 class="mt-1 text-3xl font-bold text-slate-800 dark:text-slate-100">{kehumasanCount}</h3>{/if}
				<div class="mt-3 flex items-center text-xs text-slate-500 dark:text-slate-400">
					Dukungan kegiatan masyarakat
				</div>
			</div>
		</a>

		<!-- Box 6: Realisasi Cair -->
		<a href="/anggaran" class="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm flex flex-col justify-between overflow-hidden hover:shadow-md hover:border-teal-300 dark:hover:border-teal-600 transition-all cursor-pointer">
			<div class="absolute left-0 top-0 bottom-0 w-1.5 bg-teal-500"></div>
			<div class="pl-2">
				<div class="flex justify-between items-start">
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">Realisasi Bantuan (Cair)</p>
					<div class="rounded-lg bg-teal-50 p-2 text-teal-500 group-hover:scale-110 transition-transform">
						<Banknote size={20} />
					</div>
				</div>
				{#if db.isLoading && db.realizations.length === 0}<div class="h-9 w-24 bg-slate-200 dark:bg-slate-700/60 rounded-lg animate-pulse my-1"></div>{:else}<h3 class="mt-1 text-2xl font-bold text-slate-800 dark:text-slate-100 truncate" title={formatRupiah(totalDisbursedAmount)}>{formatShortRupiah(totalDisbursedAmount)}</h3>{/if}
				<div class="mt-3 flex items-center text-xs text-slate-500 dark:text-slate-400">
					Dari pagu anggaran CSR
				</div>
			</div>
		</a>

		<!-- Box 7: Kunjungan Industri -->
		<a href="/kunjungan" class="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm flex flex-col justify-between overflow-hidden hover:shadow-md hover:border-cyan-300 dark:hover:border-cyan-600 transition-all cursor-pointer">
			<div class="absolute left-0 top-0 bottom-0 w-1.5 bg-cyan-500"></div>
			<div class="pl-2">
				<div class="flex justify-between items-start">
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">Total Kunjungan Industri</p>
					<div class="rounded-lg bg-cyan-50 p-2 text-cyan-500 group-hover:scale-110 transition-transform">
						<Building2 size={20} />
					</div>
				</div>
				{#if db.isLoading && db.industry_visits.length === 0}<div class="h-9 w-16 bg-slate-200 dark:bg-slate-700/60 rounded-lg animate-pulse my-1"></div>{:else}<h3 class="mt-1 text-3xl font-bold text-slate-800 dark:text-slate-100">{totalIndustryVisitsCount}</h3>{/if}
				<div class="mt-3 flex items-center text-xs text-slate-500 dark:text-slate-400">
					Kunjungan pabrik terdaftar
				</div>
			</div>
		</a>

		<!-- Box 8: Proses -->
		<a href="/proposal" class="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm flex flex-col justify-between overflow-hidden hover:shadow-md hover:border-amber-300 dark:hover:border-amber-600 transition-all cursor-pointer">
			<div class="absolute left-0 top-0 bottom-0 w-1.5 bg-amber-400"></div>
			<div class="pl-2">
				<div class="flex justify-between items-start">
					<p class="text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">Proposal Dalam Proses</p>
					<div class="rounded-lg bg-amber-50 p-2 text-amber-500 group-hover:scale-110 transition-transform">
						<Clock size={20} />
					</div>
				</div>
				{#if db.isLoading && db.proposals.length === 0}<div class="h-9 w-16 bg-slate-200 dark:bg-slate-700/60 rounded-lg animate-pulse my-1"></div>{:else}<h3 class="mt-1 text-3xl font-bold text-slate-800 dark:text-slate-100">{inProcessProposalsCount}</h3>{/if}
				<div class="mt-3 flex items-center text-xs text-slate-500 dark:text-slate-400">
					Menunggu tindak lanjut
				</div>
			</div>
		</a>
	</div>

	<!-- Bottom Section: Chart & Calendar -->
	<div class="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">
		
		<!-- Left: Grafik & Tabel -->
		<div class="xl:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm overflow-hidden flex flex-col">
			<!-- Chart Header -->
			<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
				<h2 class="text-xl font-bold text-slate-800 dark:text-slate-100 max-w-[250px] leading-tight">Perbandingan Anggaran Per Bulan</h2>
				<div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
					<div class="flex items-center bg-slate-100 dark:bg-slate-700/60 p-1 rounded-full text-xs font-semibold border border-slate-200 dark:border-slate-600">
						<button
							onclick={() => activeSemester = 1}
							class="px-3.5 py-1 rounded-full transition-all {activeSemester === 1 ? 'bg-blue-600 text-white font-bold shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}"
						>
							Semester I
						</button>
						<button
							onclick={() => activeSemester = 2}
							class="px-3.5 py-1 rounded-full transition-all {activeSemester === 2 ? 'bg-blue-600 text-white font-bold shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}"
						>
							Semester II
						</button>
					</div>
					<div class="flex flex-col gap-2">
						<div class="flex items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
							<div class="flex items-center gap-1.5"><div class="w-3 h-3 bg-indigo-900 rounded-sm"></div> Bina Wilayah</div>
							<div class="flex items-center gap-1.5"><div class="w-3 h-3 bg-blue-600 rounded-sm"></div> Kehumasan</div>
						</div>
						<div class="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
							<div class="w-4 h-0.5 bg-slate-300"></div> Target Pagu
						</div>
					</div>
				</div>
			</div>

			<!-- Chart Area (Fully Dynamic) -->
			<div class="relative h-48 w-full mt-4 border-b border-slate-200 dark:border-slate-700 pb-6 mb-6">
				<!-- Y Axis marks -->
				<div class="absolute top-0 w-full border-t border-dashed border-slate-200 dark:border-slate-700">
					<span class="absolute -top-3 left-0 text-xs font-semibold text-slate-300 bg-white dark:bg-slate-800 pr-2">Target Pagu Bulanan (~Rp 435 Jt)</span>
				</div>
				<div class="absolute top-16 w-full border-t border-dashed border-slate-200 dark:border-slate-700">
					<span class="absolute -top-3 left-0 text-xs font-semibold text-slate-300 bg-white dark:bg-slate-800 pr-2">Rp 200 Jt</span>
				</div>
				<div class="absolute top-32 w-full border-t border-dashed border-slate-200 dark:border-slate-700">
					<span class="absolute -top-3 left-0 text-xs font-semibold text-slate-300 bg-white dark:bg-slate-800 pr-2">Rp 100 Jt</span>
				</div>

				<!-- Bars Container -->
				<div class="absolute top-0 bottom-6 left-24 right-4 flex items-end justify-between px-4">
					{#each monthlyStats() as stat}
						<div class="flex flex-col items-center gap-2">
							<div class="flex items-end gap-1 h-[140px]">
								<div class="w-6 bg-indigo-900 rounded-t-sm transition-all duration-500 ease-in-out hover:opacity-80" style="height: {stat.bwHeight}%;" title="Bina Wilayah: {formatShortRupiah(stat.binaWilayah)}"></div>
								<div class="w-6 bg-blue-600 rounded-t-sm transition-all duration-500 ease-in-out hover:opacity-80" style="height: {stat.khHeight}%;" title="Kehumasan: {formatShortRupiah(stat.kehumasan)}"></div>
							</div>
							<span class="text-xs font-semibold text-slate-600 dark:text-slate-400">{stat.shortMonth}</span>
						</div>
					{/each}
				</div>
			</div>

			<!-- Table Area (Dynamic) -->
			<div class="overflow-x-auto w-full">
				<table class="w-full text-sm text-left">
					<thead>
						<tr class="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
							<th class="py-3 px-2">Bulan</th>
							<th class="py-3 px-2 text-indigo-900">Bina Wilayah</th>
							<th class="py-3 px-2 text-blue-600">Kehumasan</th>
							<th class="py-3 px-2 text-slate-400">Total Serap</th>
							<th class="py-3 px-2 text-right">Status Pagu</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-100 dark:divide-slate-700 font-mono text-[12px]">
						{#each monthlyStats() as stat}
							<tr class="{stat.isCurrentMonth ? 'bg-blue-50/50 dark:bg-blue-900/20' : 'hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors'}">
								<td class="py-3 px-2 font-sans font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
									<span class="{stat.isCurrentMonth ? 'text-indigo-900 dark:text-blue-400' : ''}">{stat.monthName}</span> 
									{#if stat.isCurrentMonth}
										<span class="bg-blue-600 text-white rounded text-[9px] px-1.5 py-0.5 font-sans font-semibold">Bulan Ini</span>
									{/if}
								</td>
								<td class="py-3 px-2 {stat.isCurrentMonth ? 'font-bold text-indigo-900 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400'}">{formatRupiah(stat.binaWilayah)}</td>
								<td class="py-3 px-2 {stat.isCurrentMonth ? 'font-bold text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}">{formatRupiah(stat.kehumasan)}</td>
								<td class="py-3 px-2 font-bold {stat.isCurrentMonth ? 'text-indigo-900 dark:text-blue-300' : 'text-slate-800 dark:text-slate-100'}">{formatRupiah(stat.total)}</td>
								<td class="py-3 px-2 text-right">
									<span class="inline-flex rounded-full border {stat.badgeClass} px-2 py-0.5 font-sans text-[10px] font-bold">{stat.status} ({stat.percent}%)</span>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			
			<div class="mt-4 bg-slate-50 dark:bg-slate-900 rounded-lg p-4 text-right font-bold text-slate-700 dark:text-slate-300 text-sm border border-slate-100 dark:border-slate-700 flex items-center justify-end gap-2">
				Total Semester {activeSemester === 1 ? 'I' : 'II'}: <span class="text-indigo-900 dark:text-blue-400 text-base">{formatRupiah(totalSemester)}</span>
			</div>
		</div>

		<!-- Right: Kalender & Agenda -->
		<div class="xl:col-span-1 flex flex-col gap-6">
			
			<!-- Kalender Card (Dynamic) -->
			<div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
				<div class="flex items-center justify-between mb-1">
					<h2 class="text-lg font-bold text-slate-800 dark:text-slate-100">Kalender Kegiatan</h2>
					<div class="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-700 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
						<button onclick={prevMonth} class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"><ChevronLeft size={14} /></button>
						<span class="text-xs font-bold text-slate-700 dark:text-slate-300">{currentMonthName} {currentViewDate.getFullYear()}</span>
						<button onclick={nextMonth} class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"><ChevronRight size={14} /></button>
					</div>
				</div>
				<p class="text-xs text-slate-400 font-semibold mb-6">Agenda Bulan Berjalan & Seterusnya</p>

				<div class="mb-5">
					<div class="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-2">
						<div class="py-1.5 rounded-md bg-slate-50 dark:bg-slate-900/60">SEN</div>
						<div class="py-1.5 rounded-md bg-slate-50 dark:bg-slate-900/60">SEL</div>
						<div class="py-1.5 rounded-md bg-slate-50 dark:bg-slate-900/60">RAB</div>
						<div class="py-1.5 rounded-md bg-slate-50 dark:bg-slate-900/60">KAM</div>
						<div class="py-1.5 rounded-md bg-slate-50 dark:bg-slate-900/60">JUM</div>
						<div class="py-1.5 rounded-md bg-blue-50/80 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">SAB</div>
						<div class="py-1.5 rounded-md bg-red-50/80 dark:bg-red-950/40 text-red-500">MIN</div>
					</div>

					<div class="grid grid-cols-7 gap-1.5 text-center text-xs">
						{#each calendarDays as day}
							{@const isToday = day.isCurrentMonth && day.day === new Date().getDate() && currentViewDate.getMonth() === new Date().getMonth() && currentViewDate.getFullYear() === new Date().getFullYear()}
							{#if !day.isCurrentMonth}
								<div class="text-slate-300 dark:text-slate-600 font-medium py-2 rounded-lg opacity-40">
									{day.day}
								</div>
							{:else if day.isHighlight}
								<div class="{day.highlightClass} py-2 rounded-lg transition-all hover:scale-105 cursor-pointer font-bold">
									{day.day}
								</div>
							{:else if isToday}
								<div class="font-extrabold text-blue-600 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-950/70 border border-blue-400 dark:border-blue-600 py-2 rounded-lg shadow-xs cursor-pointer">
									{day.day}
								</div>
							{:else}
								<div class="font-semibold {day.isSunday ? 'text-red-500 font-bold' : 'text-slate-700 dark:text-slate-300'} py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors cursor-pointer">
									{day.day}
								</div>
							{/if}
						{/each}
					</div>
				</div>

								<div class="flex items-center justify-between text-[11px] font-semibold border-t border-slate-100 dark:border-slate-700 pt-4 flex-wrap gap-2">
					<div class="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold"><div class="w-2.5 h-2.5 bg-emerald-500 rounded-sm"></div> Kunjungan Industri</div>
					<div class="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold"><div class="w-2.5 h-2.5 bg-blue-600 rounded-sm"></div> Kegiatan Internal</div>
					<div class="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold"><div class="w-2.5 h-2.5 bg-amber-500 rounded-sm"></div> Lainnya</div>
				</div>
			</div>

			<!-- Agenda Terjadwal (Dynamic) -->
			<div class="flex flex-col gap-4">
				<div class="flex items-center justify-between">
					<h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider">Agenda Terjadwal</h3>
					<span class="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm">{upcomingActivities.length} Kegiatan</span>
				</div>

				{#each upcomingActivities as activity}
				<div class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
					<div class="flex justify-between items-start mb-2">
						<span class="{activity.badgeClass} text-[10px] font-bold px-2 py-0.5 rounded">{activity.type}</span>
						<span class="text-xs font-bold text-slate-800 dark:text-slate-100">{formatDate(activity.date)}</span>
					</div>
					<h4 class="text-sm font-bold text-slate-800 dark:text-slate-100 mb-2.5" title={activity.title}>{activity.title}</h4>
					<div class="mt-2 pt-2.5 border-t border-slate-100 dark:border-slate-700/80 space-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
						<div class="flex items-center gap-2">
							<Clock size={13} class="shrink-0 text-blue-500" />
							<span>{activity.time}</span>
						</div>
						<div class="flex items-start gap-2 leading-relaxed">
							<MapPin size={13} class="shrink-0 text-rose-500 mt-0.5" />
							<span class="text-slate-700 dark:text-slate-300 font-medium break-words">{activity.location}</span>
						</div>
					</div>
				</div>
				{/each}

				{#if upcomingActivities.length === 0}
					<div class="text-center py-8 text-sm font-semibold text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
						Belum ada agenda terjadwal
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>
