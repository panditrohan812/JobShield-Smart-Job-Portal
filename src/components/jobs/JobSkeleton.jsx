import React from 'react';

export default function JobSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-soft animate-shimmer relative overflow-hidden flex flex-col justify-between">
      <div>
        {/* Top Header: Logo placeholder + Job title + Company */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4" />
            <div className="h-4 bg-slate-100 dark:bg-slate-800/60 rounded-md w-1/3" />
          </div>
          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0" />
        </div>

        {/* Badges / Meta row */}
        <div className="flex flex-wrap gap-2 mt-4">
          <div className="h-6 w-20 bg-slate-100 dark:bg-slate-800 rounded-full" />
          <div className="h-6 w-24 bg-slate-100 dark:bg-slate-800 rounded-full" />
          <div className="h-6 w-16 bg-slate-100 dark:bg-slate-800 rounded-full" />
        </div>

        {/* Short description excerpt */}
        <div className="mt-4 space-y-2">
          <div className="h-3.5 bg-slate-100 dark:bg-slate-800/60 rounded w-full" />
          <div className="h-3.5 bg-slate-100 dark:bg-slate-800/60 rounded w-5/6" />
        </div>

        {/* Tags */}
        <div className="flex gap-1.5 mt-4">
          <div className="h-5 w-14 bg-slate-100 dark:bg-slate-800/80 rounded" />
          <div className="h-5 w-16 bg-slate-100 dark:bg-slate-800/80 rounded" />
          <div className="h-5 w-12 bg-slate-100 dark:bg-slate-800/80 rounded" />
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
        <div className="h-4 w-24 bg-slate-100 dark:bg-slate-800 rounded" />
        <div className="flex gap-2">
          <div className="h-8 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          <div className="h-8 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function JobSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, index) => (
        <JobSkeleton key={`skeleton-${index}`} />
      ))}
    </div>
  );
}
