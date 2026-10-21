<script>
	import { page } from '$app/stores';
	import { db, dbActions } from '$lib/db.svelte.js';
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
	const proposal = $derived(db.proposals.find((p) => p.id === proposalId));

	let docs = $state({
		foto: [],
		kuitansi: [],
		permohonan: [],
		konsumsi: []
	});

	function handleFileSelect(event, category) {
		const selectedFiles = Array.from(event.target.files);
		if (selectedFiles.length > 0) {
			const newFiles = selectedFiles.map((f, i) => ({
				id: Date.now() + i,
				name: f.name,
				type: f.name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
				size: (f.size / (1024 * 1024)).toFixed(1) + ' MB',
				time: 'Baru saja',
				extra: ''
			}));
			docs[category] = [...docs[category], ...newFiles];
		}
		event.target.value = '';
	}

	function removeFile(category, id) {
		docs[category] = docs[category].filter((f) => f.id !== id);
	}
</script>

<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
	<!-- 1. BUKTI FOTO -->
	<div
		class="rounded-xl border-2 {docs.foto.length > 0
			? 'border-blue-500 bg-blue-50/30'
			: 'border-dashed border-blue-300 bg-white dark:bg-slate-800'} relative flex flex-col justify-between p-5"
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
			{#if docs.foto.length === 0}
				<span
					class="rounded border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-600"
					>Belum<br />Diunggah</span
				>
			{:else}
				<span
					class="rounded border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600"
					><CheckCircle size={14} class="mb-0.5 inline" /> Selesai</span
				>
			{/if}
		</div>

		{#if docs.foto.length === 0}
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
				<input
					type="file"
					id="foto-empty"
					class="hidden"
					multiple
					onchange={(e) => handleFileSelect(e, 'foto')}
				/>
				<label
					for="foto-empty"
					class="flex cursor-pointer items-center gap-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-900"
				>
					<UploadCloud size={14} class="text-slate-500 dark:text-slate-400" /> Pilih File dari Komputer
				</label>
			</div>
		{:else}
			<div class="my-2 min-h-[220px] space-y-3">
				{#each docs.foto as doc}
					<div
						class="flex items-center justify-between rounded-lg border border-blue-200 bg-white dark:bg-slate-800 p-3 shadow-sm"
					>
						<div class="flex items-start gap-3">
							<div
								class="flex h-10 w-10 items-center justify-center rounded bg-blue-50 text-blue-500"
							>
								{#if doc.type === 'pdf'}<FileText size={20} />{:else}<ImageIcon size={20} />{/if}
							</div>
							<div>
								<p class="max-w-[200px] truncate text-sm leading-tight font-bold text-slate-700 dark:text-slate-300">
									{doc.name}
								</p>
								<div class="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
									<span>{doc.size}</span>
									<span class="h-1 w-1 rounded-full bg-slate-300"></span>
									<span>{doc.time}</span>
								</div>
							</div>
						</div>
						<div class="flex items-center gap-1 text-slate-400">
							<button
								class="rounded p-1.5 hover:bg-red-50 hover:text-red-600"
								onclick={() => removeFile('foto', doc.id)}><Trash2 size={16} /></button
							>
						</div>
					</div>
				{/each}
				<input
					type="file"
					id="foto-add"
					class="hidden"
					multiple
					onchange={(e) => handleFileSelect(e, 'foto')}
				/>
				<label
					for="foto-add"
					class="mt-2 flex w-fit cursor-pointer items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
					>+ Unggah Foto Tambahan</label
				>
			</div>
		{/if}

		<div class="mt-2 flex items-center justify-between text-xs text-slate-400">
			<div class="flex items-center gap-1.5">
				<Info size={14} /> Minimal 1 foto lanskap resolusi tajam
			</div>
			<div class="font-bold text-slate-600 dark:text-slate-400">{docs.foto.length} Berkas</div>
		</div>
	</div>

	<!-- 2. BUKTI KUITANSI -->
	<div
		class="rounded-xl border-2 {docs.kuitansi.length > 0
			? 'border-emerald-500 bg-emerald-50/20'
			: 'border-dashed border-blue-300 bg-white dark:bg-slate-800'} relative flex flex-col justify-between p-5"
	>
		<div class="mb-4 flex items-start justify-between">
			<div class="flex gap-4">
				<div
					class="flex h-8 w-8 items-center justify-center rounded {docs.kuitansi.length > 0
						? 'bg-emerald-500 text-white'
						: 'bg-blue-100 text-blue-700'} font-bold"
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
			{#if docs.kuitansi.length === 0}
				<span
					class="rounded border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-600"
					>Belum<br />Diunggah</span
				>
			{:else}
				<span
					class="rounded border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600"
					><CheckCircle size={14} class="mb-0.5 inline" /> Selesai</span
				>
			{/if}
		</div>

		{#if docs.kuitansi.length === 0}
			<div
				class="my-2 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 p-6 text-center"
			>
				<div
					class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-500"
				>
					<FileText size={24} />
				</div>
				<h4 class="mb-1 text-sm font-bold text-slate-700 dark:text-slate-300">
					Tarik & Lepas kuitansi/bukti transfer di sini
				</h4>
				<p class="mb-4 max-w-xs text-xs leading-relaxed text-slate-400">
					atau klik untuk menelusuri dari direktori lokal. Format diperbolehkan: PDF, JPG, PNG.
				</p>
				<input
					type="file"
					id="kuitansi-empty"
					class="hidden"
					multiple
					onchange={(e) => handleFileSelect(e, 'kuitansi')}
				/>
				<label
					for="kuitansi-empty"
					class="flex cursor-pointer items-center gap-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-900"
				>
					<UploadCloud size={14} class="text-slate-500 dark:text-slate-400" /> Pilih File dari Komputer
				</label>
			</div>
		{:else}
			<div class="my-2 min-h-[220px] space-y-3">
				{#each docs.kuitansi as doc}
					<div
						class="flex items-center justify-between rounded-lg border border-emerald-200 bg-white dark:bg-slate-800 p-3 shadow-sm"
					>
						<div class="flex items-start gap-3">
							<div
								class="flex h-10 w-10 items-center justify-center rounded bg-emerald-50 text-emerald-600"
							>
								{#if doc.type === 'pdf'}<FileText size={20} />{:else}<ImageIcon size={20} />{/if}
							</div>
							<div>
								<p class="max-w-[180px] truncate text-sm leading-tight font-bold text-slate-700 dark:text-slate-300">
									{doc.name}
								</p>
								<div class="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
									<span>{doc.size}</span>
									<span class="h-1 w-1 rounded-full bg-slate-300"></span>
									<span>{doc.time}</span>
								</div>
							</div>
						</div>
						<div class="flex items-center gap-1 text-slate-400">
							<button
								class="rounded p-1.5 hover:bg-red-50 hover:text-red-600"
								onclick={() => removeFile('kuitansi', doc.id)}><Trash2 size={16} /></button
							>
						</div>
					</div>
				{/each}
				<input
					type="file"
					id="kuitansi-add"
					class="hidden"
					multiple
					onchange={(e) => handleFileSelect(e, 'kuitansi')}
				/>
				<label
					for="kuitansi-add"
					class="mt-2 flex w-fit cursor-pointer items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
					>+ Unggah Bukti Tambahan</label
				>
			</div>
		{/if}

		<div class="mt-2 flex items-center justify-between text-xs text-slate-400">
			<div class="flex items-center gap-1.5"><Info size={14} /> Membutuhkan kuitansi lunas</div>
			<div class="font-bold text-slate-600 dark:text-slate-400">{docs.kuitansi.length} Berkas</div>
		</div>
	</div>

	<!-- 3. BERKAS PERMOHONAN -->
	<div
		class="rounded-xl border-2 {docs.permohonan.length > 0
			? 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50'
			: 'border-dashed border-blue-300 bg-white dark:bg-slate-800'} relative flex flex-col justify-between p-5"
	>
		<div class="mb-4 flex items-start justify-between">
			<div class="flex gap-4">
				<div
					class="flex h-8 w-8 items-center justify-center rounded bg-blue-100 font-bold text-blue-700"
				>
					3
				</div>
				<div>
					<h3 class="leading-tight font-bold text-slate-800 dark:text-slate-100">
						Berkas Permohonan / Surat<br />Permohonan
					</h3>
					<div class="mt-0.5 flex items-center gap-1.5">
						<span class="h-1.5 w-1.5 rounded-full bg-red-500"></span>
						<span class="text-xs font-semibold text-red-500">Wajib Diunggah</span>
					</div>
				</div>
			</div>
			{#if docs.permohonan.length === 0}
				<span
					class="rounded border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-600"
					>Belum<br />Diunggah</span
				>
			{:else}
				<span
					class="rounded border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600"
					><CheckCircle size={14} class="mb-0.5 inline" /> Selesai</span
				>
			{/if}
		</div>

		{#if docs.permohonan.length === 0}
			<div
				class="my-2 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 p-6 text-center"
			>
				<div
					class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-500"
				>
					<FileText size={24} />
				</div>
				<h4 class="mb-1 text-sm font-bold text-slate-700 dark:text-slate-300">
					Tarik & Lepas surat permohonan di sini
				</h4>
				<p class="mb-4 max-w-xs text-xs leading-relaxed text-slate-400">
					atau klik untuk menelusuri dari direktori lokal. Format diperbolehkan: PDF, JPG, PNG.
				</p>
				<input
					type="file"
					id="permohonan-empty"
					class="hidden"
					multiple
					onchange={(e) => handleFileSelect(e, 'permohonan')}
				/>
				<label
					for="permohonan-empty"
					class="flex cursor-pointer items-center gap-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-900"
				>
					<UploadCloud size={14} class="text-slate-500 dark:text-slate-400" /> Pilih File dari Komputer
				</label>
			</div>
		{:else}
			<div class="my-2 min-h-[220px]">
				{#each docs.permohonan as doc}
					<div
						class="mb-3 flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm"
					>
						<div class="flex items-center gap-4">
							<div
								class="flex h-12 w-12 items-center justify-center rounded border border-red-100 bg-red-50 text-red-500"
							>
								{#if doc.type === 'pdf'}<FileText size={24} />{:else}<ImageIcon size={24} />{/if}
							</div>
							<div>
								<p class="mb-0.5 max-w-[150px] truncate text-sm font-bold text-slate-700 dark:text-slate-300">
									{doc.name}
								</p>
								<p class="mb-1 text-xs text-slate-400">Ukuran: {doc.size}</p>
							</div>
						</div>
						<div class="flex flex-col gap-2">
							<button
								class="flex items-center justify-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-700"
								onclick={() => removeFile('permohonan', doc.id)}
							>
								<Trash2 size={14} /> Hapus
							</button>
						</div>
					</div>
				{/each}
				<input
					type="file"
					id="permohonan-add"
					class="hidden"
					multiple
					onchange={(e) => handleFileSelect(e, 'permohonan')}
				/>
				<label
					for="permohonan-add"
					class="mt-2 flex w-fit cursor-pointer items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
					>+ Unggah Revisi</label
				>
			</div>
		{/if}

		<div class="mt-2 flex items-center justify-between pt-2 text-xs">
			<div class="flex items-center gap-1.5 text-slate-400">
				<Info size={14} /> Dokumen harus distempel basah
			</div>
			<div class="font-bold text-slate-600 dark:text-slate-400">{docs.permohonan.length} Berkas</div>
		</div>
	</div>

	<!-- 4. KONSUMSI -->
	<div
		class="rounded-xl border-2 {docs.konsumsi.length > 0
			? 'border-blue-500 bg-blue-50/30'
			: 'border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'} relative flex flex-col justify-between p-5"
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

		{#if docs.konsumsi.length === 0}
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
				<input
					type="file"
					id="konsumsi-empty"
					class="hidden"
					multiple
					onchange={(e) => handleFileSelect(e, 'konsumsi')}
				/>
				<label
					for="konsumsi-empty"
					class="cursor-pointer rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-900"
				>
					+ Pilih Berkas Konsumsi
				</label>
			</div>
		{:else}
			<div class="my-2 min-h-[220px] space-y-3">
				{#each docs.konsumsi as doc}
					<div
						class="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 shadow-sm"
					>
						<div class="flex items-start gap-3">
							<div
								class="flex h-10 w-10 items-center justify-center rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
							>
								{#if doc.type === 'pdf'}<FileText size={20} />{:else}<ImageIcon size={20} />{/if}
							</div>
							<div>
								<p class="max-w-[200px] truncate text-sm leading-tight font-bold text-slate-700 dark:text-slate-300">
									{doc.name}
								</p>
								<div class="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
									<span>{doc.size}</span>
									<span class="h-1 w-1 rounded-full bg-slate-300"></span>
									<span>{doc.time}</span>
								</div>
							</div>
						</div>
						<div class="flex items-center gap-1 text-slate-400">
							<button
								class="rounded p-1.5 hover:bg-red-50 hover:text-red-600"
								onclick={() => removeFile('konsumsi', doc.id)}><Trash2 size={16} /></button
							>
						</div>
					</div>
				{/each}
				<input
					type="file"
					id="konsumsi-add"
					class="hidden"
					multiple
					onchange={(e) => handleFileSelect(e, 'konsumsi')}
				/>
				<label
					for="konsumsi-add"
					class="mt-2 flex w-fit cursor-pointer items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
					>+ Unggah Berkas Tambahan</label
				>
			</div>
		{/if}

		<div class="mt-2 flex items-center justify-between text-xs text-slate-400">
			<div class="flex max-w-[200px] items-start gap-1.5 leading-tight">
				<Info size={14} class="mt-0.5 shrink-0" /> Dapat dikosongkan bila tidak terdapat alokasi
			</div>
			<div class="text-right leading-tight font-bold text-slate-600 dark:text-slate-400">
				{docs.konsumsi.length} Berkas
			</div>
		</div>
	</div>
</div>
