import React, { useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, X, ArrowRight, Sparkles } from 'lucide-react';
import {
  setSearchQuery,
  setLocationFilter,
  setTagFilter,
  setWorkModeFilter,
  clearFilters,
} from '../../features/jobs/jobsSlice';
import {
  selectAllJobs,
  selectSearchQuery,
  selectFilters,
  selectFilteredJobs,
  selectQuickPillCounts,
  selectUniqueLocations,
  selectJobStats,
} from '../../features/jobs/jobsSelectors';
import Button from '../common/Button';

export default function JobSearchBar({ showLocation = true, showQuickPills = true, onSearchSubmit }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const allJobs = useSelector(selectAllJobs);
  const query = useSelector(selectSearchQuery);
  const filters = useSelector(selectFilters);
  const filteredJobs = useSelector(selectFilteredJobs);
  const { keywordCounts = {} } = useSelector(selectQuickPillCounts);
  const uniqueLocations = useSelector((state) => selectUniqueLocations(state, 5));
  const stats = useSelector(selectJobStats);

  const searchInputRef = useRef(null);
  const locationInputRef = useRef(null);

  const handleQueryChange = (e) => {
    dispatch(setSearchQuery(e.target.value));
  };

  const handleLocationChange = (e) => {
    dispatch(setLocationFilter(e.target.value));
  };

  const handleClearQuery = () => {
    dispatch(setSearchQuery(''));
    if (searchInputRef.current) searchInputRef.current.focus();
  };

  const handleClearLocation = () => {
    dispatch(setLocationFilter(''));
    if (locationInputRef.current) locationInputRef.current.focus();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit();
    } else {
      navigate('/jobs');
    }
  };

  // Quick suggestion chips with dynamic count helpers
  const popularKeywords = ['React', 'Frontend', 'Fullstack', 'Engineer', 'Python', 'DevOps'];

  const nonRemoteCities = uniqueLocations.filter(
    (loc) => loc && loc.toLowerCase() !== 'remote'
  );
  const popularLocations = [
    ...(stats.remoteCount > 0 || nonRemoteCities.length === 0 ? ['Remote'] : []),
    ...nonRemoteCities,
  ].slice(0, 5);

  const locationCounts = {};
  for (const loc of popularLocations) {
    const locLower = loc.toLowerCase();
    locationCounts[loc] = allJobs.filter((j) => {
      if (locLower === 'remote') {
        return j.isRemote || j.workMode === 'Remote' || (j.location || '').toLowerCase().includes('remote');
      }
      return (j.location || '').toLowerCase().includes(locLower);
    }).length;
  }

  const handleKeywordPillClick = (kw) => {
    const isActive = query.toLowerCase() === kw.toLowerCase();
    if (isActive) {
      dispatch(setSearchQuery(''));
    } else {
      dispatch(setSearchQuery(kw));
      // Reset tag filter if it was set so it doesn't accidentally block the search
      if (filters.tag && filters.tag !== 'All') {
        dispatch(setTagFilter('All'));
      }
    }
  };

  const handleLocationPillClick = (loc) => {
    const isActive = (filters.location || '').toLowerCase() === loc.toLowerCase();
    if (isActive) {
      dispatch(setLocationFilter(''));
    } else {
      dispatch(setLocationFilter(loc));
      // If clicking Remote, ensure workMode isn't locked to On-site
      if (loc.toLowerCase() === 'remote' && filters.workMode === 'On-site') {
        dispatch(setWorkModeFilter('All'));
      }
      // Reset tag filter if it was set so user gets full city results
      if (filters.tag && filters.tag !== 'All') {
        dispatch(setTagFilter('All'));
      }
    }
  };

  const hasActiveFilter = Boolean(query || filters.location);

  return (
    <div className="w-full space-y-3">
      {/* Main Search Input Container */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-soft p-2 sm:p-2.5 flex flex-col md:flex-row items-stretch gap-2 transition-all focus-within:border-indigo-500 dark:focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20"
      >
        {/* Keywords / Job Title Search */}
        <div className="relative flex-1 flex items-center min-w-0">
          <Search className="w-5 h-5 text-indigo-500 dark:text-indigo-400 absolute left-3.5 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={handleQueryChange}
            placeholder="Search by job title (e.g. React, Engineer, Full Stack)..."
            className="w-full bg-transparent pl-10 pr-9 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={handleClearQuery}
              className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Clear job title search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {showLocation && (
          <>
            <div className="hidden md:block w-px bg-slate-200 dark:bg-slate-800 my-1.5" />

            {/* Location input */}
            <div className="relative flex-1 md:max-w-xs flex items-center min-w-0">
              <MapPin className="w-5 h-5 text-rose-500 dark:text-rose-400 absolute left-3.5 pointer-events-none" />
              <input
                ref={locationInputRef}
                type="text"
                value={filters.location}
                onChange={handleLocationChange}
                placeholder="Location (e.g. Remote, Berlin)..."
                className="w-full bg-transparent pl-10 pr-9 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
              />
              {filters.location && (
                <button
                  type="button"
                  onClick={handleClearLocation}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Clear location filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </>
        )}

        {/* Submit / Find Jobs Button */}
        <Button
          type="submit"
          variant="primary"
          size="md"
          icon={ArrowRight}
          iconPosition="right"
          className="w-full md:w-auto shrink-0 font-semibold"
        >
          {hasActiveFilter ? `Find Jobs (${filteredJobs.length})` : 'Find Jobs'}
        </Button>
      </form>

      {/* Quick Suggestion Pills */}
      {showQuickPills && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs pt-0.5">
          <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-400 flex items-center gap-1 mr-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            Quick Search:
          </span>

          {/* Keyword pills */}
          {popularKeywords.map((kw) => {
            const isActive = query.toLowerCase() === kw.toLowerCase();
            const count = keywordCounts[kw] ?? 0;
            return (
              <button
                key={`kw-${kw}`}
                type="button"
                onClick={() => handleKeywordPillClick(kw)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors border flex items-center gap-1 ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700/80 hover:bg-indigo-50 dark:hover:bg-slate-700 hover:text-indigo-600'
                }`}
              >
                <span>{kw}</span>
                {count > 0 && (
                  <span className={`text-[10px] px-1 rounded ${
                    isActive ? 'bg-indigo-700/80 text-indigo-100' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}

          {showLocation && (
            <>
              <span className="text-slate-300 dark:text-slate-700 px-1 hidden sm:inline">|</span>
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-400 mr-1 hidden sm:inline">
                Locations:
              </span>
              {popularLocations.map((loc) => {
                const isActive = (filters.location || '').toLowerCase() === loc.toLowerCase();
                const count = locationCounts[loc] ?? 0;
                return (
                  <button
                    key={`loc-${loc}`}
                    type="button"
                    onClick={() => handleLocationPillClick(loc)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors border flex items-center gap-1 ${
                      isActive
                        ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                        : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700/80 hover:bg-rose-50 dark:hover:bg-slate-700 hover:text-rose-600'
                    }`}
                  >
                    <span>📍 {loc}</span>
                    {count > 0 && (
                      <span className={`text-[10px] px-1 rounded ${
                        isActive ? 'bg-rose-700/80 text-rose-100' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                      }`}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </>
          )}

          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => dispatch(clearFilters())}
              className="text-[11px] font-semibold text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 ml-auto transition-colors flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Reset
            </button>
          )}
        </div>
      )}
    </div>
  );
}
