<script lang="ts">
  import { browser } from '$app/environment';
  import { fetchWithAuth } from '$lib/utils/fetchWithAuth';

  type OverdueMember = { id: string; fullName: string; endDate: string; plan?: { name: string } };
  let loading = $state(true);
  let error = $state<string | null>(null);
  let totalMembers = $state(0);
  let monthlyRevenue = $state(0);
  let allTimeRevenue = $state(0);
  let newSignups = $state(0);
  let overdueMembers = $state<OverdueMember[]>([]);

  async function load() {
    try {
      loading = true;
      const data = await fetchWithAuth('/dashboard');
      totalMembers = data.totalMembers;
      monthlyRevenue = data.monthlyRevenue;
      allTimeRevenue = data.allTimeRevenue;
      newSignups = data.newSignups;
      overdueMembers = data.overdueMembers;
    } catch (e) {
      error = 'Failed to load dashboard';
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    if (!browser) return;
    load();
  });

  async function renew(memberId: string) {
    try {
      await fetchWithAuth(`/members/${memberId}/renew`, { method: 'POST' });
      await load();
    } catch (e) {
      // ignore
    }
  }

  const statCards = [
    { label: 'All Members', key: 'totalMembers', color: 'from-emerald-500 to-cyan-600' },
    { label: 'Monthly Revenue', key: 'monthlyRevenue', color: 'from-indigo-500 to-sky-600' },
    { label: 'All-time Revenue', key: 'allTimeRevenue', color: 'from-fuchsia-500 to-pink-600' },
    { label: 'New Signups (This Month)', key: 'newSignups', color: 'from-amber-500 to-orange-600' }
  ] as const;
</script>

<div class="space-y-6">
  <div>
    <h2 class="text-xl font-semibold tracking-tight">Dashboard</h2>
    <p class="text-sm text-slate-500">Overview of your gym performance</p>
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {#each statCards as s}
      <div class="relative rounded-2xl p-4 overflow-hidden border border-slate-200 bg-white">
        <div class="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/50"></div>
        <div class="absolute -left-10 -bottom-10 h-28 w-28 rounded-full bg-white/60"></div>
        <div class="h-8 w-8 rounded-md text-white grid place-items-center bg-linear-to-br {s.color}">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
        </div>
        <div class="mt-3 text-slate-500 text-xs">{s.label}</div>
        <div class="mt-0.5 text-2xl font-bold">
          {s.key === 'monthlyRevenue' || s.key === 'allTimeRevenue' ? `$${(s.key === 'monthlyRevenue' ? monthlyRevenue : allTimeRevenue).toLocaleString()}` : (s.key === 'totalMembers' ? totalMembers.toLocaleString() : newSignups.toLocaleString())}
        </div>
      </div>
    {/each}
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <section class="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="font-medium">Overdue Members</h3>
      </div>
      {#if loading}
        <div class="p-5 text-sm text-slate-500">Loading...</div>
      {:else if error}
        <div class="p-5 text-sm text-red-600">{error}</div>
      {:else}
        <div class="divide-y divide-slate-100">
          {#each overdueMembers as m}
            <div class="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50">
              <div>
                <div class="font-medium">{m.fullName}</div>
                <div class="text-xs text-slate-500">Plan: {m.plan?.name ?? '-'} • Due: {new Date(m.endDate).toLocaleDateString()}</div>
              </div>
              <button class="text-sm bg-linear-to-r from-emerald-500 to-cyan-600 text-white rounded-lg px-3 py-1.5" onclick={() => renew(m.id)}>
                Renew
              </button>
            </div>
          {/each}
          {#if overdueMembers.length === 0}
            <div class="p-5 text-sm text-slate-500">No overdue members 🎉</div>
          {/if}
        </div>
      {/if}
    </section>

    <section class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100">
        <h3 class="font-medium">Quick Actions</h3>
      </div>
      <div class="p-5 grid grid-cols-2 gap-3">
        <a href="/members" class="rounded-xl border border-slate-200 px-3 py-3 hover:bg-slate-50 text-center text-sm">Add Member</a>
        <a href="/payments" class="rounded-xl border border-slate-200 px-3 py-3 hover:bg-slate-50 text-center text-sm">Record Payment</a>
        <a href="/plans" class="rounded-xl border border-slate-200 px-3 py-3 hover:bg-slate-50 text-center text-sm">Create Plan</a>
       
      </div>
    </section>
  </div>
</div>