<script>
	import { db, dbActions } from '$lib/db.svelte.js';
	import { FileText, Save, UploadCloud, Plus, ArrowLeft } from 'lucide-svelte';

	let currentView = $state('list');

	// Form State
	let form = $state({
		complaint_date: '',
		reporter_name: '',
		reporter_phone: '',
		village: '',
		title: '',
		description: ''
	});

	let showSuccess = $state(false);

	function handleSubmit(e) {
		e.preventDefault();
		
		dbActions.addComplaint({
			reporter_name: form.reporter_name,
			reporter_phone: form.reporter_phone,
			complaint_date: form.complaint_date,
			village: form.village,
			title: form.title,
			description: form.description
		});

		// Reset form
		form = {
			complaint_date: '',
			reporter_name: '',
			reporter_phone: '',
			village: '',
			title: '',
			description: ''
		};

		// Reset form
		selectedFile = null;
		
		showSuccess = true;
		setTimeout(() => {
			showSuccess = false;
			currentView = 'list';
		}, 1500);
	}

	let fileInput;
	let selectedFile = $state(null);

	function handleFileChange(e) {
		if (e.target.files && e.target.files.length > 0) {
			selectedFile = e.target.files[0];
		}
	}
</script>

<svelte:head>
	<title>Laporan Keluhan | PUDAK</title>
</svelte:head>

