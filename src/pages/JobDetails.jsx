import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import DOMPurify from "dompurify";
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  MapPin,
  Briefcase,
  Clock,
  Building2,
  DollarSign,
  Sparkles,
  Share2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  Target,
  SlidersHorizontal,
  LogIn,
} from "lucide-react";
import { selectJobById, selectJobsLoading } from "../features/jobs/jobsSelectors";
import { fetchJobByIdFromApi } from "../api/jobsApi";
import {
  toggleSaveJob,
  selectIsJobSaved,
} from "../features/savedJobs/savedJobsSlice";
import { selectIsJobApplied } from "../features/applications/applicationsSlice";
import { selectAuthUser, selectIsAuthenticated } from "../features/auth/authSlice";
import {
  fetchJobFraudCheck,
  fetchJobSkillGap,
  fetchJobConsistency,
  selectJobFraudState,
  selectJobSkillGapState,
  selectJobConsistencyState,
} from "../features/intelligence/intelligenceSlice";
import { getCompanyInitials } from "../utils/normalizeJob";
import { checkExperienceMismatch } from "../utils/experienceAnalyzer";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import ApplyModal from "../components/jobs/ApplyModal";

function sanitizeJobDescription(rawHtml) {
  if (!rawHtml) return "";
  try {
    const txt = document.createElement("textarea");
    txt.innerHTML = rawHtml;
    const decoded = txt.value;
    const content = decoded.includes("<") ? decoded : rawHtml;

    return DOMPurify.sanitize(content, {
      ALLOWED_TAGS: [
        "p",
        "b",
        "i",
        "em",
        "strong",
        "a",
        "ul",
        "ol",
        "li",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "br",
        "hr",
        "blockquote",
        "code",
        "pre",
        "span",
        "div",
      ],
      ALLOWED_ATTR: ["href", "target", "rel", "class", "style"],
    });
  } catch {
    return DOMPurify.sanitize(rawHtml);
  }
}

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [fetchedJob, setFetchedJob] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  // Look up job from loaded jobs or saved cached jobs
  const storeJob = useSelector(
    (state) => selectJobById(state, id) || state.savedJobs.cachedJobs[id],
  );
  const jobsLoading = useSelector(selectJobsLoading);
  const authUser = useSelector(selectAuthUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  useEffect(() => {
    setFetchedJob(null);
    setDetailError(null);

    if (!id || storeJob) {
      setDetailLoading(false);
      return;
    }

    const controller = new AbortController();
    setDetailLoading(true);

    fetchJobByIdFromApi(id, { signal: controller.signal })
      .then((data) => {
        setFetchedJob(data);
        setDetailLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setDetailError(err.message || "Failed to load job details.");
        setDetailLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [id, storeJob, retryKey]);

  const job = storeJob || fetchedJob;
  const resolvedJobId = job?.id || id;
  const isDemoJob = Boolean(job?.isFallback);
  const isJobseeker = isAuthenticated && authUser?.role === "jobseeker";

  const isSaved = useSelector((state) => selectIsJobSaved(state, id));
  const isApplied = useSelector((state) => selectIsJobApplied(state, id));
  const fraudState = useSelector((state) =>
    selectJobFraudState(state, resolvedJobId),
  );
  const skillGapState = useSelector((state) =>
    selectJobSkillGapState(state, resolvedJobId),
  );
  const consistencyState = useSelector((state) =>
    selectJobConsistencyState(state, resolvedJobId),
  );

  // Public Rule-Based Fraud Check (for real MongoDB jobs only)
  useEffect(() => {
    if (!job || isDemoJob) return;
    if (!fraudState.data && !fraudState.loading && !fraudState.error) {
      dispatch(fetchJobFraudCheck(job.id));
    }
  }, [dispatch, job, isDemoJob, fraudState.data, fraudState.loading, fraudState.error]);

  // Protected Jobseeker Checks: Skill Gap & Preference Consistency
  useEffect(() => {
    if (!job || isDemoJob || !isJobseeker) return;
    if (!skillGapState.data && !skillGapState.loading && !skillGapState.error) {
      dispatch(fetchJobSkillGap(job.id));
    }
    if (
      !consistencyState.data &&
      !consistencyState.loading &&
      !consistencyState.error
    ) {
      dispatch(fetchJobConsistency(job.id));
    }
  }, [
    dispatch,
    job,
    isDemoJob,
    isJobseeker,
    skillGapState.data,
    skillGapState.loading,
    skillGapState.error,
    consistencyState.data,
    consistencyState.loading,
    consistencyState.error,
  ]);

  if (!job && (detailLoading || jobsLoading)) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto animate-pulse py-4">
        <div className="h-9 w-32 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-200 dark:bg-slate-800 shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-2/3" />
              <div className="h-4 bg-slate-100 dark:bg-slate-800/70 rounded w-1/2" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl" />
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl" />
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl" />
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const isNotFoundError =
    detailError && detailError.toLowerCase().includes("not found");

  if (!job && detailError && !isNotFoundError) {
    return (
      <div className="space-y-4 max-w-3xl mx-auto py-8 animate-fade-in">
        <Button
          variant="ghost"
          size="sm"
          icon={ArrowLeft}
          onClick={() => navigate("/jobs")}
        >
          Back to Jobs
        </Button>
        <ErrorState
          title="Could Not Load Job Details"
          message={detailError}
          onRetry={() => setRetryKey((prev) => prev + 1)}
          isRetrying={detailLoading}
        />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="py-12 animate-fade-in">
        <EmptyState
          title="Job Listing Not Found"
          description="The job listing you requested could not be located in current records. It may have expired or been removed."
          actionText="Back to Find Jobs"
          onAction={() => navigate("/jobs")}
          secondaryText="Go to Dashboard"
          onSecondaryAction={() => navigate("/dashboard")}
        />
      </div>
    );
  }

  const handleToggleSave = () => {
    dispatch(toggleSaveJob(job));
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const sanitizedHtml = sanitizeJobDescription(job.description);

  const experienceCheck = checkExperienceMismatch(
    job.experience,
    job.description,
  );

  const initials = getCompanyInitials(job.company);

  const fraudData = fraudState.data;
  const riskBadgeClass =
    fraudData?.riskLevel === "High"
      ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
      : fraudData?.riskLevel === "Medium"
        ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";

  return (
    <>
      <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
        {/* Navigation / Back bar */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate("/jobs")}
          >
            Back to Jobs
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={Share2}
              onClick={handleShare}
            >
              {copiedShare ? "Link Copied!" : "Share"}
            </Button>
            <Button
              variant={isSaved ? "secondary" : "outline"}
              size="sm"
              icon={Bookmark}
              onClick={handleToggleSave}
              className={
                isSaved
                  ? "text-amber-600 dark:text-amber-400 border-amber-300"
                  : ""
              }
            >
              {isSaved ? "Saved" : "Save Job"}
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={ExternalLink}
              iconPosition="right"
              onClick={() => setIsApplyModalOpen(true)}
            >
              Apply Now
            </Button>
          </div>
        </div>

        {/* Hero Header Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-soft">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md">
                {initials}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {job.title}
                  </h1>
                  {job.isFallback && (
                    <span className="text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded border border-amber-300 dark:border-amber-800">
                      Offline Demo Listing
                    </span>
                  )}
                  {isApplied && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-slate-600 dark:text-slate-400">
                  <span className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                    <Building2 className="w-4 h-4 text-slate-400" />
                    {job.company}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-400" />
                    Posted {job.postedAt}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions in Hero */}
            <div className="w-full sm:w-auto flex sm:flex-col gap-2 shrink-0">
              <Button
                variant="primary"
                size="md"
                icon={ExternalLink}
                iconPosition="right"
                onClick={() => setIsApplyModalOpen(true)}
                className="flex-1 sm:flex-initial"
              >
                Apply Now
              </Button>
            </div>
          </div>

          {/* Key Attributes Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
              <span className="text-slate-400 block mb-0.5">
                Workplace Mode
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                {job.workMode}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
              <span className="text-slate-400 block mb-0.5">
                Employment Type
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-indigo-500" />
                {job.jobType}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
              <span className="text-slate-400 block mb-0.5">Compensation</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-indigo-500" />
                {job.salary}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
              <span className="text-slate-400 block mb-0.5">
                Source Attribution
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {job.applicationUrl ? (
                  <a
                    href={job.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    {job.source || "JobShield"}
                  </a>
                ) : (
                  <span>{job.source || "JobShield"}</span>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Intelligence & Security Insights Grid */}
        {isDemoJob ? (
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-4 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Backend fraud, skill-gap, and preference consistency checks are skipped for offline demo listings.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* 1. Rule-Based Fraud & Verification Risk Check */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {fraudData?.riskLevel === "High" ||
                  fraudData?.riskLevel === "Medium" ? (
                    <ShieldAlert className="w-5 h-5 text-amber-500" />
                  ) : (
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  )}
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Job Safety &amp; Fraud Signal Check
                  </h3>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Rule-Based
                </span>
              </div>

              {fraudState.loading ? (
                <div className="space-y-2 animate-pulse py-2">
                  <div className="h-5 w-28 bg-slate-200 dark:bg-slate-800 rounded-full" />
                  <div className="h-4 w-3/4 bg-slate-100 dark:bg-slate-800/60 rounded" />
                </div>
              ) : fraudState.error ? (
                <div className="text-xs text-rose-600 dark:text-rose-400 space-y-2">
                  <p>{fraudState.error}</p>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => dispatch(fetchJobFraudCheck(job.id))}
                  >
                    Retry Safety Check
                  </Button>
                </div>
              ) : fraudData ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${riskBadgeClass}`}
                    >
                      Risk Level: {fraudData.riskLevel} ({fraudData.riskScore}/100)
                    </span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 capitalize">
                      Company: {fraudData.companyStatus}
                    </span>
                  </div>

                  {fraudData.warnings && fraudData.warnings.length > 0 ? (
                    <ul className="space-y-1.5 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 rounded-xl p-3">
                      {fraudData.warnings.map((w, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      No suspicious payment phrases detected in the job description.
                    </p>
                  )}

                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {fraudData.disclaimer ||
                      "Keyword and verification checks surface warning signals only and are not proof of fraud."}
                  </p>
                </>
              ) : null}
            </div>

            {/* 2. Skill Gap Analyzer (Jobseeker Only) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-500" />
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Skill Gap Analyzer
                  </h3>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Rule-Based Overlap
                </span>
              </div>

              {!isAuthenticated ? (
                <div className="text-xs text-slate-500 dark:text-slate-400 space-y-3 py-1">
                  <p>
                    Sign in with a jobseeker account to compare this job&apos;s required skills against your saved profile skills.
                  </p>
                  <Link to="/login">
                    <Button variant="outline" size="xs" icon={LogIn}>
                      Sign In to Analyze Skills
                    </Button>
                  </Link>
                </div>
              ) : !isJobseeker ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-1">
                  Skill gap analysis is available for jobseeker accounts.
                </p>
              ) : skillGapState.loading ? (
                <div className="space-y-2 animate-pulse py-2">
                  <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-full" />
                  <div className="h-4 w-2/3 bg-slate-100 dark:bg-slate-800/60 rounded" />
                </div>
              ) : skillGapState.error ? (
                <div className="text-xs text-rose-600 dark:text-rose-400 space-y-2">
                  <p>{skillGapState.error}</p>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => dispatch(fetchJobSkillGap(job.id))}
                  >
                    Retry Analysis
                  </Button>
                </div>
              ) : skillGapState.data ? (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Skill Match Score
                      </span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        {skillGapState.data.matchPercentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                        style={{ width: `${skillGapState.data.matchPercentage}%` }}
                      />
                    </div>
                  </div>

                  {skillGapState.data.matchedSkills?.length > 0 && (
                    <div>
                      <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 block mb-1.5">
                        Matched Skills ({skillGapState.data.matchedSkills.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {skillGapState.data.matchedSkills.map((sk) => (
                          <span
                            key={`matched-${sk}`}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {skillGapState.data.missingSkills?.length > 0 && (
                    <div>
                      <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 block mb-1.5">
                        Missing Skills ({skillGapState.data.missingSkills.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {skillGapState.data.missingSkills.map((sk) => (
                          <span
                            key={`missing-${sk}`}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-1">
                    <Link
                      to="/profile"
                      className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Update your skills in Profile →
                    </Link>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        )}

        {/* Consistency Checks Row: Description Verification + User Preference Consistency */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Existing Client-Side Experience Requirement Verification */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                {experienceCheck.status === "mismatch" ? (
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                ) : experienceCheck.status === "consistent" ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-slate-400" />
                )}

                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Experience Requirement Verification
                </h3>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Rule-Based
              </span>
            </div>

            <span
              className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mb-3 ${
                experienceCheck.status === "mismatch"
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  : experienceCheck.status === "consistent"
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {experienceCheck.status === "mismatch"
                ? "Mismatch Detected"
                : experienceCheck.status === "consistent"
                  ? "Verified"
                  : "Unable to Verify"}
            </span>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {experienceCheck.status === "unable_to_verify"
                ? "Required experience information is not available for verification."
                : experienceCheck.message}
            </p>

            {experienceCheck.requirements.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  Requirements found in job description:
                </p>

                {experienceCheck.requirements.map((item, index) => (
                  <span
                    key={index}
                    className="inline-block text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1 rounded-lg mr-2 mb-2"
                  >
                    {item.text}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Backend Jobseeker Preference Consistency Checker */}
          {!isDemoJob && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-indigo-500" />
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Preference Consistency Checker
                  </h3>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Rule-Based
                </span>
              </div>

              {!isAuthenticated ? (
                <div className="text-xs text-slate-500 dark:text-slate-400 space-y-3 py-1">
                  <p>
                    Sign in as a jobseeker to check whether this listing aligns with your saved experience, salary, location, and work-mode preferences.
                  </p>
                  <Link to="/login">
                    <Button variant="outline" size="xs" icon={LogIn}>
                      Sign In to Check Preferences
                    </Button>
                  </Link>
                </div>
              ) : !isJobseeker ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-1">
                  Preference consistency checks are available for jobseeker accounts.
                </p>
              ) : consistencyState.loading ? (
                <div className="space-y-2 animate-pulse py-2">
                  <div className="h-5 w-36 bg-slate-200 dark:bg-slate-800 rounded-full" />
                  <div className="h-4 w-2/3 bg-slate-100 dark:bg-slate-800/60 rounded" />
                </div>
              ) : consistencyState.error ? (
                <div className="text-xs text-rose-600 dark:text-rose-400 space-y-2">
                  <p>{consistencyState.error}</p>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => dispatch(fetchJobConsistency(job.id))}
                  >
                    Retry Check
                  </Button>
                </div>
              ) : consistencyState.data ? (
                <>
                  <span
                    className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${
                      consistencyState.data.isConsistent
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                    }`}
                  >
                    {consistencyState.data.isConsistent
                      ? "Consistent with Your Preferences"
                      : `${consistencyState.data.mismatches.length} Preference Mismatch(es)`}
                  </span>

                  {consistencyState.data.mismatches?.length > 0 ? (
                    <ul className="space-y-1 text-xs text-amber-800 dark:text-amber-300">
                      {consistencyState.data.mismatches.map((mismatch, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{mismatch}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      No mismatches detected against your saved preferences.
                    </p>
                  )}

                  <div className="pt-1">
                    <Link
                      to="/profile"
                      className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Manage preferences in Profile →
                    </Link>
                  </div>
                </>
              ) : null}
            </div>
          )}
        </div>

        {/* Tags Card */}
        {job.tags && job.tags.length > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-soft">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Required Skills &amp; Technologies
            </h3>
            <div className="flex flex-wrap gap-2">
              {job.tags.map((tag, idx) => (
                <span
                  key={`detail-tag-${idx}`}
                  className="text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-lg border border-indigo-200/70 dark:border-indigo-800/60"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Full Sanitized Description Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
            Job Description &amp; Responsibilities
          </h2>

          {sanitizedHtml ? (
            <div
              className="job-prose"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No description text was provided for this posting.
            </p>
          )}

          {/* Bottom Call to Action */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-400">
              Job ID:{" "}
              <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                {job.id}
              </code>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button
                variant={isSaved ? "secondary" : "outline"}
                size="md"
                icon={Bookmark}
                onClick={handleToggleSave}
                className="flex-1 sm:flex-initial"
              >
                {isSaved ? "Saved to Bookmarks" : "Save Job"}
              </Button>
              <Button
                variant="primary"
                size="md"
                icon={ExternalLink}
                iconPosition="right"
                onClick={() => setIsApplyModalOpen(true)}
                className="flex-1 sm:flex-initial"
              >
                Apply Now
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ApplyModal
        job={job}
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
      />
    </>
  );
}
