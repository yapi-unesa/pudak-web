<script>
	import { db, dbActions } from '$lib/db.svelte.js';
	import { toast } from '$lib/toast.svelte.js';
	import {
		ClipboardCheck,
		Search,
		CheckCircle,
		Printer,
		Banknote,
		Calendar as CalIcon,
		FileText,
		Receipt,
		X
	} from 'lucide-svelte';

	let searchQuery = $state('');
	let filterStatus = $state('');
	let filterMonth = $state('');

	// Get corresponding proposal details for each realization
	const enrichedRealizations = $derived(
		db.realizations
			.map((r) => {
				const proposal = db.proposals.find((p) => p.id === r.proposal_id);
				return {
					...r,
					institution_name: proposal ? proposal.institution_name : 'Lembaga Tidak Diketahui',
					applicant_name: proposal ? proposal.applicant_name : '',
					applicant_address: proposal ? proposal.applicant_address : '',
					proposed_value: proposal ? proposal.proposed_value : 0,
					approved_value: proposal ? proposal.approved_value : null,
					category: proposal ? proposal.category : 'Bina Wilayah',
					region: proposal ? proposal.region : 'Ring 1',
					budget_account_code: proposal ? proposal.budget_account_code : '',
					transaction_date: proposal ? proposal.transaction_date : '',
					date_received: proposal ? proposal.date_received : '',
					description: proposal ? proposal.description : '',
					contact_person: proposal ? proposal.contact_person : '',
					phone_number: proposal ? proposal.phone_number : '',
					proposal_number: proposal ? proposal.proposal_number : '',
					registration_number: proposal ? proposal.registration_number : ''
				};
			})
			.filter((r) => {
				const matchesSearch =
					searchQuery === '' ||
					r.proposal_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
					r.institution_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
					(r.spk_number && r.spk_number.toLowerCase().includes(searchQuery.toLowerCase())) ||
					(r.registration_number && r.registration_number.toLowerCase().includes(searchQuery.toLowerCase()));

				const matchesStatus = filterStatus === '' || r.status === filterStatus;
				const matchesMonth = filterMonth === '' || (r.transaction_date && r.transaction_date.startsWith(filterMonth));
				return matchesSearch && matchesStatus && matchesMonth;
			})
	);

	function formatRupiah(number) {
		return new Intl.NumberFormat('id-ID', {
			style: 'currency',
			currency: 'IDR',
			minimumFractionDigits: 0
		}).format(number);
	}

	// Disbursement Modal State
	let showDisburseModal = $state(false);
	let selectedProposalId = $state('');
	let disbursementAmount = $state('');
	let receiptNumber = $state('');
	let disburseNotes = $state('');

	// Document Preview Modal State (Hanya 2 dokumen: Berkas Permohonan & Bukti Transfer/Kuitansi)
	let showDocPreview = $state(false);
	let activeDocType = $state('permohonan'); // 'permohonan' | 'kuitansi'
	let activeRealization = $state(null);

	function openDisburseModal(realization) {
		selectedProposalId = realization.proposal_id;
		const rawVal = realization.approved_value || realization.proposed_value || 0;
		disbursementAmount = rawVal ? new Intl.NumberFormat('id-ID').format(rawVal) : '';
		receiptNumber = `REC-2026-${Math.floor(100 + Math.random() * 900)}`;
		disburseNotes = '';
		showDisburseModal = true;
	}

	function executeDisbursment() {
		if (!disbursementAmount || !receiptNumber) {
			alert('Harap isi semua kolom wajib!');
			return;
		}

		const parsedAmount = parseFloat(String(disbursementAmount).replace(/\D/g, '')) || 0;

		dbActions.disburseRealization(
			selectedProposalId,
			parsedAmount,
			receiptNumber,
			disburseNotes
		);

		showDisburseModal = false;
		toast.success('Dana bantuan berhasil disalurkan / dicairkan!');
	}

	function openDocModal(realization, type) {
		activeRealization = realization;
		activeDocType = type;
		showDocPreview = true;
	}

	function handlePrintCommand() {
		window.print();
	}
</script>

<svelte:head>
	<title>Realisasi & Detail Proposal | PUDAK</title>
</svelte:head>

