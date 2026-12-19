import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  Search,
  Bookmark,
  FileCheck2,
  User,
  Settings,
  Sparkles,
  Briefcase,
  X,
  LogIn,
  LogOut,
  UserPlus,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import { selectSavedJobIds } from '../../features/savedJobs/savedJobsSlice';
import { selectAllApplications } from '../../features/applications/applicationsSlice';
import {
  logoutUser,
  selectAuthUser,
  selectIsAuthenticated,
  selectAuthLoading,
} from '../../features/auth/authSlice';
import { getCompanyInitials } from '../../utils/normalizeJob';

export default function Sidebar({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const savedJobIds = useSelector(selectSavedJobIds);
  const applications = useSelector(selectAllApplications);
  const authUser = useSelector(selectAuthUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authLoading = useSelector(selectAuthLoading);

  const navLinks = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      to: '/jobs',
      label: 'Find Jobs',
      icon: Search,
      badge: null,
    },
    {
      to: '/saved-jobs',
      label: 'Saved Jobs',
      icon: Bookmark,
      badge: savedJobIds.length > 0 ? savedJobIds.length : null,
    },
    ...(!isAuthenticated || authUser?.role === 'jobseeker'
      ? [
          {
            to: '/applications',
            label: 'My Applications',
            icon: FileCheck2,
            badge: applications.length > 0 ? applications.length : null,
          },
        ]
      : []),
    ...(isAuthenticated && authUser?.role === 'employer'
      ? [
          {
            to: '/company-verification',
            label: 'Company Verification',
            icon: Building2,
            badge: null,
          },
        ]
      : []),
    ...(isAuthenticated && authUser?.role === 'admin'
      ? [
          {
            to: '/admin',
            label: 'Admin Dashboard',
            icon: ShieldCheck,
            badge: null,
          },
        ]
      : []),
    {
      to: '/profile',
      label: 'Profile',
      icon: User,
      badge: null,
    },
    {
      to: '/settings',
      label: 'Settings',
      icon: Settings,
      badge: null,
    },
  ];

  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top: Logo & Branding */}
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <NavLink to="/dashboard" onClick={handleLinkClick} className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  Job<span className="text-indigo-600 dark:text-indigo-400">Shield</span>
                </span>
                <span className="block text-[10px] font-semibold text-slate-400 -mt-1 tracking-wider uppercase">
                  Smart &amp; Secure Portal
                </span>
              </div>
            </NavLink>

            {/* Mobile close button */}
            <button
              onClick={onClose}
              className="lg:hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav List */}
          <div className="px-4 py-5 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
              Menu
            </div>
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={handleLinkClick}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== null && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/80 dark:text-indigo-300">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Bottom Section: API Attribution & User Mini Profile */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          {/* Database Source Attribution Card */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-200/60 dark:border-slate-800">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                Database Source
              </span>
              <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                JobShield DB
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal">
              Connected to JobShield MongoDB backend with normalized listings.
            </p>
          </div>

          {/* User Profile Mini / Auth Status */}
          {isAuthenticated && authUser ? (
            <div className="space-y-2">
              <NavLink
                to="/profile"
                onClick={handleLinkClick}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {getCompanyInitials(authUser.name || 'User')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {authUser.name}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate capitalize">
                    {authUser.role || 'jobseeker'}
                  </div>
                </div>
              </NavLink>
              <button
                type="button"
                disabled={authLoading}
                onClick={() => {
                  dispatch(logoutUser());
                  handleLinkClick();
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <Link
                to="/login"
                onClick={handleLinkClick}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    Guest Visitor
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Sign in to access account
                  </div>
                </div>
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={handleLinkClick}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/register"
                  onClick={handleLinkClick}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
