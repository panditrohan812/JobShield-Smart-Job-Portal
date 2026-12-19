import { createAsyncThunk } from '@reduxjs/toolkit';
import { fetchJobsFromApi } from '../../api/jobsApi';

/**
 * Async thunk to fetch active job listings from the JobShield backend API.
 * Supports loading states and concurrent request protection.
 */
export const fetchJobs = createAsyncThunk(
  'jobs/fetchJobs',
  async (_arg = {}, { rejectWithValue, signal }) => {
    try {
      const result = await fetchJobsFromApi({ signal });
      return {
        ...result,
        page: 1,
        append: false,
      };
    } catch (err) {
      if (err.name === 'AbortError') {
        return rejectWithValue('Request was cancelled');
      }
      return rejectWithValue(err.message || 'Failed to fetch job listings from backend API.');
    }
  },
  {
    condition: (_arg, { getState }) => !getState().jobs.loading,
  }
);
