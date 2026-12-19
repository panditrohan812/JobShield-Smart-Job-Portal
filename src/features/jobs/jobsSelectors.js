/**
 * Selectors for jobs state with intelligent client-side filtering, searching, and sorting.
 */

export const selectAllJobs = (state) => state.jobs.jobs;
export const selectJobsLoading = (state) => state.jobs.loading;
export const selectJobsError = (state) => state.jobs.error;
export const selectSearchQuery = (state) => state.jobs.searchQuery;
export const selectFilters = (state) => state.jobs.filters;
export const selectSortBy = (state) => state.jobs.sortBy;
export const selectPagination = (state) => state.jobs.pagination;
export const selectIsFallbackActive = (state) => state.jobs.isFallbackActive;
export const selectLastFetchedAt = (state) => state.jobs.lastFetchedAt;

/**
 * Intelligent helper to score and filter jobs by keywords and location.
 */
export const selectFilteredJobs = (state) => {
  const jobs = state.jobs.jobs || [];
  const rawQuery = (state.jobs.searchQuery || '').trim().toLowerCase();
  const rawLocation = (state.jobs.filters.location || '').trim().toLowerCase();
  const { workMode, jobType, tag } = state.jobs.filters;
  const sortBy = state.jobs.sortBy;

  // Split query into keywords for flexible multi-word matching
  const queryWords = rawQuery ? rawQuery.split(/[\s,+/]+/).filter(Boolean) : [];
  const locationWords = rawLocation ? rawLocation.split(/[\s,+/]+/).filter(Boolean) : [];

  let results = [];

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    const jobTitle = (job.title || '').toLowerCase();
    const jobCompany = (job.company || '').toLowerCase();
    const jobLoc = (job.location || '').toLowerCase();
    const jobDesc = (job.description || '').toLowerCase();
    const jobTags = Array.isArray(job.tags) ? job.tags.map((t) => String(t).toLowerCase()) : [];
    const isRemote = job.isRemote === true || job.workMode === 'Remote' || jobLoc.includes('remote');

    // 1. KEYWORD / TITLE / TECH SEARCH
    let matchScore = 0;

    if (queryWords.length > 0) {
      // Full exact phrase match bonus
      if (jobTitle.includes(rawQuery)) matchScore += 100;
      else if (jobCompany.includes(rawQuery)) matchScore += 60;
      else if (jobTags.some((t) => t.includes(rawQuery))) matchScore += 50;

      // Check if all query words or at least key terms match
      let allWordsMatched = true;
      let matchedWordCount = 0;

      for (let w = 0; w < queryWords.length; w++) {
        const word = queryWords[w];
        const inTitle = jobTitle.includes(word);
        const inCompany = jobCompany.includes(word);
        const inTags = jobTags.some((t) => t.includes(word));
        const inLoc = jobLoc.includes(word);
        const inDesc = jobDesc.includes(word);

        if (inTitle) matchScore += 40;
        if (inTags) matchScore += 25;
        if (inCompany) matchScore += 20;
        if (inLoc) matchScore += 15;
        if (inDesc) matchScore += 5;

        if (inTitle || inCompany || inTags || inLoc || inDesc) {
          matchedWordCount++;
        } else {
          allWordsMatched = false;
        }
      }

      // If multi-word search, require all words to match across the job record
      if (!allWordsMatched && matchedWordCount < queryWords.length) {
        continue;
      }
    }

    // 2. LOCATION SEARCH
    if (locationWords.length > 0) {
      let locationMatched = false;

      // Special handling for "remote" keyword
      if (rawLocation.includes('remote')) {
        if (isRemote || job.workMode === 'Remote' || jobLoc.includes('remote')) {
          locationMatched = true;
        }
      }

      // Exact substring match
      if (jobLoc.includes(rawLocation)) {
        locationMatched = true;
      }

      // Check each word in location query (e.g. "Berlin", "Germany", "Munich", "San Francisco")
      if (!locationMatched) {
        for (let l = 0; l < locationWords.length; l++) {
          const lWord = locationWords[l];
          if (lWord.length > 1 && jobLoc.includes(lWord)) {
            locationMatched = true;
            break;
          }
        }
      }

      if (!locationMatched) {
        continue;
      }
    }

    // 3. WORK MODE FILTER ('All', 'Remote', 'On-site', 'Hybrid')
    if (workMode && workMode !== 'All') {
      if (workMode === 'Remote') {
        if (!isRemote && job.workMode !== 'Remote') continue;
      } else if (job.workMode !== workMode) {
        continue;
      }
    }

    // 4. EMPLOYMENT TYPE FILTER ('All', 'Full-time', 'Part-time', etc.)
    if (jobType && jobType !== 'All') {
      const typeLower = (job.jobType || '').toLowerCase();
      if (!typeLower.includes(jobType.toLowerCase())) {
        continue;
      }
    }

    // 5. SPECIFIC TAG FILTER
    if (tag && tag !== 'All') {
      const hasTag = job.tags?.some((t) => t.toLowerCase() === tag.toLowerCase());
      if (!hasTag) {
        continue;
      }
    }

    results.push({ job, matchScore });
  }

  // SORTING
  results.sort((a, b) => {
    // If a search query was entered and user hasn't explicitly chosen title sort,
    // order by highest match relevance first, then newest timestamp
    if (rawQuery && (sortBy === 'latest' || !sortBy)) {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      return (b.job.rawTimestamp || 0) - (a.job.rawTimestamp || 0);
    }

    if (sortBy === 'latest') {
      return (b.job.rawTimestamp || 0) - (a.job.rawTimestamp || 0);
    }
    if (sortBy === 'title-asc') {
      return (a.job.title || '').localeCompare(b.job.title || '');
    }
    if (sortBy === 'title-desc') {
      return (b.job.title || '').localeCompare(a.job.title || '');
    }
    if (sortBy === 'company-asc') {
      return (a.job.company || '').localeCompare(b.job.company || '');
    }
    return 0;
  });

  return results.map((r) => r.job);
};

