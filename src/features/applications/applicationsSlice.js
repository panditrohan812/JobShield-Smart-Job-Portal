import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  applyForJobApi,
  fetchMyApplicationsApi,
  cancelApplicationApi,
} from '../../api/applicationsApi';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  clearAuthSession,
} from '../auth/authSlice';

/**
 * Normalizes a MongoDB Application document into consistent frontend shape.
 */
function normalizeApplication(rawApp, fallbackJob = null) {
  if (!rawApp || typeof rawApp !== 'object') return null;

  const populatedJob =
    rawApp.job && typeof rawApp.job === 'object' ? rawApp.job : null;

  const jobId = populatedJob?._id
    ? String(populatedJob._id)
    : rawApp.job
      ? String(rawApp.job)
      : fallbackJob?.id
        ? String(fallbackJob.id)
        : '';

  return {
    id: String(rawApp._id || rawApp.id || ''),
    jobId,
    jobTitle: populatedJob?.title || fallbackJob?.title || 'Job no longer available',
    company:
      populatedJob?.companyName ||
      fallbackJob?.company ||
      'Unknown Company',
    location:
      populatedJob?.location ||
      fallbackJob?.location ||
      'Location not specified',
    salary: populatedJob?.salary || fallbackJob?.salary || 'Not disclosed',
    workMode: populatedJob?.workMode || fallbackJob?.workMode || '',
    coverLetter: rawApp.coverLetter || '',
    resume: rawApp.resume || '',
    status: rawApp.status || 'pending',
    appliedAt: rawApp.createdAt || new Date().toISOString(),
    updatedAt: rawApp.updatedAt || rawApp.createdAt || '',
  };
}

function resetApplicationsState(state) {
  state.items = [];
  state.loading = false;
  state.submitting = false;
  state.cancellingId = null;
  state.error = null;
  state.loadedForUserId = null;
}

export const fetchMyApplications = createAsyncThunk(
  'applications/fetchMyApplications',
  async (_arg = {}, { rejectWithValue, signal, getState }) => {
    try {
      const data = await fetchMyApplicationsApi({ signal });
      const rawList = Array.isArray(data.applications) ? data.applications : [];
      const userId = getState().auth.user?.id || null;
      return {
        items: rawList.map((app) => normalizeApplication(app)).filter(Boolean),
        userId,
      };
    } catch (err) {
      if (err.name === 'AbortError') {
        return rejectWithValue('Request was cancelled');
      }
      return rejectWithValue(err.message || 'Failed to load your applications.');
    }
  },
  {
    condition: (_arg, { getState }) => {
      const { auth, applications } = getState();
      return (
        auth.isAuthenticated &&
        auth.user?.role === 'jobseeker' &&
        !applications.loading
      );
    },
  }
);

export const applyForJobThunk = createAsyncThunk(
  'applications/applyForJob',
  async ({ job, coverLetter = '', resume = '' }, { rejectWithValue, getState }) => {
    try {
      const data = await applyForJobApi(job.id, { coverLetter, resume });
      const userId = getState().auth.user?.id || null;
      return {
        item: normalizeApplication(data.application, job),
        userId,
      };
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to submit application.');
    }
  }
);

export const cancelApplicationThunk = createAsyncThunk(
  'applications/cancelApplication',
  async (applicationId, { rejectWithValue }) => {
    try {
      const data = await cancelApplicationApi(applicationId);
      return data.application;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to cancel application.');
    }
  }
);

const initialState = {
  items: [],
  loading: false,
  submitting: false,
  cancellingId: null,
  error: null,
  loadedForUserId: null,
};

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    clearApplications: (state) => {
      resetApplicationsState(state);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch my applications
      .addCase(fetchMyApplications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.items = action.payload.items;
        state.loadedForUserId = action.payload.userId;
      })
      .addCase(fetchMyApplications.rejected, (state, action) => {
        state.loading = false;
        if (action.payload !== 'Request was cancelled') {
          state.error = action.payload || 'Failed to load applications.';
        }
      })

      // Apply for job
      .addCase(applyForJobThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(applyForJobThunk.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;
        const { item, userId } = action.payload;
        if (userId) {
          state.loadedForUserId = userId;
        }
        if (item) {
          const existingIndex = state.items.findIndex(
            (existing) =>
              existing.id === item.id ||
              (item.jobId && String(existing.jobId) === String(item.jobId))
          );
          if (existingIndex >= 0) {
            state.items[existingIndex] = item;
          } else {
            state.items.unshift(item);
          }
        }
      })
      .addCase(applyForJobThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || 'Failed to submit application.';
      })

      // Cancel pending application
      .addCase(cancelApplicationThunk.pending, (state, action) => {
        state.cancellingId = action.meta.arg;
        state.error = null;
      })
      .addCase(cancelApplicationThunk.fulfilled, (state, action) => {
        state.cancellingId = null;
        const updated = action.payload;
        const updatedId = String(updated?._id || updated?.id || '');
        const existing = state.items.find((item) => item.id === updatedId);
        if (existing && updated) {
          existing.status = updated.status || 'cancelled';
          existing.updatedAt = updated.updatedAt || new Date().toISOString();
        }
      })
      .addCase(cancelApplicationThunk.rejected, (state, action) => {
        state.cancellingId = null;
        state.error = action.payload || 'Failed to cancel application.';
      })

      // Clear application data on logout or user/session change
      .addCase(logoutUser.fulfilled, (state) => {
        resetApplicationsState(state);
      })
      .addCase(logoutUser.rejected, (state) => {
        resetApplicationsState(state);
      })
      .addCase(clearAuthSession, (state) => {
        resetApplicationsState(state);
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        const nextUser = action.payload;
        if (!nextUser || nextUser.role !== 'jobseeker' || nextUser.id !== state.loadedForUserId) {
          resetApplicationsState(state);
        }
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        const nextUser = action.payload;
        if (!nextUser || nextUser.role !== 'jobseeker' || nextUser.id !== state.loadedForUserId) {
          resetApplicationsState(state);
        }
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        if (!action.payload?.aborted) {
          resetApplicationsState(state);
        }
      });
  },
});

export const { clearApplications } = applicationsSlice.actions;

export const selectAllApplications = (state) => state.applications.items;
export const selectIsJobApplied = (state, jobId) =>
  Boolean(jobId) &&
  state.applications.items.some((item) => String(item.jobId) === String(jobId));
export const selectApplicationByJobId = (state, jobId) =>
  jobId
    ? state.applications.items.find((item) => String(item.jobId) === String(jobId))
    : undefined;
export const selectApplicationsLoading = (state) => state.applications.loading;
export const selectApplicationsSubmitting = (state) => state.applications.submitting;
export const selectCancellingId = (state) => state.applications.cancellingId;
export const selectApplicationsError = (state) => state.applications.error;
export const selectApplicationsLoadedForUserId = (state) =>
  state.applications.loadedForUserId;

export default applicationsSlice.reducer;
