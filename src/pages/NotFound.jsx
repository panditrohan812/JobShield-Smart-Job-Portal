import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Home, Search } from 'lucide-react';
import Button from '../components/common/Button';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 animate-fade-in">
      <div className="w-20 h-20 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-6 shadow-soft ring-8 ring-indigo-50/50 dark:ring-indigo-950/30">
        <Compass className="w-10 h-10 animate-spin-slow" />
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
        404 — Page Not Found
      </span>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-3">
        Lost in Your Job Search?
      </h1>

      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-8 leading-relaxed">
        The page or job listing you are looking for doesn't exist or has been moved to another location.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="primary"
          size="md"
          icon={Home}
          onClick={() => navigate('/dashboard')}
        >
          Return to Dashboard
        </Button>
        <Button
          variant="outline"
          size="md"
          icon={Search}
          onClick={() => navigate('/jobs')}
        >
          Browse All Jobs
        </Button>
      </div>
    </div>
  );
}
