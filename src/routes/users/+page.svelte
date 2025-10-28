<script lang="ts">
  import { browser } from '$app/environment';
  import { fetchWithAuth } from '$lib/utils/fetchWithAuth';

  type User = { id: string; name: string; email: string; role: 'ADMIN' | 'RECEPTIONIST'; active: boolean };
  let users = $state<User[]>([]);
  let loading = $state(true);
  let creating = $state(false);
  let error = $state<string | null>(null);

  // form
  let name = $state('');
  let email = $state('');
  let password = $state('');
  let role = $state<'ADMIN' | 'RECEPTIONIST'>('RECEPTIONIST');

  async function loadUsers() {
    try {
      loading = true;
      users = await fetchWithAuth('/users');
    } catch (e) {
      error = 'Failed to load users';
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    if (!browser) return;
    loadUsers();
  });

  async function createUser() {
    if (!name || !email || !password) return;
    try {
      creating = true;
      await fetchWithAuth('/users', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role })
      });
      name = '';
      email = '';
      password = '';
      role = 'RECEPTIONIST';
      await loadUsers();
    } catch (e) {
      error = 'Failed to create user';
    } finally {
      creating = false;
    }
  }
</script>

<div class="space-y-6">
  <div>
    <h2 class="text-xl font-semibold tracking-tight">Users</h2>
    <p class="text-sm text-slate-500">Manage staff accounts and roles</p>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
    <section class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="font-medium">All Users</h3>
        <span class="text-xs text-slate-500">{users.length} total</span>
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
                <th class="text-left px-5 py-3 font-medium">Email</th>
                <th class="text-left px-5 py-3 font-medium">Role</th>
                <th class="text-left px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              {#each users as u}
                <tr class="hover:bg-slate-50">
                  <td class="px-5 py-3 font-medium">{u.name}</td>
                  <td class="px-5 py-3">{u.email}</td>
                  <td class="px-5 py-3">{u.role}</td>
                  <td class="px-5 py-3">
                    <span class={`text-xs px-2 py-0.5 rounded border ${u.active ? 'text-emerald-700 bg-emerald-50 border-emerald-100' : 'text-slate-600 bg-slate-50 border-slate-200'}`}>
                      {u.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>

    <section class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100">
        <h3 class="font-medium">Add User</h3>
      </div>
      <div class="p-5 space-y-4">
        <div>
          <label for="name" class="block text-sm text-slate-700 mb-1">Name</label>
          <input id="name" class="w-full rounded-xl border-slate-200" placeholder="John Doe" bind:value={name} />
        </div>
        <div>
          <label for="email" class="block text-sm text-slate-700 mb-1">Email</label>
          <input id="email" type="email" class="w-full rounded-xl border-slate-200" placeholder="john@example.com" bind:value={email} />
        </div>
        <div>
          <label for="password" class="block text-sm text-slate-700 mb-1">Password</label>
          <input id="password" type="password" class="w-full rounded-xl border-slate-200" bind:value={password} />
        </div>
        <div>
          <label for="role" class="block text-sm text-slate-700 mb-1">Role</label>
          <select id="role" class="w-full rounded-xl border-slate-200" bind:value={role}>
            <option value="RECEPTIONIST">Receptionist</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
        <button class="w-full bg-linear-to-r from-emerald-500 to-cyan-600 text-white rounded-xl py-2.5 font-medium disabled:opacity-60" disabled={creating} onclick={createUser}>
          {creating ? 'Creating...' : 'Create user'}
        </button>
      </div>
    </section>
  </div>
</div>


