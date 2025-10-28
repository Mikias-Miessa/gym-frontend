import { PUBLIC_BACKEND_URL } from '$env/static/public';
import { env as publicEnv } from '$env/dynamic/public';

// Expose API base URL from env, fallback for local dev
export const API_BASE = (PUBLIC_BACKEND_URL || 'http://localhost:4000/api/').replace(/\/?$/, '/');
export const API_TIMEOUT_MS = Number(publicEnv.PUBLIC_API_TIMEOUT_MS || 15000);
