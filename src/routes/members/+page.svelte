<script lang="ts">
  import { browser } from '$app/environment';
  import { fetchWithAuth } from '$lib/utils/fetchWithAuth';
  import { authStore } from '$lib/stores/authStore';

  type Plan = { id: string; name: string };
  type Member = { id: string; fullName: string; phone: string; startDate: string; endDate?: string; plan?: Plan };

  let members = $state<Member[]>([]);
  let plans = $state<Plan[]>([]);
  let loading = $state(true);
  let creating = $state(false);
  let error = $state<string | null>(null);

  // form
  let fullName = $state('');
  let phone = $state('');
  let startDate = $state('');
  let planId = $state('');

  async function loadData() {
    try {
      loading = true;
      const [membersRes, plansRes] = await Promise.all([
        fetchWithAuth('/members'),
        fetchWithAuth('/plans')
      ]);
      members = membersRes;
      plans = plansRes;
    } catch (e) {
      error = 'Failed to load members';
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    if (!browser) return;
    loadData();
  });

  async function createMember() {
    if (!fullName || !phone || !startDate || !planId) return;
    try {
      creating = true;
      const creatorId = $authStore.user?.id;
      if (!creatorId) {
        error = 'Not authenticated';
        return;
      }
      await fetchWithAuth('/members', {
        method: 'POST',
        body: JSON.stringify({ fullName, phone, startDate, planId, createdById: creatorId })
      });
      fullName = '';
      phone = '';
      startDate = '';
      planId = '';
      await loadData();
    } catch (e) {
      error = 'Failed to create member';
    } finally {
      creating = false;
    }
  }
</script>

<div class="space-y-6">
  <div class="flex items-end justify-between gap-4 flex-wrap">
    <div>
      <h2 class="text-xl font-semibold tracking-tight">Members</h2>
      <p class="text-sm text-slate-500">Manage your gym members</p>
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
    <section class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="font-medium">All Members</h3>
        <span class="text-xs text-slate-500">{members.length} total</span>
      </div>
      {#if loading}
        <div class="p-5 text-sm text-slate-500">Loading...</div>
      {:else if error}
        <div class="p-5 text-sm text-red-600">{error}</div>
      {:else}
        <div class="overflow-x-auto">
          <table class="min-w-full text-sm">
            <thead class="bg-slate-50 text-slate-600">
              <tr>
                <th class="text-left px-5 py-3 font-medium">Name</th>
                <th class="text-left px-5 py-3 font-medium">Phone</th>
                <th class="text-left px-5 py-3 font-medium">Plan</th>
                <th class="text-left px-5 py-3 font-medium">Start</th>
                <th class="text-left px-5 py-3 font-medium">End</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              {#each members as m}
                <tr class="hover:bg-slate-50">
                  <td class="px-5 py-3 font-medium text-slate-800">{m.fullName}</td>
                  <td class="px-5 py-3">{m.phone}</td>
                  <td class="px-5 py-3">{m.plan?.name ?? '-'}</td>
                  <td class="px-5 py-3">{new Date(m.startDate).toLocaleDateString()}</td>
                  <td class="px-5 py-3">{m.endDate ? new Date(m.endDate).toLocaleDateString() : '-'}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>

    <section class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100">
        <h3 class="font-medium">Add Member</h3>
      </div>
      <div class="p-5 space-y-4">
        <div>
          <label for="fullName" class="block text-sm text-slate-700 mb-1">Full name</label>
          <input id="fullName" class="w-full rounded-xl border-slate-200" placeholder="Jane Doe" bind:value={fullName} />
        </div>
        <div>
          <label for="phone" class="block text-sm text-slate-700 mb-1">Phone</label>
          <input id="phone" class="w-full rounded-xl border-slate-200" placeholder="09xxxxxxx" bind:value={phone} />
        </div>
        <div>
          <label for="startDate" class="block text-sm text-slate-700 mb-1">Start date</label>
          <input id="startDate" type="date" class="w-full rounded-xl border-slate-200" bind:value={startDate} />
        </div>
        <div>
          <label for="plan" class="block text-sm text-slate-700 mb-1">Plan</label>
          <select id="plan" class="w-full rounded-xl border-slate-200" bind:value={planId}>
            <option value="" disabled selected>Select plan</option>
            {#each plans as p}
              <option value={p.id}>{p.name}</option>
            {/each}
          </select>
        </div>
        <button class="w-full bg-linear-to-r from-emerald-500 to-cyan-600 text-white rounded-xl py-2.5 font-medium disabled:opacity-60" disabled={creating} onclick={createMember}>
          {creating ? 'Creating...' : 'Create member'}
        </button>
      </div>
    </section>
  </div>
</div>


