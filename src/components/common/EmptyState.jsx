import React from 'react';
import { SearchX } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  icon: Icon = SearchX,
  title = 'No jobs found',
  description = 'We could not find any job listings matching your search or filter criteria. Try adjusting your search keywords or resetting filters.',
  actionText = 'Clear All Filters',
  onAction,
  secondaryText,
  onSecondaryAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-soft">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-5 ring-8 ring-indigo-50/50 dark:ring-indigo-950/30">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
        {description}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {onAction && actionText && (
          <Button variant="primary" size="md" onClick={onAction}>
            {actionText}
          </Button>
        )}
        {onSecondaryAction && secondaryText && (
          <Button variant="outline" size="md" onClick={onSecondaryAction}>
            {secondaryText}
          </Button>
        )}
      </div>
    </div>
  );
}
