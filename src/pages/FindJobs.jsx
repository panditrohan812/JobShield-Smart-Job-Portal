import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw, Database } from 'lucide-react';
import JobSearchBar from '../components/jobs/JobSearchBar';
import JobFilters from '../components/jobs/JobFilters';
import JobList from '../components/jobs/JobList';
import ErrorState from '../components/common/ErrorState';
import Button from '../components/common/Button';
import {
  selectAllJobs,
  selectFilteredJobs,
  selectJobsLoading,
  selectJobsError,
  selectIsFallbackActive,
} from '../features/jobs/jobsSelectors';
import { fetchJobs } from '../features/jobs/jobsThunks';
import { enableFallbackData } from '../features/jobs/jobsSlice';

export default function FindJobs() {
  const dispatch = useDispatch();
  const jobs = useSelector(selectAllJobs);
  const filteredJobs = useSelector(selectFilteredJobs);
  const loading = useSelector(selectJobsLoading);
  const error = useSelector(selectJobsError);
  const isFallback = useSelector(selectIsFallbackActive);

  const handleRetry = () => {
    dispatch(fetchJobs({ page: 1, append: false }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Find Jobs
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse through real-time tech opportunities, filter by workplace mode, and track applications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isFallback && (
            <span className="text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-800">
              Offline Demo Mode
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            icon={RefreshCw}
            isLoading={loading}
            onClick={handleRetry}
            title="Reload latest listings from JobShield API"
          >
            Refresh Feed
          </Button>
        </div>
      </div>

      {/* Main Search Bar */}
      <JobSearchBar showLocation={true} />

      {/* Filter Control Box */}
      <JobFilters totalMatches={filteredJobs.length} />

      {/* Error state if fetch failed and no jobs in store */}
      {error && jobs.length === 0 ? (
        <ErrorState
          title="Could Not Connect to JobShield API"
          message={error}
          onRetry={handleRetry}
          isRetrying={loading}
          onEnableDemoData={() => dispatch(enableFallbackData())}
        />
      ) : (
        /* Job Results List with Skeletons and Pagination */
        <JobList />
      )}
    </div>
  );
}
