/**
 * Safe LocalStorage helpers with try/catch and fallback defaults.
 */

const STORAGE_KEYS = {
  SAVED_JOBS: 'jobfinder_saved_jobs_v1',
  APPLICATIONS: 'jobfinder_applications_v1',
  PROFILE: 'jobfinder_user_profile_v1',
  SETTINGS: 'jobfinder_settings_v1',
};

export function loadFromLocalStorage(key, fallbackValue) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallbackValue;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Error reading localStorage key "${key}":`, err);
    return fallbackValue;
  }
}

export function saveToLocalStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Error writing localStorage key "${key}":`, err);
  }
}

export function removeFromLocalStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`Error removing localStorage key "${key}":`, err);
  }
}

export { STORAGE_KEYS };
