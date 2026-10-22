<script>
	import { db, dbActions } from '$lib/db.svelte.js';
	import { confirmModal } from '$lib/modal.svelte.js';
	import { toast } from '$lib/toast.svelte.js';
	import { Building, Search, Plus, Edit, Trash2, X, Check, MapPin, Award } from 'lucide-svelte';

	let searchQuery = $state('');
	let filterCategory = $state('');
	let filterRing = $state('');

	// Compute track records and list institutions dynamically
	const enrichedInstitutions = $derived(
		db.community_institutions
			.map((inst) => {
				const relatedProposals = db.proposals.filter((p) => p.institution_id === inst.id);
				const totalProposals = relatedProposals.length;
				const totalValueReceived = db.realizations
					.filter((r) => r.status === 'Selesai')
					.filter((r) => {
						const prop = db.proposals.find((p) => p.id === r.proposal_id);
						return prop && prop.institution_id === inst.id;
					})
					.reduce((sum, r) => sum + r.disbursed_amount, 0);

				return {
					...inst,
					totalProposals,
					totalValueReceived
				};
			})
			.filter((inst) => {
				const matchesSearch =
					searchQuery === '' ||
					inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
					inst.leader.toLowerCase().includes(searchQuery.toLowerCase()) ||
					inst.region.toLowerCase().includes(searchQuery.toLowerCase());

				const matchesCategory = filterCategory === '' || inst.category === filterCategory;
				const matchesRing = filterRing === '' || inst.ring_zone === filterRing;

				return matchesSearch && matchesCategory && matchesRing;
			})
	);

	// Dropdown option sources
	const categories = $derived([...new Set(db.community_institutions.map((i) => i.category))]);
	const rings = ['Ring 1', 'Ring 2', 'Ring 3', 'Luar Ring'];

	function formatRupiah(number) {
		return new Intl.NumberFormat('id-ID', {
			style: 'currency',
			currency: 'IDR',
			minimumFractionDigits: 0
		}).format(number);
	}

	// Modal & Form State for Create / Edit
	let showModal = $state(false);
	let isEditMode = $state(false);
	let currentInstId = $state(null);

	// Form fields
	let formName = $state('');
	let formCategory = $state('Yayasan');
	let formLeader = $state('');
	let formPhone = $state('');
	let formEmail = $state('');
	let formAddress = $state('');
	let formRegion = $state('');
	let formRing = $state('Ring 1');
	let formLegal = $state('');
	let formEstDate = $state('');

	function openAddModal() {
		isEditMode = false;
		currentInstId = null;
		formName = '';
		formCategory = 'Yayasan';
		formLeader = '';
		formPhone = '';
		formEmail = '';
		formAddress = '';
		formRegion = '';
		formRing = 'Ring 1';
		formLegal = '';
		formEstDate = '';
		showModal = true;
	}

	function openEditModal(inst) {
		isEditMode = true;
		currentInstId = inst.id;
		formName = inst.name;
		formCategory = inst.category;
		formLeader = inst.leader;
		formPhone = inst.phone || '';
		formEmail = inst.email || '';
		formAddress = inst.address;
		formRegion = inst.region;
		formRing = inst.ring_zone;
		formLegal = inst.legal_number || '';
		formEstDate = inst.established_date || '';
		showModal = true;
	}

	function handleSubmit() {
		if (!formName || !formLeader || !formAddress) {
			alert('Harap lengkapi semua kolom wajib!');
			return;
		}

		const instData = {
			name: formName,
			category: formCategory,
			leader: formLeader,
			phone: formPhone,
			email: formEmail,
			address: formAddress,
			region: formRegion,
			ring_zone: formRing,
			legal_number: formLegal,
			established_date: formEstDate
		};

		if (isEditMode) {
			dbActions.updateInstitution(currentInstId, instData);
		} else {
			dbActions.addInstitution(instData);
		}

		showModal = false;
	}

	function handleDelete(id, name) {
		const linkedCount = db.proposals.filter((p) => p.institution_id === id).length;
		if (linkedCount > 0) {
			alert(
				`Lembaga "${name}" tidak dapat dihapus karena memiliki ${linkedCount} proposal aktif terhubung!`
			);
			return;
		}

		confirmModal.open({
			title: 'Hapus Lembaga',
			message: `Apakah Anda yakin ingin menghapus lembaga "${name}"? Tindakan ini tidak dapat dibatalkan.`,
			confirmText: 'Ya, Hapus',
			danger: true,
			onConfirm: () => {
				dbActions.deleteInstitution(id);
				toast.success(`Lembaga "${name}" berhasil dihapus.`);
			}
		});
	}