<div class="mx-auto max-w-6xl pb-16 pt-6">
	{#if currentView === 'list'}
		<!-- Table Section -->
	<div>
		<div class="mb-6 flex items-center justify-between">
			<h2 class="text-2xl font-bold text-slate-800 dark:text-slate-100">Daftar Laporan Keluhan</h2>
			<button onclick={() => currentView = 'form'} class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-bold text-white shadow-sm transition-colors hover:bg-blue-700">
				<Plus size={18} /> Tambah Keluhan Baru
			</button>
		</div>
		<div class="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
			<div class="overflow-x-auto">
				<table class="w-full text-left text-sm whitespace-nowrap">
					<thead class="bg-slate-100 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
						<tr>
							<th class="px-6 py-4 font-bold text-center w-16">No</th>
							<th class="px-6 py-4 font-bold">Tanggal</th>
							<th class="px-6 py-4 font-bold">Nama Pelapor</th>
							<th class="px-6 py-4 font-bold">Kelurahan</th>
							<th class="px-6 py-4 font-bold">Keluhan</th>
							<th class="px-6 py-4 font-bold text-center">Bukti</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-100 dark:divide-slate-700">
						{#if db.complaints.length === 0}
							<tr>
								<td colspan="6" class="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
									<div class="flex flex-col items-center justify-center gap-2">
										<FileText size={32} class="text-slate-300" />
										<p>Belum ada data laporan keluhan.</p>
									</div>
								</td>
							</tr>
						{:else}
							{#each db.complaints as complaint, index}
								<tr class="transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/80">
									<td class="px-6 py-4 text-center font-medium text-slate-500 dark:text-slate-400">{index + 1}</td>
									<td class="px-6 py-4 font-medium text-slate-800 dark:text-slate-100">
										{new Date(complaint.complaint_date).toLocaleDateString('id-ID', {
											day: 'numeric',
											month: 'short',
											year: 'numeric'
										})}
									</td>
									<td class="px-6 py-4 text-slate-700 dark:text-slate-300">
										<div class="font-bold">{complaint.reporter_name}</div>
										{#if complaint.reporter_phone}
											<div class="text-[10px] text-slate-400">{complaint.reporter_phone}</div>
										{/if}
									</td>
									<td class="px-6 py-4">
										<span class="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 border border-blue-100">
											{complaint.village || 'Luar Ring'}
										</span>
									</td>
									<td class="px-6 py-4">
										<div class="max-w-[200px] md:max-w-[300px] lg:max-w-md truncate font-medium text-slate-700 dark:text-slate-300" title={complaint.description || complaint.title}>
											{complaint.title}
										</div>
									</td>
									<td class="px-6 py-4 text-center">
										<button class="inline-flex items-center justify-center rounded bg-slate-100 dark:bg-slate-800 p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-300 transition-colors" title="Lihat Bukti">
											<FileText size={16} />
										</button>
									</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
		</div>
	</div>
	{:else}
		<div class="space-y-8">
			<!-- Form Header -->
	<div class="mb-4">
			<button onclick={() => currentView = 'list'} class="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors">
				<ArrowLeft size={16} /> Kembali ke Daftar Keluhan
			</button>
		</div>
		<div class="flex items-center gap-4 rounded-t-xl bg-blue-900 p-5 text-white shadow-sm">
		<div class="flex h-12 w-12 items-center justify-center rounded-lg bg-white dark:bg-slate-800/20">
			<FileText size={24} />
		</div>
		<div>
			<h1 class="text-xl font-bold">Formulir Laporan Keluhan Baru</h1>
			<p class="text-sm text-blue-100">
				Pastikan data pelapor valid untuk koordinasi tanggap darurat dan verifikasi faktual lapangan.
			</p>
		</div>
	</div>

	{#if showSuccess}
		<div class="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-800 font-bold">
			Laporan keluhan berhasil disimpan!
		</div>
	{/if}

	<!-- Form Card -->
	<form onsubmit={handleSubmit} class="rounded-b-xl border border-t-0 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 shadow-sm">
		<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
			<div class="space-y-2">
				<label class="text-sm font-bold text-slate-700 dark:text-slate-300">Tanggal Lapor <span class="text-red-500">*</span></label>
				<input
					type="date"
					required
					bind:value={form.complaint_date}
					class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500"
				/>
			</div>
			<div class="space-y-2">
				<label class="text-sm font-bold text-slate-700 dark:text-slate-300">Nama Pelapor <span class="text-red-500">*</span></label>
				<input
					type="text"
					required
					placeholder="cth. Budi Santoso (Ketua RT 02)"
					bind:value={form.reporter_name}
					class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500"
				/>
			</div>
			<div class="space-y-2">
				<label class="text-sm font-bold text-slate-700 dark:text-slate-300">Nomor Kontak / WhatsApp <span class="text-red-500">*</span></label>
				<input
					type="text"
					required
					placeholder="0812-xxxx-xxxx"
					bind:value={form.reporter_phone}
					class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500"
				/>
			</div>
		</div>

		<div class="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
			<div class="space-y-2">
				<label class="text-sm font-bold text-slate-700 dark:text-slate-300">Asal Kelurahan / Desa Binaan <span class="text-red-500">*</span></label>
				<input
					type="text"
					required
					placeholder="cth. Sukorame / Lumpur / Karangturi"
					bind:value={form.village}
					class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500"
				/>
			</div>
			<div class="space-y-2">
				<label class="text-sm font-bold text-slate-700 dark:text-slate-300">Kategori Masalah <span class="text-red-500">*</span></label>
				<select
					required
					bind:value={form.title}
					class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500"
				>
					<option value="" disabled selected>Pilih Kategori Permasalahan...</option>
					<option value="Bau Amoniak">Bau Amoniak / Polusi Udara</option>
					<option value="Kebisingan Pabrik">Kebisingan Pabrik</option>
					<option value="Limbah Cair">Limbah Cair / Saluran Air</option>
					<option value="Debu / Partikel Udara">Debu / Partikel Udara</option>
					<option value="Kerusakan Fasilitas Umum">Kerusakan Fasilitas Umum</option>
					<option value="Lainnya">Lainnya</option>
				</select>
			</div>
		</div>

		<div class="mt-6 space-y-2">
			<div class="flex items-center justify-between">
				<label class="text-sm font-bold text-slate-700 dark:text-slate-300">Deskripsi Keluhan / Kronologi Detail <span class="text-red-500">*</span></label>
				<span class="text-xs text-slate-400">Min. 30 karakter</span>
			</div>
			<textarea
				required
				rows="4"
				placeholder="Jelaskan titik lokasi spesifik kejadian, kronologi dampak yang dirasakan warga, durasi permasalahan, serta dampak kerugian yang memerlukan penanganan cepat..."
				bind:value={form.description}
				class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 outline-none focus:border-blue-500"
			></textarea>
		</div>

		<div class="mt-6 space-y-2">
			<label class="text-sm font-bold text-slate-700 dark:text-slate-300">Upload Foto Bukti Lapangan / Berkas Pendukung</label>
			<input 
				type="file" 
				bind:this={fileInput} 
				onchange={handleFileChange}
				class="hidden" 
				accept=".jpg,.jpeg,.png,.pdf" 
			/>
			<button 
				type="button"
				onclick={() => fileInput.click()}
				class="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 py-10 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
			>
				<div class="mb-3 rounded-xl bg-white dark:bg-slate-800 p-3 shadow-sm">
					<UploadCloud class="text-blue-600" size={24} />
				</div>
				{#if selectedFile}
					<p class="font-bold text-emerald-600">Terpilih: {selectedFile.name}</p>
					<p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Klik untuk mengubah berkas</p>
				{:else}
					<p class="font-bold text-slate-800 dark:text-slate-100">
						Seret & letakkan berkas di sini, atau <span class="text-blue-600 hover:underline">pilih dari perangkat</span>
					</p>
					<p class="mt-1 text-xs text-slate-400">Mendukung format JPG, PNG, atau PDF (Ukuran maksimal berkas 5 MB)</p>
				{/if}
			</button>
		</div>

		<div class="mt-8 border-t border-slate-200 dark:border-slate-700 pt-6">
			<button
				type="submit"
				class="flex items-center gap-2 rounded bg-emerald-500 px-8 py-2.5 font-bold text-white shadow-sm hover:bg-emerald-600"
			>
				Simpan
			</button>
		</div>
	</form>
		</div>
	{/if}
</div>