<div class="max-w-full space-y-6">
	<div>
		<h1 class="text-2xl font-bold text-slate-800 dark:text-slate-100">Realisasi & Detail Proposal</h1>
		<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
			Pencairan dana hibah CSR dan akses dokumen resmi (Berkas Permohonan & Bukti Transfer / Kuitansi)
		</p>
	</div>

	<!-- Filter & Search -->
	<div
		class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm"
	>
		<div class="flex flex-1 flex-wrap items-center gap-4">
			<div class="relative w-80">
				<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
					<Search size={16} class="text-slate-400" />
				</div>
				<input
					bind:value={searchQuery}
					type="text"
					placeholder="Cari Proposal ID, Lembaga, Nomor Reg..."
					class="w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2 pr-4 pl-9 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
				/>
			</div>

			<select
				bind:value={filterStatus}
				class="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 pr-8 pl-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
			>
				<option value="">Semua Status Realisasi</option>
				<option value="Proses">Dalam Proses</option>
				<option value="Selesai">Selesai (Cair)</option>
			</select>

			<input
				type="month"
				bind:value={filterMonth}
				title="Filter berdasarkan Tanggal Transaksi"
				class="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
			/>
		</div>
	</div>

	<!-- Realizations Table -->
	<div class="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
		<div class="overflow-x-auto">
			<table class="w-full border-collapse text-left">
				<thead>
					<tr
						class="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs tracking-wider text-slate-500 dark:text-slate-400 uppercase"
					>
						<th class="px-6 py-4 font-semibold">Nomor Registrasi</th>
						<th class="px-6 py-4 font-semibold">Proposal ID</th>
						<th class="px-6 py-4 font-semibold">Tanggal Transaksi</th>
						<th class="px-6 py-4 font-semibold">Nama Lembaga / Wilayah</th>
						<th class="px-6 py-4 font-semibold">Nilai Transaksi</th>
						<th class="px-6 py-4 text-center font-semibold">Status</th>
						<th class="px-6 py-4 text-center font-semibold">Aksi Dokumen</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
					{#if enrichedRealizations.length === 0}
						<tr>
							<td colspan="7" class="py-12 text-center text-slate-400">
								Tidak ada data realisasi yang cocok dengan filter atau pencarian Anda.
							</td>
						</tr>
					{:else}
						{#each enrichedRealizations as item}
							<tr class="group transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/50">
								<td class="px-6 py-4">
									<div class="font-semibold text-slate-800 dark:text-slate-100 text-sm font-mono">
										{item.registration_number || item.proposal_id || '-'}
									</div>
								</td>
								<td class="px-6 py-4 font-medium text-slate-900 dark:text-white">{item.proposal_id}</td>
								<td class="px-6 py-4 font-semibold text-slate-800 dark:text-slate-100">
									{item.transaction_date ? new Date(item.transaction_date).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'}) : '-'}
								</td>
								<td class="px-6 py-4">
									<div class="font-medium text-slate-800 dark:text-slate-100">{item.institution_name}</div>
									<div class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
										{item.region} &bull; {item.category}
									</div>
								</td>
								<td class="px-6 py-4 font-bold text-emerald-700 dark:text-emerald-400">
									{item.approved_value ? formatRupiah(item.approved_value) : (item.proposed_value ? formatRupiah(item.proposed_value) : '-')}
								</td>
								<td class="px-6 py-4 text-center">
									{#if item.status === 'Selesai'}
										<span
											class="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 dark:bg-emerald-900/30 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
										>
											Selesai (Cair)
										</span>
									{:else}
										<button
											onclick={() => openDisburseModal(item)}
											class="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/30 dark:hover:bg-amber-900/50 px-3 py-1 text-xs font-bold text-amber-800 dark:text-amber-300 transition-colors shadow-xs"
											title="Klik untuk eksekusi pencairan dana"
										>
											<Banknote size={13} /> Cairkan Dana
										</button>
									{/if}
								</td>
								<td class="px-6 py-4 text-center">
									<!-- Dua Aksi Dokumen Sesuai Upload di Manajemen Proposal -->
									<div class="flex items-center justify-center gap-2">
										<button
											onclick={() => openDocModal(item, 'permohonan')}
											class="flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-800/80 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 transition-colors hover:bg-blue-100 dark:hover:bg-blue-800/60 shadow-xs"
											title="Lihat Berkas Permohonan"
										>
											<FileText size={14} class="text-blue-600 dark:text-blue-400" />
											<span>Berkas Permohonan</span>
										</button>
										<button
											onclick={() => openDocModal(item, 'kuitansi')}
											class="flex items-center gap-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-colors hover:bg-emerald-100 dark:hover:bg-emerald-800/60 shadow-xs"
											title="Lihat Bukti Transfer / Bukti Kuitansi"
										>
											<Receipt size={14} class="text-emerald-600 dark:text-emerald-400" />
											<span>Bukti Transfer / Kuitansi</span>
										</button>
									</div>
								</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	</div>

	<!-- DISBURSEMENT MODAL -->
	{#if showDisburseModal}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
		>
			<div
				class="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl"
			>
				<div class="border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-5">
					<h3 class="text-lg font-bold text-slate-800 dark:text-slate-100">Pencairan Dana CSR</h3>
					<p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Registrasi kuitansi dan eksekusi pembayaran</p>
				</div>
				<div class="space-y-4 p-5">
					<div class="space-y-1.5">
						<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
							>No Kuitansi / Bukti Pembayaran <span class="text-red-500">*</span></label
						>
						<input
							type="text"
							bind:value={receiptNumber}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>

					<div class="space-y-1.5">
						<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
							>Jumlah Nominal Cair (Rp) <span class="text-red-500">*</span></label
						>
						<div class="relative">
							<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
								<span class="text-sm font-semibold text-slate-500 dark:text-slate-400">Rp</span>
							</div>
							<input
								type="text"
								inputmode="numeric"
								value={disbursementAmount}
								oninput={(e) => {
									const digits = e.currentTarget.value.replace(/\D/g, '');
									disbursementAmount = digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : '';
								}}
								placeholder="0"
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2 pr-3 pl-10 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
					</div>

					<div class="space-y-1.5">
						<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
							>Catatan Penyaluran</label
						>
						<textarea
							rows="3"
							placeholder="Masukkan catatan jika ada (opsional)..."
							bind:value={disburseNotes}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
						></textarea>
					</div>
				</div>
				<div class="flex justify-end gap-2.5 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-4">
					<button
						onclick={() => (showDisburseModal = false)}
						class="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
					>
						Batal
					</button>
					<button
						onclick={executeDisbursment}
						class="flex items-center gap-1 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-sm shadow-emerald-100 transition-colors hover:bg-emerald-700"
					>
						<CheckCircle size={16} /> Konfirmasi Cair
					</button>
				</div>
			</div>
		</div>
	{/if}

	<!-- DOKUMEN MODAL (BERKAS PERMOHONAN & BUKTI TRANSFER/KUITANSI) -->
	{#if showDocPreview && activeRealization}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/80 p-4 backdrop-blur-sm print:bg-white print:p-0"
		>
			<div
				class="my-8 flex w-full max-w-3xl flex-col rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xl print:my-0 print:border-none print:shadow-none"
			>
				<!-- Modal Header (Hidden in Print) -->
				<div
					class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 p-4 print:hidden"
				>
					<div class="flex items-center gap-2">
						{#if activeDocType === 'permohonan'}
							<FileText size={18} class="text-blue-600" />
							<span class="font-bold text-slate-700 dark:text-slate-300">Dokumen: Berkas Permohonan Resmi</span>
						{:else}
							<Receipt size={18} class="text-emerald-600" />
							<span class="font-bold text-slate-700 dark:text-slate-300">Dokumen: Bukti Transfer & Bukti Kuitansi</span>
						{/if}
					</div>
					<div class="flex items-center gap-3">
						<button
							onclick={handlePrintCommand}
							class="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-bold text-white shadow hover:bg-blue-700"
						>
							<Printer size={14} /> Cetak Dokumen
						</button>
						<button
							onclick={() => (showDocPreview = false)}
							class="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-400"
						>
							<X size={20} />
						</button>
					</div>
				</div>

				<!-- Printable Document Body -->
				<div
					class="max-h-[80vh] overflow-y-auto p-10 font-serif leading-relaxed text-slate-950 print:max-h-none print:overflow-visible print:p-4 print:text-black"
				>
					{#if activeDocType === 'permohonan'}
						<!-- 1. BERKAS PERMOHONAN / SURAT PERMOHONAN RESMI -->
						<div class="space-y-6">
							<!-- Kop Surat Lembaga Pemohon -->
							<div class="border-b-2 border-slate-900 pb-3 text-center">
								<h2 class="text-lg font-bold tracking-wider uppercase font-sans text-slate-900">
									{activeRealization.institution_name}
								</h2>
								<p class="font-sans text-xs text-slate-600">
									{activeRealization.applicant_address || activeRealization.region || 'Kabupaten Gresik, Jawa Timur'}
								</p>
								<p class="font-sans text-xs text-slate-500">
									Kontak Narahubung: {activeRealization.contact_person || 'Sekretariat'} • Telp/WA: {activeRealization.phone_number || '0812-3456-7890'}
								</p>
							</div>

							<!-- Nomor & Tanggal -->
							<div class="flex justify-between items-start text-xs font-sans">
								<div class="space-y-0.5">
									<p><strong>Nomor Surat:</strong> {activeRealization.proposal_number || activeRealization.registration_number || ('021/EXT/' + activeRealization.proposal_id + '/2026')}</p>
									<p><strong>Lampiran:</strong> 1 (Satu) Berkas Proposal & RAB Kegiatan</p>
									<p><strong>Perihal:</strong> Permohonan Bantuan Dana Program CSR / Kemitraan</p>
								</div>
								<div class="text-right">
									<p>Gresik, {activeRealization.date_received || activeRealization.transaction_date || '12 Agustus 2026'}</p>
								</div>
							</div>

							<!-- Penerima Surat -->
							<div class="text-xs font-sans space-y-0.5">
								<p>Kepada Yth.</p>
								<p class="font-bold">Direksi PT Petrokimia Gresik</p>
								<p>c.q. Departemen Komunikasi & Hubungan Lembaga</p>
								<p>Bagian Komunitas & Lembaga</p>
								<p>Jl. Jenderal Ahmad Yani, Gresik 61119</p>
							</div>

							<!-- Isi Surat -->
							<div class="text-xs leading-relaxed font-sans space-y-3 text-justify">
								<p>Dengan hormat,</p>
								<p>
									Sehubungan dengan pelaksanaan program kemasyarakatan serta pemberdayaan sosial di wilayah <strong>{activeRealization.region}</strong>, bersama ini kami atas nama kepengurusan <strong>{activeRealization.institution_name}</strong> mengajukan permohonan bantuan dana melalui Program Tanggung Jawab Sosial dan Lingkungan (TJSL / CSR) PT Petrokimia Gresik.
								</p>
								<div class="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5 font-sans">
									<p><strong>ID Proposal:</strong> #{activeRealization.proposal_id}</p>
									<p><strong>Kategori Bantuan:</strong> {activeRealization.category || 'Bina Wilayah'}</p>
									<p><strong>Rincian Kegiatan:</strong> {activeRealization.description || ('Dukungan kegiatan ' + (activeRealization.category || 'sosial') + ' bersama ' + activeRealization.institution_name)}</p>
									<p><strong>Total Estimasi Usulan:</strong> <span class="font-bold text-blue-700 dark:text-blue-400">{formatRupiah(activeRealization.proposed_value)}</span></p>
								</div>
								<p>
									Sebagai bahan pertimbangan, bersama surat ini kami lampirkan susunan kepanitiaan, rencana anggaran biaya (RAB), fotokopi legalitas lembaga, serta nomor rekening perbankan resmi lembaga kami.
								</p>
								<p>
									Demikian permohonan ini kami sampaikan dengan harapan Bapak/Ibu Direksi dapat berkenan merealisasikannya. Atas perhatian, dukungan, dan kerja sama yang baik, kami ucapkan terima kasih.
								</p>
							</div>

							<!-- Tanda Tangan & Verifikasi -->
							<div class="pt-6 grid grid-cols-2 text-center text-xs font-sans">
								<div>
									<div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold mb-3">
										<CheckCircle size={12} /> Terverifikasi Stempel Basah
									</div>
									<p class="text-slate-500">Pemohon / Pimpinan Lembaga,</p>
									<p class="mt-14 font-bold underline text-slate-800">{activeRealization.applicant_name || activeRealization.contact_person || activeRealization.institution_name}</p>
									<p class="text-[11px] text-slate-500">{activeRealization.institution_name}</p>
								</div>
								<div>
									<div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-50 border border-blue-200 text-blue-700 font-bold mb-3">
										<CheckCircle size={12} /> Berkas Lolos Verifikasi
									</div>
									<p class="text-slate-500">Diverifikasi Oleh Bagian KL,</p>
									<p class="mt-14 font-bold underline text-slate-800">Haidar Ali Yafi</p>
									<p class="text-[11px] text-slate-500">Staff Verifikator PT Petrokimia Gresik</p>
								</div>
							</div>
						</div>
					{:else}
						<!-- 2. BUKTI TRANSFER & BUKTI KUITANSI PEMBAYARAN RESMI -->
						<div class="space-y-6">
							<!-- Kop Resmi Perusahaan PT Petrokimia Gresik -->
							<div class="border-b-4 border-double border-slate-900 pb-3 text-center">
								<div class="flex items-center justify-center gap-2.5 mb-1.5">
									<img src="/logo_pudak.png" alt="Logo PUDAK" class="h-8 w-8 object-contain rounded" />
									<h2 class="text-lg font-bold tracking-widest uppercase font-sans text-slate-900">
										PT PETROKIMIA GRESIK
									</h2>
								</div>
								<p class="font-sans text-xs font-bold text-slate-700">
									DEPARTEMEN KOMUNIKASI & HUBUNGAN LEMBAGA - BAGIAN KOMUNITAS & LEMBAGA
								</p>
								<p class="font-sans text-[11px] text-slate-500">
									Kantor Pusat: Jl. Jenderal Ahmad Yani, Gresik 61119, Jawa Timur • Telp: (031) 3981811 • www.petrokimia-gresik.com
								</p>
							</div>

							<!-- Judul Kuitansi & Bukti Transfer -->
							<div class="text-center space-y-1">
								<h3 class="text-base font-bold tracking-wider uppercase underline font-sans">
									KUITANSI & BUKTI TRANSFER PEMBAYARAN CSR
								</h3>
								<p class="font-sans text-xs text-slate-500">
									No. Kuitansi: <span class="font-mono font-bold text-slate-800">{activeRealization.receipt_number || ('KWT/CSR/2026/' + (activeRealization.registration_number || activeRealization.proposal_id))}</span>
								</p>
							</div>

							<!-- Card Data Kuitansi -->
							<div class="space-y-3 rounded-xl border border-slate-300 bg-slate-50/80 p-5 font-sans text-xs">
								<div class="grid grid-cols-3 gap-2">
									<span class="font-bold text-slate-500 uppercase">Telah Diterima Dari:</span>
									<span class="col-span-2 font-bold text-slate-800">
										PT PETROKIMIA GRESIK (Dana TJSL / CSR {activeRealization.category || 'Bina Wilayah'})
									</span>
								</div>
								<div class="grid grid-cols-3 gap-2 items-center">
									<span class="font-bold text-slate-500 uppercase">Uang Sejumlah:</span>
									<div class="col-span-2">
										<span class="inline-block rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-base font-bold text-emerald-800">
											{formatRupiah(activeRealization.disbursed_amount || activeRealization.approved_value || activeRealization.proposed_value)}
										</span>
									</div>
								</div>
								<div class="grid grid-cols-3 gap-2">
									<span class="font-bold text-slate-500 uppercase">Diterima Oleh:</span>
									<span class="col-span-2 font-semibold text-slate-800">
										{activeRealization.institution_name} ({activeRealization.region})
									</span>
								</div>
								<div class="grid grid-cols-3 gap-2">
									<span class="font-bold text-slate-500 uppercase">Untuk Pembayaran:</span>
									<span class="col-span-2 text-slate-700 leading-relaxed">
										Realisasi pencairan bantuan dana hibah proposal ID <strong>#{activeRealization.proposal_id}</strong> ({activeRealization.description || activeRealization.category}).
									</span>
								</div>
								<div class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200">
									<span class="font-bold text-slate-500 uppercase">Status & Bank Transfer:</span>
									<div class="col-span-2 flex items-center gap-2">
										<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
											<CheckCircle size={12} /> LUNAS / TRANSFER BERHASIL
										</span>
										<span class="text-slate-600 font-mono">• {activeRealization.bank_name || 'BANK JATIM / BRI'} • Tgl: {activeRealization.realization_date || activeRealization.transaction_date || new Date().toISOString().split('T')[0]}</span>
									</div>
								</div>
							</div>

							<!-- Tanda Tangan Dua Belah Pihak -->
							<div class="pt-6 grid grid-cols-2 text-center text-xs font-sans">
								<div>
									<p class="text-slate-500">Penerima Bantuan (Pihak Mitra)</p>
									<p class="mt-14 font-bold underline text-slate-800">{activeRealization.institution_name}</p>
									<p class="text-[11px] text-slate-500">(Pimpinan Lembaga / Bendahara)</p>
								</div>
								<div>
									<p class="text-slate-500">Penyalur Dana CSR PT Petrokimia Gresik</p>
									<p class="mt-14 font-bold underline text-slate-800">Taufiq Fannani</p>
									<p class="text-[11px] text-slate-500">AVP Komunitas & Lembaga</p>
									<p class="text-[11px] text-slate-500">2074892</p>
								</div>
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>
	{/if}
</div>