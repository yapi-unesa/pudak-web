<script>
	import { confirmModal } from '$lib/modal.svelte.js';
	import { AlertTriangle, Trash2, X } from 'lucide-svelte';
</script>

{#if confirmModal.isOpen}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200"
		role="dialog"
		aria-modal="true"
	>
		<div
			class="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl transition-all scale-100"
		>
			<div class="flex items-start justify-between gap-4 mb-4">
				<div class="flex items-center gap-3">
					<div
						class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl {
							confirmModal.danger
								? 'bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400'
								: 'bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400'
						}"
					>
						{#if confirmModal.danger}
							<Trash2 size={22} />
						{:else}
							<AlertTriangle size={22} />
						{/if}
					</div>
					<div>
						<h3 class="text-base font-bold text-slate-900 dark:text-white">
							{confirmModal.title}
						</h3>
					</div>
				</div>
				<button
					onclick={() => confirmModal.close()}
					class="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
					aria-label="Tutup"
				>
					<X size={18} />
				</button>
			</div>

			<p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
				{confirmModal.message}
			</p>

			<div class="flex items-center justify-end gap-3">
				<button
					type="button"
					onclick={() => confirmModal.close()}
					class="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
				>
					{confirmModal.cancelText}
				</button>
				<button
					type="button"
					onclick={() => confirmModal.handleConfirm()}
					class="rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-colors {
						confirmModal.danger
							? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
							: 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
					}"
				>
					{confirmModal.confirmText}
				</button>
			</div>
		</div>
	</div>
{/if}
