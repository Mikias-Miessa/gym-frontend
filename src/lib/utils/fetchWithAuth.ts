import { get } from 'svelte/store';
import { authStore } from '../stores/authStore';
import { API_BASE, API_TIMEOUT_MS } from '$lib/config';

export async function fetchWithAuth(pathOrUrl: string, options: RequestInit = {}) {
	const { token } = get(authStore);

	const headers = {
		'Content-Type': 'application/json',
		...(options.headers || {}),
		...(token ? { Authorization: `Bearer ${token}` } : {})
	};

	const isAbsolute = /^https?:\/\//i.test(pathOrUrl);
	const url = isAbsolute ? pathOrUrl : API_BASE + pathOrUrl.replace(/^\//, '');

	// Request timeout (abort) to avoid hanging forever in production
	const controller = new AbortController();
	const timeoutMs = API_TIMEOUT_MS;
	const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

	let res: Response;
	try {
		res = await fetch(url, { ...options, headers, signal: controller.signal });
	} catch (err) {
		if ((err as any)?.name === 'AbortError') {
			throw new Error(`Request timed out after ${timeoutMs}ms: ${url}`);
		}
		throw err as Error;
	} finally {
		clearTimeout(timeoutId);
	}

	let data: any = null;
	const contentType = res.headers.get('content-type') || '';
	if (contentType.includes('application/json')) {
		try {
			data = await res.json();
		} catch {
			data = null;
		}
	}

	if (!res.ok) {
		const message = data?.message || `Request failed: ${res.status}`;
		throw new Error(message);
	}

	return data;
}
