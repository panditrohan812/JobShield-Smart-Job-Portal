import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  X,
  UploadCloud,
  FileText,
  CheckCircle,
  ExternalLink,
  Building2,
  MapPin,
  Briefcase,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LogIn,
  UserPlus,
  ShieldAlert,
} from 'lucide-react';
import {
  applyForJobThunk,
  selectIsJobApplied,
  selectApplicationByJobId,
  selectApplicationsSubmitting,
} from '../../features/applications/applicationsSlice';
import { selectAuthUser, selectIsAuthenticated } from '../../features/auth/authSlice';
import Button from '../common/Button';

const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const ALLOWED_RESUME_MIME_TYPES = new Set([
  'application/pdf',
  'application/x-pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ApplyModal({ job, isOpen, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const authUser = useSelector(selectAuthUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isSubmitting = useSelector(selectApplicationsSubmitting);
  const isAlreadyApplied = useSelector((state) => selectIsJobApplied(state, job?.id));
  const existingApplication = useSelector((state) =>
    selectApplicationByJobId(state, job?.id)
  );

  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    currentTitle: '',
    portfolioUrl: '',
    authorizedToWork: 'yes',
    availability: 'Immediately Available',
    expectedSalary: '',
    coverNote: '',
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeError, setResumeError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);
  const [applicationRef, setApplicationRef] = useState('');
  const fileInputRef = useRef(null);
  const resumeInputId = 'apply-resume-file-input';

  // Initialize form fields with authenticated user data whenever modal opens
  useEffect(() => {
    if (isOpen && job) {
      const safeName = (authUser?.name || '').trim();
      const defaultResumeName = safeName
        ? `${safeName.replace(/\s+/g, '_')}_Resume.pdf`
        : 'Resume.pdf';

      setFormState({
        fullName: safeName,
        email: authUser?.email || '',
        phone: '',
        location: authUser?.preferences?.preferredLocation || '',
        currentTitle: '',
        portfolioUrl: '',
        authorizedToWork: 'yes',
        availability: 'Immediately Available',
        expectedSalary:
          authUser?.preferences?.expectedSalary ||
          (job?.salary && job.salary !== 'Not disclosed' ? job.salary : ''),
        coverNote: `Dear ${job?.company || 'Hiring'} Team,\n\nI am excited to apply for the ${job?.title || 'open'} position. With my background and skills, I am confident I can contribute meaningfully to your team.`,
      });
      setResumeFile({
        name: defaultResumeName,
        size: 'Selected filename',
        uploadedAt: 'Ready to submit',
      });
      setResumeError('');
      setSubmitError('');
      setIsSubmittedSuccess(false);
      setApplicationRef('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [isOpen, authUser?.id, job?.id]);

  if (!isOpen || !job) return null;

  const isJobseeker = isAuthenticated && authUser?.role === 'jobseeker';
  const isDemoJob = Boolean(job?.isFallback);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (submitError) setSubmitError('');
  };

  const handleOpenFilePicker = () => {
    if (isSubmitting || !fileInputRef.current) return;
    // Clear value beforehand so selecting the same file again still fires onChange
    fileInputRef.current.value = '';
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    // Reset input value so future selections of the same file are not ignored
    e.target.value = '';

    // User canceled the file picker: retain the previous resume selection
    if (!file) {
      return;
    }

    const fileName = file.name || '';
    const dotIndex = fileName.lastIndexOf('.');
    const ext = dotIndex >= 0 ? fileName.slice(dotIndex).toLowerCase() : '';
    const hasValidExtension = ALLOWED_RESUME_EXTENSIONS.includes(ext);
    const hasValidMime =
      !file.type || ALLOWED_RESUME_MIME_TYPES.has(file.type.toLowerCase());

    if (!hasValidExtension || !hasValidMime) {
      setResumeError(
        'Invalid file type. Please select a PDF, DOC, or DOCX resume file.'
      );
      return;
    }

    if (file.size === 0) {
      setResumeError(
        'The selected file is empty. Please choose a valid resume file.'
      );
      return;
    }

    if (file.size > MAX_RESUME_SIZE_BYTES) {
      setResumeError(
        'Resume file is too large. Maximum allowed file size is 5 MB.'
      );
      return;
    }

    setResumeError('');
    if (submitError) setSubmitError('');
    setResumeFile({
      name: fileName,
      size: formatFileSize(file.size),
      uploadedAt: 'Selected just now',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!isJobseeker || isAlreadyApplied || isDemoJob) {
      return;
    }

    try {
      const result = await dispatch(
        applyForJobThunk({
          job,
          coverLetter: formState.coverNote.trim(),
          resume: resumeFile?.name || '',
        })
      ).unwrap();

      setApplicationRef(result?.item?.id || '');
      setIsSubmittedSuccess(true);
    } catch (errMessage) {
      setSubmitError(
        typeof errMessage === 'string'
          ? errMessage
          : 'Failed to submit application. Please try again.'
      );
    }
  };

  const handleViewInApplications = () => {
    onClose();
    navigate('/applications');
  };

  const handleGoToLogin = () => {
    onClose();
    navigate('/login', { state: { from: location } });
  };

  const handleGoToRegister = () => {
    onClose();
    navigate('/register');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-6 max-h-[90vh] flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
      >
        {/* Modal Top Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white font-bold text-sm flex items-center justify-center shadow-md shrink-0">
              {job.company?.slice(0, 2).toUpperCase() || 'JB'}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Job Application
                </span>
                {isAlreadyApplied && (
                  <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800 capitalize">
                    Already Applied ({existingApplication?.status || 'pending'})
                  </span>
                )}
              </div>
              <h2
                id="apply-modal-title"
                className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5 line-clamp-1"
              >
                {job.title}
              </h2>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {job.company}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {job.location}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 text-[10px] font-semibold">
                  <Sparkles className="w-2.5 h-2.5" />
                  {job.workMode}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            aria-label="Close application modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1">
          {!isAuthenticated ? (
            /* GUEST SIGN-IN PROMPT */
            <div className="py-6 text-center space-y-5 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto ring-8 ring-indigo-50/50 dark:ring-indigo-950/30">
                <LogIn className="w-8 h-8" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Sign in required to apply
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Please sign in with your jobseeker account to submit an application for{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{job.title}</strong> and track its live status.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button variant="primary" size="md" icon={LogIn} onClick={handleGoToLogin}>
                  Sign In to Apply
                </Button>
                <Button variant="outline" size="md" icon={UserPlus} onClick={handleGoToRegister}>
                  Create Jobseeker Account
                </Button>
              </div>
            </div>
          ) : !isJobseeker ? (
            /* NON-JOBSEEKER ROLE NOTICE */
            <div className="py-6 text-center space-y-5 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto ring-8 ring-amber-50/50 dark:ring-amber-950/30">
                <ShieldAlert className="w-8 h-8" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Jobseeker Account Required
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  You are currently signed in as{' '}
                  <strong className="capitalize text-slate-800 dark:text-slate-200">
                    {authUser?.role}
                  </strong>
                  . Only jobseeker accounts can submit job applications.
                </p>
              </div>

              <Button variant="outline" size="md" onClick={onClose}>
                Close
              </Button>
            </div>
          ) : isSubmittedSuccess ? (
            /* SUCCESS CONFIRMATION VIEW */
            <div className="py-6 text-center space-y-5 animate-fade-in">
              <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto ring-8 ring-emerald-50 dark:ring-emerald-950/30">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  Submitted
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                  Application Submitted!
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-2 leading-relaxed">
                  Your application for{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{job.title}</strong> at{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{job.company}</strong> has been saved to your JobShield account.
                </p>
              </div>

              {/* Application Details Summary Card */}
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 max-w-md mx-auto text-left space-y-2.5 text-xs">
                {applicationRef && (
                  <div className="flex justify-between items-center border-b border-slate-200/60 dark:border-slate-700 pb-2 gap-2">
                    <span className="text-slate-400 shrink-0">Application ID</span>
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 truncate">
                      {applicationRef}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center border-b border-slate-200/60 dark:border-slate-700 pb-2">
                  <span className="text-slate-400">Applicant Name</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {formState.fullName}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200/60 dark:border-slate-700 pb-2">
                  <span className="text-slate-400">Applicant Email</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {formState.email}
                  </span>
                </div>
                {resumeFile?.name && (
                  <div className="flex justify-between items-center border-b border-slate-200/60 dark:border-slate-700 pb-2">
                    <span className="text-slate-400">Resume Reference</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-indigo-500" />
                      {resumeFile.name}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-1">
                  <span className="text-slate-400">Application Status</span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Pending
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                <Button
                  variant="primary"
                  size="md"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={handleViewInApplications}
                >
                  View in My Applications
                </Button>
                <Button variant="outline" size="md" onClick={onClose}>
                  Done
                </Button>
              </div>
            </div>
          ) : (
            /* AUTHENTICATED JOBSEEKER APPLICATION FORM */
            <form onSubmit={handleSubmit} className="space-y-6">
              {isDemoJob && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 p-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Offline demo listings cannot be submitted to the MongoDB backend. Please refresh the live feed to apply to real jobs.
                  </span>
                </div>
              )}

              {isAlreadyApplied && (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 p-3 flex items-center justify-between gap-3 text-xs text-emerald-800 dark:text-emerald-200">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      You have already applied for this job (status:{' '}
                      <strong className="capitalize">
                        {existingApplication?.status || 'pending'}
                      </strong>
                      ).
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={handleViewInApplications}
                  >
                    View Application
                  </Button>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-3 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Section 1: Candidate Contact Info */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  1. Candidate Details
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formState.fullName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      readOnly
                      value={formState.email}
                      className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 px-3 py-2.5 focus:outline-none cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formState.phone}
                      onChange={handleChange}
                      placeholder="+91 00000 00000"
                      className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Current Location
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formState.location}
                      onChange={handleChange}
                      placeholder="e.g. Ahmedabad, India"
                      className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Resume / CV Reference */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  2. Resume / Curriculum Vitae
                </h4>

                <input
                  id={resumeInputId}
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="sr-only"
                />

                {resumeFile ? (
                  <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {resumeFile.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {resumeFile.size} • {resumeFile.uploadedAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleOpenFilePicker}
                        disabled={isSubmitting}
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        Change
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={handleOpenFilePicker}
                    className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-800/30"
                  >
                    <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Click to select your resume file
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      PDF, DOCX, or DOC up to 5 MB (filename recorded with application)
                    </p>
                  </div>
                )}

                {resumeError && (
                  <div
                    role="alert"
                    className="mt-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{resumeError}</span>
                  </div>
                )}
              </div>

              {/* Section 3: Availability */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  3. Availability
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Earliest Start Date / Availability
                    </label>
                    <select
                      name="availability"
                      value={formState.availability}
                      onChange={handleChange}
                      className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="Immediately Available">Immediately Available</option>
                      <option value="1 Week Notice">1 Week Notice</option>
                      <option value="2 Weeks Notice">2 Weeks Notice</option>
                      <option value="1 Month Notice">1 Month Notice</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Legally Authorized to Work?
                    </label>
                    <select
                      name="authorizedToWork"
                      value={formState.authorizedToWork}
                      onChange={handleChange}
                      className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="yes">Yes, I am authorized</option>
                      <option value="sponsorship">Require Sponsorship</option>
                      <option value="no">No</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 4: Cover Letter */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Cover Letter / Message to Employer
                </label>
                <textarea
                  name="coverNote"
                  rows="3"
                  value={formState.coverNote}
                  onChange={handleChange}
                  placeholder="Share a brief introduction or why you are excited about this opportunity..."
                  className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none leading-relaxed"
                />
              </div>

              {/* Modal Footer Controls */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-[11px] text-slate-400">
                  {job.applicationUrl && (
                    <>
                      Prefer direct application?{' '}
                      <a
                        href={job.applicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-0.5 font-medium"
                      >
                        Open external link <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isSubmitting}
                    disabled={isAlreadyApplied || isDemoJob}
                    icon={isSubmitting ? null : CheckCircle}
                  >
                    {isSubmitting
                      ? 'Submitting Application...'
                      : isAlreadyApplied
                        ? 'Already Applied'
                        : 'Submit Application'}
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
