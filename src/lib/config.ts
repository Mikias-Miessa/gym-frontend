import { PUBLIC_BACKEND_URL } from '$env/static/public';

// Expose API base URL from env, fallback for local dev
export const API_BASE = (PUBLIC_BACKEND_URL || 'http://localhost:4000/api/').replace(/\/?$/, '/');
