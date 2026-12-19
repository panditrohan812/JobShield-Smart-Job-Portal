import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShieldCheck,
  Briefcase,
  Building2,
  FileCheck2,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  AlertCircle,
  Globe,
  MapPin,
} from 'lucide-react';
import { selectAllJobs, selectJobsLoading } from '../features/jobs/jobsSelectors';
import { fetchJobs } from '../features/jobs/jobsThunks';
import { fetchAllCompaniesAdminApi, verifyCompanyAdminApi } from '../api/companyApi';
import {
  createJobAdminApi,
  updateJobAdminApi,
  deleteJobAdminApi,
  fetchAllApplicationsAdminApi,
  updateApplicationStatusAdminApi,
  deleteApplicationAdminApi,
} from '../api/adminApi';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';

const EMPTY_JOB_FORM = {
  title: '',
  companyName: '',
  location: '',
  workMode: 'onsite',
  jobType: 'full-time',
  experience: '',
  salary: '',
  requiredSkills: '',
  description: '',
};

const APP_STATUSES = [
  'pending',
  'reviewed',
  'shortlisted',
  'accepted',
  'rejected',
  'cancelled',
];

const VERIFY_BADGE = {
  pending:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  verified:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800',
  rejected:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
};

const isSafeHttpUrl = (url) =>
  typeof url === 'string' && /^https?:\/\//i.test(url.trim());

function toBackendWorkMode(val = '') {
  const lower = val.toLowerCase();
  if (lower === 'remote') return 'remote';
  if (lower === 'hybrid') return 'hybrid';
  return 'onsite';
}

