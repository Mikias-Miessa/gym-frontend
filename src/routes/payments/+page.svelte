<script lang="ts">
  import { browser } from '$app/environment';
  import { fetchWithAuth } from '$lib/utils/fetchWithAuth';

  type Member = { id: string; fullName: string };
  type Payment = { id: string; amount: number; nextDue?: string; member: Member };

  let payments = $state<Payment[]>([]);
  let members = $state<Member[]>([]);
  let loading = $state(true);
  let creating = $state(false);
  let error = $state<string | null>(null);

  // form
  let memberId = $state('');
  let amount = $state<number | ''>('' as any);
  let nextDue = $state('');

  async function loadData() {
    try {
      loading = true;
      const [paymentsRes, membersRes] = await Promise.all([
        fetchWithAuth('/payments'),
        fetchWithAuth('/members')
      ]);
      payments = paymentsRes;
      members = membersRes;
    } catch (e) {
      error = 'Failed to load payments';
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    if (!browser) return;
    loadData();
  });

  async function createPayment() {
    if (!memberId || !amount) return;
    try {
      creating = true;
      await fetchWithAuth('/payments', {
        method: 'POST',
        body: JSON.stringify({ memberId, amount, nextDue: nextDue || undefined })
      });
      memberId = '';
      amount = '' as any;
      nextDue = '';
      await loadData();
    } catch (e) {
      error = 'Failed to create payment';
    } finally {
      creating = false;
    }
  }
</script>

<div class="space-y-6">
  <div>
    <h2 class="text-xl font-semibold tracking-tight">Payments</h2>
    <p class="text-sm text-slate-500">Record and review member payments</p>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
    <section class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="font-medium">All Payments</h3>
        <span class="text-xs text-slate-500">{payments.length} total</span>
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
                <th class="text-left px-5 py-3 font-medium">Member</th>
                <th class="text-left px-5 py-3 font-medium">Amount</th>
                <th class="text-left px-5 py-3 font-medium">Next Due</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              {#each payments as p}
                <tr class="hover:bg-slate-50">
                  <td class="px-5 py-3 font-medium">{p.member?.fullName ?? '-'}</td>
                  <td class="px-5 py-3">${p.amount}</td>
                  <td class="px-5 py-3">{p.nextDue ? new Date(p.nextDue).toLocaleDateString() : '-'}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>

    <section class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100">
        <h3 class="font-medium">Record Payment</h3>
      </div>
      <div class="p-5 space-y-4">
        <div>
          <label for="member" class="block text-sm text-slate-700 mb-1">Member</label>
          <select id="member" class="w-full rounded-xl border-slate-200" bind:value={memberId}>
            <option value="" disabled selected>Select member</option>
            {#each members as m}
              <option value={m.id}>{m.fullName}</option>
            {/each}
          </select>
        </div>
        <div>
          <label for="amount" class="block text-sm text-slate-700 mb-1">Amount</label>
          <input id="amount" type="number" min="0" class="w-full rounded-xl border-slate-200" bind:value={amount} />
        </div>
        <div>
          <label for="nextDue" class="block text-sm text-slate-700 mb-1">Next Due (optional)</label>
          <input id="nextDue" type="date" class="w-full rounded-xl border-slate-200" bind:value={nextDue} />
        </div>
        <button class="w-full bg-linear-to-r from-emerald-500 to-cyan-600 text-white rounded-xl py-2.5 font-medium disabled:opacity-60" disabled={creating} onclick={createPayment}>
          {creating ? 'Saving...' : 'Save payment'}
        </button>
      </div>
    </section>
  </div>
</div>


