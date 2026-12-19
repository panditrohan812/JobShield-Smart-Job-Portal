import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  ChevronLeft,
  ChevronRight,
  ArrowDownCircle,
  Sparkles,
  Search,
  RotateCcw,
  MapPin,
} from 'lucide-react';
import JobCard from './JobCard';
import { JobSkeletonGrid } from './JobSkeleton';
import EmptyState from '../common/EmptyState';
import Button from '../common/Button';
import {
  selectPaginatedJobs,
  selectJobsLoading,
  selectPagination,
  selectFilterMismatchHint,
  selectSearchQuery,
  selectFilters,
  selectUniqueLocations,
} from '../../features/jobs/jobsSelectors';
import {
  setCurrentPage,
  clearFilters,
  setTagFilter,
  setWorkModeFilter,
  setJobTypeFilter,
  setSearchQuery,
  setLocationFilter,
} from '../../features/jobs/jobsSlice';
import { fetchJobs } from '../../features/jobs/jobsThunks';

export default function JobList() {
  const dispatch = useDispatch();
  const loading = useSelector(selectJobsLoading);
  const { items, totalCount, totalPages, currentPage } = useSelector(selectPaginatedJobs);
  const pagination = useSelector(selectPagination);
  const mismatchHint = useSelector(selectFilterMismatchHint);
  const query = useSelector(selectSearchQuery);
  const filters = useSelector(selectFilters);
  const uniqueLocations = useSelector((state) => selectUniqueLocations(state, 5));
  const suggestedCity = uniqueLocations.find(
    (loc) => loc && loc.toLowerCase() !== 'remote'
  );

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      dispatch(setCurrentPage(newPage));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLoadMoreFromApi = () => {
    const nextPage = (pagination.apiPage || 1) + 1;
    dispatch(fetchJobs({ page: nextPage, append: true }));
  };

  const handleResolveMismatch = () => {
    if (!mismatchHint) return;
    if (mismatchHint.conflictingTag) {
      dispatch(setTagFilter('All'));
    }
    if (mismatchHint.conflictingWorkMode) {
      dispatch(setWorkModeFilter('All'));
    }
    if (mismatchHint.conflictingJobType) {
      dispatch(setJobTypeFilter('All'));
    }
  };

  if (loading && items.length === 0) {
    return <JobSkeletonGrid count={6} />;
  }

  // Smart Empty State with Conflict Resolution & One-Click Searches
  if (items.length === 0) {
    if (mismatchHint) {
      const conflictingName =
        (mismatchHint.conflictingTag && `#${mismatchHint.conflictingTag}`) ||
        (mismatchHint.conflictingWorkMode && `${mismatchHint.conflictingWorkMode} mode`) ||
        (mismatchHint.conflictingJobType && `${mismatchHint.conflictingJobType}`) ||
        'filter';

      const searchTerm = mismatchHint.query || mismatchHint.location || 'your query';

      return (
        <div className="bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800/80 rounded-2xl p-6 sm:p-8 text-center max-w-xl mx-auto shadow-soft space-y-4 animate-fade-in">
          <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mx-auto ring-8 ring-indigo-50/50 dark:ring-indigo-950/30">
            <Sparkles className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              No jobs match &quot;{searchTerm}&quot; with {conflictingName}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Good news! We found <span className="font-semibold text-indigo-600 dark:text-indigo-400">{mismatchHint.relaxedCount} live jobs</span> matching &quot;{searchTerm}&quot; when you clear the {conflictingName} restriction.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              variant="primary"
              size="md"
              icon={Sparkles}
              onClick={handleResolveMismatch}
              className="w-full sm:w-auto font-semibold"
            >
              Clear {conflictingName} & Show {mismatchHint.relaxedCount} Jobs
            </Button>
            <Button
              variant="outline"
              size="md"
              icon={RotateCcw}
              onClick={() => dispatch(clearFilters())}
              className="w-full sm:w-auto"
            >
              Clear All Filters
            </Button>
          </div>
        </div>
      );
    }

    // Default Empty State with One-Click Popular Jobs
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 text-center max-w-xl mx-auto shadow-soft space-y-5 animate-fade-in">
        <EmptyState
          title="No job listings found"
          description={
            query || filters.location
              ? `We couldn't find any jobs matching "${[query, filters.location].filter(Boolean).join(' in ')}". Try one of the popular live searches below or reset your filters.`
              : "We couldn't find any jobs with the selected filter combination. Try clearing your filters or exploring our top job categories."
          }
          actionText="Clear All Filters"
          onAction={() => dispatch(clearFilters())}
        />

        {/* Instant Popular Suggestions */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mb-2.5">
            Try these live searches:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                dispatch(clearFilters());
                dispatch(setSearchQuery('Engineer'));
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-200/60 dark:border-indigo-800/60 transition-colors flex items-center gap-1.5"
            >
              <Search className="w-3 h-3" />
              <span>Engineer</span>
            </button>
            {suggestedCity && (
              <button
                type="button"
                onClick={() => {
                  dispatch(clearFilters());
                  dispatch(setLocationFilter(suggestedCity));
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900 border border-rose-200/60 dark:border-rose-800/60 transition-colors flex items-center gap-1.5"
              >
                <MapPin className="w-3 h-3" />
                <span>{suggestedCity}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                dispatch(clearFilters());
                dispatch(setLocationFilter('Remote'));
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-100 dark:hover:bg-cyan-900 border border-cyan-200/60 dark:border-cyan-800/60 transition-colors flex items-center gap-1.5"
            >
              <MapPin className="w-3 h-3" />
              <span>Remote</span>
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch(clearFilters());
                dispatch(setSearchQuery('Developer'));
                dispatch(setLocationFilter('Remote'));
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 border border-purple-200/60 dark:border-purple-800/60 transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3 h-3" />
              <span>Developer in Remote</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Generate pagination page numbers
  const pageNumbers = [];
  const maxButtons = 5;
  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, startPage + maxButtons - 1);
  if (endPage - startPage + 1 < maxButtons) {
    startPage = Math.max(1, endPage - maxButtons + 1);
  }
  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="space-y-6">
      {/* Job Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {items.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>

      {/* Pagination & Load More Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Info */}
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{(currentPage - 1) * pagination.perPage + 1}</span> to{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {Math.min(currentPage * pagination.perPage, totalCount)}
          </span>{' '}
          of <span className="font-semibold text-slate-800 dark:text-slate-200">{totalCount}</span> filtered jobs
        </div>

        {/* Page navigation */}
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="xs"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          {startPage > 1 && (
            <>
              <button
                type="button"
                onClick={() => handlePageChange(1)}
                className="w-8 h-8 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                1
              </button>
              {startPage > 2 && <span className="text-xs text-slate-400 px-1">...</span>}
            </>
          )}

          {pageNumbers.map((page) => (
            <button
              key={`page-${page}`}
              type="button"
              onClick={() => handlePageChange(page)}
              className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                currentPage === page
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {page}
            </button>
          ))}

          {endPage < totalPages && (
            <>
              {endPage < totalPages - 1 && <span className="text-xs text-slate-400 px-1">...</span>}
              <button
                type="button"
                onClick={() => handlePageChange(totalPages)}
                className="w-8 h-8 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {totalPages}
              </button>
            </>
          )}

          <Button
            variant="outline"
            size="xs"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Load more from API button when available */}
        {pagination.hasNextPage && (
          <Button
            variant="secondary"
            size="xs"
            icon={ArrowDownCircle}
            isLoading={loading}
            onClick={handleLoadMoreFromApi}
            title="Load next page of job listings"
          >
            Fetch More From API
          </Button>
        )}
      </div>
    </div>
  );
}
