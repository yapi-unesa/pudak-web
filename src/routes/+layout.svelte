<script>
	import '../app.css';
	import { page } from '$app/stores';
	import {
		LayoutDashboard,
		FileText,
		ClipboardCheck,
		Building,
		PieChart,
		Factory,
		MessageSquare,
		Calendar,
		Rocket,
		Folder,
		Bell,
		User,
		Sun,
		Moon
	} from "lucide-svelte";

	let { children } = $props();

	const menuItems = [
		{ href: '/', label: 'Dashboard', icon: LayoutDashboard },
		{ href: '/proposal', label: 'Manajemen Proposal', icon: FileText },
		{ href: '/realisasi', label: 'Realisasi & Detail Proposal', icon: ClipboardCheck },
		{ href: '/kunjungan', label: 'Kunjungan Industri', icon: Factory },
		{ href: '/anggaran', label: 'Info Anggaran', icon: PieChart },
		{ href: '/keluhan', label: 'Laporan Keluhan', icon: MessageSquare },
		{ href: '/kalender', label: 'Kalender Kegiatan', icon: Calendar },
		{ href: '/data-kl', label: 'Demografi KL', icon: Building },
		{ href: '/dokumen-kl', label: 'Dokumen KL', icon: Folder },
		{ href: '/inisiasi', label: 'Inisiasi', icon: Rocket }
	];
	
	import { onMount } from 'svelte';
	import { syncFromSupabase } from '$lib/db.svelte.js';
	let isDark = $state(false);

	onMount(() => {
		syncFromSupabase();
		if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
			isDark = true;
			document.documentElement.classList.add('dark');
		} else {
			isDark = false;
			document.documentElement.classList.remove('dark');
		}
	});

	function toggleTheme() {
		isDark = !isDark;
		if (isDark) {
			document.documentElement.classList.add('dark');
			localStorage.theme = 'dark';
		} else {
			document.documentElement.classList.remove('dark');
			localStorage.theme = 'light';
		}
	}
</script>

{#if $page.url.pathname === '/login'}
	{@render children()}
{:else}
<div class="flex h-screen w-full bg-slate-50 dark:bg-slate-900 font-sans">
	<!-- Sidebar -->
	<aside class="flex w-48 shrink-0 flex-col bg-slate-900 text-slate-300 print:hidden">
		<div class="flex h-16 items-center justify-center gap-2 border-b border-slate-800">
			<div class="h-7 w-7 rounded-md bg-slate-700"></div>
			<h1 class="text-2xl font-bold tracking-wider text-white">PUDAK</h1>
		</div>

		<nav class="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-6">
			<div
				class="mb-2 px-2 text-center text-sm font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
			>
				Menu Utama
			</div>
			{#each menuItems as item}
				{@const isActive =
					$page.url.pathname === item.href ||
					(item.href !== '/' && $page.url.pathname.startsWith(item.href))}
				{@const Icon = item.icon}
				<a
					href={item.href}
					class="flex flex-col items-center justify-center gap-2 rounded-xl p-3 text-center transition-colors {isActive
						? 'bg-slate-800 font-semibold text-white'
						: 'font-medium hover:bg-slate-800 hover:text-white'}"
				>
					<Icon size={24} class={isActive ? 'text-blue-400' : 'text-slate-400'} />
					<span class="text-xs leading-snug {isActive ? 'text-white' : 'text-slate-400'}"
						>{item.label}</span
					>
				</a>
			{/each}
		</nav>
		
		<!-- Theme Toggle Bottom Left -->
		<div class="mt-auto p-4">
			<button
				onclick={toggleTheme}
				class="flex w-full items-center justify-center gap-3 rounded-xl bg-slate-800 p-3 font-semibold text-slate-300 transition-colors hover:bg-slate-700 hover:text-white dark:bg-slate-800 dark:hover:bg-slate-700"
			>
				{#if isDark}
					<Sun size={20} class="text-amber-400" />
					<span>Mode Terang</span>
				{:else}
					<Moon size={20} class="text-blue-400" />
					<span>Mode Gelap</span>
				{/if}
			</button>
		</div>
	</aside>

	<!-- Main Content -->
	<div class="flex min-w-0 flex-1 flex-col overflow-hidden">
		<!-- Header -->
		<header
			class="z-10 flex h-16 shrink-0 items-center justify-end border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-6 print:hidden"
		>
			<div class="flex items-center gap-6">
				<button class="relative text-slate-500 dark:text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-slate-300">
					<Bell size={20} />
					<span class="absolute top-0 right-0 h-2 w-2 rounded-full border border-white bg-red-500"></span>
				</button>

				<div class="h-8 w-px bg-slate-200 dark:bg-slate-700"></div>

				<a href="/profile" class="group flex cursor-pointer items-center gap-3">
					<div class="flex flex-col items-end">
						<span
							class="text-sm font-semibold text-slate-700 dark:text-slate-300 transition-colors group-hover:text-blue-600"
							>Haidar Ali Yafi</span
						>
						<h class="text-base text-slate-500 dark:text-slate-400">TA 2026</h>
					</div>
					<div
						class="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600"
					>
						<User size={20} />
					</div>
				</a>
			</div>
		</header>

		<!-- Page Content -->
		<main class="flex-1 overflow-auto p-6">
			{@render children()}
		</main>
	</div>
</div>
{/if}
