<script>
	import { page } from '$app/stores';
	import { db, dbActions, formatProposalId } from '$lib/db.svelte.js';
	import { goto } from '$app/navigation';
	import {
		ArrowLeft,
		CheckCircle,
		UploadCloud,
		FileText,
		Trash2,
		Eye,
		RefreshCw,
		Image as ImageIcon,
		Info,
		Utensils
	} from 'lucide-svelte';

	let proposalId = $derived(($page.params.id ?? '').replace(/^(.+-\d{4})-(.+)$/, '$1/$2'));
	const proposal = $derived(db.proposals.find((p) => p.id === proposalId || formatProposalId(p.id) === formatProposalId(proposalId)));

	// State for the uploaded documents (simulation)
	let docs = $state({
		foto: [],
		kuitansi: [
			{
				id: 1,
				name: 'Kuitansi_Lunas_Materai_Al_Ikhlas.pdf',
				type: 'pdf',
				size: '2.4 MB',
				time: 'Diunggah Hari ini, 10:45 WIB oleh Ir. Bambang H.'
			},
			{
				id: 2,
				name: 'Bukti_Transfer_BankJatim_02819.jpg',
				type: 'image',
				size: '1.1 MB',
				time: '',
				extra: 'Rekening Valid'
			}
		],
		permohonan: [
			{
				id: 3,
				name: 'Surat_Permohonan_AlIkhlas_R.pdf',
				size: '3.8 MB',
				hash: '48d91a...fe02',
				verified: true
			}
		],
		konsumsi: []
	});

	function handleComplete() {
		if (proposal) {
			dbActions.updateProposal(proposalId, { current_stage: 5, flow_status: 'Selesai', status: 'Selesai' });
		}
		goto(`/realisasi`);
	}
</script>

<svelte:head>
	<title>Upload LPJ | PUDAK</title>
</svelte:head>

