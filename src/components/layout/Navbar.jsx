import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  Sun,
  Moon,
  RefreshCw,
  Search,
  LogIn,
  LogOut,
  User,
} from 'lucide-react';
import { toggleTheme, selectTheme } from '../../features/settings/settingsSlice';
import { fetchJobs } from '../../features/jobs/jobsThunks';
import { selectJobsLoading } from '../../features/jobs/jobsSelectors';
import {
  logoutUser,
  selectAuthUser,
  selectIsAuthenticated,
  selectAuthLoading,
  selectSessionLoading,
} from '../../features/auth/authSlice';
import Button from '../common/Button';

export default function Navbar({ onOpenSidebar }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const theme = useSelector(selectTheme);
  const loading = useSelector(selectJobsLoading);
  const user = useSelector(selectAuthUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authLoading = useSelector(selectAuthLoading);
  const sessionLoading = useSelector(selectSessionLoading);

  const handleRefresh = () => {
    dispatch(fetchJobs({ page: 1, append: false }));
  };

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  // Get current page title for breadcrumb
  const getPageTitle = (pathname) => {
    if (pathname.startsWith('/jobs/') && pathname !== '/jobs') return 'Job Details';
    switch (pathname) {
      case '/dashboard':
        return 'Dashboard Overview';
      case '/jobs':
        return 'Find Jobs';
      case '/saved-jobs':
        return 'Saved Jobs';
      case '/applications':
        return 'My Applications';
      case '/company-verification':
        return 'Company Verification';
      case '/admin':
        return 'Admin Dashboard';
      case '/profile':
        return 'My Profile';
      case '/settings':
        return 'Settings';
      default:
        return 'JobShield';
    }
  };

  return (
    <header className="h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between">
      {/* Left: Mobile hamburger + Page Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open navigation sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-800 dark:text-white">
            {getPageTitle(location.pathname)}
          </span>
        </div>
      </div>

      {/* Right Controls: Manual Refresh, Theme Toggle, GitHub/Source, Quick Links */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Manual Refresh from live API */}
        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          title="Refresh listings from JobShield API"
          aria-label="Refresh job listings"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
        </button>

        {/* Theme Toggle (Light / Dark) */}
        <button
          type="button"
          onClick={() => dispatch(toggleTheme())}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </button>

        {/* Quick Find Jobs shortcut */}
        {location.pathname !== '/jobs' && (
          <Link to="/jobs" className="hidden md:inline-flex">
            <Button variant="primary" size="xs" icon={Search}>
              Search Jobs
            </Button>
          </Link>
        )}

        {/* Auth Status & Actions */}
        {sessionLoading ? (
          <div className="w-20 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
        ) : isAuthenticated && user ? (
          <div className="flex items-center gap-2">
            <Link
              to="/profile"
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
            >
              <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="max-w-[120px] truncate">{user.name}</span>
              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {user.role}
              </span>
            </Link>
            <Button
              variant="outline"
              size="xs"
              icon={LogOut}
              isLoading={authLoading}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="outline" size="xs" icon={LogIn}>
                Sign In
              </Button>
            </Link>
            <Link to="/register" className="hidden sm:inline-flex">
              <Button variant="primary" size="xs">
                Register
              </Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