/**
 * Returns current page slice of filtered jobs.
 */
export const selectPaginatedJobs = (state) => {
  const filtered = selectFilteredJobs(state);
  const { currentPage, perPage } = state.jobs.pagination;
  const startIndex = (currentPage - 1) * perPage;
  const endIndex = startIndex + perPage;
  return {
    items: filtered.slice(startIndex, endIndex),
    totalCount: filtered.length,
    totalPages: Math.max(1, Math.ceil(filtered.length / perPage)),
    currentPage,
  };
};

/**
 * Find single job by ID.
 */
export const selectJobById = (state, id) => {
  if (!id) return null;
  return (state.jobs.jobs || []).find((j) => String(j.id) === String(id)) || null;
};

/**
 * Aggregate summary statistics for dashboard.
 */
export const selectJobStats = (state) => {
  const jobs = state.jobs.jobs || [];
  const remoteCount = jobs.filter((j) => j.workMode === 'Remote' || j.isRemote).length;
  const hybridCount = jobs.filter((j) => j.workMode === 'Hybrid').length;
  const onSiteCount = jobs.filter((j) => j.workMode === 'On-site').length;
  const uniqueCompanies = new Set(jobs.map((j) => j.company).filter(Boolean));

  return {
    totalLoaded: jobs.length,
    remoteCount,
    hybridCount,
    onSiteCount,
    companiesCount: uniqueCompanies.size,
  };
};

/**
 * Live counts for Workplace Mode buttons: All, Remote, Hybrid, On-site.
 */
export const selectWorkModeCounts = (state) => {
  const jobs = state.jobs.jobs || [];
  const counts = { All: jobs.length, Remote: 0, Hybrid: 0, 'On-site': 0 };
  for (let i = 0; i < jobs.length; i++) {
    const mode = jobs[i].workMode;
    if (counts[mode] !== undefined) {
      counts[mode]++;
    } else {
      counts['On-site']++;
    }
  }
  return counts;
};

/**
 * Live counts for Employment Type dropdown: All, Full-time, Part-time, Contract, Internship.
 */
export const selectJobTypeCounts = (state) => {
  const jobs = state.jobs.jobs || [];
  const counts = { All: jobs.length, 'Full-time': 0, 'Part-time': 0, Contract: 0, Internship: 0 };
  for (let i = 0; i < jobs.length; i++) {
    const type = jobs[i].jobType;
    if (counts[type] !== undefined) {
      counts[type]++;
    } else {
      counts['Full-time']++;
    }
  }
  return counts;
};

/**
 * Collect most frequent tags with their counts from currently loaded jobs.
 */
export const selectTagCounts = (state, limit = 20) => {
  const jobs = state.jobs.jobs || [];
  const tagCounts = {};
  jobs.forEach((job) => {
    (job.tags || []).forEach((t) => {
      const clean = (t || '').trim();
      if (clean) {
        tagCounts[clean] = (tagCounts[clean] || 0) + 1;
      }
    });
  });

  return Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag, count]) => ({ tag, count }));
};

