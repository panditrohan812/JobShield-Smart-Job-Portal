const PRODUCTION_API_URL = 'https://jobshield-smart-job-portal.onrender.com';

const configuredApiUrl = (import.meta.env.VITE_API_URL || '').trim();

const API_BASE_ORIGIN = (
  configuredApiUrl || (import.meta.env.PROD ? PRODUCTION_API_URL : '')
).replace(/\/+$/, '');

/**
 * Resolves a backend API path.
 * - Uses VITE_API_URL when explicitly set.
 * - In local development (VITE_API_URL unset), returns a relative `/api/...` path for the Vite proxy.
 * - In production builds (VITE_API_URL unset), defaults to the Render backend URL.
 *
 * @param {string} path
 * @returns {string}
 */
export function buildApiUrl(path = '') {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_ORIGIN}${normalizedPath}`;
}
