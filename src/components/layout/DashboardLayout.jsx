import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { fetchJobs } from '../../features/jobs/jobsThunks';
import { selectAllJobs, selectJobsLoading } from '../../features/jobs/jobsSelectors';
import {
  fetchCurrentUser,
  selectAuthChecked,
  selectSessionLoading,
  selectAuthUser,
  selectIsAuthenticated,
} from '../../features/auth/authSlice';
import {
  fetchMyApplications,
  selectApplicationsLoadedForUserId,
  selectApplicationsLoading,
} from '../../features/applications/applicationsSlice';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dispatch = useDispatch();
  const jobs = useSelector(selectAllJobs);
  const loading = useSelector(selectJobsLoading);
  const authChecked = useSelector(selectAuthChecked);
  const sessionLoading = useSelector(selectSessionLoading);
  const authUser = useSelector(selectAuthUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const loadedForUserId = useSelector(selectApplicationsLoadedForUserId);
  const appsLoading = useSelector(selectApplicationsLoading);

  // Restore authenticated user session once from HttpOnly cookie
  useEffect(() => {
    if (!authChecked && !sessionLoading) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, authChecked, sessionLoading]);

  // Fetch authenticated jobseeker's MongoDB applications once per user session
  useEffect(() => {
    if (
      isAuthenticated &&
      authUser?.role === 'jobseeker' &&
      authUser?.id &&
      loadedForUserId !== authUser.id &&
      !appsLoading
    ) {
      dispatch(fetchMyApplications());
    }
  }, [dispatch, isAuthenticated, authUser, loadedForUserId, appsLoading]);

  // Load jobs when application boots up if not already populated
  useEffect(() => {
    if (jobs.length === 0 && !loading) {
      dispatch(fetchJobs({ page: 1, append: false }));
    }
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col antialiased">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col flex-1 min-w-0 transition-all duration-200">
        <Navbar onOpenSidebar={() => setSidebarOpen(true)} />

        {/* Dynamic Route View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
