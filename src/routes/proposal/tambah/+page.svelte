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
	let region = $state('');
	let nomorSuratProposal = $state('');
	let klasifikasi = $state('Bantuan Dana / Sponsorship');
	let suratLainnya = $state('');

	// Detail state
	let nilaiUsulan = $state('');
	let alamatPemohon = $state('');
	let province = $state('');
	let regency = $state('');
	let district = $state('');
	let village = $state('');
	let editInitialized = $state(false);
	let editId = $derived($page.url.searchParams.get('edit') || '');
	const editingProposal = $derived(db.proposals.find((proposal) => proposal.id === editId));

	/** @param {Event} event */
	function handleNilaiUsulanInput(event) {
		const input = /** @type {HTMLInputElement} */ (event.currentTarget);
		const digitsOnly = input.value.replace(/\D/g, '');
		nilaiUsulan = digitsOnly
			? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(digitsOnly))
			: '';
	}

	const nilaiUsulanRupiah = $derived(parseFloat(nilaiUsulan.replace(/\./g, '')) || 0);

	$effect(() => {
		if (editingProposal && !editInitialized) {
			registrationNumber = editingProposal.registration_number || editingProposal.id;
			tanggalMasuk = editingProposal.date_received || tanggalMasuk;
			institutionName = editingProposal.institution_name || '';
			contactPerson = editingProposal.contact_person || '';
			contactPhone = editingProposal.contact_phone || '';
			region = editingProposal.region || '';
			nomorSuratProposal = editingProposal.proposal_number || '';
			klasifikasi = editingProposal.proposal_type || 'Bantuan Dana / Sponsorship';
			suratLainnya = editingProposal.other_letter || '';
			alamatPemohon = editingProposal.applicant_address || '';
			province = editingProposal.province || '';
			regency = editingProposal.regency || '';
			district = editingProposal.district || '';
			village = editingProposal.village || '';
			nilaiUsulan = editingProposal.proposed_value
				? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(
						editingProposal.proposed_value
					)
				: '';
			editInitialized = true;
		}
	});

	function handleCancel() {
		toast.success(editingProposal ? 'Proposal berhasil diperbarui!' : 'Proposal baru berhasil diajukan!');
		goto('/proposal');
	}

	function getEvaluationPath(type, id) {
		const typePath =
			{
				'Bantuan Dana / Sponsorship': 'sponsorship',
				'Sarana Prasarana': 'sarana-prasarana',
				'Kunjungan Industri': 'kunjungan-industri'
			}[type] || 'sponsorship';
		return `/proposal/${id.replace('/', '-')}/evaluasi/${typePath}`;
	}

	function handleSave() {
		if (!registrationNumber.trim()) {
			alert('Masukkan nomor register proposal terlebih dahulu!');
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
			alert('Masukkan nomor surat proposal terlebih dahulu!');
			return;
		}

		const proposedValueParsed =
			klasifikasi === 'Bantuan Dana / Sponsorship' ? nilaiUsulanRupiah : 0;

		const proposalData = {
			...(editingProposal ? { id: editingProposal.id } : {}),
			registration_number: registrationNumber.trim(),
			proposal_number: nomorSuratProposal.trim(),
			other_letter: suratLainnya.trim() || null,
			date_received: tanggalMasuk,
			institution_id: null,
			institution_name: institutionName.trim(),
			contact_person: contactPerson.trim(),
			contact_phone: contactPhone.trim() || null,
			applicant_address: alamatPemohon.trim(),
			province: province.trim(),
			regency: regency.trim(),
			district: district.trim(),
			village: village.trim(),
			proposed_value: proposedValueParsed,
			proposal_type: klasifikasi
		};

		if (editingProposal) {
			dbActions.updateProposal(editingProposal.id, proposalData);
		} else {
			dbActions.addProposal({
				...proposalData,
				recommendation_status: 'Menunggu',
				flow_status: 'Evaluasi',
				budget_account_code: null,
				description: null,
				portions_count: null,
				menu_preferences: null
			});
		}

		toast.success(editingProposal ? 'Proposal berhasil diperbarui!' : 'Proposal baru berhasil diajukan!');
		goto('/proposal');
	}
</script>

<svelte:head>
	<title>{editingProposal ? 'Edit Proposal' : 'Tambah Proposal'} | PUDAK</title>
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
				{editingProposal ? 'Edit Proposal' : 'Tambah Proposal Baru'}
			</h1>
			<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Registrasi usulan program atau bantuan</p>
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
						placeholder="Contoh: PR-2026/BW-091"
						bind:value={registrationNumber}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 font-mono text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				<div class="space-y-2">
					<label for="proposal-number" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Nomor Surat Proposal <span class="text-red-500">*</span></label
					>
					<input
						id="proposal-number"
						type="text"
						placeholder="Masukkan nomor surat proposal"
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
						>Contact Person <span class="text-red-500">*</span></label
					>
					<input
						id="contact-person"
						type="text"
						placeholder="Nama contact person pemohon"
						bind:value={contactPerson}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				<div class="space-y-2">
					<label for="contact-phone" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Nomor Telepon Pemohon (WhastsApp)</label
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
						>Klasifikasi Jenis Proposal <span class="text-red-500">*</span></label
					>
					<select
						id="klasifikasi"
						bind:value={klasifikasi}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					>
						<option value="Bantuan Dana / Sponsorship">Bantuan Dana / Sponsorship</option>
						<option value="Sarana Prasarana"
							>Sarana Prasarana (Mess/Konsumsi/Fasilitas Olahraga dan Bus)</option
						>
						<option value="Kunjungan Industri">Kunjungan Industri</option>
					</select>
				</div>

				<div class="space-y-2 md:col-span-2">
					<label for="surat-lainnya" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
						>Surat Lainnya</label
					>
					<input
						id="surat-lainnya"
						type="text"
						placeholder="Masukkan nomor atau keterangan surat lainnya"
						bind:value={suratLainnya}
						class="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
			</div>
		</div>

		<div class="border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-6">
			<h2 class="text-lg font-semibold text-slate-700 dark:text-slate-300">Detail Proposal</h2>
		</div>

		<div class="space-y-6 p-6">
			<div class="space-y-2">
				<label for="alamat-pemohon" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
					>Alamat Pemohon <span class="text-red-500">*</span></label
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

			{#if klasifikasi === 'Bantuan Dana / Sponsorship'}
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div class="space-y-2">
						<label for="nilai-usulan" class="block text-sm font-medium text-slate-700 dark:text-slate-300"
							>Nilai Pengajuan (RAB) <span class="text-red-500">*</span></label
						>
						<div class="relative">
							<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
								<span class="text-sm font-medium text-slate-500 dark:text-slate-400">Rp</span>
							</div>
							<input
								id="nilai-usulan"
								type="text"
								inputmode="numeric"
								placeholder="0"
								value={nilaiUsulan}
								oninput={handleNilaiUsulanInput}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2 pr-4 pl-10 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<!-- <p class="text-xs text-slate-500 dark:text-slate-400">
							Nilai tersimpan: <strong class="text-slate-700 dark:text-slate-300"
								>Rp {new Intl.NumberFormat('id-ID').format(nilaiUsulanRupiah)}</strong
							>
						</p> -->
					</div>
				</div>
			{:else}
				<div
					class="rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 p-8 text-center text-slate-500 dark:text-slate-400"
				>
					Pilih klasifikasi jenis proposal untuk menampilkan form detail.
				</div>
			{/if}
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
				{editingProposal ? 'Simpan Perubahan' : 'Simpan Draft & Lanjutkan ke Klasifikasi'}
			</button>
		</div>
	</div>
</div>