<div class="mx-auto max-w-6xl space-y-6 pb-24">
	<div class="grid grid-cols-1 gap-6 pt-4 md:grid-cols-2">
		<!-- 1. BUKTI FOTO -->
		<div
			class="relative flex flex-col justify-between rounded-xl border-2 border-dashed border-blue-300 bg-white dark:bg-slate-800 p-5"
		>
			<div class="mb-4 flex items-start justify-between">
				<div class="flex gap-4">
					<div
						class="flex h-8 w-8 items-center justify-center rounded bg-blue-100 font-bold text-blue-700"
					>
						1
					</div>
					<div>
						<h3 class="font-bold text-slate-800 dark:text-slate-100">Bukti Foto Pencantuman Logo / Promosi</h3>
						<div class="mt-0.5 flex items-center gap-1.5">
							<span class="h-1.5 w-1.5 rounded-full bg-red-500"></span>
							<span class="text-xs font-semibold text-red-500">Wajib Diunggah</span>
						</div>
					</div>
				</div>
				<span
					class="rounded border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-600"
				>
					Belum<br />Diunggah
				</span>
			</div>

			<div
				class="my-2 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 p-6 text-center"
			>
				<div
					class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-500"
				>
					<UploadCloud size={24} />
				</div>
				<h4 class="mb-1 text-sm font-bold text-slate-700 dark:text-slate-300">
					Tarik & Lepas file dokumentasi di sini
				</h4>
				<p class="mb-4 max-w-xs text-xs leading-relaxed text-slate-400">
					atau klik untuk menelusuri dari direktori lokal. Format diperbolehkan: PDF, JPG, PNG
					(Maks. 5 MB).
				</p>
				<button
					class="flex items-center gap-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-900"
				>
					<UploadCloud size={14} class="text-slate-500 dark:text-slate-400" /> Pilih File dari Komputer
				</button>
			</div>

			<div class="mt-2 flex items-center justify-between text-xs text-slate-400">
				<div class="flex items-center gap-1.5">
					<Info size={14} /> Minimal 1 foto lanskap resolusi tajam
				</div>
				<div class="font-bold">0 Berkas</div>
			</div>
		</div>

		<!-- 2. BUKTI KUITANSI -->
		<div
			class="relative flex flex-col justify-between rounded-xl border-2 border-emerald-500 bg-white dark:bg-slate-800 p-5"
		>
			<div class="mb-4 flex gap-4">
				<div
					class="flex h-8 w-8 items-center justify-center rounded bg-emerald-500 font-bold text-white"
				>
					2
				</div>
				<div>
					<h3 class="font-bold text-slate-800 dark:text-slate-100">Bukti Kuitansi & Bukti Transfer</h3>
					<div class="mt-0.5 flex items-center gap-1.5">
						<span class="h-1.5 w-1.5 rounded-full bg-red-500"></span>
						<span class="text-xs font-semibold text-red-500">Wajib Diunggah</span>
					</div>
				</div>
			</div>

			<div class="my-2 space-y-3">
				{#each docs.kuitansi as doc}
					<div
						class="flex items-center justify-between rounded-lg border border-emerald-100 bg-white dark:bg-slate-800 p-3 shadow-sm"
					>
						<div class="flex items-start gap-3">
							<div
								class="flex h-10 w-10 items-center justify-center rounded bg-red-50 text-red-500"
							>
								{#if doc.type === 'pdf'}
									<FileText size={20} />
								{:else}
									<ImageIcon size={20} class="text-blue-500" />
								{/if}
							</div>
							<div>
								<p class="text-sm leading-tight font-bold text-slate-700 dark:text-slate-300">{doc.name}</p>
								<div class="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
									<span>{doc.size}</span>
									{#if doc.time}
										<span class="h-1 w-1 rounded-full bg-slate-300"></span>
										<span>{doc.time}</span>
									{/if}
									{#if doc.extra}
										<span class="h-1 w-1 rounded-full bg-slate-300"></span>
										<span class="flex items-center gap-1 font-bold text-emerald-600"
											><CheckCircle size={10} /> {doc.extra}</span
										>
									{/if}
								</div>
							</div>
						</div>
						<div class="flex items-center gap-2 text-slate-400">
							<button class="rounded p-1.5 hover:bg-blue-50 hover:text-blue-600"
								><Eye size={16} /></button
							>
							<button class="rounded p-1.5 hover:bg-blue-50 hover:text-blue-600"
								><RefreshCw size={16} /></button
							>
							<button class="rounded p-1.5 hover:bg-red-50 hover:text-red-600"
								><Trash2 size={16} /></button
							>
						</div>
					</div>
				{/each}
			</div>

			<div class="mt-2">
				<button class="flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
					>+ Unggah Bukti Tambahan</button
				>
			</div>
		</div>

		<!-- 3. BERKAS PERMOHONAN -->
		<div
			class="relative flex flex-col justify-between rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5"
		>
			<div class="mb-4 flex gap-4">
				<div
					class="flex h-8 w-8 items-center justify-center rounded bg-blue-100 font-bold text-blue-700"
				>
					3
				</div>
				<div>
					<h3 class="leading-tight font-bold text-slate-800 dark:text-slate-100">
						Berkas Permohonan / Surat<br />Permohonan
					</h3>
				</div>
			</div>

			<div class="my-2">
				{#each docs.permohonan as doc}
					<div
						class="flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-4"
					>
						<div class="flex items-center gap-4">
							<div
								class="flex h-12 w-12 items-center justify-center rounded border border-red-100 bg-white dark:bg-slate-800 text-red-500 shadow-sm"
							>
								<FileText size={24} />
							</div>
							<div>
								<p class="mb-0.5 text-sm font-bold text-slate-700 dark:text-slate-300">{doc.name}</p>
								<p class="mb-1 text-xs text-slate-400">
									Ukuran: {doc.size} • Hash SHA-256: {doc.hash}
								</p>
								{#if doc.verified}
									<div class="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
										<span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span> Terverifikasi Stempel
										Basah
									</div>
								{/if}
							</div>
						</div>
						<div class="flex flex-col gap-2">
							<button
								class="flex items-center gap-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-900"
							>
								<Eye size={14} class="text-blue-600" /> Lihat Berkas
							</button>
							<button
								class="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
							>
								<UploadCloud size={14} /> Unggah Revisi
							</button>
						</div>
					</div>
				{/each}
			</div>

			<div class="mt-2 flex items-center justify-between pt-2 text-xs">
				<div class="font-medium text-slate-500 dark:text-slate-400">Arsip Berkas Masuk Registrasi Awal</div>
				<div class="font-bold text-blue-800">Status: Sah & Lengkap</div>
			</div>
		</div>

		<!-- 4. KONSUMSI -->
		<div
			class="relative flex flex-col justify-between rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5"
		>
			<div class="mb-4 flex items-start justify-between">
				<div class="flex gap-4">
					<div
						class="flex h-8 w-8 items-center justify-center rounded bg-slate-100 dark:bg-slate-800 font-bold text-slate-500 dark:text-slate-400"
					>
						4
					</div>
					<div>
						<h3 class="font-bold text-slate-800 dark:text-slate-100">Berkas Permohonan Konsumsi</h3>
						<div class="mt-0.5 flex items-center gap-1.5">
							<span class="h-1 w-1 rounded-full bg-slate-400"></span>
							<span class="text-xs font-medium text-slate-500 dark:text-slate-400">Komponen Opsional</span>
						</div>
					</div>
				</div>
				<span
					class="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-[11px] font-medium text-slate-500 dark:text-slate-400"
				>
					Opsional / Sesuai RBA
				</span>
			</div>

			<div
				class="my-2 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30 p-6 text-center"
			>
				<div
					class="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400"
				>
					<Utensils size={24} />
				</div>
				<h4 class="mb-1 text-sm font-bold text-slate-700 dark:text-slate-300">
					Tarik & Lepas nota katering / konsumsi di sini
				</h4>
				<p class="mb-4 max-w-xs text-xs leading-relaxed text-slate-400">
					atau klik untuk menelusuri (Hanya PDF/JPG/PNG, Maks. 5 MB).
				</p>
				<button
					class="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-900"
				>
					+ Pilih Berkas Konsumsi
				</button>
			</div>

			<div class="mt-2 flex items-center justify-between text-xs text-slate-400">
				<div class="flex max-w-[200px] items-start gap-1.5 leading-tight">
					<Info size={14} class="mt-0.5 shrink-0" /> Dapat dikosongkan bila tidak terdapat alokasi konsumsi
				</div>
				<div class="text-right leading-tight font-bold text-slate-600 dark:text-slate-400">Tidak Ada<br />Dokumen</div>
			</div>
		</div>
	</div>

	<!-- FOOTER -->
	<div
		class="fixed right-0 bottom-0 left-0 z-50 flex items-center justify-between border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/95 p-4 px-8 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] backdrop-blur backdrop-filter md:left-64"
	>
		<a
			href={`/proposal/${proposalId.replace('/', '-')}/evaluasi/${{ 'Bantuan Dana / Sponsorship': 'sponsorship', 'Sarana Prasarana': 'sarana-prasarana', 'Kunjungan Industri': 'kunjungan-industri' }[proposal?.proposal_type] || 'sponsorship'}`}
			class="flex items-center gap-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-50 dark:hover:bg-slate-900"
		>
			<ArrowLeft size={16} /> Kembali ke Penyaluran & SPK
		</a>
		<div class="flex gap-3">
			<button
				class="rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700"
			>
				<span class="flex items-center gap-2"><FileText size={16} /> Simpan Draft Unggahan</span>
			</button>
			<button
				onclick={handleComplete}
				class="flex items-center gap-2 rounded bg-emerald-500 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-emerald-600"
			>
				<CheckCircle size={18} /> Simpan & Selesaikan Proposal
			</button>
		</div>
	</div>
</div>
