import { createSlice } from '@reduxjs/toolkit';
import { loadFromLocalStorage, saveToLocalStorage, STORAGE_KEYS } from '../../utils/localStorage';

// Load saved IDs and cached job objects so jobs remain browsable even across restarts
const initialSavedData = loadFromLocalStorage(STORAGE_KEYS.SAVED_JOBS, {
  ids: [],
  cachedJobs: {},
});

const initialState = {
  savedIds: Array.isArray(initialSavedData.ids) ? initialSavedData.ids : [],
  cachedJobs: initialSavedData.cachedJobs || {},
};

const savedJobsSlice = createSlice({
  name: 'savedJobs',
  initialState,
  reducers: {
    toggleSaveJob: (state, action) => {
      const job = action.payload; // Pass whole job or { id }
      const jobId = String(job.id);
      const index = state.savedIds.indexOf(jobId);

      if (index >= 0) {
        state.savedIds.splice(index, 1);
        delete state.cachedJobs[jobId];
      } else {
        state.savedIds.unshift(jobId);
        // Cache full normalized job snapshot
        state.cachedJobs[jobId] = { ...job };
      }

      saveToLocalStorage(STORAGE_KEYS.SAVED_JOBS, {
        ids: state.savedIds,
        cachedJobs: state.cachedJobs,
      });
    },
    removeSavedJob: (state, action) => {
      const jobId = String(action.payload);
      state.savedIds = state.savedIds.filter((id) => id !== jobId);
      delete state.cachedJobs[jobId];

      saveToLocalStorage(STORAGE_KEYS.SAVED_JOBS, {
        ids: state.savedIds,
        cachedJobs: state.cachedJobs,
      });
    },
    clearAllSaved: (state) => {
      state.savedIds = [];
      state.cachedJobs = {};
      saveToLocalStorage(STORAGE_KEYS.SAVED_JOBS, { ids: [], cachedJobs: {} });
    },
  },
});

export const { toggleSaveJob, removeSavedJob, clearAllSaved } = savedJobsSlice.actions;

export const selectSavedJobIds = (state) => state.savedJobs.savedIds;
export const selectIsJobSaved = (state, jobId) => state.savedJobs.savedIds.includes(String(jobId));

/**
 * Returns saved jobs resolved against live jobs state or fallback cached snapshot.
 */
export const selectSavedJobs = (state) => {
  const { savedIds, cachedJobs } = state.savedJobs;
  const liveJobs = state.jobs.jobs || [];
  const liveJobsMap = new Map(liveJobs.map((j) => [String(j.id), j]));

  return savedIds
    .map((id) => liveJobsMap.get(id) || cachedJobs[id])
    .filter(Boolean);
};

export default savedJobsSlice.reducer;
