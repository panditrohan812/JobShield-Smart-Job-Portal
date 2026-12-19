import React from 'react';
import { AlertTriangle, RefreshCw, Database } from 'lucide-react';
import Button from './Button';

export default function ErrorState({
  title = 'Unable to Load Live Jobs',
  message = 'There was an issue connecting to the JobShield backend API. Please verify the backend server is running and try again.',
  onRetry,
  isRetrying = false,
  onEnableDemoData,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/40 rounded-2xl shadow-soft">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-5 ring-8 ring-rose-50/50 dark:ring-rose-950/30">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h3 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg mb-6 leading-relaxed">
        {message}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <Button
            variant="primary"
            size="md"
            icon={RefreshCw}
            isLoading={isRetrying}
            onClick={onRetry}
          >
            Retry Live API Request
          </Button>
        )}
        {onEnableDemoData && (
          <Button
            variant="outline"
            size="md"
            icon={Database}
            onClick={onEnableDemoData}
          >
            Explore with Demo Data (Offline)
          </Button>
        )}
      </div>

      <div className="mt-6 text-xs text-slate-600 dark:text-slate-400 max-w-md bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
        Note: JobShield fetches active job listings from your MongoDB backend. You can retry at any time or explore using local demo data labeled accordingly.
      </div>
    </div>
  );
}
