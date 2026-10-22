<script>
	import { db, dbActions } from '$lib/db.svelte.js';
	import { Plus, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, MapPin, Users, CheckSquare, X } from 'lucide-svelte';

	let currentDate = $state(new Date());
	let selectedFilter = $state('Semua Acara');
	
	const filters = [
		{ name: 'Semua Acara', color: 'blue' },
		{ name: 'Kunjungan Industri', color: 'emerald' },
		{ name: 'Internal & Direksi', color: 'blue' },
		{ name: 'lainnya', color: 'amber' }
	];

	// Map our DB data to the requested event types
	// Kunjungan Industri -> Red (text-red-500)
		// Internal -> Blue (text-blue-500)
	
	const allEvents = $derived.by(() => {
		const events = [];
		
		// 1. Kunjungan Industri
		const visits = db.industry_visits.filter(v => ['Diterima', 'Dijadwalkan', 'Selesai'].includes(v.status));
		visits.forEach(v => {
			const date = v.tanggal || v.visit_date;
			if (date) {
				events.push({
					id: `visit-${v.id}`,
					category: 'Kunjungan Industri',
					title: `Kunjungan ${v.instansi || v.institution_name}`,
					desc: `Observasi dan pengenalan industri`, // dummy desc
					date: date,
					time: v.sesi || '08:00 - 12:00 WIB',
					location: v.lokasi_penerimaan || 'Plant Area',
					pic: v.pic_nama || 'PIC Kunjungan',
					participants: `${v.jumlah_peserta || 0} Orang`,
					color: 'emerald'
				});
			}
		});



		// 3. Kegiatan Internal
		db.internal_events.forEach(e => {
			events.push({
				id: `internal-${e.id}`,
				category: 'Internal & Direksi',
				title: e.title,
				desc: e.notes || `Agenda internal perusahaan`,
				date: e.date,
				time: e.time || '09:00 - 12:00 WIB',
				location: e.location || 'Ruang Rapat Utama',
				pic: 'Sekretariat',
				participants: '-',
				color: 'blue',
				rawId: e.id
			});
		});

		return events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
	});

	const filteredEvents = $derived.by(() => {
		if (selectedFilter === 'Semua Acara') return allEvents;
		return allEvents.filter(e => e.category === selectedFilter);
	});

	const upcomingEvents = $derived(filteredEvents.filter(e => e.date >= new Date().toISOString().split('T')[0]).slice(0, 5));

    // Calendar generation
	const daysInMonth = $derived.by(() => {
		const year = currentDate.getFullYear();
		const month = currentDate.getMonth();
		const days = [];
		
		const firstDay = new Date(year, month, 1);
		const lastDay = new Date(year, month + 1, 0);
		
		// Fill previous month days
		let firstDayIndex = firstDay.getDay() - 1; // 0 is Monday
		if (firstDayIndex === -1) firstDayIndex = 6;
		
		const prevLastDay = new Date(year, month, 0).getDate();
		for (let i = firstDayIndex - 1; i >= 0; i--) {
			days.push({
				empty: true,
				date: prevLastDay - i,
				fullDate: null,
				events: []
			});
		}
		
		// Fill actual days
		for (let i = 1; i <= lastDay.getDate(); i++) {
			const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
			days.push({
				empty: false,
				date: i,
				fullDate: dateStr,
				events: filteredEvents.filter(e => e.date === dateStr)
			});
		}

		// Fill next month days
		const remainingCells = 42 - days.length; // 6 rows * 7 days = 42
		for (let i = 1; i <= remainingCells; i++) {
			days.push({
				empty: true,
				date: i,
				fullDate: null,
				events: []
			});
		}
		
		return days;
	});

    const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const dayNames = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU", "MINGGU"];

	function prevMonth() {
		currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
	}
	
	function nextMonth() {
		currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
	}
	
	function setToday() {
		currentDate = new Date();
	}

    // Modal state for adding internal event
    let showAddModal = $state(false);
    let newTitle = $state('');
    let newDate = $state('');
    let newTime = $state('');
    let newLocation = $state('');
    let newType = $state('Rapat');

    function saveEvent() {
        if (!newTitle || !newDate) return alert('Judul dan tanggal wajib diisi!');
        dbActions.addInternalEvent({
            title: newTitle,
            date: newDate,
            time: newTime,
            location: newLocation,
            type: newType,
            notes: ''
        });
        showAddModal = false;
        newTitle = ''; newDate = ''; newTime = ''; newLocation = '';
    }

	function formatDateShort(dateStr) {
		const d = new Date(dateStr);
		return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }).replace(',', '');
	}
	
	function getColorClasses(color, type = 'border') {
		const map = {
			red: { text: 'text-red-600 dark:text-red-400', bg: 'bg-red-500', bgLight: 'bg-red-50 dark:bg-red-950/70 text-red-700 dark:text-red-300', border: 'border-red-200 dark:border-red-800' },
			emerald: { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500', bgLight: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
			blue: { text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-600', bgLight: 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' },
			amber: { text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500', bgLight: 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' }
		};
		return map[color] ? map[color][type] : '';
	}
</script>

<svelte:head>
	<title>Kalender Terpadu | PUDAK</title>
</svelte:head>

<div class="mx-auto max-w-[1400px] pb-12 font-sans bg-[#FAFBFC] min-h-screen p-6">
	<!-- Header -->
	<div class="mb-6 flex flex-col md:flex-row md:items-end justify-between rounded-xl bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-100 dark:border-slate-700">
		<div class="flex flex-col gap-2">
			<div class="flex items-center gap-3">
				<span class="text-xs font-bold tracking-widest text-slate-400 uppercase">Manajemen Waktu & Lapangan</span>
				<span class="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-bold text-slate-600 dark:text-slate-400">Periode Q2 2026</span>
			</div>
			<h1 class="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">Kalender Kegiatab</h1>
		</div>
		<div class="mt-4 flex items-center gap-4 md:mt-0">
			<!-- Month Selector -->
			<div class="flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 px-1 py-1">
				<button onclick={prevMonth} class="rounded-md p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
					<ChevronLeft size={18} />
				</button>
				<span class="w-32 text-center text-sm font-bold text-slate-700 dark:text-slate-300">
					{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
				</span>
				<button onclick={nextMonth} class="rounded-md p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
					<ChevronRight size={18} />
				</button>
			</div>
			<button onclick={setToday} class="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-300 shadow-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
				<CalendarIcon size={16} /> Hari Ini
			</button>
			<button
				onclick={() => (showAddModal = true)}
				class="flex items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:bg-blue-900/90 hover:shadow-lg"
			>
				<div class="rounded-full border-2 border-white p-0.5"><Plus size={12} strokeWidth={4} /></div> Tambah Agenda
			</button>
		</div>
	</div>

	<!-- Filter Bar -->
	<div class="mb-6 flex items-center gap-3 overflow-x-auto rounded-xl bg-white dark:bg-slate-800 px-6 py-4 shadow-sm border border-slate-100 dark:border-slate-700">
		<span class="text-xs font-bold text-slate-400 mr-2 whitespace-nowrap">Filter Kategori:</span>
		


		{#each filters as f}
			<button 
				onclick={() => selectedFilter = f.name}
				class="flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition-all whitespace-nowrap
				{selectedFilter === f.name && f.name === 'Semua Acara' ? 'bg-blue-900 text-white shadow-md' : 
				 selectedFilter === f.name ? getColorClasses(f.color, 'bgLight') + ' shadow-sm border ' + getColorClasses(f.color, 'border') :
				 'bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'}"
			>
				{#if f.name !== 'Semua Acara' || selectedFilter === 'Semua Acara'}
					<div class="h-2 w-2 rounded-full {selectedFilter === f.name && f.name === 'Semua Acara' ? 'bg-white dark:bg-slate-800' : getColorClasses(f.color, 'bg')}"></div>
				{/if}
				{f.name}
			</button>
		{/each}
	</div>

    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <!-- Calendar Grid -->
        <div class="xl:col-span-8 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <!-- Calendar Days Header -->
            <div class="grid grid-cols-7 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80">
                {#each dayNames as day}
                    <div class="py-3 text-center text-xs font-bold tracking-wider {day === 'MINGGU' ? 'text-red-500' : day === 'SABTU' ? 'text-blue-500 dark:text-blue-400' : 'text-slate-600 dark:text-slate-300'}">{day}</div>
                {/each}
            </div>

            <!-- Calendar Body -->
            <div class="grid grid-cols-7 auto-rows-fr bg-slate-200 dark:bg-slate-700 gap-px border-b border-slate-200 dark:border-slate-700">
                {#each daysInMonth as day, i}
					{@const mainEvent = day.events[0]}
					{@const isToday = day.fullDate === new Date().toISOString().split('T')[0]}
                    
					<div class="relative min-h-[140px] p-3 transition-colors flex flex-col justify-between group {day.empty ? 'bg-slate-50 dark:bg-slate-900' : 'bg-white dark:bg-slate-800'} hover:bg-slate-100 dark:hover:bg-slate-800
						{mainEvent ? `border-2 border-inset ${getColorClasses(mainEvent.color, 'border')} bg-white dark:bg-slate-800 z-10 scale-[1.01] shadow-sm` : ''}">
						
						<!-- Top row: Date & Dot -->
						<div class="flex justify-between items-start">
							{#if isToday}
								<span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white font-extrabold text-xs shadow-xs">
									{day.date}
								</span>
							{:else}
								<span class="text-sm font-bold {day.empty ? 'text-slate-300 dark:text-slate-600 opacity-40' : 'text-slate-800 dark:text-slate-100'}">
									{day.date}
								</span>
							{/if}
							{#if mainEvent}
								<div class="h-2 w-2 rounded-full {getColorClasses(mainEvent.color, 'bg')} ring-2 ring-white dark:ring-slate-800"></div>
							{/if}
						</div>

						<!-- Bottom row: Event Pills -->
						<div class="mt-3 flex flex-col gap-1.5 w-full overflow-hidden">
							{#each day.events.slice(0, 2) as event}
								<div class="truncate text-[11px] font-semibold px-2 py-0.5 rounded-md border {getColorClasses(event.color, 'bgLight')} {getColorClasses(event.color, 'border')} transition-transform hover:scale-[1.02] cursor-pointer" title="{event.title} • {event.time} • {event.location}">
									{event.title}
								</div>
							{/each}
							{#if day.events.length > 2}
								<div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 pl-1">+{day.events.length - 2} kegiatan lagi</div>
							{/if}
						</div>
                    </div>
                {/each}
            </div>
        </div>

        <!-- Sidebar Agenda -->
        <div class="xl:col-span-4 flex flex-col gap-6">
			
			<!-- Digital Ecosystem Card
			<div class="rounded-xl bg-blue-900 p-6 text-white shadow-md relative overflow-hidden">
				<div class="absolute -right-10 -top-10 opacity-10">
					<svg width="150" height="150" viewBox="0 0 24 24" fill="currentColor"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2zm-8 4H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z"/></svg>
				</div>
				<div class="relative z-10">
					<p class="text-[10px] font-bold tracking-widest text-blue-200 uppercase mb-3">Ekosistem Digital Terintegrasi</p>
					<h3 class="text-xl font-bold mb-2">Sinkronisasi Jadwal Dinamis</h3>
					<p class="text-xs text-blue-100 mb-5 leading-relaxed opacity-90">Integrasikan agenda kegiatan PUDAK secara langsung ke aplikasi kalender harian tim lapangan Anda.</p>
					
					<button class="w-full flex justify-center items-center gap-2 rounded-lg bg-white dark:bg-slate-800 py-3 text-sm font-bold text-blue-900 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
						<CheckSquare size={16} /> Sinkronkan ke Google / Outlook
					</button>

					<div class="mt-4 flex items-center justify-between text-[10px] text-blue-200">
						<span>Terakhir sinkron: 12 menit lalu</span>
						<span class="flex items-center gap-1"><div class="h-1.5 w-1.5 rounded-full bg-emerald-400"></div> Aktif</span>
					</div>
				</div> -->
			<!-- </div> -->

			<!-- Upcoming Events -->
            <div>
				<div class="mb-4 flex items-center justify-between">
					<h3 class="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-lg">
						<CalendarIcon size={20} class="text-slate-400" /> Agenda 7 Hari Mendatang
					</h3>
					<div class="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-bold text-slate-500 dark:text-slate-400">
						{upcomingEvents.length} Kegiatan
					</div>
				</div>

                <div class="flex flex-col gap-4">
                    {#if upcomingEvents.length === 0}
                        <div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400 shadow-sm">
							Belum ada agenda mendatang dalam 7 hari ke depan.
						</div>
                    {:else}
                        {#each upcomingEvents as event}
                            <div class="rounded-xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm hover:shadow-md transition-shadow">
								<div class="mb-3 flex items-start justify-between">
									<div class="flex items-center gap-2">
										<div class="h-2 w-2 rounded-full {getColorClasses(event.color, 'bg')}"></div>
										<span class="text-xs font-bold {getColorClasses(event.color, 'text')}">{event.category}</span>
									</div>
									<span class="text-xs font-semibold text-slate-400">{formatDateShort(event.date)}</span>
								</div>

								<h4 class="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">{event.title}</h4>
								<p class="text-xs text-slate-500 dark:text-slate-400 mb-4">{event.desc}</p>

								<div class="flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 mb-4">
									<div class="flex items-center gap-1.5"><Clock size={14} class="text-slate-400" /> {event.time}</div>
									<div class="flex items-center gap-1.5"><MapPin size={14} class="text-slate-400" /> {event.location}</div>
								</div>

								
                            </div>
                        {/each}
                    {/if}
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Modal Tambah Kegiatan Internal -->
{#if showAddModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
		<div class="w-full max-w-md rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-2xl">
			<div class="mb-6 flex items-center justify-between">
				<h2 class="text-lg font-bold text-slate-800 dark:text-slate-100">Tambah Agenda Baru</h2>
				<button
					onclick={() => (showAddModal = false)}
					class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-400"
				>
					<X size={20} />
				</button>
			</div>

			<div class="space-y-4">
				<div class="space-y-1.5">
					<label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Judul Agenda *</label>
					<input
						bind:value={newTitle}
						placeholder="Contoh: Rapat Evaluasi Bulanan"
						class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
					/>
				</div>
                <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-1.5">
                        <label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tanggal *</label>
                        <input
                            type="date"
                            bind:value={newDate}
                            class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>
                    <div class="space-y-1.5">
                        <label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Waktu</label>
                        <input
                            type="time"
                            bind:value={newTime}
                            class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>
                </div>
                <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Lokasi / Ruangan</label>
                    <input
                        bind:value={newLocation}
                        placeholder="Contoh: Ruang Rapat Lt. 2"
                        class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                </div>
			</div>

			<div class="mt-8 flex justify-end gap-3">
				<button
					onclick={() => (showAddModal = false)}
					class="rounded-lg px-4 py-2 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900"
				>
					Batal
				</button>
				<button
					onclick={saveEvent}
					class="rounded-lg bg-blue-900 px-6 py-2 text-sm font-bold text-white shadow-sm hover:bg-blue-900/90"
				>
					Simpan Agenda
				</button>
			</div>
		</div>
	</div>
{/if}
