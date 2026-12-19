import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  FileCheck2,
  Calendar,
  Building2,
  MapPin,
  Search,
  Filter,
  RefreshCw,
  XCircle,
  AlertCircle,
  FileText,
  ChevronRight,
} from 'lucide-react';
import {
  fetchMyApplications,
  cancelApplicationThunk,
  selectAllApplications,
  selectApplicationsLoading,
  selectCancellingId,
  selectApplicationsError,
  selectApplicationsLoadedForUserId,
} from '../features/applications/applicationsSlice';
import { selectAuthUser, selectIsAuthenticated } from '../features/auth/authSlice';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

const STATUS_OPTIONS = [
  'pending',
  'reviewed',
  'shortlisted',
  'accepted',
  'rejected',
  'cancelled',
];

const STATUS_LABELS = {
  pending: 'Pending',
  reviewed: 'Reviewed',
  shortlisted: 'Shortlisted',
  accepted: 'Accepted',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

const STATUS_COLORS = {
  pending:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  reviewed:
    'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  shortlisted:
    'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  accepted:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800',
  rejected:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
  cancelled:
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
};

export default function MyApplications() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const authUser = useSelector(selectAuthUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const applications = useSelector(selectAllApplications);
  const loading = useSelector(selectApplicationsLoading);
  const cancellingId = useSelector(selectCancellingId);
  const error = useSelector(selectApplicationsError);
  const loadedForUserId = useSelector(selectApplicationsLoadedForUserId);

  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    if (
      isAuthenticated &&
      authUser?.role === 'jobseeker' &&
      authUser?.id &&
      loadedForUserId !== authUser.id &&
      !loading
    ) {
      dispatch(fetchMyApplications());
    }
  }, [dispatch, isAuthenticated, authUser, loadedForUserId, loading]);

  const handleRefresh = () => {
    dispatch(fetchMyApplications());
  };

  const handleCancel = (id) => {
    if (window.confirm('Are you sure you want to cancel this pending application?')) {
      dispatch(cancelApplicationThunk(id));
    }
  };

  const filteredApps = applications.filter((app) => {
    if (filterStatus === 'All') return true;
    return app.status === filterStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            My Applications
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track the real-time status of jobs you have applied to on JobShield.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={RefreshCw}
            isLoading={loading}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
          <Link to="/jobs">
            <Button variant="primary" size="sm" icon={Search}>
              Find More Jobs
            </Button>
          </Link>
        </div>
      </div>

      {/* Inline Error Alert when list already has items or cancel failed */}
      {error && applications.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-4 flex items-start gap-3 text-xs text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Tabs by Status */}
      {applications.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="font-semibold text-slate-400 shrink-0 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter by:
          </span>
          <button
            type="button"
            onClick={() => setFilterStatus('All')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 border ${
              filterStatus === 'All'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            All ({applications.length})
          </button>
          {STATUS_OPTIONS.map((st) => {
            const count = applications.filter((a) => a.status === st).length;
            if (count === 0) return null;
            return (
              <button
                key={`filter-${st}`}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 border ${
                  filterStatus === st
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {STATUS_LABELS[st]} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Content */}
      {loading && applications.length === 0 ? (
        <div className="space-y-3.5 animate-pulse">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
            >
              <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
              <div className="h-4 bg-slate-100 dark:bg-slate-800/70 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : error && applications.length === 0 ? (
        <ErrorState
          title="Could Not Load Applications"
          message={error}
          onRetry={handleRefresh}
          isRetrying={loading}
        />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No applications submitted yet"
          description="When you apply for a job on JobShield, your application will appear here with its live review status."
          actionText="Explore Job Listings"
          onAction={() => navigate('/jobs')}
        />
      ) : filteredApps.length === 0 ? (
        <EmptyState
          icon={Filter}
          title={`No applications with status "${STATUS_LABELS[filterStatus] || filterStatus}"`}
          description="You don't have any applications currently in this stage."
          actionText="Show All Applications"
          onAction={() => setFilterStatus('All')}
        />
      ) : (
        <div className="space-y-3.5">
          {filteredApps.map((app) => {
            const isPending = app.status === 'pending';
            const isCancelling = cancellingId === app.id;
            const statusLabel = STATUS_LABELS[app.status] || app.status;

            return (
              <div
                key={app.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft hover:shadow-soft-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                {/* Left Column: Job info & Applied Date */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {app.jobTitle}
                    </h3>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        STATUS_COLORS[app.status] || STATUS_COLORS.pending
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {app.company}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {app.location}
                    </span>
                    {app.salary && app.salary !== 'Not disclosed' && (
                      <span>{app.salary}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Applied on{' '}
                      {new Date(app.appliedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  {(app.resume || app.coverLetter) && (
                    <div className="mt-2.5 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {app.resume && (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span className="truncate">Resume: {app.resume}</span>
                        </div>
                      )}
                      {app.coverLetter && (
                        <p className="italic line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                          &quot;{app.coverLetter}&quot;
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Column: Actions */}
                <div className="flex items-center gap-2.5 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 dark:border-slate-800 shrink-0">
                  {app.jobId && (
                    <Link to={`/jobs/${app.jobId}`}>
                      <Button
                        variant="outline"
                        size="xs"
                        icon={ChevronRight}
                        iconPosition="right"
                      >
                        View Job
                      </Button>
                    </Link>
                  )}

                  {isPending && (
                    <Button
                      variant="outline"
                      size="xs"
                      icon={XCircle}
                      isLoading={isCancelling}
                      onClick={() => handleCancel(app.id)}
                      className="text-rose-600 hover:text-rose-700 border-rose-200 dark:border-rose-900/60 dark:text-rose-400"
                    >
                      {isCancelling ? 'Cancelling...' : 'Cancel Application'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
