import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Bookmark, Trash2, ArrowRight, Search } from 'lucide-react';
import { selectSavedJobs, clearAllSaved } from '../features/savedJobs/savedJobsSlice';
import JobCard from '../components/jobs/JobCard';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';

export default function SavedJobs() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const savedJobs = useSelector(selectSavedJobs);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Saved Jobs
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review and manage positions you have bookmarked for later application.
          </p>
        </div>

        {savedJobs.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              {savedJobs.length} {savedJobs.length === 1 ? 'Job' : 'Jobs'} Saved
            </span>
            <Button
              variant="outline"
              size="sm"
              icon={Trash2}
              onClick={() => dispatch(clearAllSaved())}
            >
              Clear All
            </Button>
          </div>
        )}
      </div>

      {/* Content */}
      {savedJobs.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs yet"
          description="You haven't bookmarked any jobs yet. When browsing positions, click the bookmark icon on any job card to save it here for later review."
          actionText="Browse Available Jobs"
          onAction={() => navigate('/jobs')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {savedJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
