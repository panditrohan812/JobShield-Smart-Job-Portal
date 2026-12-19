import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Briefcase,
  Bookmark,
  FileCheck2,
  ArrowRight,
  Sparkles,
  Wifi,
  Building2,
  AlertCircle,
  RefreshCw,
  RotateCcw,
  Target,
  MapPin,
} from 'lucide-react';
import JobSearchBar from '../components/jobs/JobSearchBar';
import JobCard from '../components/jobs/JobCard';
import { JobSkeletonGrid } from '../components/jobs/JobSkeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Button from '../components/common/Button';
import {
  selectAllJobs,
  selectFilteredJobs,
  selectSearchQuery,
  selectFilters,
  selectJobsLoading,
  selectJobsError,
  selectJobStats,
  selectIsFallbackActive,
} from '../features/jobs/jobsSelectors';
import { selectSavedJobIds } from '../features/savedJobs/savedJobsSlice';
import { selectAllApplications } from '../features/applications/applicationsSlice';
import { selectProfile } from '../features/profile/profileSlice';
import { selectAuthUser, selectIsAuthenticated } from '../features/auth/authSlice';
import {
  fetchSmartJobMatches,
  selectSmartMatches,
} from '../features/intelligence/intelligenceSlice';
import { fetchJobs } from '../features/jobs/jobsThunks';
import { enableFallbackData, clearFilters } from '../features/jobs/jobsSlice';

