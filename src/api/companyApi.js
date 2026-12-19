import { buildApiUrl } from './apiConfig';

const COMPANIES_BASE_URL = buildApiUrl('/api/companies');

async function requestCompanyJson(url, options = {}) {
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
    throw new Error(err.message || 'Network error while connecting to company verification service.');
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
    throw new Error('Failed to parse company service response.');
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed with HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function registerCompanyApi({
  companyName,
  website = '',
  industry,
  description,
  location,
}) {
  return requestCompanyJson(COMPANIES_BASE_URL, {
    method: 'POST',
    body: { companyName, website, industry, description, location },
  });
}

export async function fetchMyCompaniesApi({ signal } = {}) {
  return requestCompanyJson(`${COMPANIES_BASE_URL}/my-companies`, {
    method: 'GET',
    signal,
  });
}

export async function fetchAllCompaniesAdminApi({ signal } = {}) {
  return requestCompanyJson(`${COMPANIES_BASE_URL}/admin/all`, {
    method: 'GET',
    signal,
  });
}

export async function verifyCompanyAdminApi(
  companyId,
  { verificationStatus, verificationNote = '' }
) {
  return requestCompanyJson(
    `${COMPANIES_BASE_URL}/admin/verify/${encodeURIComponent(companyId)}`,
    {
      method: 'PUT',
      body: { verificationStatus, verificationNote },
    }
  );
}
