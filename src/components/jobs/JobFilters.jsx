import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  RotateCcw,
  SlidersHorizontal,
  Wifi,
  Briefcase,
  Tag,
  ArrowUpDown,
  X,
  CheckCircle2,
} from 'lucide-react';
import {
  setWorkModeFilter,
  setJobTypeFilter,
  setTagFilter,
  setLocationFilter,
  setSearchQuery,
  setSortBy,
  clearFilters,
} from '../../features/jobs/jobsSlice';
import {
  selectFilters,
  selectSearchQuery,
  selectSortBy,
  selectWorkModeCounts,
  selectJobTypeCounts,
  selectTagCounts,
  selectAllJobs,
} from '../../features/jobs/jobsSelectors';
import Button from '../common/Button';

export default function JobFilters({ totalMatches = 0, isCompact = false }) {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const query = useSelector(selectSearchQuery);
  const sortBy = useSelector(selectSortBy);
  const allJobs = useSelector(selectAllJobs);
  const workModeCounts = useSelector(selectWorkModeCounts);
  const jobTypeCounts = useSelector(selectJobTypeCounts);
  const tagCountsList = useSelector((state) => selectTagCounts(state, 25));

  const hasActiveFilters =
    Boolean(query) ||
    Boolean(filters.location) ||
    filters.workMode !== 'All' ||
    filters.jobType !== 'All' ||
    filters.tag !== 'All';

  const workModes = ['All', 'Remote', 'On-site', 'Hybrid'];
  const jobTypes = ['All', 'Full-time', 'Part-time', 'Contract', 'Internship'];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-soft space-y-4">
      {/* Top Header: Title, Active Match Count & Reset button */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            Filter Jobs
          </h4>
          <span className="text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-200/60 dark:border-indigo-800/60">
            {totalMatches} matching
          </span>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="xs"
            icon={RotateCcw}
            onClick={() => dispatch(clearFilters())}
            className="text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 font-medium"
          >
            Reset Filters
          </Button>
        )}
      </div>

      {/* Filter Sections */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Work Mode (Remote / On-site / Hybrid) */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-slate-400" />
              Workplace Mode
            </span>
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {workModes.map((mode) => {
              const count = workModeCounts[mode] ?? 0;
              const isSelected = filters.workMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => dispatch(setWorkModeFilter(mode))}
                  className={`text-xs py-1.5 px-2 rounded-lg font-medium transition-colors text-center border flex items-center justify-between ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="truncate">{mode}</span>
                  <span
                    className={`text-[10px] ml-1 px-1.5 py-0.2 rounded-full font-semibold ${
                      isSelected
                        ? 'bg-indigo-700/90 text-indigo-100'
                        : 'bg-slate-200/70 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Employment Type */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            Employment Type
          </label>
          <select
            value={filters.jobType}
            onChange={(e) => dispatch(setJobTypeFilter(e.target.value))}
            className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            {jobTypes.map((type) => {
              const count = jobTypeCounts[type] ?? 0;
              const label =
                type === 'All'
                  ? `All Employment Types (${count})`
                  : `${type} (${count})`;
              return (
                <option key={type} value={type}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        {/* 3. Skill / Tech Tag */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-slate-400" />
            Tech Tag / Skill
          </label>
          <select
            value={filters.tag}
            onChange={(e) => dispatch(setTagFilter(e.target.value))}
            className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            <option value="All">All Tech Tags ({allJobs.length})</option>
            {tagCountsList.map(({ tag, count }) => (
              <option key={tag} value={tag}>
                {tag} ({count} jobs)
              </option>
            ))}
          </select>
        </div>

        {/* 4. Sorting */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            Sort By
          </label>
          <select
            value={sortBy}
            onChange={(e) => dispatch(setSortBy(e.target.value))}
            className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            <option value="latest">Latest Posted (Newest First)</option>
            <option value="title-asc">Job Title (A to Z)</option>
            <option value="title-desc">Job Title (Z to A)</option>
            <option value="company-asc">Company Name (A to Z)</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips Ribbon */}
      {hasActiveFilters && (
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-400 mr-1">
            Active Filters:
          </span>

          {/* Search Query Chip */}
          {query && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-800">
              <span>Title: &quot;{query}&quot;</span>
              <button
                type="button"
                onClick={() => dispatch(setSearchQuery(''))}
                className="hover:text-rose-600 dark:hover:text-rose-400 ml-0.5"
                title="Remove keyword filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {/* Location Chip */}
          {filters.location && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-800">
              <span>📍 {filters.location}</span>
              <button
                type="button"
                onClick={() => dispatch(setLocationFilter(''))}
                className="hover:text-rose-800 dark:hover:text-rose-400 ml-0.5"
                title="Remove location filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {/* Work Mode Chip */}
          {filters.workMode !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-950/80 dark:text-cyan-300 dark:border-cyan-800">
              <span>Mode: {filters.workMode}</span>
              <button
                type="button"
                onClick={() => dispatch(setWorkModeFilter('All'))}
                className="hover:text-rose-600 dark:hover:text-rose-400 ml-0.5"
                title="Remove work mode filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {/* Employment Type Chip */}
          {filters.jobType !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800">
              <span>Type: {filters.jobType}</span>
              <button
                type="button"
                onClick={() => dispatch(setJobTypeFilter('All'))}
                className="hover:text-rose-600 dark:hover:text-rose-400 ml-0.5"
                title="Remove employment type filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {/* Tag Chip */}
          {filters.tag !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800">
              <span>#{filters.tag}</span>
              <button
                type="button"
                onClick={() => dispatch(setTagFilter('All'))}
                className="hover:text-rose-600 dark:hover:text-rose-400 ml-0.5"
                title="Remove tag filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={() => dispatch(clearFilters())}
            className="text-[11px] text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 underline ml-auto"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Quick Popular Tag Pills Row */}
      {tagCountsList.length > 0 && (
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-medium text-slate-400 shrink-0">Popular:</span>
          {tagCountsList.slice(0, 10).map(({ tag, count }) => (
            <button
              key={`popular-${tag}`}
              type="button"
              onClick={() => dispatch(setTagFilter(filters.tag === tag ? 'All' : tag))}
              className={`shrink-0 px-2 py-0.5 rounded-md text-[11px] transition-colors border flex items-center gap-1 ${
                filters.tag === tag
                  ? 'bg-indigo-100 text-indigo-700 border-indigo-300 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800 font-semibold shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <span>#{tag}</span>
              <span className="text-[10px] opacity-75">({count})</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