export default function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const jobs = useSelector(selectAllJobs);
  const filteredJobs = useSelector(selectFilteredJobs);
  const searchQuery = useSelector(selectSearchQuery);
  const filters = useSelector(selectFilters);
  const loading = useSelector(selectJobsLoading);
  const error = useSelector(selectJobsError);
  const isFallback = useSelector(selectIsFallbackActive);
  const savedIds = useSelector(selectSavedJobIds);
  const applications = useSelector(selectAllApplications);
  const profile = useSelector(selectProfile);
  const authUser = useSelector(selectAuthUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const smartMatches = useSelector(selectSmartMatches);
  const stats = useSelector(selectJobStats);

  const isJobseeker = isAuthenticated && authUser?.role === 'jobseeker';

  useEffect(() => {
    if (
      isJobseeker &&
      !isFallback &&
      authUser?.id &&
      smartMatches.loadedForUserId !== authUser.id &&
      !smartMatches.loading &&
      !smartMatches.error
    ) {
      dispatch(fetchSmartJobMatches());
    }
  }, [
    dispatch,
    isJobseeker,
    isFallback,
    authUser,
    smartMatches.loadedForUserId,
    smartMatches.loading,
    smartMatches.error,
  ]);

  const isSearchActive = Boolean((searchQuery || '').trim() || (filters.location || '').trim());

  // If search/location filter is active, display the top filtered matches dynamically;
  // otherwise display the top 6 recent positions.
  const displayedJobs = isSearchActive ? filteredJobs.slice(0, 6) : jobs.slice(0, 6);

  const handleSearchSubmit = () => {
    navigate('/jobs');
  };

  const handleRetry = () => {
    dispatch(fetchJobs({ page: 1, append: false }));
  };

  // Quick KPI Cards
  const kpis = [
    {
      title: 'Total Jobs Loaded',
      value: stats.totalLoaded,
      subtext: isFallback ? 'Offline demo dataset' : 'Live from JobShield DB',
      icon: Briefcase,
      color: 'text-indigo-600 dark:text-indigo-400',
      bgColor: 'bg-indigo-50 dark:bg-indigo-950/60',
      badge: isFallback ? 'Demo' : 'Live DB',
    },
    {
      title: 'Saved Jobs',
      value: savedIds.length,
      subtext: 'Bookmarked for review',
      icon: Bookmark,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-950/60',
      to: '/saved-jobs',
    },
    {
      title: 'Tracked Applications',
      value: applications.length,
      subtext: 'Personal application pipeline',
      icon: FileCheck2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/60',
      to: '/applications',
    },
    {
      title: 'Remote Opportunities',
      value: stats.remoteCount,
      subtext: `${stats.companiesCount} companies hiring`,
      icon: Wifi,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-950/60',
      to: '/jobs',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 lg:p-10 shadow-soft-lg">
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-indigo-200 border border-white/10 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Welcome back, {profile.fullName || 'Job Seeker'}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white mb-3">
            Find Your Next Career Move
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
            Search verified engineering, design, and product listings stored in the JobShield MongoDB database with safety checks and skill matching.
          </p>

          {/* Quick Search inside Hero */}
          <div className="text-slate-900 dark:text-white">
            <JobSearchBar showLocation={true} showQuickPills={true} onSearchSubmit={handleSearchSubmit} />
          </div>
        </div>
      </div>

      {/* Fallback Notice Banner if offline mode is triggered */}
      {isFallback && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div className="text-xs text-amber-900 dark:text-amber-200">
              <span className="font-semibold">Demo Data Active:</span> Currently displaying offline demo listings. You can retry connecting to the JobShield backend API at any time.
            </div>
          </div>
          <Button
            variant="outline"
            size="xs"
            icon={RefreshCw}
            isLoading={loading}
            onClick={handleRetry}
          >
            Retry Live API
          </Button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const CardContent = (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft hover:shadow-soft-md transition-all h-full flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {kpi.title}
                </span>
                <div className={`w-10 h-10 rounded-xl ${kpi.bgColor} ${kpi.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-4">
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {loading && jobs.length === 0 ? (
                    <span className="inline-block w-12 h-7 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                  ) : (
                    kpi.value
                  )}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {kpi.subtext}
                  </span>
                  {kpi.badge && (
                    <span className="text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                      {kpi.badge}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );

          if (kpi.to) {
            return (
              <Link key={`kpi-${idx}`} to={kpi.to} className="block group">
                {CardContent}
              </Link>
            );
          }

          return <div key={`kpi-${idx}`}>{CardContent}</div>;
        })}
      </div>

      {/* Error State if initial fetch failed */}
      {error && jobs.length === 0 && (
        <ErrorState
          title="JobShield Backend API Unavailable"
          message={error}
          onRetry={handleRetry}
          isRetrying={loading}
          onEnableDemoData={() => dispatch(enableFallbackData())}
        />
      )}

      {/* Smart Job Matches for Authenticated Jobseekers */}
      {isJobseeker && !isFallback && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 dark:border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  Smart Job Matches
                </h2>
                <span className="text-[11px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                  Skill + Classical NLP (TF-IDF)
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {smartMatches.methodology ||
                  'Combines rule-based skill and preference alignment with Classical NLP (TF-IDF + Cosine Similarity). Scores are informational indicators, not guarantees of job suitability.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="xs"
                icon={RefreshCw}
                isLoading={smartMatches.loading}
                onClick={() => dispatch(fetchSmartJobMatches())}
              >
                Refresh Matches
              </Button>
              <Link to="/profile">
                <Button variant="ghost" size="xs">
                  Edit Skills
                </Button>
              </Link>
            </div>
          </div>

          {(!authUser?.skills || authUser.skills.length === 0) && (
            <div className="bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-indigo-900 dark:text-indigo-200">
              <span>
                Add your skills in your profile to improve skill-overlap and TF-IDF text matching scores.
              </span>
              <Link to="/profile" className="shrink-0">
                <Button variant="primary" size="xs">
                  Add Skills in Profile
                </Button>
              </Link>
            </div>
          )}

          {smartMatches.loading && smartMatches.items.length === 0 ? (
            <JobSkeletonGrid count={3} />
          ) : smartMatches.error ? (
            <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-300">
              <span>{smartMatches.error}</span>
              <Button
                variant="outline"
                size="xs"
                onClick={() => dispatch(fetchSmartJobMatches())}
              >
                Retry
              </Button>
            </div>
          ) : smartMatches.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {smartMatches.items.slice(0, 6).map((match) => (
                <div
                  key={match.jobId}
                  onClick={() => navigate(`/jobs/${match.jobId}`)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 rounded-2xl p-5 shadow-soft hover:shadow-soft-md transition-all flex flex-col justify-between cursor-pointer space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-base text-slate-900 dark:text-white line-clamp-1">
                          {match.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            {match.companyName}
                          </span>
                          {match.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {match.location}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800">
                        {match.overallMatchScore}%
                      </span>
                    </div>

                    {/* Transparent Score Breakdown */}
                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      <div className="bg-slate-50 dark:bg-slate-800/70 rounded-lg p-2 border border-slate-200/60 dark:border-slate-800">
                        <span className="text-slate-400 block">Skills</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {match.skillMatchPercentage}%
                        </span>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800/70 rounded-lg p-2 border border-slate-200/60 dark:border-slate-800">
                        <span className="text-slate-400 block">TF-IDF NLP</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {match.nlpSimilarityScore}%
                        </span>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800/70 rounded-lg p-2 border border-slate-200/60 dark:border-slate-800">
                        <span className="text-slate-400 block">Prefs</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {match.preferenceAlignmentScore !== null &&
                          match.preferenceAlignmentScore !== undefined
                            ? `${match.preferenceAlignmentScore}%`
                            : 'N/A'}
                        </span>
                      </div>
                    </div>

                    {match.matchedSkills?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {match.matchedSkills.slice(0, 4).map((sk) => (
                          <span
                            key={`${match.jobId}-${sk}`}
                            className="text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate pr-2">
                      {match.matchReasons?.[0] || 'Indicator score'}
                    </span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1 shrink-0">
                      Inspect <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-2 shadow-soft">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                No smart job matches available right now
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                There are currently no active job listings to match against, or try refreshing after updating your skills and preferences.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Jobs Section (Reacts live to search and location input!) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {isSearchActive ? 'Matching Search Results' : 'Featured & Recent Positions'}
              </h2>
              {isSearchActive && (
                <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                  {filteredJobs.length} {filteredJobs.length === 1 ? 'Job' : 'Jobs'} Found
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isSearchActive
                ? `Showing top results for "${searchQuery || 'any role'}" ${
                    filters.location ? `in "${filters.location}"` : ''
                  }`
                : 'Fresh opportunities pulled directly from the JobShield database'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isSearchActive && (
              <Button
                variant="ghost"
                size="xs"
                icon={RotateCcw}
                onClick={() => dispatch(clearFilters())}
              >
                Clear Search
              </Button>
            )}
            <Link to="/jobs">
              <Button variant="outline" size="sm" icon={ArrowRight} iconPosition="right">
                {isSearchActive
                  ? `View All ${filteredJobs.length} Results`
                  : `View All ${jobs.length > 0 ? `${jobs.length} ` : ''}Jobs`}
              </Button>
            </Link>
          </div>
        </div>

        {/* Loading Skeletons */}
        {loading && jobs.length === 0 && <JobSkeletonGrid count={6} />}

        {/* Empty State on Dashboard if search returns 0 matches */}
        {isSearchActive && filteredJobs.length === 0 && !loading && (
          <EmptyState
            title="No matching jobs found"
            description={`We could not find any job listings matching "${searchQuery}" ${
              filters.location ? `in "${filters.location}"` : ''
            }. Try searching for broader keywords like "React", "Frontend", or "Remote".`}
            actionText="Clear Search & View All"
            onAction={() => dispatch(clearFilters())}
            secondaryText="Browse All in Find Jobs"
            onSecondaryAction={() => navigate('/jobs')}
          />
        )}

        {/* Dynamic Job Cards Grid */}
        {displayedJobs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {displayedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
