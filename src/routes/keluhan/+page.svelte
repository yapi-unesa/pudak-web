<script>
	import { db, dbActions } from '$lib/db.svelte.js';
	import { toast } from '$lib/toast.svelte.js';
	import {
		FileText,
		Save,
		UploadCloud,
		Plus,
		ArrowLeft,
		Eye,
		X,
		Clock,
		CheckCircle2,
		XCircle,
		AlertCircle,
		Phone,
		MapPin,
		Home,
		Calendar
	} from 'lucide-svelte';

	let currentView = $state('list');

	// Form State
	let form = $state({
		complaint_date: new Date().toISOString().split('T')[0],
		complaint_time: new Date().toTimeString().slice(0, 5),
		reporter_name: '',
		reporter_phone: '',
		village: '',
		address: '',
		title: '',
		description: ''
	});

	let showSuccess = $state(false);
	let fileInput = $state();
	let selectedFile = $state(null);

	// Modal Follow-up State
	let isModalOpen = $state(false);
	let selectedComplaint = $state(null);
	let followUpChoice = $state('Ya'); // 'Ya' | 'Tidak'
	let followUpDate = $state(new Date().toISOString().split('T')[0]);
	let followUpTime = $state(new Date().toTimeString().slice(0, 5));
	let followUpNotes = $state('');

	function handleFileChange(e) {
		if (e.target.files && e.target.files.length > 0) {
			selectedFile = e.target.files[0];
		}
	}

	function handleSubmit(e) {
		e.preventDefault();

		if (!form.reporter_name.trim()) {
			toast.show('Mohon masukkan nama pelapor.', 'error');
			return;
		}
		if (!form.village.trim()) {
			toast.show('Mohon masukkan asal kelurahan.', 'error');
			return;
		}
		if (!form.address.trim()) {
			toast.show('Mohon masukkan alamat pelapor / lokasi kejadian.', 'error');
			return;
		}

		dbActions.addComplaint({
			reporter_name: form.reporter_name.trim(),
			reporter_phone: form.reporter_phone.trim(),
			complaint_date: form.complaint_date,
			complaint_time: form.complaint_time,
			village: form.village.trim(),
			address: form.address.trim(),
			title: form.title,
			description: form.description.trim()
		});

		// Reset form
		form = {
			complaint_date: new Date().toISOString().split('T')[0],
			complaint_time: new Date().toTimeString().slice(0, 5),
			reporter_name: '',
			reporter_phone: '',
			village: '',
			address: '',
			title: '',
			description: ''
		};
		selectedFile = null;

		showSuccess = true;
		toast.show('Laporan keluhan berhasil disimpan!', 'success');
		setTimeout(() => {
			showSuccess = false;
			currentView = 'list';
		}, 800);
	}

	function openFollowUpModal(complaint) {
		selectedComplaint = complaint;
		followUpChoice = complaint.is_follow_up || 'Ya';
		followUpDate = complaint.follow_up_date || new Date().toISOString().split('T')[0];
		followUpTime = complaint.follow_up_time || new Date().toTimeString().slice(0, 5);
		followUpNotes = complaint.follow_up_notes || '';
		isModalOpen = true;
	}

	function closeFollowUpModal() {
		isModalOpen = false;
		selectedComplaint = null;
	}

	function handleSaveFollowUp() {
		if (!selectedComplaint) return;

		if (followUpChoice === 'Ya') {
			if (!followUpDate) {
				toast.show('Tanggal selesai wajib diisi jika ditindaklanjuti.', 'error');
				return;
			}
			if (!followUpTime) {
				toast.show('Jam selesai wajib diisi jika ditindaklanjuti.', 'error');
				return;
			}

			dbActions.updateComplaint(selectedComplaint.id, {
				is_follow_up: 'Ya',
				follow_up_status: 'Selesai',
				follow_up_date: followUpDate,
				follow_up_time: followUpTime,
				follow_up_notes: followUpNotes.trim(),
				status: 'Selesai'
			});
			toast.show('Tindak lanjut keluhan berhasil disimpan!', 'success');
		} else {
			dbActions.updateComplaint(selectedComplaint.id, {
				is_follow_up: 'Tidak',
				follow_up_status: 'Tidak Ditindaklanjuti',
				follow_up_date: null,
				follow_up_time: null,
				follow_up_notes: followUpNotes.trim(),
				status: 'Ditolak'
			});
			toast.show('Status tindak lanjut disimpan (Tidak ditindaklanjuti).', 'info');
		}

		closeFollowUpModal();
		// Langsung kembali ke daftar laporan
		currentView = 'list';
	}

	function formatDate(dateStr) {
		if (!dateStr) return '-';
		const d = new Date(dateStr);
		if (isNaN(d.getTime())) return dateStr;
		return d.toLocaleDateString('id-ID', {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>Laporan Keluhan | PUDAK</title>
</svelte:head>

<div class="mx-auto max-w-7xl pb-16 pt-6 px-4 sm:px-6">
	{#if currentView === 'list'}
		<!-- Table Section -->
		<div>
			<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 class="text-2xl font-bold text-slate-800 dark:text-slate-100">Daftar Laporan Keluhan</h2>
					<p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
						Pencatatan dan monitoring status tindak lanjut keluhan warga lingkungan.
					</p>
				</div>
				<button
					onclick={() => (currentView = 'form')}
					class="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
				>
					<Plus size={18} /> Tambah Keluhan Baru
				</button>
			</div>

			<div class="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
				<div class="overflow-x-auto">
					<table class="w-full text-left text-sm whitespace-nowrap">
						<thead class="bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
							<tr>
								<th class="px-5 py-4 font-bold text-center w-14">No</th>
								<th class="px-5 py-4 font-bold">Tanggal & Jam</th>
								<th class="px-5 py-4 font-bold">Nama Pelapor</th>
								<th class="px-5 py-4 font-bold">Kelurahan</th>
								<th class="px-5 py-4 font-bold">Alamat</th>
								<th class="px-5 py-4 font-bold">Keluhan</th>
								<th class="px-5 py-4 font-bold text-center">Tindak Lanjut?</th>
								<th class="px-5 py-4 font-bold text-center">Tanggal & Jam Selesai</th>
								<th class="px-5 py-4 font-bold text-center">Bukti</th>
								<th class="px-5 py-4 font-bold text-center">Aksi</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-slate-100 dark:divide-slate-700">
							{#if db.complaints.length === 0}
								<tr>
									<td colspan="10" class="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
										<div class="flex flex-col items-center justify-center gap-2">
											<FileText size={32} class="text-slate-300" />
											<p>Belum ada data laporan keluhan.</p>
										</div>
									</td>
								</tr>
							{:else}
								{#each db.complaints as complaint, index (complaint.id || index)}
									<tr class="transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/80">
										<td class="px-5 py-4 text-center font-medium text-slate-500 dark:text-slate-400">{index + 1}</td>
										
										<!-- Tanggal & Jam Lapor -->
										<td class="px-5 py-4 text-slate-800 dark:text-slate-100">
											<div class="font-semibold">{formatDate(complaint.complaint_date)}</div>
											{#if complaint.complaint_time}
												<div class="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
													<Clock size={12} /> {complaint.complaint_time} WIB
												</div>
											{/if}
										</td>

										<!-- Nama Pelapor -->
										<td class="px-5 py-4 text-slate-700 dark:text-slate-300">
											<div class="font-bold text-slate-800 dark:text-slate-100">{complaint.reporter_name}</div>
											{#if complaint.reporter_phone}
												<div class="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
													<Phone size={10} /> {complaint.reporter_phone}
												</div>
											{/if}
										</td>

										<!-- Asal Kelurahan -->
										<td class="px-5 py-4">
											<span class="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-900/30 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800">
												<MapPin size={11} /> {complaint.village || 'Luar Ring'}
											</span>
										</td>

										<!-- Alamat -->
										<td class="px-5 py-4 text-slate-700 dark:text-slate-300">
											<div class="max-w-[200px] truncate text-xs font-medium" title={complaint.address || '-'}>
												{complaint.address || '-'}
											</div>
										</td>

										<!-- Keluhan -->
										<td class="px-5 py-4">
											<div class="max-w-[200px] truncate font-semibold text-slate-800 dark:text-slate-200" title={complaint.title}>
												{complaint.title}
											</div>
											{#if complaint.description}
												<div class="max-w-[200px] truncate text-xs text-slate-500 dark:text-slate-400 mt-0.5" title={complaint.description}>
													{complaint.description}
												</div>
											{/if}
										</td>

										<!-- Status Tindak Lanjut -->
										<td class="px-5 py-4 text-center">
											{#if complaint.is_follow_up === 'Ya'}
												<span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
													<CheckCircle2 size={13} /> Ya
												</span>
											{:else if complaint.is_follow_up === 'Tidak'}
												<span class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-700/60 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
													<XCircle size={13} /> Tidak
												</span>
											{:else}
												<span class="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
													<AlertCircle size={13} /> Menunggu
												</span>
											{/if}
										</td>

										<!-- Tanggal & Jam Selesai -->
										<td class="px-5 py-4 text-center">
											{#if complaint.follow_up_date}
												<div class="font-semibold text-slate-800 dark:text-slate-100">
													{formatDate(complaint.follow_up_date)}
												</div>
												{#if complaint.follow_up_time}
													<div class="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mt-0.5">
														<Clock size={11} /> {complaint.follow_up_time} WIB
													</div>
												{/if}
											{:else if complaint.is_follow_up === 'Tidak'}
												<span class="text-xs text-slate-400 italic">Tidak ditindaklanjuti</span>
											{:else}
												<span class="text-xs text-slate-400">-</span>
											{/if}
										</td>

										<!-- Bukti -->
										<td class="px-5 py-4 text-center">
											<button
												onclick={() => toast.show('Menampilkan berkas bukti pendukung laporan.', 'info')}
												class="inline-flex items-center justify-center rounded bg-slate-100 dark:bg-slate-800 p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-700 dark:text-slate-300 transition-colors"
												title="Lihat Bukti"
											>
												<FileText size={16} />
											</button>
										</td>

										<!-- Kolom Aksi (Icon Mata) -->
										<td class="px-5 py-4 text-center">
											<button
												onclick={() => openFollowUpModal(complaint)}
												class="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/40 px-3 py-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/70 border border-blue-200 dark:border-blue-800 transition-colors"
												title="Tindak Lanjut / Detail Keluhan"
											>
												<Eye size={15} /> Tindak Lanjut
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
		<!-- Form Input Section -->
		<div class="space-y-6">
			<div class="mb-2">
				<button
					onclick={() => (currentView = 'list')}
					class="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors"
				>
					<ArrowLeft size={16} /> Kembali ke Daftar Keluhan
				</button>
			</div>

			<div class="flex items-center gap-4 rounded-t-xl bg-[#001D4A] p-5 text-white shadow-sm">
				<div class="flex h-12 w-12 items-center justify-center rounded-lg bg-white/10">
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
				<div class="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-800 font-bold flex items-center gap-2">
					<CheckCircle2 size={18} class="text-emerald-600" />
					Laporan keluhan berhasil disimpan!
				</div>
			{/if}

			<!-- Form Card -->
			<form
				onsubmit={handleSubmit}
				class="rounded-b-xl border border-t-0 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 shadow-sm space-y-6"
			>
				<!-- Baris 1: Tanggal, Jam, Pelapor, Kontak -->
				<div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
					<div class="space-y-2">
						<label for="complaint-date" class="text-sm font-bold text-slate-700 dark:text-slate-300">Tanggal Lapor <span class="text-red-500">*</span></label>
						<input
							id="complaint-date"
							type="date"
							required
							bind:value={form.complaint_date}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500 text-slate-800 dark:text-slate-100"
						/>
					</div>
					<div class="space-y-2">
						<label for="complaint-time" class="text-sm font-bold text-slate-700 dark:text-slate-300">Jam Lapor <span class="text-red-500">*</span></label>
						<input
							id="complaint-time"
							type="time"
							required
							bind:value={form.complaint_time}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500 text-slate-800 dark:text-slate-100"
						/>
					</div>
					<div class="space-y-2">
						<label for="reporter-name" class="text-sm font-bold text-slate-700 dark:text-slate-300">Nama Pelapor <span class="text-red-500">*</span></label>
						<input
							id="reporter-name"
							type="text"
							required
							placeholder="cth. Budi Santoso (Ketua RT 02)"
							bind:value={form.reporter_name}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500 text-slate-800 dark:text-slate-100"
						/>
					</div>
					<div class="space-y-2">
						<label for="reporter-phone" class="text-sm font-bold text-slate-700 dark:text-slate-300">Nomor Kontak / WhatsApp <span class="text-red-500">*</span></label>
						<input
							id="reporter-phone"
							type="text"
							required
							placeholder="0812-xxxx-xxxx"
							bind:value={form.reporter_phone}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500 text-slate-800 dark:text-slate-100"
						/>
					</div>
				</div>

				<!-- Baris 2: Asal Kelurahan, Alamat, & Kategori Masalah -->
				<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
					<div class="space-y-2">
						<label for="village" class="text-sm font-bold text-slate-700 dark:text-slate-300">Asal Kelurahan <span class="text-red-500">*</span></label>
						<input
							id="village"
							type="text"
							required
							placeholder="cth. Sukorame / Lumpur / Karangturi"
							bind:value={form.village}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500 text-slate-800 dark:text-slate-100"
						/>
					</div>
					<div class="space-y-2">
						<label for="address" class="text-sm font-bold text-slate-700 dark:text-slate-300">Alamat Lengkap <span class="text-red-500">*</span></label>
						<input
							id="address"
							type="text"
							required
							placeholder="cth. Jl. Veteran No. 12, RT 03 RW 02"
							bind:value={form.address}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500 text-slate-800 dark:text-slate-100"
						/>
					</div>
					<div class="space-y-2">
						<label for="category" class="text-sm font-bold text-slate-700 dark:text-slate-300">Kategori Masalah <span class="text-red-500">*</span></label>
						<select
							id="category"
							required
							bind:value={form.title}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 outline-none focus:border-blue-500 text-slate-800 dark:text-slate-100"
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

				<!-- Baris 3: Deskripsi -->
				<div class="space-y-2">
					<div class="flex items-center justify-between">
						<label for="description" class="text-sm font-bold text-slate-700 dark:text-slate-300">Deskripsi Keluhan / Kronologi Detail <span class="text-red-500">*</span></label>
						<span class="text-xs text-slate-400">Jelaskan kronologi kejadian</span>
					</div>
					<textarea
						id="description"
						required
						rows="4"
						placeholder="Jelaskan titik lokasi spesifik kejadian, kronologi dampak yang dirasakan warga, durasi permasalahan, serta dampak yang memerlukan penanganan..."
						bind:value={form.description}
						class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 outline-none focus:border-blue-500 text-slate-800 dark:text-slate-100"
					></textarea>
				</div>

				<!-- Baris 4: Upload Bukti -->
				<div class="space-y-2">
					<span class="text-sm font-bold text-slate-700 dark:text-slate-300 block">Upload Foto Bukti Lapangan / Berkas Pendukung</span>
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
						class="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 py-8 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
					>
						<div class="mb-3 rounded-xl bg-white dark:bg-slate-800 p-3 shadow-sm">
							<UploadCloud class="text-blue-600" size={24} />
						</div>
						{#if selectedFile}
							<p class="font-bold text-emerald-600">Terpilih: {selectedFile.name}</p>
							<p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Klik untuk mengubah berkas</p>
						{:else}
							<p class="font-bold text-slate-800 dark:text-slate-100 text-sm">
								Seret & letakkan berkas di sini, atau <span class="text-blue-600 hover:underline">pilih dari perangkat</span>
							</p>
							<p class="mt-1 text-xs text-slate-400">Mendukung format JPG, PNG, atau PDF (Ukuran maksimal berkas 5 MB)</p>
						{/if}
					</button>
				</div>

				<div class="border-t border-slate-200 dark:border-slate-700 pt-6 flex justify-end gap-3">
					<button
						type="button"
						onclick={() => (currentView = 'list')}
						class="rounded-lg border border-slate-300 dark:border-slate-600 px-6 py-2.5 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
					>
						Batal
					</button>
					<button
						type="submit"
						class="flex items-center gap-2 rounded-lg bg-emerald-600 px-8 py-2.5 font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
					>
						<Save size={18} /> Simpan Laporan
					</button>
				</div>
			</form>
		</div>
	{/if}
</div>

<!-- Modal Form Tindak Lanjut -->
{#if isModalOpen && selectedComplaint}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
		<div class="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-800 shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-in fade-in zoom-in duration-150">
			<!-- Header Modal -->
			<div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-6 py-4">
				<div class="flex items-center gap-2.5">
					<div class="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
						<Eye size={20} />
					</div>
					<div>
						<h3 class="text-lg font-bold text-slate-800 dark:text-slate-100">Tindak Lanjut Keluhan</h3>
						<p class="text-xs text-slate-500 dark:text-slate-400">ID Laporan: {selectedComplaint.id || '-'}</p>
					</div>
				</div>
				<button
					onclick={closeFollowUpModal}
					class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 transition-colors"
				>
					<X size={20} />
				</button>
			</div>

			<!-- Body Modal -->
			<div class="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
				<!-- Ringkasan Keluhan -->
				<div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/40 p-4 space-y-2.5">
					<div class="flex items-start justify-between gap-4">
						<div>
							<span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Pelapor</span>
							<div class="font-bold text-slate-800 dark:text-slate-100 text-sm">{selectedComplaint.reporter_name}</div>
							{#if selectedComplaint.reporter_phone}
								<div class="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><Phone size={10} /> {selectedComplaint.reporter_phone}</div>
							{/if}
						</div>
						<div class="text-right">
							<span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Kelurahan</span>
							<div class="text-sm font-semibold text-blue-600 dark:text-blue-400">{selectedComplaint.village || '-'}</div>
						</div>
					</div>

					{#if selectedComplaint.address}
						<div class="flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300 bg-white/60 dark:bg-slate-800/60 p-2 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
							<Home size={13} class="text-slate-400 shrink-0 mt-0.5" />
							<span>Alamat: <strong>{selectedComplaint.address}</strong></span>
						</div>
					{/if}

					<div class="border-t border-slate-200/60 dark:border-slate-700/60 pt-2 mt-1">
						<div class="flex items-center justify-between text-xs text-slate-500 mb-1">
							<span>Kategori: <strong class="text-slate-700 dark:text-slate-300">{selectedComplaint.title}</strong></span>
							<span>{formatDate(selectedComplaint.complaint_date)} {selectedComplaint.complaint_time ? `• ${selectedComplaint.complaint_time} WIB` : ''}</span>
						</div>
						{#if selectedComplaint.description}
							<p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-white dark:bg-slate-800/80 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
								{selectedComplaint.description}
							</p>
						{/if}
					</div>
				</div>

				<!-- Pertanyaan Tindak Lanjut -->
				<div class="space-y-3">
					<label for="pilihan-tindak-lanjut" class="block text-sm font-bold text-slate-800 dark:text-slate-200">
						Tindak Lanjut Laporan Ini? <span class="text-red-500">*</span>
					</label>
					<div id="pilihan-tindak-lanjut" class="grid grid-cols-2 gap-4">
						<button
							type="button"
							onclick={() => (followUpChoice = 'Ya')}
							class="flex items-center justify-center gap-2.5 rounded-xl border-2 p-3.5 text-sm font-bold transition-all {followUpChoice === 'Ya' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 shadow-sm' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'}"
						>
							<CheckCircle2 size={18} class={followUpChoice === 'Ya' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'} />
							Ya (Ditindaklanjuti)
						</button>
						<button
							type="button"
							onclick={() => (followUpChoice = 'Tidak')}
							class="flex items-center justify-center gap-2.5 rounded-xl border-2 p-3.5 text-sm font-bold transition-all {followUpChoice === 'Tidak' ? 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 shadow-sm' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'}"
						>
							<XCircle size={18} class={followUpChoice === 'Tidak' ? 'text-red-600 dark:text-red-400' : 'text-slate-400'} />
							Tidak Ditindaklanjuti
						</button>
					</div>
				</div>

				<!-- Form Detail Tindak Lanjut jika YA -->
				{#if followUpChoice === 'Ya'}
					<div class="space-y-4 rounded-xl border border-emerald-100 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-4">
						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div class="space-y-1.5">
								<label for="followup-date" class="text-xs font-bold text-slate-700 dark:text-slate-300">
									Tanggal Selesai <span class="text-red-500">*</span>
								</label>
								<div class="relative">
									<input
										id="followup-date"
										type="date"
										required
										bind:value={followUpDate}
										class="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
									/>
								</div>
							</div>

							<div class="space-y-1.5">
								<label for="followup-time" class="text-xs font-bold text-slate-700 dark:text-slate-300">
									Jam Selesai <span class="text-red-500">*</span>
								</label>
								<div class="relative">
									<input
										id="followup-time"
										type="time"
										required
										bind:value={followUpTime}
										class="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
									/>
								</div>
							</div>
						</div>

						<div class="space-y-1.5">
							<label for="followup-notes" class="text-xs font-bold text-slate-700 dark:text-slate-300">
								Catatan / Hasil Tindak Lanjut
							</label>
							<textarea
								id="followup-notes"
								rows="3"
								placeholder="Tuliskan tindakan yang telah dilakukan tim lapangan, solusi, atau rekomendasi..."
								bind:value={followUpNotes}
								class="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
							></textarea>
						</div>
					</div>
				{:else}
					<!-- Form Detail jika TIDAK -->
					<div class="space-y-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 p-4">
						<label for="reject-notes" class="text-xs font-bold text-slate-700 dark:text-slate-300">
							Alasan / Keterangan Tidak Ditindaklanjuti
						</label>
						<textarea
							id="reject-notes"
							rows="3"
							placeholder="Jelaskan alasan mengapa laporan ini tidak ditindaklanjuti (misal: bukan wewenang perusahaan, lokasi di luar jangkauan, duplikasi laporan, dll)..."
							bind:value={followUpNotes}
							class="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
						></textarea>
					</div>
				{/if}
			</div>

			<!-- Footer Modal -->
			<div class="flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-6 py-4">
				<button
					type="button"
					onclick={closeFollowUpModal}
					class="rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
				>
					Batal
				</button>
				<button
					type="button"
					onclick={handleSaveFollowUp}
					class="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
				>
					<Save size={16} /> Simpan Tindak Lanjut
				</button>
			</div>
		</div>
	</div>
{/if}
