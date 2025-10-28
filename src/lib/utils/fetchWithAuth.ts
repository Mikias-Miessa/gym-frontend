import { get } from 'svelte/store';
import { authStore } from '../stores/authStore';
import { API_BASE } from '$lib/config';

export async function fetchWithAuth(pathOrUrl: string, options: RequestInit = {}) {
	const { token } = get(authStore);

	const headers = {
		'Content-Type': 'application/json',
		...(options.headers || {}),
		...(token ? { Authorization: `Bearer ${token}` } : {})
	};

	const isAbsolute = /^https?:\/\//i.test(pathOrUrl);
	const url = isAbsolute ? pathOrUrl : API_BASE + pathOrUrl.replace(/^\//, '');
	const res = await fetch(url, { ...options, headers });

	if (!res.ok) {
		throw new Error(`Request failed: ${res.status}`);
	}

	return res.json();
}
