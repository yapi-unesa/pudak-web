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
					proposed_value: proposal ? proposal.proposed_value : 0,
					approved_value: proposal ? proposal.approved_value : null,
					category: proposal ? proposal.category : 'Lain-lain',
					region: proposal ? proposal.region : 'Lain-lain',
					budget_account_code: proposal ? proposal.budget_account_code : '',
					transaction_date: proposal ? proposal.transaction_date : '',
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

	// Printing / Preview State
	let showPrintPreview = $state(false);
	let printDocType = $state('SPK'); // 'SPK' | 'Kuitansi' | 'BAP'
	let activePrintRealization = $state(null);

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

	function openPrintPreview(realization, type) {
		activePrintRealization = realization;
		printDocType = type;
		showPrintPreview = true;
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
		<h1 class="text-2xl font-bold text-slate-800 dark:text-slate-100">Realisasi & Cetak Dokumen</h1>
		<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
			Eksekusi SPK, pencairan dana hibah, dan pencetakan berkas legalitas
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
						<th class="px-6 py-4 text-center font-semibold">Aksi / Dokumen</th>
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
										{item.registration_number || '-'}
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
								<td class="px-6 py-4 font-bold text-emerald-700">
									{item.approved_value ? formatRupiah(item.approved_value) : '-'}
								</td>
								<td class="px-6 py-4 text-center">
									{#if item.status === 'Selesai'}
										<span
											class="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700"
										>
											Selesai (Cair)
										</span>
									{:else}
										<span
											class="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700"
										>
											Dalam Proses
										</span>
									{/if}
								</td>
								<td class="px-6 py-4">
									<div class="flex flex-col justify-center gap-1.5">
											<div class="grid grid-cols-3 gap-1.5">
												<button
													onclick={() => openPrintPreview(item, 'SPK')}
													class="flex items-center justify-center gap-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700"
													title="Cetak SPK"
												>
													<Printer size={12} /> SPK
												</button>
												<button
													onclick={() => openPrintPreview(item, 'Kuitansi')}
													class="flex items-center justify-center gap-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700"
													title="Cetak Kuitansi"
												>
													<Printer size={12} /> Kuitansi
												</button>
												<button
													onclick={() => openPrintPreview(item, 'BAP')}
													class="flex items-center justify-center gap-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700"
													title="Cetak Berita Acara Penyerahan (BAP)"
												>
													<Printer size={12} /> BAP
												</button>
											</div>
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
							>No Kuitansi <span class="text-red-500">*</span></label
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

	<!-- PRINT DOCUMENT PREVIEW MODAL -->
	{#if showPrintPreview && activePrintRealization}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/80 p-4 backdrop-blur-sm print:bg-white print:p-0"
		>
			<div
				class="my-8 flex w-full max-w-3xl flex-col rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xl print:my-0 print:border-none print:shadow-none"
			>
				<!-- Header (Hidden in Print) -->
				<div
					class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 p-4 print:hidden"
				>
					<div class="flex items-center gap-2">
						<Printer size={18} class="text-blue-600" />
						<span class="font-bold text-slate-700 dark:text-slate-300">Preview Cetak Dokumen - {printDocType}</span>
					</div>
					<div class="flex items-center gap-3">
						<button
							onclick={handlePrintCommand}
							class="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-bold text-white shadow hover:bg-blue-700"
						>
							<Printer size={14} /> Cetak Sekarang
						</button>
						<button
							onclick={() => (showPrintPreview = false)}
							class="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-400"
						>
							<X size={20} />
						</button>
					</div>
				</div>

				<!-- Printable Document Body -->
				<div
					class="max-h-[80vh] overflow-y-auto p-12 font-serif leading-relaxed text-slate-950 print:max-h-none print:overflow-visible print:p-4 print:text-black"
				>
					<!-- Corporate Kop Surat -->
					<div class="border-b-4 border-double border-slate-900 pb-4 text-center">
						<h2 class="text-xl font-bold tracking-widest uppercase">
							PT. PUBLIKA KORPORA INDONESIA
						</h2>
						<p class="mt-1 font-sans text-xs text-slate-600 dark:text-slate-400">
							Gedung Publika Center, Lantai 12. Jl. Jenderal Sudirman No. 88, Jakarta Selatan
						</p>
						<p class="font-sans text-xs text-slate-500 dark:text-slate-400">
							Telp: (021) 555-0192 &bull; Email: sekper@publika.id &bull; Website: www.publika.id
						</p>
					</div>

					{#if printDocType === 'SPK'}
						<div class="mt-8 text-center">
							<h3 class="text-base font-bold tracking-wider uppercase underline">
								SURAT PERINTAH KERJA (SPK) PENYALURAN CSR
							</h3>
							<p class="mt-1 font-sans text-sm">Nomor: {activePrintRealization.spk_number}</p>
						</div>

						<div class="mt-8 space-y-4 text-sm">
							<p>Yang bertanda tangan di bawah ini:</p>
							<div class="space-y-1 pl-6">
								<p><strong>Nama:</strong> Haidar Ali Yafi</p>
								<p><strong>Jabatan:</strong> Staff Verifikator Sekretaris Perusahaan</p>
								<p><strong>Alamat:</strong> PT Publika Korpora Indonesia</p>
							</div>
							<p>Selanjutnya disebut sebagai <strong>PIHAK PERTAMA</strong>.</p>

							<p>Dengan ini memberikan perintah kerja dan penugasan penyaluran dana CSR kepada:</p>
							<div class="space-y-1 pl-6">
								<p><strong>Lembaga Mitra:</strong> {activePrintRealization.institution_name}</p>
								<p><strong>Wilayah Penyaluran:</strong> {activePrintRealization.region}</p>
								<p>
									<strong>Nominal Alokasi:</strong>
									{formatRupiah(activePrintRealization.proposed_value)}
								</p>
							</div>
							<p>Selanjutnya disebut sebagai <strong>PIHAK KEDUA</strong>.</p>

							<p class="text-justify">
								PIHAK PERTAMA menugaskan PIHAK KEDUA untuk merealisasikan anggaran bantuan sosial /
								hibah sesuai proposal ID <strong>#{activePrintRealization.proposal_id}</strong> yang telah
								diverifikasi kelengkapannya. Pekerjaan wajib dilaksanakan secara transparan, akuntabel,
								dan memberikan laporan berkala sesuai SOP yang berlaku.
							</p>
						</div>

						<div class="mt-16 grid grid-cols-2 text-center text-sm">
							<div>
								<p>PIHAK KEDUA</p>
								<p class="mt-16 font-bold underline">{activePrintRealization.institution_name}</p>
								<p class="text-xs text-slate-500 dark:text-slate-400">(Pimpinan Lembaga)</p>
							</div>
							<div>
								<p>PIHAK PERTAMA</p>
								<p class="mt-16 font-bold underline">Haidar Ali Yafi</p>
								<p class="text-xs text-slate-500 dark:text-slate-400">PT. Publika Korpora Indonesia</p>
							</div>
						</div>
					{:else}
						<!-- Kuitansi & BAP views similarly detailed -->
						<div class="mt-8 text-center">
							<h3 class="text-base font-bold tracking-wider uppercase underline">
								{printDocType === 'Kuitansi'
									? 'KUITANSI BUKTI PEMBAYARAN'
									: 'BERITA ACARA PENYERAHAN BANTUAN (BAP)'}
							</h3>
							<p class="mt-1 font-sans text-sm">
								Nomor: {printDocType === 'Kuitansi'
									? activePrintRealization.receipt_number
									: `BAP/CSR/2026/${activePrintRealization.id}`}
							</p>
						</div>

						<div class="mt-8 space-y-4 text-sm">
							{#if printDocType === 'Kuitansi'}
								<div class="space-y-3 rounded border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 p-4 font-sans">
									<div class="grid grid-cols-3">
										<span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase"
											>Telah Diterima Dari:</span
										>
										<span class="col-span-2 font-semibold"
											>PT. Publika Korpora Indonesia (Div TJSL)</span
										>
									</div>
									<div class="grid grid-cols-3">
										<span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Uang Sejumlah:</span>
										<span
											class="col-span-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-base font-bold text-emerald-700"
										>
											{formatRupiah(activePrintRealization.disbursed_amount)}
										</span>
									</div>
									<div class="grid grid-cols-3">
										<span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Guna Keperluan:</span>
										<span class="col-span-2 text-xs text-slate-700 dark:text-slate-300"
											>Realisasi proposal CSR ID #{activePrintRealization.proposal_id} ({activePrintRealization.category})
											untuk {activePrintRealization.institution_name}.</span
										>
									</div>
								</div>
							{:else}
								<p class="text-justify">
									Pada hari ini, tanggal <strong>{activePrintRealization.realization_date}</strong>,
									kami yang bertanda tangan di bawah ini secara bersama-sama menyatakan bahwa
									bantuan sosial kemasyarakatan dari program Tanggung Jawab Sosial dan Lingkungan
									(TJSL) PT. Publika Korpora Indonesia sebesar
									<strong>{formatRupiah(activePrintRealization.disbursed_amount)}</strong>
									telah diserahterimakan secara lengkap, sah, dan benar dari PIHAK PERTAMA kepada PIHAK
									KEDUA ({activePrintRealization.institution_name}).
								</p>
								<p>
									Kedua belah pihak setuju bahwa kuitansi pencairan dan berita acara ini menjadi
									instrumen hukum yang sah sebagai laporan evaluasi.
								</p>
							{/if}
						</div>

						<div class="mt-16 grid grid-cols-2 text-center text-sm">
							<div>
								<p>Penerima (PIHAK KEDUA)</p>
								<p class="mt-16 font-bold underline">{activePrintRealization.institution_name}</p>
							</div>
							<div>
								<p>Penyalur (PIHAK PERTAMA)</p>
								<p class="mt-16 font-bold underline">Haidar Ali Yafi</p>
								<p class="text-xs text-slate-500 dark:text-slate-400">PT. Publika Korpora Indonesia</p>
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>
	{/if}
</div>
