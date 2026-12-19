import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';
import Dashboard from './pages/Dashboard';
import FindJobs from './pages/FindJobs';
import JobDetails from './pages/JobDetails';
import SavedJobs from './pages/SavedJobs';
import MyApplications from './pages/MyApplications';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import EmployerRegister from './pages/EmployerRegister';
import CompanyVerification from './pages/CompanyVerification';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/auth/ProtectedRoute';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/register-employer" element={<EmployerRegister />} />
      <Route path="/" element={<DashboardLayout />}>
        {/* / -> redirect to /dashboard */}
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="jobs" element={<FindJobs />} />
        <Route path="jobs/:id" element={<JobDetails />} />
        <Route path="saved-jobs" element={<SavedJobs />} />
        <Route
          path="applications"
          element={
            <ProtectedRoute allowedRoles={['jobseeker']}>
              <MyApplications />
            </ProtectedRoute>
          }
        />
        <Route
          path="company-verification"
          element={
            <ProtectedRoute allowedRoles={['employer']}>
              <CompanyVerification />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />
        {/* 404 handler inside layout */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
