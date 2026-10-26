<script>
	import { db, dbActions } from '$lib/db.svelte.js';
	import { ArrowLeft, Save } from 'lucide-svelte';
	import { goto } from '$app/navigation';
	import { toast } from '$lib/toast.svelte.js';
	import { page } from '$app/stores';

	// Proposal identity is entered manually by the operator.
	let registrationNumber = $state('');

	// Reactive Form States
	let tanggalMasuk = $state(new Date().toISOString().split('T')[0]);
	let institutionName = $state('');
	let contactPerson = $state('');
	let contactPhone = $state('');
	let nomorSuratProposal = $state('');
	let klasifikasi = $state('Perguruan Tinggi');
	let jurusan = $state('');
	let jumlahPeserta = $state('');
	
	// Detail state
	let alamatPemohon = $state('');
	let province = $state('');
	let regency = $state('');
	let district = $state('');
	let village = $state('');
	
	function handleCancel() {
		goto('/kunjungan');
	}

	function handleSave() {
		if (!registrationNumber.trim()) {
			alert('Masukkan nomor register kunjungan terlebih dahulu!');
			return;
		}
		if (!institutionName.trim()) {
			alert('Masukkan nama lembaga terlebih dahulu!');
			return;
		}
		if (!contactPerson.trim()) {
			alert('Masukkan contact person terlebih dahulu!');
			return;
		}
		if (!nomorSuratProposal.trim()) {
			alert('Masukkan usulan nomor surat terlebih dahulu!');
			return;
		}
		if ((klasifikasi === 'Perguruan Tinggi' || klasifikasi === 'Mahasiswa' || klasifikasi === 'SMA/SMK') && !jurusan.trim()) {
			alert('Masukkan prodi/jurusan terlebih dahulu!');
			return;
		}

		// Save to industry_visits
		const newVisit = dbActions.addVisit({
			tanggal: tanggalMasuk,
			instansi: institutionName.trim(),
			tingkatan: klasifikasi,
			jumlah_peserta: Number(jumlahPeserta) || 0,
			jurusan: jurusan.trim(),
			pic_nama: contactPerson.trim(),
			pic_kontak: contactPhone.trim(),
			tujuan: nomorSuratProposal.trim(),
			status: 'Menunggu Verifikasi',
			registration_number: registrationNumber.trim(),
			applicant_address: alamatPemohon.trim(),
			province: province.trim(),
			regency: regency.trim(),
			district: district.trim(),
			village: village.trim()
		});

		toast.success('Pengajuan kunjungan industri berhasil ditambahkan!');
		goto('/kunjungan');
	}
</script>

<svelte:head>
	<title>Tambah Kunjungan Industri | PUDAK</title>
</svelte:head>

