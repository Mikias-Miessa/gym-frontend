<script lang="ts">
    import { authStore } from '$lib/stores/authStore';
    import { goto } from '$app/navigation';
    import { API_BASE } from '$lib/config';

    let email = '';
    let password = '';
    let error = '';
    let isSubmitting = false;

    async function handleLogin() {
      if (isSubmitting) return;
      error = '';
      isSubmitting = true;
      try {
        const res = await fetch(`${API_BASE}auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) {
          error = data.message || 'Login failed';
          return;
        }

        authStore.login(data.user, data.token);
        goto('/dashboard');
      } catch (err) {
        error = 'Something went wrong';
      } finally {
        isSubmitting = false;
      }
    }
  </script>

  <div class="min-h-screen w-full bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
    <div class="relative w-full max-w-md">
      <div class="absolute -inset-1 rounded-3xl bg-linear-to-r from-emerald-500 via-cyan-500 to-blue-600 blur opacity-40"></div>
      <div class="relative bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
        <div class="flex items-center justify-center mb-6">
          <div class="h-12 w-12 rounded-xl bg-linear-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-black">
            GP
          </div>
        </div>
        <h1 class="text-center text-white text-2xl font-semibold tracking-wide">GymPro Admin</h1>
        <p class="text-center text-slate-300 text-sm mt-1">Sign in to manage your club</p>

        <div class="mt-8 space-y-4">
          <div>
            <label for="email" class="block text-slate-200 text-sm mb-1">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              bind:value={email}
              id="email"
              class="w-full rounded-xl border-white/10 bg-white/5 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            />
          </div>
          <div>
            <label for="password" class="block text-slate-200 text-sm mb-1">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              bind:value={password}
              id="password"
              class="w-full rounded-xl border-white/10 bg-white/5 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            />
          </div>
          {#if error}
            <p class="text-red-400 text-sm">{error}</p>
          {/if}
          <div class="flex items-center justify-between text-sm">
            <label class="flex items-center gap-2 text-slate-300">
              <input type="checkbox" class="rounded border-white/10 bg-white/5 text-cyan-500 focus:ring-cyan-500" />
              Remember me
            </label>
            <button class="text-cyan-300 hover:text-cyan-200" type="button">Forgot password?</button>
          </div>
          <button
            on:click={handleLogin}
            class="w-full inline-flex items-center justify-center gap-2 bg-linear-to-r from-emerald-500 to-cyan-600 text-white font-medium py-2.5 rounded-xl hover:from-emerald-600 hover:to-cyan-700 focus:outline-none focus:ring-4 focus:ring-cyan-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            {#if isSubmitting}
              <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path></svg>
              Signing in...
            {:else}
              Log In
            {/if}
          </button>
        </div>

        <div class="mt-6 text-center text-xs text-slate-400">
          Powered by GymPro • Train. Track. Triumph.
        </div>
      </div>
    </div>
  </div>
