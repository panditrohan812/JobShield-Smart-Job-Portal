import { createSlice } from '@reduxjs/toolkit';
import { fetchJobs } from './jobsThunks';
import { fallbackJobs } from '../../data/fallbackJobs';

const initialFilters = {
  location: '',
  workMode: 'All', // 'All', 'Remote', 'On-site', 'Hybrid'
  jobType: 'All',  // 'All', 'Full-time', 'Part-time', 'Contract', 'Internship'
  tag: 'All',      // 'All' or specific tag
};

const initialState = {
  jobs: [],
  loading: false,
  error: null,
  searchQuery: '',
  filters: { ...initialFilters },
  sortBy: 'latest', // 'latest', 'title-asc', 'title-desc', 'company-asc'
  pagination: {
    currentPage: 1,
    hasNextPage: false,
    perPage: 12,
    apiPage: 1,
  },
  lastFetchedAt: null,
  isFallbackActive: false,
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
      state.pagination.currentPage = 1;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.currentPage = 1;
    },
    setWorkModeFilter: (state, action) => {
      state.filters.workMode = action.payload;
      state.pagination.currentPage = 1;
    },
    setJobTypeFilter: (state, action) => {
      state.filters.jobType = action.payload;
      state.pagination.currentPage = 1;
    },
    setTagFilter: (state, action) => {
      state.filters.tag = action.payload;
      state.pagination.currentPage = 1;
    },
    setLocationFilter: (state, action) => {
      state.filters.location = action.payload;
      state.pagination.currentPage = 1;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    clearFilters: (state) => {
      state.searchQuery = '';
      state.filters = { ...initialFilters };
      state.sortBy = 'latest';
      state.pagination.currentPage = 1;
    },
    setCurrentPage: (state, action) => {
      state.pagination.currentPage = action.payload;
    },
    enableFallbackData: (state) => {
      state.isFallbackActive = true;
      state.jobs = fallbackJobs;
      state.loading = false;
      state.error = null;
      state.pagination.hasNextPage = false;
    },
    disableFallbackData: (state) => {
      state.isFallbackActive = false;
      state.jobs = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state, action) => {
        // If append is true (e.g. loading next API page), keep existing data while loading
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        const { jobs, hasNextPage, page, append } = action.payload;
        state.loading = false;
        state.error = null;
        state.isFallbackActive = false;
        state.lastFetchedAt = Date.now();
        state.pagination.hasNextPage = hasNextPage;
        state.pagination.apiPage = page;

        if (append) {
          // Deduplicate incoming jobs by ID
          const existingIds = new Set(state.jobs.map((j) => j.id));
          const newUniqueJobs = jobs.filter((j) => !existingIds.has(j.id));
          state.jobs = [...state.jobs, ...newUniqueJobs];
        } else {
          state.jobs = jobs;
        }
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false;
        // Do not overwrite existing jobs if user already had them
        if (action.payload !== 'Request was cancelled' && action.payload !== 'A fetch is already in progress') {
          state.error = action.payload || 'An unexpected error occurred while fetching job listings.';
        }
      });
  },
});

export const {
  setSearchQuery,
  setFilters,
  setWorkModeFilter,
  setJobTypeFilter,
  setTagFilter,
  setLocationFilter,
  setSortBy,
  clearFilters,
  setCurrentPage,
  enableFallbackData,
  disableFallbackData,
} = jobsSlice.actions;

export default jobsSlice.reducer;