<div class="mx-auto max-w-4xl space-y-6 pb-12">
	<div class="flex items-center gap-4">
		<button
			onclick={handleCancel}
			class="rounded-lg p-2 text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100"
		>
			<ArrowLeft size={20} />
		</button>
		<div>
			<h1 class="text-2xl font-bold text-slate-800 dark:text-slate-100">
				Tambah Kunjungan Baru
			</h1>
			<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Registrasi usulan kunjungan industri</p>
		</div>
	</div>

	<div class="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
		<div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-6">
			<h2 class="text-lg font-semibold text-slate-700 dark:text-slate-300">Informasi Dasar</h2>
			<div
				class="rounded-md border border-blue-200 bg-blue-100 px-3 py-1 font-mono text-sm font-bold text-blue-700"
			>
				Nomor register diisi di bawah
			</div>
		</div>

		<div class="space-y-6 p-6">
			<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
				<div class="space-y-2">
					<label for="proposal-id" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Nomor Register (AG DOF) <span class="text-red-500">*</span></label
					>
					<input
						id="proposal-id"
						type="text"
						placeholder="Contoh: KI-2026/BW-091"
						bind:value={registrationNumber}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 font-mono text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				<div class="space-y-2">
					<label for="proposal-number" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Usulan Nomor Surat <span class="text-red-500">*</span></label
					>
					<input
						id="proposal-number"
						type="text"
						placeholder="Masukkan nomor surat kunjungan"
						bind:value={nomorSuratProposal}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 font-mono text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				<div class="space-y-2">
					<label for="institution-name" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Nama Lembaga <span class="text-red-500">*</span></label
					>
					<input
						id="institution-name"
						type="text"
						placeholder="Masukkan nama lembaga / pemohon"
						bind:value={institutionName}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				<div class="space-y-2">
					<label for="tanggal-masuk" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Tanggal Masuk <span class="text-red-500">*</span></label
					>
					<input
						id="tanggal-masuk"
						type="date"
						bind:value={tanggalMasuk}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				<div class="space-y-2">
					<label for="contact-person" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Nama PIC <span class="text-red-500">*</span></label
					>
					<input
						id="contact-person"
						type="text"
						placeholder="Nama kontak person pemohon"
						bind:value={contactPerson}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				<div class="space-y-2">
					<label for="contact-phone" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Nomor Telepon Pemohon (WhatsApp)</label
					>
					<input
						id="contact-phone"
						type="tel"
						inputmode="tel"
						placeholder="Contoh: 081234567890"
						bind:value={contactPhone}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				<div class="space-y-2">
					<label for="klasifikasi" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Klasifikasi Peserta <span class="text-red-500">*</span></label
					>
					<select
						id="klasifikasi"
						bind:value={klasifikasi}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					>
						<option value="Perguruan Tinggi">Perguruan Tinggi</option>
						<option value="SMA/SMK">SMA/SMK</option>
						<option value="SMP">SMP</option>
						<option value="SD">SD</option>
						<option value="TK/PAUD">TK/PAUD</option>
					</select>
				</div>

								<div class="space-y-2">
					<label for="tanggal-kunjungan" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Tanggal Kunjungan <span class="text-red-500">*</span></label
					>
					<input
						id="tanggal-kunjungan"
						type="date"
						bind:value={tanggalMasuk}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				
				<div class="space-y-2">
					<label for="jumlah-peserta" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Jumlah Peserta <span class="text-red-500">*</span></label
					>
					<input
						id="jumlah-peserta"
						type="text"
						inputmode="numeric"
						bind:value={jumlahPeserta}
						oninput={(e) => { jumlahPeserta = e.target.value.replace(/[^0-9]/g, ''); }}
						placeholder="Masukkan Jumlah Peserta"
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
					/>
				</div>

				{#if klasifikasi === 'Perguruan Tinggi' || klasifikasi === 'Mahasiswa' || klasifikasi === 'SMA/SMK'}
					<div class="space-y-2 md:col-span-2">
						<label for="jurusan" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
							>Prodi/Jurusan <span class="text-red-500">*</span></label
						>
						<input
							id="jurusan"
							bind:value={jurusan}
							placeholder="Masukkan Prodi / Jurusan"
							class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>
				{/if}
			</div>
		</div>

		<div class="border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-6">
			<h2 class="text-lg font-semibold text-slate-700 dark:text-slate-300">Detail Pemohon</h2>
		</div>

		<div class="space-y-6 p-6">
			<div class="space-y-2">
				<label for="alamat-pemohon" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
					>Alamat Pemohon/Instansi <span class="text-red-500">*</span></label
				>
				<input
					id="alamat-pemohon"
					type="text"
					placeholder="Masukkan alamat lengkap pemohon"
					bind:value={alamatPemohon}
					class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
				/>
			</div>

			<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
				<div class="space-y-2">
					<label for="province" class="block text-sm font-medium text-slate-700 dark:text-slate-300">Provinsi</label>
					<input
						id="province"
						type="text"
						placeholder="Masukkan provinsi"
						bind:value={province}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div class="space-y-2">
					<label for="regency" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Kabupaten / Kota</label
					>
					<input
						id="regency"
						type="text"
						placeholder="Masukkan kabupaten / kota"
						bind:value={regency}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div class="space-y-2">
					<label for="district" class="block text-sm font-medium text-slate-700 dark:text-slate-300">Kecamatan</label>
					<input
						id="district"
						type="text"
						placeholder="Masukkan kecamatan"
						bind:value={district}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div class="space-y-2">
					<label for="village" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Desa / Kelurahan</label
					>
					<input
						id="village"
						type="text"
						placeholder="Masukkan desa / kelurahan"
						bind:value={village}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
			</div>
		</div>

		<div class="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-6">
			<button
				onclick={handleCancel}
				class="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-6 py-2 font-medium text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-50 dark:hover:bg-slate-900"
			>
				Batal
			</button>
			<button
				onclick={handleSave}
				class="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
			>
				<Save size={18} />
				Simpan & Daftarkan Kunjungan
			</button>
		</div>
	</div>
</div>