</script>

<svelte:head>
	<title>Data KL | PUDAK</title>
</svelte:head>

<div class="max-w-full space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-slate-800 dark:text-slate-100">Direktori Komunitas & Lembaga (Data KL)</h1>
			<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
				Data monografi, status legalitas, dan rekam jejak bantuan mitra binaan
			</p>
		</div>
		<button
			onclick={openAddModal}
			class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
		>
			<Plus size={18} />
			Registrasi Lembaga
		</button>
	</div>

	<!-- Filters -->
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
					placeholder="Cari nama, pimpinan, atau wilayah..."
					class="w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2 pr-4 pl-9 text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500"
				/>
			</div>

			<select
				bind:value={filterCategory}
				class="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 pr-8 pl-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
			>
				<option value="">Semua Kategori</option>
				{#each categories as cat}
					<option value={cat}>{cat}</option>
				{/each}
			</select>

			<select
				bind:value={filterRing}
				class="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 pr-8 pl-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
			>
				<option value="">Semua Zona Ring</option>
				{#each rings as ring}
					<option value={ring}>{ring}</option>
				{/each}
			</select>
		</div>
	</div>

	<!-- Cards Grid -->
	<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
		{#if enrichedInstitutions.length === 0}
			<div
				class="col-span-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-16 text-center text-slate-400"
			>
				Tidak ada lembaga yang terdaftar atau cocok dengan kriteria filter.
			</div>
		{:else}
			{#each enrichedInstitutions as inst}
				<div
					class="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm transition-all hover:shadow-md"
				>
					<!-- Top Ring Tag -->
					<div class="absolute top-4 right-4 flex gap-1.5">
						<span
							class="rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase
							{inst.ring_zone === 'Ring 1'
								? 'bg-blue-100 text-blue-700'
								: inst.ring_zone === 'Ring 2'
									? 'bg-purple-100 text-purple-700'
									: inst.ring_zone === 'Ring 3'
										? 'bg-amber-100 text-amber-700'
										: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}"
						>
							{inst.ring_zone}
						</span>
					</div>

					<div class="space-y-4">
						<div class="flex items-center gap-3">
							<div
								class="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
							>
								<Building size={20} />
							</div>
							<div>
								<h3 class="line-clamp-1 text-base font-bold text-slate-800 dark:text-slate-100">{inst.name}</h3>
								<p class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
									{inst.category} &bull; Sejak {inst.established_date || '-'}
								</p>
							</div>
						</div>

						<div
							class="space-y-1.5 rounded-lg border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-3 text-xs text-slate-600 dark:text-slate-400"
						>
							<div class="flex justify-between">
								<span class="font-medium text-slate-400">Ketua Umum:</span>
								<span class="font-bold text-slate-700 dark:text-slate-300">{inst.leader}</span>
							</div>
							<div class="flex justify-between">
								<span class="font-medium text-slate-400">Telepon:</span>
								<span>{inst.phone || '-'}</span>
							</div>
							<div class="flex justify-between">
								<span class="font-medium text-slate-400">SK Legalitas:</span>
								<span class="max-w-[150px] truncate" title={inst.legal_number}
									>{inst.legal_number || '-'}</span
								>
							</div>
						</div>

						<div class="flex items-start gap-1 text-xs text-slate-500 dark:text-slate-400">
							<MapPin size={12} class="mt-0.5 flex-shrink-0 text-red-500" />
							<span class="line-clamp-1">{inst.address}, {inst.region}</span>
						</div>

						<!-- Track Record Metrics -->
						<div class="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-700 pt-3 text-center">
							<div class="rounded border border-blue-50 bg-blue-50/50 p-2">
								<div class="text-lg font-black text-blue-700">{inst.totalProposals}</div>
								<div class="mt-0.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
									Proposal Masuk
								</div>
							</div>
							<div class="rounded border border-emerald-50 bg-emerald-50/50 p-2">
								<div class="truncate text-sm font-black text-emerald-700">
									{formatRupiah(inst.totalValueReceived)}
								</div>
								<div class="mt-0.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
									Dana Dicairkan
								</div>
							</div>
						</div>
					</div>

					<div
						class="mt-5 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-700 pt-4 opacity-0 transition-opacity group-hover:opacity-100"
					>
						<button
							onclick={() => openEditModal(inst)}
							class="rounded p-1.5 text-blue-600 transition-colors hover:bg-blue-50"
							title="Edit Lembaga"
						>
							<Edit size={16} />
						</button>
						<button
							onclick={() => handleDelete(inst.id, inst.name)}
							class="rounded p-1.5 text-red-500 transition-colors hover:bg-red-50"
							title="Hapus Lembaga"
						>
							<Trash2 size={16} />
						</button>
					</div>
				</div>
			{/each}
		{/if}
	</div>

	<!-- CREATE / EDIT MODAL -->
	{#if showModal}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm"
		>
			<div
				class="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl"
			>
				<div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-5">
					<div>
						<h3 class="text-lg font-bold text-slate-800 dark:text-slate-100">
							{isEditMode ? 'Edit Profil Lembaga' : 'Registrasi Lembaga Baru'}
						</h3>
						<p class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Tambahkan profil komunitas mitra binaan</p>
					</div>
					<button
						onclick={() => (showModal = false)}
						class="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-400"
					>
						<X size={20} />
					</button>
				</div>
				<div class="max-h-[70vh] space-y-4 overflow-y-auto p-5">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div class="space-y-1.5 sm:col-span-2">
							<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
								>Nama Lembaga <span class="text-red-500">*</span></label
							>
							<input
								type="text"
								bind:value={formName}
								placeholder="Misal: Yayasan Indonesia Sejahtera"
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>

						<div class="space-y-1.5">
							<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
								>Kategori Lembaga <span class="text-red-500">*</span></label
							>
							<select
								bind:value={formCategory}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							>
								<option value="Yayasan">Yayasan</option>
								<option value="Pesantren">Pesantren</option>
								<option value="Karang Taruna">Karang Taruna</option>
								<option value="Koperasi">Koperasi</option>
								<option value="Puskesmas">Puskesmas</option>
							</select>
						</div>

						<div class="space-y-1.5">
							<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
								>Pimpinan / Ketua <span class="text-red-500">*</span></label
							>
							<input
								type="text"
								bind:value={formLeader}
								placeholder="Nama lengkap pimpinan..."
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>

						<div class="space-y-1.5">
							<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
								>Telepon</label
							>
							<input
								type="text"
								bind:value={formPhone}
								placeholder="No HP/WA aktif..."
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>

						<div class="space-y-1.5">
							<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
								>Email</label
							>
							<input
								type="email"
								bind:value={formEmail}
								placeholder="Email resmi lembaga..."
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>

						<div class="space-y-1.5">
							<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
								>Wilayah Operasional</label
							>
							<select
								bind:value={formRegion}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							>
								<option value="">Tidak menggunakan lokasi</option>
								<option value="Surabaya">Surabaya</option>
								<option value="Sidoarjo">Sidoarjo</option>
								<option value="Malang">Malang</option>
								<option value="Instalasi Pabrik">Instalasi Pabrik</option>
							</select>
						</div>

						<div class="space-y-1.5">
							<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
								>Zona Wilayah Ring <span class="text-red-500">*</span></label
							>
							<select
								bind:value={formRing}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							>
								<option value="Ring 1">Ring 1 (Paling Dekat)</option>
								<option value="Ring 2">Ring 2 (Sedang)</option>
								<option value="Ring 3">Ring 3 (Jauh)</option>
								<option value="Luar Ring">Luar Ring (Nasional/Provinsi)</option>
							</select>
						</div>

						<div class="space-y-1.5">
							<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
								>No SK Legalitas Kemenkumham</label
							>
							<input
								type="text"
								bind:value={formLegal}
								placeholder="Misal: AHU-00123.AH..."
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>

						<div class="space-y-1.5">
							<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
								>Tanggal Berdiri</label
							>
							<input
								type="date"
								bind:value={formEstDate}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>

						<div class="space-y-1.5 sm:col-span-2">
							<label class="block text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
								>Alamat Lengkap <span class="text-red-500">*</span></label
							>
							<textarea
								rows="2"
								bind:value={formAddress}
								placeholder="Jl. Melati No. 12, RT. 03 RW. 01..."
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							></textarea>
						</div>
					</div>
				</div>
				<div class="flex justify-end gap-2.5 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-4">
					<button
						onclick={() => (showModal = false)}
						class="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
					>
						Batal
					</button>
					<button
						onclick={handleSubmit}
						class="flex items-center gap-1 rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
					>
						<Check size={16} /> Simpan Lembaga
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>
