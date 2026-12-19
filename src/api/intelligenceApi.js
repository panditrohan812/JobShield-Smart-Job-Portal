/**
 * API client for JobShield intelligence & security endpoints:
 * - Public Rule-Based Fraud Check: GET /api/fraud/check/:id
 * - Jobseeker Skill Gap Analyzer: GET /api/skill-gap/:jobId
 * - Jobseeker Consistency Checker: GET /api/consistency/:jobId
 * - Jobseeker Smart Job Matches (Skill + Classical NLP TF-IDF): GET /api/job-matches
 */

import { buildApiUrl } from './apiConfig';

async function requestIntelligenceJson(url, { signal } = {}) {
  let response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      credentials: 'include',
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new Error(err.message || 'Network error while connecting to JobShield analysis service.');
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
    throw new Error('Failed to parse server analysis response.');
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed with HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function checkJobFraudApi(jobId, { signal } = {}) {
  return requestIntelligenceJson(
    buildApiUrl(`/api/fraud/check/${encodeURIComponent(jobId)}`),
    {
      signal,
    }
  );
}

export async function analyzeSkillGapApi(jobId, { signal } = {}) {
  return requestIntelligenceJson(
    buildApiUrl(`/api/skill-gap/${encodeURIComponent(jobId)}`),
    {
      signal,
    }
  );
}

export async function checkJobConsistencyApi(jobId, { signal } = {}) {
  return requestIntelligenceJson(
    buildApiUrl(`/api/consistency/${encodeURIComponent(jobId)}`),
    {
      signal,
    }
  );
}

export async function fetchSmartJobMatchesApi({ signal } = {}) {
  return requestIntelligenceJson(buildApiUrl('/api/job-matches'), { signal });
}
