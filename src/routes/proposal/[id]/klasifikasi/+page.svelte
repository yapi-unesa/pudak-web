<script>
	import { page } from '$app/stores';
	import { db, dbActions, formatProposalId } from '$lib/db.svelte.js';
	import { goto } from '$app/navigation';
	import { ArrowLeft, ArrowRight, Check, FileText } from 'lucide-svelte';

	let proposalId = $derived(($page.params.id ?? '').replace(/^(.+-\d{4})-(.+)$/, '$1/$2'));
	const proposal = $derived(db.proposals.find((item) => item.id === proposalId || formatProposalId(item.id) === formatProposalId(proposalId)));

	let proposalType = $state('Bantuan Dana / Sponsorship');
	let initialized = $state(false);

	$effect(() => {
		if (proposal && !initialized) {
			proposalType = proposal.proposal_type || 'Bantuan Dana / Sponsorship';
			initialized = true;
		}
	});

	function handleContinue() {
		if (!proposal) return;

		dbActions.updateProposal(proposalId, {
			proposal_type: proposalType,
			description: null,
			flow_status: 'Berkas'
		});

		const typePath =
			{
				'Bantuan Dana / Sponsorship': 'sponsorship',
				'Sarana Prasarana': 'sarana-prasarana',
				'Kunjungan Industri': 'kunjungan-industri'
			}[proposalType] || 'sponsorship';
		goto(`/proposal/${proposalId.replace('/', '-')}/upload/${typePath}`);
	}
</script>

<svelte:head>
	<title>Klasifikasi Proposal | PUDAK</title>
</svelte:head>

<div class="mx-auto max-w-4xl space-y-6 pb-12">
	<div class="flex items-center gap-4">
		<a
			href="/proposal"
			class="rounded-lg p-2 text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100"
			aria-label="Kembali ke proposal"
		>
			<ArrowLeft size={20} />
		</a>
		<div>
			<h1 class="text-2xl font-bold text-slate-800 dark:text-slate-100">Klasifikasi Proposal</h1>
			<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
				Tentukan klasifikasi sebelum melengkapi dokumen proposal.
			</p>
		</div>
	</div>

	<div class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
		<div class="flex items-center gap-3 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-6">
			<div class="rounded-lg bg-blue-100 p-2 text-blue-600"><FileText size={22} /></div>
			<div>
				<h2 class="font-semibold text-slate-800 dark:text-slate-100">{proposal?.institution_name || 'Proposal'}</h2>
				<p class="font-mono text-xs text-slate-500 dark:text-slate-400">{formatProposalId(proposalId)}</p>
			</div>
		</div>

		<div class="space-y-6 p-6">
			<div class="flex items-center gap-3 text-sm">
				<span
					class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 font-bold text-white"
					><Check size={16} /></span
				>
				<span class="font-semibold text-slate-800 dark:text-slate-100">Data Dasar</span>
				<span class="h-px flex-1 bg-blue-200"></span>
				<span
					class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 font-bold text-white"
					>2</span
				>
				<span class="font-semibold text-blue-600">Klasifikasi</span>
				<span class="h-px flex-1 bg-slate-200 dark:bg-slate-700"></span>
				<span
					class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-slate-400"
					>3</span
				>
				<span class="text-slate-400">Upload Dokumen</span>
			</div>

			{#if proposal}
				<div class="space-y-2">
					<label for="proposal-type" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
						>Jenis Proposal</label
					>
					<select
						id="proposal-type"
						bind:value={proposalType}
						class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
					>
						<option value="Bantuan Dana / Sponsorship">Bantuan Dana / Sponsorship</option>
						<option value="Sarana Prasarana"
							>Sarana Prasarana (Mess/Konsumsi/Fasilitas Olahraga dan Bus)</option
						>
						<option value="Kunjungan Industri">Kunjungan Industri</option>
					</select>
				</div>
			{:else}
				<p class="rounded-lg bg-red-50 p-4 text-sm text-red-700">Proposal tidak ditemukan.</p>
			{/if}
		</div>

		<div class="flex justify-between border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-6">
			<a
				href="/proposal"
				class="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
				>Simpan Draft</a
			>
			<button
				onclick={handleContinue}
				disabled={!proposal}
				class="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
			>
				Lanjutkan ke Upload Dokumen
				<ArrowRight size={18} />
			</button>
		</div>
	</div>
</div>