function toBackendJobType(val = '') {
  const lower = val.toLowerCase();
  if (['full-time', 'part-time', 'internship', 'contract'].includes(lower)) {
    return lower;
  }
  return 'full-time';
}

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const allJobs = useSelector(selectAllJobs);
  const jobsLoading = useSelector(selectJobsLoading);
  const liveJobs = allJobs.filter((j) => !j.isFallback);

  const [activeTab, setActiveTab] = useState('overview');

  // Companies state
  const [companies, setCompanies] = useState([]);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [companiesError, setCompaniesError] = useState('');
  const [companyNotes, setCompanyNotes] = useState({});
  const [verifyingId, setVerifyingId] = useState(null);

  // Applications state
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(true);
  const [appsError, setAppsError] = useState('');
  const [updatingAppId, setUpdatingAppId] = useState(null);
  const [deletingAppId, setDeletingAppId] = useState(null);

  // Job CRUD form state
  const [isJobFormOpen, setIsJobFormOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobForm, setJobForm] = useState({ ...EMPTY_JOB_FORM });
  const [jobSaving, setJobSaving] = useState(false);
  const [deactivatingJobId, setDeactivatingJobId] = useState(null);

  // Global feedback banner
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const showSuccess = (msg) => {
    setActionError('');
    setActionSuccess(msg);
  };

  const loadCompanies = useCallback(async (signal) => {
    setCompaniesLoading(true);
    setCompaniesError('');
    try {
      const data = await fetchAllCompaniesAdminApi({ signal });
      const list = Array.isArray(data.companies) ? data.companies : [];
      setCompanies(list);
      const initialNotes = {};
      list.forEach((c) => {
        initialNotes[c._id] = c.verificationNote || '';
      });
      setCompanyNotes(initialNotes);
      setCompaniesLoading(false);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setCompaniesError(err.message || 'Failed to load companies.');
      setCompaniesLoading(false);
    }
  }, []);

  const loadApplications = useCallback(async (signal) => {
    setAppsLoading(true);
    setAppsError('');
    try {
      const data = await fetchAllApplicationsAdminApi({ signal });
      setApplications(Array.isArray(data.applications) ? data.applications : []);
      setAppsLoading(false);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setAppsError(err.message || 'Failed to load applications.');
      setAppsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadCompanies(controller.signal);
    loadApplications(controller.signal);
    return () => controller.abort();
  }, [loadCompanies, loadApplications]);

  const handleRefreshAll = () => {
    setActionError('');
    setActionSuccess('');
    dispatch(fetchJobs());
    loadCompanies();
    loadApplications();
  };

  // --- JOB CRUD HANDLERS ---
  const handleOpenCreateJob = () => {
    setEditingJobId(null);
    setJobForm({ ...EMPTY_JOB_FORM });
    setIsJobFormOpen(true);
    setActionError('');
    setActionSuccess('');
  };

  const handleOpenEditJob = (job) => {
    setEditingJobId(job.id);
    setJobForm({
      title: job.title || '',
      companyName: job.company || '',
      location: job.location || '',
      workMode: toBackendWorkMode(job.workMode),
      jobType: toBackendJobType(job.jobType),
      experience: job.experience || '',
      salary: job.salary === 'Not disclosed' ? '' : job.salary || '',
      requiredSkills: Array.isArray(job.tags) ? job.tags.join(', ') : '',
      description: job.description || '',
    });
    setIsJobFormOpen(true);
    setActionError('');
    setActionSuccess('');
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');

    const payload = {
      title: jobForm.title.trim(),
      companyName: jobForm.companyName.trim(),
      location: jobForm.location.trim(),
      workMode: jobForm.workMode,
      jobType: jobForm.jobType,
      experience: jobForm.experience.trim() || 'Not specified',
      salary: jobForm.salary.trim() || 'Not disclosed',
      requiredSkills: jobForm.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description: jobForm.description.trim(),
    };

    if (!payload.title || !payload.companyName || !payload.location || !payload.description) {
      setActionError('Title, company name, location, and description are required.');
      return;
    }

    setJobSaving(true);
    try {
      if (editingJobId) {
        await updateJobAdminApi(editingJobId, payload);
        showSuccess('Job listing updated and refreshed.');
      } else {
        await createJobAdminApi(payload);
        showSuccess('New job listing created and published.');
      }
      setIsJobFormOpen(false);
      setEditingJobId(null);
      setJobForm({ ...EMPTY_JOB_FORM });
      dispatch(fetchJobs());
    } catch (err) {
      setActionError(err.message || 'Failed to save job listing.');
    } finally {
      setJobSaving(false);
    }
  };

  const handleDeactivateJob = async (job) => {
    if (
      !window.confirm(
        `Deactivate "${job.title}" at ${job.company}? It will no longer appear in active listings.`
      )
    ) {
      return;
    }
    setActionError('');
    setActionSuccess('');
    setDeactivatingJobId(job.id);
    try {
      await deleteJobAdminApi(job.id);
      showSuccess(`Job "${job.title}" deactivated.`);
      dispatch(fetchJobs());
    } catch (err) {
      setActionError(err.message || 'Failed to deactivate job.');
    } finally {
      setDeactivatingJobId(null);
    }
  };

  // --- COMPANY VERIFICATION HANDLERS ---
  const handleVerifyCompany = async (company, nextStatus) => {
    if (
      nextStatus === 'rejected' &&
      !window.confirm(`Reject verification for "${company.companyName}"?`)
    ) {
      return;
    }

    setActionError('');
    setActionSuccess('');
    setVerifyingId(company._id);
    try {
      const note = companyNotes[company._id] || '';
      const data = await verifyCompanyAdminApi(company._id, {
        verificationStatus: nextStatus,
        verificationNote: note,
      });
      if (data.company) {
        setCompanies((prev) =>
          prev.map((c) => (c._id === company._id ? data.company : c))
        );
      }
      showSuccess(`Company "${company.companyName}" marked as ${nextStatus}.`);
    } catch (err) {
      setActionError(err.message || 'Failed to update company verification.');
    } finally {
      setVerifyingId(null);
    }
  };

  // --- APPLICATION MANAGEMENT HANDLERS ---
  const handleAppStatusChange = async (appId, newStatus) => {
    setActionError('');
    setActionSuccess('');
    setUpdatingAppId(appId);
    try {
      const data = await updateApplicationStatusAdminApi(appId, newStatus);
      if (data.application) {
        setApplications((prev) =>
          prev.map((a) => (a._id === appId ? data.application : a))
        );
      }
      showSuccess(`Application status updated to "${newStatus}".`);
    } catch (err) {
      setActionError(err.message || 'Failed to update application status.');
    } finally {
      setUpdatingAppId(null);
    }
  };

  const handleDeleteApplication = async (app) => {
    const label = app.job?.title || 'this application';
    if (!window.confirm(`Permanently delete application for "${label}"?`)) {
      return;
    }
    setActionError('');
    setActionSuccess('');
    setDeletingAppId(app._id);
    try {
      await deleteApplicationAdminApi(app._id);
      setApplications((prev) => prev.filter((a) => a._id !== app._id));
      showSuccess('Application deleted.');
    } catch (err) {
      setActionError(err.message || 'Failed to delete application.');
    } finally {
      setDeletingAppId(null);
    }
  };

  const pendingCompaniesCount = companies.filter(
    (c) => c.verificationStatus === 'pending'
  ).length;
  const verifiedCompaniesCount = companies.filter(
    (c) => c.verificationStatus === 'verified'
  ).length;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: ShieldCheck },
    { id: 'jobs', label: `Jobs (${liveJobs.length})`, icon: Briefcase },
    { id: 'companies', label: `Companies (${companies.length})`, icon: Building2 },
    { id: 'applications', label: `Applications (${applications.length})`, icon: FileCheck2 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage JobShield job postings, company verification requests, and applicant statuses.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={RefreshCw}
          isLoading={jobsLoading || companiesLoading || appsLoading}
          onClick={handleRefreshAll}
        >
          Refresh All
        </Button>
      </div>

      {/* Global Feedback Alerts */}
      {actionError && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-3.5 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{actionError}</span>
        </div>
      )}

      {actionSuccess && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 p-3.5 flex items-start gap-2.5 text-xs text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-semibold transition-colors shrink-0 border-b-2 ${
                active
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/40'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            onClick={() => setActiveTab('jobs')}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft cursor-pointer hover:border-indigo-400 transition-colors"
          >
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Active Jobs
            </span>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              {liveJobs.length}
            </div>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 inline-block font-medium">
              Manage jobs →
            </span>
          </div>

          <div
            onClick={() => setActiveTab('companies')}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft cursor-pointer hover:border-indigo-400 transition-colors"
          >
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Pending Companies
            </span>
            <div className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 mt-2">
              {pendingCompaniesCount}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 inline-block">
              {verifiedCompaniesCount} verified total
            </span>
          </div>

          <div
            onClick={() => setActiveTab('companies')}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft cursor-pointer hover:border-indigo-400 transition-colors"
          >
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Companies
            </span>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              {companies.length}
            </div>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 inline-block font-medium">
              Review verification →
            </span>
          </div>

          <div
            onClick={() => setActiveTab('applications')}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft cursor-pointer hover:border-indigo-400 transition-colors"
          >
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Applications
            </span>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              {applications.length}
            </div>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 inline-block font-medium">
              Manage applicants →
            </span>
          </div>
        </div>
      )}

      {/* TAB 2: JOBS CRUD */}
      {activeTab === 'jobs' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Job Listings ({liveJobs.length})
            </h2>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={handleOpenCreateJob}
            >
              Post New Job
            </Button>
          </div>

          {isJobFormOpen && (
            <form
              onSubmit={handleJobSubmit}
              className="bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 rounded-3xl p-6 shadow-soft space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingJobId ? 'Edit Job Listing' : 'Create New Job Listing'}
                </h3>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setIsJobFormOpen(false)}
                >
                  Cancel
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Senior React Developer"
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.companyName}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, companyName: e.target.value }))
                    }
                    placeholder="e.g. Tech Solutions"
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.location}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, location: e.target.value }))
                    }
                    placeholder="e.g. Ahmedabad, India"
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Work Mode
                  </label>
                  <select
                    value={jobForm.workMode}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, workMode: e.target.value }))
                    }
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="onsite">On-site</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Job Type
                  </label>
                  <select
                    value={jobForm.jobType}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, jobType: e.target.value }))
                    }
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="internship">Internship</option>
                    <option value="contract">Contract</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Experience
                  </label>
                  <input
                    type="text"
                    value={jobForm.experience}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, experience: e.target.value }))
                    }
                    placeholder="e.g. 1-2 Years"
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Salary
                  </label>
                  <input
                    type="text"
                    value={jobForm.salary}
                    onChange={(e) => setJobForm((p) => ({ ...p, salary: e.target.value }))}
                    placeholder="e.g. 5-8 LPA"
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Required Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={jobForm.requiredSkills}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, requiredSkills: e.target.value }))
                    }
                    placeholder="React, Node.js, MongoDB, Express.js"
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Description *
                </label>
                <textarea
                  rows="4"
                  required
                  value={jobForm.description}
                  onChange={(e) =>
                    setJobForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Describe role responsibilities and requirements..."
                  className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsJobFormOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={jobSaving}>
                  {jobSaving
                    ? 'Saving...'
                    : editingJobId
                      ? 'Save Changes'
                      : 'Create Job'}
                </Button>
              </div>
            </form>
          )}

          {liveJobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No active jobs in MongoDB"
              description="Create your first job listing using the Post New Job button above."
            />
          ) : (
            <div className="space-y-3">
              {liveJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {job.company}
                      </span>
                      <span>{job.location}</span>
                      <span>{job.workMode}</span>
                      <span>{job.jobType}</span>
                      <span>{job.salary}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="xs"
                      icon={Edit3}
                      onClick={() => handleOpenEditJob(job)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="xs"
                      icon={Trash2}
                      isLoading={deactivatingJobId === job.id}
                      onClick={() => handleDeactivateJob(job)}
                      className="text-rose-600 hover:text-rose-700 border-rose-200 dark:border-rose-900/60 dark:text-rose-400"
                    >
                      Deactivate
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: COMPANY VERIFICATION */}
      {activeTab === 'companies' && (
        <div className="space-y-4">
          {companiesLoading && companies.length === 0 ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 h-28"
                />
              ))}
            </div>
          ) : companiesError ? (
            <div className="text-xs text-rose-600 dark:text-rose-400">{companiesError}</div>
          ) : companies.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No company submissions"
              description="Employers have not submitted any companies for verification yet."
            />
          ) : (
            <div className="space-y-4">
              {companies.map((company) => {
                const status = company.verificationStatus || 'pending';
                const isBusy = verifyingId === company._id;

                return (
                  <div
                    key={company._id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {company.companyName}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                              VERIFY_BADGE[status] || VERIFY_BADGE.pending
                            }`}
                          >
                            {status === 'verified' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : status === 'rejected' ? (
                              <XCircle className="w-3.5 h-3.5" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            {status}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                          <span>{company.industry}</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {company.location}
                          </span>
                          {company.owner && (
                            <span>
                              Owner: {company.owner.name} ({company.owner.email})
                            </span>
                          )}
                          {isSafeHttpUrl(company.website) && (
                            <a
                              href={company.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                              <Globe className="w-3.5 h-3.5" /> Website
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {company.description}
                    </p>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <input
                        type="text"
                        value={companyNotes[company._id] ?? ''}
                        onChange={(e) =>
                          setCompanyNotes((prev) => ({
                            ...prev,
                            [company._id]: e.target.value,
                          }))
                        }
                        placeholder="Verification note for employer (optional)..."
                        className="flex-1 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="primary"
                          size="xs"
                          icon={CheckCircle2}
                          isLoading={isBusy}
                          onClick={() => handleVerifyCompany(company, 'verified')}
                        >
                          Verify
                        </Button>
                        <Button
                          variant="outline"
                          size="xs"
                          icon={XCircle}
                          isLoading={isBusy}
                          onClick={() => handleVerifyCompany(company, 'rejected')}
                          className="text-rose-600 hover:text-rose-700 border-rose-200 dark:border-rose-900/60 dark:text-rose-400"
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: APPLICATIONS MANAGEMENT */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          {appsLoading && applications.length === 0 ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 h-24"
                />
              ))}
            </div>
          ) : appsError ? (
            <div className="text-xs text-rose-600 dark:text-rose-400">{appsError}</div>
          ) : applications.length === 0 ? (
            <EmptyState
              icon={FileCheck2}
              title="No applications submitted"
              description="Jobseeker applications will appear here once candidates apply."
            />
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <div
                  key={app._id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                      {app.job?.title || 'Job no longer available'}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>{app.job?.companyName || 'Unknown Company'}</span>
                      <span>
                        Applicant: {app.applicant?.name || 'Unknown'} (
                        {app.applicant?.email || 'N/A'})
                      </span>
                      {app.resume && <span>Resume: {app.resume}</span>}
                    </div>
                    {app.coverLetter && (
                      <p className="text-[11px] italic text-slate-500 dark:text-slate-400 line-clamp-1">
                        &quot;{app.coverLetter}&quot;
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <select
                      aria-label="Update application status"
                      disabled={updatingAppId === app._id}
                      value={app.status}
                      onChange={(e) => handleAppStatusChange(app._id, e.target.value)}
                      className="text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none capitalize disabled:opacity-50"
                    >
                      {APP_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <Button
                      variant="outline"
                      size="xs"
                      icon={Trash2}
                      isLoading={deletingAppId === app._id}
                      onClick={() => handleDeleteApplication(app)}
                      className="text-rose-600 hover:text-rose-700 border-rose-200 dark:border-rose-900/60 dark:text-rose-400"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
