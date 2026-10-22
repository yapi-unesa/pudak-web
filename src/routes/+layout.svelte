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
		Moon,
		Menu,
		X
	} from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { syncFromSupabase } from '$lib/db.svelte.js';
	import ToastContainer from '$lib/components/ToastContainer.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import { toast } from '$lib/toast.svelte.js';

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

	let isDark = $state(false);
	let isMobileMenuOpen = $state(false);

	onMount(() => {
		// Override window.alert globally to show modern floating Toast notifications!
		window.alert = (msg) => {
			toast.warning(String(msg), 4000);
		};

		syncFromSupabase();
		if (
			localStorage.theme === 'dark' ||
			(!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
		) {
			isDark = true;
			document.documentElement.classList.add('dark');
		} else {
			isDark = false;
			document.documentElement.classList.remove('dark');
		}
	});

	// Automatically close mobile menu when navigating to another page
	$effect(() => {
		const _ = $page.url.pathname;
		isMobileMenuOpen = false;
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

<!-- Global Toast and Confirm Modal Containers -->
<ToastContainer />
<ConfirmModal />

{#if $page.url.pathname === '/login'}
	{@render children()}
{:else}
	<div class="flex h-screen w-full bg-slate-50 dark:bg-slate-900 font-sans overflow-hidden">
		<!-- Backdrop for Mobile Drawer -->
		{#if isMobileMenuOpen}
			<button
				type="button"
				class="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs md:hidden transition-opacity cursor-default border-none p-0"
				onclick={() => (isMobileMenuOpen = false)}
				aria-label="Tutup menu"
			></button>
		{/if}

		<!-- Desktop Sidebar (Hidden on Mobile) -->
		<aside class="hidden md:flex w-48 shrink-0 flex-col bg-slate-900 text-slate-300 print:hidden z-20">
			<div class="flex h-16 items-center justify-center gap-2 border-b border-slate-800">
				<div class="h-7 w-7 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
					P
				</div>
				<h1 class="text-2xl font-bold tracking-wider text-white">PUDAK</h1>
			</div>

			<nav class="flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-5">
				<div
					class="mb-1 px-2 text-center text-xs font-bold tracking-wider text-slate-500 uppercase"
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
						class="flex flex-col items-center justify-center gap-1.5 rounded-xl p-2.5 text-center transition-colors {isActive
							? 'bg-slate-800 font-semibold text-white shadow-sm'
							: 'font-medium hover:bg-slate-800/70 hover:text-white text-slate-400'}"
					>
						<Icon size={22} class={isActive ? 'text-blue-400' : 'text-slate-400'} />
						<span class="text-xs leading-snug {isActive ? 'text-white' : 'text-slate-400'}">
							{item.label}
						</span>
					</a>
				{/each}
			</nav>

			<!-- Theme Toggle Bottom Left -->
			<div class="mt-auto p-4 border-t border-slate-800/80">
				<button
					onclick={toggleTheme}
					class="flex w-full items-center justify-center gap-2.5 rounded-xl bg-slate-800/80 p-2.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
				>
					{#if isDark}
						<Sun size={18} class="text-amber-400" />
						<span>Mode Terang</span>
					{:else}
						<Moon size={18} class="text-blue-400" />
						<span>Mode Gelap</span>
					{/if}
				</button>
			</div>
		</aside>

		<!-- Mobile Drawer Sidebar (Slide-over on Mobile) -->
		<aside
			class="fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-300 shadow-2xl transition-transform duration-300 ease-in-out md:hidden print:hidden {isMobileMenuOpen
				? 'translate-x-0'
				: '-translate-x-full'}"
		>
			<div class="flex h-16 items-center justify-between px-5 border-b border-slate-800">
				<div class="flex items-center gap-2.5">
					<div class="h-7 w-7 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
						P
					</div>
					<h1 class="text-xl font-bold tracking-wider text-white">PUDAK</h1>
				</div>
				<button
					onclick={() => (isMobileMenuOpen = false)}
					class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
					aria-label="Tutup Menu"
				>
					<X size={20} />
				</button>
			</div>

			<nav class="flex flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-4">
				<div
					class="mb-2 px-3 text-xs font-bold tracking-wider text-slate-500 uppercase"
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
						class="flex items-center gap-3.5 rounded-xl px-3.5 py-3 transition-colors {isActive
							? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30'
							: 'font-medium hover:bg-slate-800 text-slate-300 hover:text-white'}"
					>
						<Icon size={20} class={isActive ? 'text-white' : 'text-slate-400'} />
						<span class="text-sm">{item.label}</span>
					</a>
				{/each}
			</nav>

			<!-- Theme Toggle in Mobile Drawer -->
			<div class="mt-auto p-4 border-t border-slate-800">
				<button
					onclick={toggleTheme}
					class="flex w-full items-center justify-center gap-3 rounded-xl bg-slate-800 p-3 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
				>
					{#if isDark}
						<Sun size={18} class="text-amber-400" />
						<span>Mode Terang</span>
					{:else}
						<Moon size={18} class="text-blue-400" />
						<span>Mode Gelap</span>
					{/if}
				</button>
			</div>
		</aside>

		<!-- Main Content Area -->
		<div class="flex min-w-0 flex-1 flex-col overflow-hidden">
			<!-- Header -->
			<header
				class="z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 px-4 md:px-6 print:hidden"
			>
				<!-- Left: Mobile Hamburger & Logo -->
				<div class="flex items-center gap-3 md:hidden">
					<button
						onclick={() => (isMobileMenuOpen = true)}
						class="p-2 -ml-1 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
						aria-label="Buka Menu"
					>
						<Menu size={24} />
					</button>
					<div class="flex items-center gap-2">
						<div class="h-6 w-6 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
							P
						</div>
						<span class="text-lg font-bold tracking-wider text-slate-900 dark:text-white">PUDAK</span>
					</div>
				</div>

				<!-- Desktop spacer -->
				<div class="hidden md:block"></div>

				<!-- Right: Header Actions -->
				<div class="flex items-center gap-4 sm:gap-6">
					<button
						class="relative p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
						aria-label="Notifikasi"
					>
						<Bell size={20} />
						<span class="absolute top-2 right-2 h-2 w-2 rounded-full border border-white dark:border-slate-800 bg-red-500"></span>
					</button>

					<div class="h-7 w-px bg-slate-200 dark:bg-slate-700"></div>

					<a href="/profile" class="group flex cursor-pointer items-center gap-3">
						<div class="hidden sm:flex flex-col items-end">
							<span
								class="text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400"
							>
								Haidar Ali Yafi
							</span>
							<span class="text-xs text-slate-500 dark:text-slate-400">TA 2026</span>
						</div>
						<div
							class="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950 font-bold text-blue-600 dark:text-blue-400 shadow-xs"
						>
							<User size={18} />
						</div>
					</a>
				</div>
			</header>

			<!-- Page Content -->
			<main class="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
				{@render children()}
			</main>
		</div>
	</div>
{/if}
