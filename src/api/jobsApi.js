import { normalizeJob, normalizeJobsList } from "../utils/normalizeJob.js";
import { buildApiUrl } from "./apiConfig.js";

const API_BASE_URL = buildApiUrl("/api/jobs");

/**
 * Shared JSON fetch helper for the JobShield backend Jobs API.
 * @param {string} url
 * @param {AbortSignal} [signal]
 * @returns {Promise<Object>}
 */
async function requestJobsJson(url, signal) {
  let response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      credentials: "include",
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") {
      throw err;
    }
    throw new Error(
      `Network connection failed while fetching jobs: ${err.message || "Unable to connect to JobShield backend API."}`,
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      throw new Error(
        `Job API responded with HTTP ${response.status} (${response.statusText || "Error fetching listings"})`,
      );
    }
    throw new Error(
      "Failed to parse API response JSON. The data returned may be malformed.",
    );
  }

  if (!response.ok) {
    throw new Error(
      payload?.message ||
        `Job API responded with HTTP ${response.status} (${response.statusText || "Error fetching listings"})`,
    );
  }

  return payload;
}

/**
 * Fetches all active job postings from the JobShield MongoDB backend API.
 * @param {Object} [options]
 * @param {AbortSignal} [options.signal] - Optional AbortSignal for request cancellation
 * @returns {Promise<{jobs: Array, totalJobs: number, hasNextPage: boolean, rawCount: number, page: number}>}
 */
export async function fetchJobsFromApi({ signal } = {}) {
  const payload = await requestJobsJson(API_BASE_URL, signal);

  if (!payload || !Array.isArray(payload.jobs)) {
    throw new Error(
      'Invalid API response format: expected a "jobs" array in the response payload.',
    );
  }

  const normalizedJobs = normalizeJobsList(payload.jobs);

  return {
    jobs: normalizedJobs,
    totalJobs:
      typeof payload.totalJobs === "number"
        ? payload.totalJobs
        : normalizedJobs.length,
    hasNextPage: false,
    rawCount: payload.jobs.length,
    page: 1,
  };
}

/**
 * Fetches a single active job posting by MongoDB ID.
 * @param {string} id
 * @param {Object} [options]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<Object>}
 */
export async function fetchJobByIdFromApi(id, { signal } = {}) {
  const payload = await requestJobsJson(
    `${API_BASE_URL}/${encodeURIComponent(id)}`,
    signal,
  );

  if (!payload || !payload.job) {
    throw new Error(
      'Invalid API response format: expected a "job" object in the response payload.',
    );
  }

  return normalizeJob(payload.job);
}