/**
 * Top tag names list for simple dropdowns.
 */
export const selectTopTags = (state, limit = 20) => {
  return selectTagCounts(state, limit).map((item) => item.tag);
};

/**
 * Pre-computes job counts for quick search pills.
 */
export const selectQuickPillCounts = (state) => {
  const jobs = state.jobs.jobs || [];
  const keywords = ['React', 'Frontend', 'Fullstack', 'Engineer', 'Python', 'DevOps'];
  const locations = ['Remote', 'Berlin', 'Munich', 'London', 'Germany'];

  const keywordCounts = {};
  for (const kw of keywords) {
    const kwLower = kw.toLowerCase();
    keywordCounts[kw] = jobs.filter((j) =>
      (j.title || '').toLowerCase().includes(kwLower) ||
      (j.tags || []).some((t) => String(t).toLowerCase().includes(kwLower)) ||
      (j.company || '').toLowerCase().includes(kwLower) ||
      (j.description || '').toLowerCase().includes(kwLower)
    ).length;
  }

  const locationCounts = {};
  for (const loc of locations) {
    const locLower = loc.toLowerCase();
    locationCounts[loc] = jobs.filter((j) => {
      if (locLower === 'remote') {
        return j.isRemote || j.workMode === 'Remote' || (j.location || '').toLowerCase().includes('remote');
      }
      return (j.location || '').toLowerCase().includes(locLower);
    }).length;
  }

  return { keywordCounts, locationCounts };
};

/**
 * Intelligent detector for filter mismatch/clash.
 * If zero results were returned because a tag/mode filter conflicts with query/location,
 * this reveals how many results exist without that restrictive filter.
 */
export const selectFilterMismatchHint = (state) => {
  const rawQuery = (state.jobs.searchQuery || '').trim();
  const rawLocation = (state.jobs.filters.location || '').trim();
  const { workMode, jobType, tag } = state.jobs.filters;

  const hasSpecificFilter = workMode !== 'All' || jobType !== 'All' || tag !== 'All';
  if (!hasSpecificFilter && !rawQuery && !rawLocation) return null;

  const filtered = selectFilteredJobs(state);
  if (filtered.length > 0) return null; // We already have results!

  if (hasSpecificFilter && (rawQuery || rawLocation)) {
    const jobs = state.jobs.jobs || [];
    const relaxed = jobs.filter((job) => {
      const jobTitle = (job.title || '').toLowerCase();
      const jobCompany = (job.company || '').toLowerCase();
      const jobLoc = (job.location || '').toLowerCase();
      const jobDesc = (job.description || '').toLowerCase();
      const jobTags = Array.isArray(job.tags) ? job.tags.map((t) => String(t).toLowerCase()) : [];
      const isRemote = job.isRemote === true || job.workMode === 'Remote' || jobLoc.includes('remote');

      if (rawQuery) {
        const qLower = rawQuery.toLowerCase();
        const matchesQuery =
          jobTitle.includes(qLower) ||
          jobCompany.includes(qLower) ||
          jobTags.some((t) => t.includes(qLower)) ||
          jobDesc.includes(qLower);
        if (!matchesQuery) return false;
      }

      if (rawLocation) {
        const lLower = rawLocation.toLowerCase();
        if (lLower.includes('remote')) {
          if (!isRemote && job.workMode !== 'Remote' && !jobLoc.includes('remote')) return false;
        } else if (!jobLoc.includes(lLower)) {
          return false;
        }
      }

      return true;
    });

    if (relaxed.length > 0) {
      return {
        hasMatchesWithoutFilters: true,
        relaxedCount: relaxed.length,
        query: rawQuery,
        location: rawLocation,
        conflictingTag: tag !== 'All' ? tag : null,
        conflictingWorkMode: workMode !== 'All' ? workMode : null,
        conflictingJobType: jobType !== 'All' ? jobType : null,
      };
    }
  }

  return null;
};

/**
 * Collect distinct locations for quick filtering.
 */
export const selectUniqueLocations = (state, limit = 10) => {
  const jobs = state.jobs.jobs || [];
  const locMap = {};
  jobs.forEach((j) => {
    if (j.location && j.location !== 'Unknown' && j.location !== 'Location not specified') {
      const city = j.location.split(',')[0].trim();
      if (city) locMap[city] = (locMap[city] || 0) + 1;
    }
  });

  return Object.entries(locMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([loc]) => loc);
};
