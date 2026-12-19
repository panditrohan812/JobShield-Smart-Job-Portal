import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  checkJobFraudApi,
  analyzeSkillGapApi,
  checkJobConsistencyApi,
  fetchSmartJobMatchesApi,
} from '../../api/intelligenceApi';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  clearAuthSession,
  updateUserProfileThunk,
  updateUserPreferencesThunk,
} from '../auth/authSlice';

const createEmptyJobEntry = () => ({
  fraud: { data: null, loading: false, error: null },
  skillGap: { data: null, loading: false, error: null },
  consistency: { data: null, loading: false, error: null },
});

const initialSmartMatches = {
  items: [],
  totalJobs: 0,
  methodology: '',
  loading: false,
  error: null,
  loadedForUserId: null,
};

const initialState = {
  smartMatches: { ...initialSmartMatches },
  jobAnalysis: {},
};

function clearUserSpecificIntelligence(state) {
  state.smartMatches = { ...initialSmartMatches };
  for (const jobId of Object.keys(state.jobAnalysis)) {
    state.jobAnalysis[jobId].skillGap = { data: null, loading: false, error: null };
    state.jobAnalysis[jobId].consistency = { data: null, loading: false, error: null };
  }
}

export const fetchSmartJobMatches = createAsyncThunk(
  'intelligence/fetchSmartJobMatches',
  async (_arg = {}, { rejectWithValue, signal, getState }) => {
    try {
      const data = await fetchSmartJobMatchesApi({ signal });
      const userId = getState().auth.user?.id || null;
      return {
        items: Array.isArray(data.matches) ? data.matches : [],
        totalJobs: typeof data.totalJobs === 'number' ? data.totalJobs : 0,
        methodology: data.methodology || '',
        userId,
      };
    } catch (err) {
      if (err.name === 'AbortError') {
        return rejectWithValue('Request was cancelled');
      }
      return rejectWithValue(err.message || 'Failed to load job matches.');
    }
  },
  {
    condition: (_arg, { getState }) => {
      const { auth, intelligence } = getState();
      return (
        auth.isAuthenticated &&
        auth.user?.role === 'jobseeker' &&
        !intelligence.smartMatches.loading
      );
    },
  }
);

export const fetchJobFraudCheck = createAsyncThunk(
  'intelligence/fetchJobFraudCheck',
  async (jobId, { rejectWithValue, signal }) => {
    try {
      const data = await checkJobFraudApi(jobId, { signal });
      return { jobId: String(jobId), data };
    } catch (err) {
      if (err.name === 'AbortError') {
        return rejectWithValue('Request was cancelled');
      }
      return rejectWithValue(err.message || 'Failed to run fraud risk check.');
    }
  }
);

export const fetchJobSkillGap = createAsyncThunk(
  'intelligence/fetchJobSkillGap',
  async (jobId, { rejectWithValue, signal }) => {
    try {
      const data = await analyzeSkillGapApi(jobId, { signal });
      return { jobId: String(jobId), data };
    } catch (err) {
      if (err.name === 'AbortError') {
        return rejectWithValue('Request was cancelled');
      }
      return rejectWithValue(err.message || 'Failed to analyze skill gap.');
    }
  },
  {
    condition: (_jobId, { getState }) => {
      const { auth } = getState();
      return auth.isAuthenticated && auth.user?.role === 'jobseeker';
    },
  }
);

export const fetchJobConsistency = createAsyncThunk(
  'intelligence/fetchJobConsistency',
  async (jobId, { rejectWithValue, signal }) => {
    try {
      const data = await checkJobConsistencyApi(jobId, { signal });
      return { jobId: String(jobId), data };
    } catch (err) {
      if (err.name === 'AbortError') {
        return rejectWithValue('Request was cancelled');
      }
      return rejectWithValue(err.message || 'Failed to check preference consistency.');
    }
  },
  {
    condition: (_jobId, { getState }) => {
      const { auth } = getState();
      return auth.isAuthenticated && auth.user?.role === 'jobseeker';
    },
  }
);

function ensureEntry(state, jobId) {
  const key = String(jobId);
  if (!state.jobAnalysis[key]) {
    state.jobAnalysis[key] = createEmptyJobEntry();
  }
  return state.jobAnalysis[key];
}

