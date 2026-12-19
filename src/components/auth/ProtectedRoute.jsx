import React from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ShieldAlert, ArrowLeft, Search, Loader2 } from 'lucide-react';
import {
  selectAuthUser,
  selectIsAuthenticated,
  selectSessionLoading,
  selectAuthChecked,
} from '../../features/auth/authSlice';
import Button from '../common/Button';

/**
 * Route guard that waits for HttpOnly cookie session restoration before deciding
 * whether to redirect unauthenticated visitors to /login or enforce allowedRoles.
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const location = useLocation();
  const user = useSelector(selectAuthUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const sessionLoading = useSelector(selectSessionLoading);
  const authChecked = useSelector(selectAuthChecked);

  // Wait for initial session check so page refreshes on protected routes do not redirect prematurely
  if (!authChecked || sessionLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center p-6 animate-fade-in">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-8 shadow-soft flex flex-col items-center gap-3 text-center max-w-sm w-full">
          <Loader2 className="w-7 h-7 text-indigo-600 dark:text-indigo-400 animate-spin" />
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            Verifying your session...
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Checking your authentication status before loading this page.
          </p>
        </div>
      </div>
    );
  }

  // Redirect unauthenticated users to /login while preserving pathname, search, and hash
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Enforce role access when allowedRoles is specified
  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="py-12 px-4 max-w-xl mx-auto animate-fade-in">
        <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/40 rounded-3xl p-8 text-center shadow-soft space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto ring-8 ring-rose-50/50 dark:ring-rose-950/30">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-0.5 rounded-full border border-rose-200 dark:border-rose-800">
              403 • Access Denied
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              You don&apos;t have permission to view this page
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              This route is restricted to{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {allowedRoles.join(', ')}
              </span>{' '}
              accounts. Your current role is{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                {user.role}
              </span>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/dashboard">
              <Button variant="primary" size="md" icon={ArrowLeft}>
                Back to Dashboard
              </Button>
            </Link>
            <Link to="/jobs">
              <Button variant="outline" size="md" icon={Search}>
                Browse Jobs
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children ? children : <Outlet />;
}
