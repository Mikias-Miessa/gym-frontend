import { writable } from 'svelte/store';
import { browser } from '$app/environment';

type User = {
	id: string;
	name: string;
	email: string;
	role: 'ADMIN' | 'RECEPTIONIST';
};

type AuthState = {
	user: User | null;
	token: string | null;
};

function createAuthStore() {
	let storedUser: User | null = null;
	let storedToken: string | null = null;

	// ✅ Only access localStorage in browser
	if (browser) {
		const userData = localStorage.getItem('user');
		const tokenData = localStorage.getItem('token');
		storedUser = userData ? JSON.parse(userData) : null;
		storedToken = tokenData || null;
	}

	const { subscribe, set } = writable<AuthState>({
		user: storedUser,
		token: storedToken
	});

	return {
		subscribe,
		login: (user: User, token: string) => {
			if (browser) {
				localStorage.setItem('user', JSON.stringify(user));
				localStorage.setItem('token', token);
			}
			set({ user, token });
		},
		logout: () => {
			if (browser) {
				localStorage.removeItem('user');
				localStorage.removeItem('token');
			}
			set({ user: null, token: null });
		}
	};
}

export const authStore = createAuthStore();