const intelligenceSlice = createSlice({
  name: 'intelligence',
  initialState,
  reducers: {
    clearIntelligenceState: () => ({
      smartMatches: { ...initialSmartMatches },
      jobAnalysis: {},
    }),
  },
  extraReducers: (builder) => {
    builder
      // Smart Job Matches
      .addCase(fetchSmartJobMatches.pending, (state) => {
        state.smartMatches.loading = true;
        state.smartMatches.error = null;
      })
      .addCase(fetchSmartJobMatches.fulfilled, (state, action) => {
        state.smartMatches.loading = false;
        state.smartMatches.error = null;
        state.smartMatches.items = action.payload.items;
        state.smartMatches.totalJobs = action.payload.totalJobs;
        state.smartMatches.methodology = action.payload.methodology;
        state.smartMatches.loadedForUserId = action.payload.userId;
      })
      .addCase(fetchSmartJobMatches.rejected, (state, action) => {
        state.smartMatches.loading = false;
        if (action.payload !== 'Request was cancelled') {
          state.smartMatches.error = action.payload || 'Failed to load job matches.';
        }
      })

      // Fraud Check (public per job)
      .addCase(fetchJobFraudCheck.pending, (state, action) => {
        const entry = ensureEntry(state, action.meta.arg);
        entry.fraud.loading = true;
        entry.fraud.error = null;
      })
      .addCase(fetchJobFraudCheck.fulfilled, (state, action) => {
        const entry = ensureEntry(state, action.payload.jobId);
        entry.fraud.loading = false;
        entry.fraud.error = null;
        entry.fraud.data = action.payload.data;
      })
      .addCase(fetchJobFraudCheck.rejected, (state, action) => {
        const entry = ensureEntry(state, action.meta.arg);
        entry.fraud.loading = false;
        if (action.payload !== 'Request was cancelled') {
          entry.fraud.error = action.payload || 'Failed to run fraud check.';
        }
      })

      // Skill Gap (jobseeker only)
      .addCase(fetchJobSkillGap.pending, (state, action) => {
        const entry = ensureEntry(state, action.meta.arg);
        entry.skillGap.loading = true;
        entry.skillGap.error = null;
      })
      .addCase(fetchJobSkillGap.fulfilled, (state, action) => {
        const entry = ensureEntry(state, action.payload.jobId);
        entry.skillGap.loading = false;
        entry.skillGap.error = null;
        entry.skillGap.data = action.payload.data;
      })
      .addCase(fetchJobSkillGap.rejected, (state, action) => {
        const entry = ensureEntry(state, action.meta.arg);
        entry.skillGap.loading = false;
        if (action.payload !== 'Request was cancelled') {
          entry.skillGap.error = action.payload || 'Failed to analyze skill gap.';
        }
      })

      // Consistency Check (jobseeker only)
      .addCase(fetchJobConsistency.pending, (state, action) => {
        const entry = ensureEntry(state, action.meta.arg);
        entry.consistency.loading = true;
        entry.consistency.error = null;
      })
      .addCase(fetchJobConsistency.fulfilled, (state, action) => {
        const entry = ensureEntry(state, action.payload.jobId);
        entry.consistency.loading = false;
        entry.consistency.error = null;
        entry.consistency.data = action.payload.data;
      })
      .addCase(fetchJobConsistency.rejected, (state, action) => {
        const entry = ensureEntry(state, action.meta.arg);
        entry.consistency.loading = false;
        if (action.payload !== 'Request was cancelled') {
          entry.consistency.error = action.payload || 'Failed to check consistency.';
        }
      })

      // Clear stale jobseeker intelligence data on auth changes or profile/preference updates
      .addCase(logoutUser.fulfilled, (state) => {
        clearUserSpecificIntelligence(state);
      })
      .addCase(logoutUser.rejected, (state) => {
        clearUserSpecificIntelligence(state);
      })
      .addCase(clearAuthSession, (state) => {
        clearUserSpecificIntelligence(state);
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        const nextUser = action.payload;
        if (
          !nextUser ||
          nextUser.role !== 'jobseeker' ||
          nextUser.id !== state.smartMatches.loadedForUserId
        ) {
          clearUserSpecificIntelligence(state);
        }
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        const nextUser = action.payload;
        if (
          !nextUser ||
          nextUser.role !== 'jobseeker' ||
          nextUser.id !== state.smartMatches.loadedForUserId
        ) {
          clearUserSpecificIntelligence(state);
        }
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        if (!action.payload?.aborted) {
          clearUserSpecificIntelligence(state);
        }
      })
      .addCase(updateUserProfileThunk.fulfilled, (state) => {
        clearUserSpecificIntelligence(state);
      })
      .addCase(updateUserPreferencesThunk.fulfilled, (state) => {
        clearUserSpecificIntelligence(state);
      });
  },
});

export const { clearIntelligenceState } = intelligenceSlice.actions;

export const selectSmartMatches = (state) => state.intelligence.smartMatches;
export const selectJobFraudState = (state, jobId) =>
  state.intelligence.jobAnalysis[String(jobId)]?.fraud || {
    data: null,
    loading: false,
    error: null,
  };
export const selectJobSkillGapState = (state, jobId) =>
  state.intelligence.jobAnalysis[String(jobId)]?.skillGap || {
    data: null,
    loading: false,
    error: null,
  };
export const selectJobConsistencyState = (state, jobId) =>
  state.intelligence.jobAnalysis[String(jobId)]?.consistency || {
    data: null,
    loading: false,
    error: null,
  };

export default intelligenceSlice.reducer;
