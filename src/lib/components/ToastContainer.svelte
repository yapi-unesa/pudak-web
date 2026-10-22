<script>
	import { toast } from '$lib/toast.svelte.js';
	import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-svelte';
</script>

{#if toast.items.length > 0}
	<div class="fixed top-5 right-5 z-50 flex max-w-sm flex-col gap-2.5 pointer-events-none">
		{#each toast.items as item (item.id)}
			<div
				class="pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-xl backdrop-blur-md transition-all duration-300 animate-in slide-in-from-top-3 {
					item.type === 'success'
						? 'bg-emerald-50/95 dark:bg-emerald-950/90 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
						: item.type === 'error'
						? 'bg-rose-50/95 dark:bg-rose-950/90 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100'
						: item.type === 'warning'
						? 'bg-amber-50/95 dark:bg-amber-950/90 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-100'
						: 'bg-blue-50/95 dark:bg-blue-950/90 border-blue-300 dark:border-blue-800 text-blue-900 dark:text-blue-100'
				}"
				role="alert"
			>
				<div class="shrink-0 mt-0.5">
					{#if item.type === 'success'}
						<CheckCircle2 size={18} class="text-emerald-600 dark:text-emerald-400" />
					{:else if item.type === 'error'}
						<AlertCircle size={18} class="text-rose-600 dark:text-rose-400" />
					{:else if item.type === 'warning'}
						<AlertTriangle size={18} class="text-amber-600 dark:text-amber-400" />
					{:else}
						<Info size={18} class="text-blue-600 dark:text-blue-400" />
					{/if}
				</div>

				<div class="flex-1 text-sm font-medium leading-relaxed">
					{item.message}
				</div>

				<button
					onclick={() => toast.remove(item.id)}
					class="shrink-0 -mr-1 -mt-1 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
					aria-label="Tutup"
				>
					<X size={15} />
				</button>
			</div>
		{/each}
	</div>
{/if}
