import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bookmark,
  MapPin,
  Briefcase,
  Clock,
  ExternalLink,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Building2,
  DollarSign
} from 'lucide-react';
import { toggleSaveJob, selectIsJobSaved } from '../../features/savedJobs/savedJobsSlice';
import { selectIsJobApplied } from '../../features/applications/applicationsSlice';
import { getCompanyInitials } from '../../utils/normalizeJob';
import Button from '../common/Button';
import ApplyModal from './ApplyModal';

// Helper to strip HTML tags for card excerpt
function stripHtml(html) {
  if (!html) return '';
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

// Generate pleasing deterministic gradient for company avatar
function getAvatarGradient(name = '') {
  const gradients = [
    'from-indigo-500 to-purple-600',
    'from-blue-500 to-cyan-600',
    'from-violet-500 to-indigo-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
  ];
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }
  return gradients[sum % gradients.length];
}

export default function JobCard({ job }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  const isSaved = useSelector((state) => selectIsJobSaved(state, job.id));
  const isApplied = useSelector((state) => selectIsJobApplied(state, job.id));

  const handleToggleSave = (e) => {
    e.stopPropagation();
    dispatch(toggleSaveJob(job));
  };

  const handleCardClick = () => {
    navigate(`/jobs/${job.id}`);
  };

  const plainExcerpt = stripHtml(job.description).slice(0, 160).trim();
  const initials = getCompanyInitials(job.company);
  const avatarGradient = getAvatarGradient(job.company);

  return (
    <>
      <div
        onClick={handleCardClick}
        className="group relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 rounded-2xl p-5 sm:p-6 shadow-soft hover:shadow-soft-lg transition-all duration-200 flex flex-col justify-between cursor-pointer"
      >
        <div>
          {/* Header Row: Company Logo / Initials + Title & Company + Save Button */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${avatarGradient} text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-sm`}
                title={job.company}
              >
                {initials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                    {job.title}
                  </h3>
                  {job.isFallback && (
                    <span className="text-[10px] font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 px-1.5 py-0.5 rounded border border-amber-300 dark:border-amber-800 shrink-0">
                      Demo Data
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[180px]">
                    {job.company}
                  </span>
                </div>
              </div>
            </div>

            {/* Bookmark button */}
            <button
              type="button"
              onClick={handleToggleSave}
              className={`p-2 rounded-xl transition-colors duration-150 border shrink-0 ${isSaved
                ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/60'
                : 'bg-slate-50 text-slate-400 border-slate-200 hover:text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 dark:hover:text-white'
                }`}
              title={isSaved ? 'Remove from saved' : 'Save job'}
              aria-label={isSaved ? 'Remove job from saved' : 'Save this job'}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Key Job Meta Badges */}
          <div className="flex flex-wrap items-center gap-2 mt-4 text-xs">
            {/* Work mode badge */}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium ${job.workMode === 'Remote'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50'
                : job.workMode === 'Hybrid'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800/50'
                  : 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                }`}
            >
              <Sparkles className="w-3 h-3" />
              {job.workMode}
            </span>

            {/* Location */}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
              <MapPin className="w-3 h-3 text-slate-400" />
              <span className="truncate max-w-[140px]">{job.location || 'Unknown'}</span>
            </span>

            {/* Employment Type */}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
              <Briefcase className="w-3 h-3 text-slate-400" />
              {job.jobType || 'Unknown'}
            </span>

            {/* Salary */}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
              <DollarSign className="w-3 h-3 text-slate-400" />
              {job.salary || 'Not disclosed'}
            </span>
          </div>

          {/* Description Excerpt */}
          <p className="mt-3.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {plainExcerpt || 'No description provided for this listing.'}
          </p>

          {/* Tags */}
          {job.tags && job.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3.5">
              {job.tags.slice(0, 4).map((tag, idx) => (
                <span
                  key={`${job.id}-tag-${idx}`}
                  className="text-[11px] font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-md border border-slate-200/80 dark:border-slate-700/60"
                >
                  {tag}
                </span>
              ))}
              {job.tags.length > 4 && (
                <span className="text-[10px] text-slate-400 self-center">
                  +{job.tags.length - 4} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer Area */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
          {/* Posted Date & Attribution */}
          <div className="flex flex-col">
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {job.postedAt || 'Unknown'}
            </span>
            <span className="text-[10px] text-slate-400">
              Source:{' '}
              {typeof job.applicationUrl === 'string' &&
              /^https?:\/\//i.test(job.applicationUrl.trim()) ? (
                <a
                  href={job.applicationUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-indigo-600 underline"
                >
                  {job.source || 'JobShield'}
                </a>
              ) : (
                <span>{job.source || 'JobShield'}</span>
              )}
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {isApplied && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-md border border-emerald-200 dark:border-emerald-800/60">
                <CheckCircle2 className="w-3 h-3" /> Applied
              </span>
            )}

            <Button
              variant="outline"
              size="xs"
              onClick={() => navigate(`/jobs/${job.id}`)}
              icon={ChevronRight}
              iconPosition="right"
            >
              Details
            </Button>

            <Button
              variant="primary"
              size="xs"
              icon={ExternalLink}
              iconPosition="right"
              onClick={() => setIsApplyModalOpen(true)}
            >
              Apply
            </Button>
          </div>
        </div>
      </div>

      {/* External Apply Modal */}
      <ApplyModal
        job={job}
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
      />
    </>
  );
}
