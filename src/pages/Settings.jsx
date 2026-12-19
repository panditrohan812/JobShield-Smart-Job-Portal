import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  Bell,
  CheckCircle,
  Database,
  Trash2,
  SlidersHorizontal,
  ArrowRight,
} from 'lucide-react';
import {
  selectSettings,
  toggleTheme,
  toggleSetting,
} from '../features/settings/settingsSlice';
import { selectAuthUser } from '../features/auth/authSlice';
import { clearAllSaved } from '../features/savedJobs/savedJobsSlice';
import { removeFromLocalStorage, STORAGE_KEYS } from '../utils/localStorage';
import Button from '../components/common/Button';

export default function Settings() {
  const dispatch = useDispatch();
  const settings = useSelector(selectSettings);
  const authUser = useSelector(selectAuthUser);
  const [notice, setNotice] = useState('');

  const showNotification = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  const handleClearCache = () => {
    if (window.confirm('Clear all saved job bookmarks from local storage?')) {
      dispatch(clearAllSaved());
      removeFromLocalStorage(STORAGE_KEYS.SAVED_JOBS);
      showNotification('Saved job bookmarks cleared!');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Preferences & Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure your interface theme, notification toggles, and local storage data.
          </p>
        </div>

        {notice && (
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 animate-fade-in">
            <CheckCircle className="w-4 h-4" /> {notice}
          </span>
        )}
      </div>

      <div className="space-y-5">
        {/* 1. Theme Configuration */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {settings.theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-indigo-500" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
                Appearance Mode
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between clean light SaaS aesthetics and sleek dark navy mode.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                dispatch(toggleTheme());
                showNotification(`Switched to ${settings.theme === 'dark' ? 'Light' : 'Dark'} theme`);
              }}
              className="relative inline-flex h-7 w-14 items-center rounded-full bg-slate-200 dark:bg-indigo-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              role="switch"
              aria-checked={settings.theme === 'dark'}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                  settings.theme === 'dark' ? 'translate-x-8' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 2. Notification Preferences */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-soft space-y-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
            <Bell className="w-4 h-4 text-indigo-500" />
            Alerts & Notifications
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {/* Email Notifications */}
            <div className="py-3 flex items-center justify-between">
              <div>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 block">
                  Email Notifications
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Receive email digests of new job postings matching your profile skills.
                </span>
              </div>
              <button
                type="button"
                onClick={() => dispatch(toggleSetting('emailNotifications'))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.emailNotifications ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.emailNotifications ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Job Alerts */}
            <div className="py-3 flex items-center justify-between">
              <div>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 block">
                  New Job Posting Alerts
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Highlight new jobs fetched in the current session.
                </span>
              </div>
              <button
                type="button"
                onClick={() => dispatch(toggleSetting('jobAlerts'))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.jobAlerts ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.jobAlerts ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Smart Recommendations */}
            <div className="py-3 flex items-center justify-between">
              <div>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 block">
                  Personalized Job Recommendations
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Prioritize listings in dashboard that share tags with your saved profile.
                </span>
              </div>
              <button
                type="button"
                onClick={() => dispatch(toggleSetting('recommendationsEnabled'))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.recommendationsEnabled ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.recommendationsEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* 3. Jobseeker Career Preferences Summary */}
        {authUser?.role === 'jobseeker' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-soft space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
                Job Matching Preferences
              </h3>
              <Link to="/profile">
                <Button variant="outline" size="xs" icon={ArrowRight} iconPosition="right">
                  Edit in Profile
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <span className="text-slate-400 block mb-0.5">Experience</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {authUser.preferences?.experience || 'Not set'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <span className="text-slate-400 block mb-0.5">Expected Salary</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {authUser.preferences?.expectedSalary || 'Not set'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <span className="text-slate-400 block mb-0.5">Preferred Location</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {authUser.preferences?.preferredLocation || 'Not set'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <span className="text-slate-400 block mb-0.5">Work Mode</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                  {authUser.preferences?.preferredWorkMode || 'Any'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 4. Data & Storage Management */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-soft space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-500" />
            Local Data & Diagnostics
          </h3>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
            <div>
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 block">
                Clear Saved Bookmarks
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Purge saved job bookmark IDs and cached job records stored in localStorage without affecting theme settings.
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={Trash2}
              onClick={handleClearCache}
              className="text-rose-600 hover:text-rose-700 border-rose-200 dark:border-rose-900 shrink-0"
            >
              Clear Storage
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
