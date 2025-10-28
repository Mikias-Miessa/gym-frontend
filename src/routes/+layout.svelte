<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { authStore } from '$lib/stores/authStore';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { browser } from '$app/environment';

	let { children } = $props();

	function logout() {
		authStore.logout();
		goto('/login');
	}

	let sidebarOpen = $state(false);

	// Protect routes: if not logged in, redirect to /login (except on /login)
	$effect(() => {
		if (!browser) return;
		if (!$authStore.token && !page.url.pathname.startsWith('/login')) {
			goto('/login');
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if page.url.pathname.startsWith('/login')}
	{@render children?.()}
{:else}
	<div class="min-h-screen w-full bg-slate-50 text-slate-800">
		<!-- Top Navbar -->
		<header class="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
			<div class="h-16 flex items-center justify-between px-4 sm:px-6">
				<div class="flex items-center gap-3">
					<button class="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-lg border border-slate-200 hover:bg-slate-100" onclick={() => (sidebarOpen = !sidebarOpen)} aria-label="Toggle sidebar">
						<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
					</button>
					<div class="h-9 w-9 rounded-lg bg-linear-to-br from-emerald-500 to-cyan-500 text-white font-black grid place-items-center">GP</div>
					<div class="hidden md:block">
						<h1 class="text-lg font-semibold tracking-tight">GymPro Admin</h1>
						<p class="text-xs text-slate-500 -mt-0.5">Train. Track. Triumph.</p>
					</div>
				</div>

				<div class="flex items-center gap-3">
					<div class="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 bg-white">
						<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
						<input placeholder="Search" class="bg-transparent text-sm outline-none placeholder:text-slate-400" />
					</div>
					<div class="flex items-center gap-2">
						<div class="hidden md:flex flex-col items-end">
							<span class="text-sm font-medium">{$authStore.user?.name ?? 'User'}</span>
							<span class="text-xs text-slate-500">{$authStore.user?.role ?? ''}</span>
						</div>
						<div class="h-9 w-9 rounded-full bg-linear-to-br from-emerald-500 to-cyan-500 text-white grid place-items-center font-semibold">{($authStore.user?.name ?? 'U')[0]}</div>
						<button class="ml-2 inline-flex items-center gap-1 text-slate-600 hover:text-slate-900" onclick={logout}>
							<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
							<span class="text-sm">Logout</span>
						</button>
					</div>
				</div>
			</div>
		</header>

		<div class="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 py-6 px-0">
			<!-- Sidebar -->
			<aside class="md:sticky md:top-20 h-fit">
				<div class={`${sidebarOpen ? 'block' : 'hidden'} md:block`}>
					<nav class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
						<a href="/dashboard" class="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 border-b border-slate-100">
							<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>
							<span class="text-sm font-medium">Dashboard</span>
						</a>
						<a href="/members" class="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 border-b border-slate-100">
							<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
							<span class="text-sm font-medium">Members</span>
						</a>
						<a href="/plans" class="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 border-b border-slate-100">
							<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h18v4H3z"/><path d="M8 7v13"/><path d="M16 7v13"/><path d="M3 13h18"/></svg>
							<span class="text-sm font-medium">Plans</span>
						</a>
						<a href="/payments" class="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
							<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
							<span class="text-sm font-medium">Payments</span>
						</a>
					</nav>
				</div>
			</aside>

			<!-- Main Content -->
			<main class="min-w-0">
				{@render children?.()}
			</main>
		</div>
	</div>
{/if}
