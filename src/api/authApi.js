import { buildApiUrl } from './apiConfig';

const AUTH_BASE_URL = buildApiUrl('/api/auth');
const USERS_BASE_URL = buildApiUrl('/api/users');

/**
 * Shared JSON request helper for cookie-based JobShield authentication endpoints.
 * Always includes credentials so HttpOnly JWT cookies are sent and received.
 */
async function requestAuthJson(url, options = {}) {
  const { method = 'GET', body, signal } = options;

  const headers = {
    Accept: 'application/json',
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new Error(err.message || 'Network error while connecting to authentication service.');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      const error = new Error(`Request failed with HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    throw new Error('Failed to parse authentication server response.');
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed with HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

/**
 * Register a new jobseeker account (role is enforced server-side).
 */
export async function registerUserApi({ name, email, password }) {
  return requestAuthJson(`${AUTH_BASE_URL}/register`, {
    method: 'POST',
    body: { name, email, password },
  });
}

/**
 * Register a new employer account (employer role is enforced server-side).
 */
export async function registerEmployerApi({ name, email, password }) {
  return requestAuthJson(`${AUTH_BASE_URL}/register-employer`, {
    method: 'POST',
    body: { name, email, password },
  });
}

/**
 * Sign in with email and password; backend sets HttpOnly JWT cookie.
 */
export async function loginUserApi({ email, password }) {
  return requestAuthJson(`${AUTH_BASE_URL}/login`, {
    method: 'POST',
    body: { email, password },
  });
}

/**
 * Sign out current user; backend clears HttpOnly JWT cookie.
 */
export async function logoutUserApi() {
  return requestAuthJson(`${AUTH_BASE_URL}/logout`, {
    method: 'POST',
  });
}

/**
 * Fetch current authenticated user profile from MongoDB via HttpOnly cookie.
 */
export async function fetchCurrentUserApi({ signal } = {}) {
  return requestAuthJson(`${USERS_BASE_URL}/profile`, {
    method: 'GET',
    signal,
  });
}
