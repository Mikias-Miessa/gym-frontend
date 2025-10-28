<script lang="ts">
  import { browser } from '$app/environment';
  import { fetchWithAuth } from '$lib/utils/fetchWithAuth';

  type Plan = { id: string; name: string; durationInMonths: number; price: number };
  let plans = $state<Plan[]>([]);
  let loading = $state(true);
  let creating = $state(false);
  let error = $state<string | null>(null);

  // form
  let name = $state('');
  let durationInMonths = $state<number | ''>('' as any);
  let price = $state<number | ''>('' as any);

  async function loadPlans() {
    try {
      loading = true;
      plans = await fetchWithAuth('/plans');
    } catch (e) {
      error = 'Failed to load plans';
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    if (!browser) return;
    loadPlans();
  });

  async function createPlan() {
    if (!name || !durationInMonths || !price) return;
    try {
      creating = true;
      await fetchWithAuth('/plans', {
        method: 'POST',
        body: JSON.stringify({ name, durationInMonths, price })
      });
      name = '';
      durationInMonths = '' as any;
      price = '' as any;
      await loadPlans();
    } catch (e) {
      error = 'Failed to create plan';
    } finally {
      creating = false;
    }
  }
</script>

<div class="space-y-6">
  <div>
    <h2 class="text-xl font-semibold tracking-tight">Plans</h2>
    <p class="text-sm text-slate-500">Create and manage membership plans</p>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
    <section class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="font-medium">All Plans</h3>
        <span class="text-xs text-slate-500">{plans.length} total</span>
      </div>
      {#if loading}
        <div class="p-5 text-sm text-slate-500">Loading...</div>
      {:else if error}
        <div class="p-5 text-sm text-red-600">{error}</div>
      {:else}
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
          {#each plans as p}
            <div class="rounded-2xl border border-slate-200 bg-white p-4">
              <div class="flex items-baseline justify-between">
                <h4 class="font-semibold">{p.name}</h4>
                <span class="text-xs text-slate-500">{p.durationInMonths} mo</span>
              </div>
              <div class="mt-2 text-2xl font-bold">${p.price}</div>
            </div>
          {/each}
        </div>
      {/if}
    </section>

    <section class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100">
        <h3 class="font-medium">Create Plan</h3>
      </div>
      <div class="p-5 space-y-4">
        <div>
          <label class="block text-sm text-slate-700 mb-1" for="planName">Name</label>
          <input id="planName" class="w-full rounded-xl border-slate-200" placeholder="Gold" bind:value={name} />
        </div>
        <div>
          <label class="block text-sm text-slate-700 mb-1" for="duration">Duration (months)</label>
          <input id="duration" type="number" min="1" class="w-full rounded-xl border-slate-200" bind:value={durationInMonths} />
        </div>
        <div>
          <label class="block text-sm text-slate-700 mb-1" for="price">Price</label>
          <input id="price" type="number" min="0" class="w-full rounded-xl border-slate-200" bind:value={price} />
        </div>
        <button class="w-full bg-linear-to-r from-emerald-500 to-cyan-600 text-white rounded-xl py-2.5 font-medium disabled:opacity-60" disabled={creating} onclick={createPlan}>
          {creating ? 'Creating...' : 'Create plan'}
        </button>
      </div>
    </section>
  </div>
</div>


