/**
 * Normalizes job documents from the JobShield MongoDB backend (and legacy/fallback shapes)
 * into consistent frontend Job objects used by Redux selectors and UI components.
 */

const WORK_MODE_MAP = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "On-site",
  "on-site": "On-site",
};

const JOB_TYPE_MAP = {
  "full-time": "Full-time",
  fulltime: "Full-time",
  "part-time": "Part-time",
  parttime: "Part-time",
  internship: "Internship",
  contract: "Contract",
};

function normalizeWorkModeValue(rawWorkMode) {
  if (!rawWorkMode || typeof rawWorkMode !== "string") return null;
  return WORK_MODE_MAP[rawWorkMode.trim().toLowerCase()] || null;
}

function normalizeJobTypeValue(rawJobType) {
  if (!rawJobType || typeof rawJobType !== "string") return null;
  return JOB_TYPE_MAP[rawJobType.trim().toLowerCase()] || null;
}

function toUnixSeconds(value) {
  if (!value) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : 0;
}

export function formatTimestamp(timestamp) {
  if (!timestamp) return "Unknown";
  try {
    const date =
      typeof timestamp === "number"
        ? new Date(timestamp * 1000)
        : new Date(timestamp);
    if (isNaN(date.getTime())) return "Unknown";

    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays < 0)
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 30) return `${diffInDays}d ago`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)}mo ago`;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Unknown";
  }
}

/**
 * Normalizes workMode into Remote, Hybrid, or On-site with realistic European/tech heuristics.
 */
export function determineWorkMode(
  isRemote,
  location,
  tags = [],
  description = "",
) {
  const locLower = (location || "").toLowerCase();
  const tagsText = (tags || []).map((t) => String(t).toLowerCase()).join(" ");
  const descLower = (description || "").slice(0, 1500).toLowerCase();

  // 1. Explicit Remote flag or tags
  if (
    isRemote === true ||
    tagsText.includes("remote") ||
    locLower === "remote" ||
    locLower.includes("remote") ||
    locLower.includes("home office") ||
    locLower.includes("homeoffice")
  ) {
    return "Remote";
  }

  // 2. Hybrid keywords in location, tags, or description
  if (
    locLower.includes("hybrid") ||
    tagsText.includes("hybrid") ||
    descLower.includes("hybrid") ||
    descLower.includes("flexible working") ||
    descLower.includes("home-office") ||
    descLower.includes("homeoffice") ||
    descLower.includes("mobiles arbeiten") ||
    descLower.includes("mobile work") ||
    descLower.includes("remotely")
  ) {
    return "Hybrid";
  }

  // 3. Default to On-site
  return "On-site";
}

/**
 * Maps raw multilingual Arbeitnow strings (German, French, English)
 * into standardized English categories: Full-time, Part-time, Contract, Internship.
 */
export function determineJobType(jobTypes, title = "", tags = []) {
  const rawTypes = (
    Array.isArray(jobTypes) ? jobTypes.join(" ") : jobTypes || ""
  ).toLowerCase();
  const titleLower = (title || "").toLowerCase();
  const tagsLower = (tags || []).join(" ").toLowerCase();

  // 1. Internship / Student / Trainee (English, German, French)
  if (
    rawTypes.includes("intern") ||
    rawTypes.includes("praktik") ||
    rawTypes.includes("stage") ||
    rawTypes.includes("werkstudent") ||
    rawTypes.includes("apprentice") ||
    rawTypes.includes("ausbildung") ||
    rawTypes.includes("trainee") ||
    titleLower.includes("intern") ||
    titleLower.includes("praktik") ||
    titleLower.includes("werkstudent")
  ) {
    return "Internship";
  }

  // 2. Part-time (English, German, French)
  if (
    rawTypes.includes("part-time") ||
    rawTypes.includes("part time") ||
    rawTypes.includes("parttime") ||
    rawTypes.includes("teilzeit") ||
    rawTypes.includes("temps partiel") ||
    rawTypes.includes("nebentätigkeit") ||
    titleLower.includes("part-time") ||
    titleLower.includes("teilzeit")
  ) {
    return "Part-time";
  }

  // 3. Contract / Freelance / Temporary (English, German, French)
  // Guard against 'permanent contract' or 'indefinite contract' which are Full-time
  const isPermanent =
    rawTypes.includes("unbefristet") ||
    rawTypes.includes("cdi") ||
    rawTypes.includes("permanent") ||
    rawTypes.includes("indefinite") ||
    rawTypes.includes("fulltime permanent") ||
    rawTypes.includes("full-time") ||
    rawTypes.includes("full time") ||
    rawTypes.includes("festanstellung");

  if (!isPermanent) {
    if (
      rawTypes.includes("freelance") ||
      rawTypes.includes("freiberuf") ||
      rawTypes.includes("selbstständig") ||
      rawTypes.includes("befristet") ||
      rawTypes.includes("fixed term") ||
      rawTypes.includes("cdd") ||
      rawTypes.includes("interim") ||
      rawTypes.includes("temporary") ||
      rawTypes.includes("auto-entrepreneur") ||
      rawTypes.includes("contract")
    ) {
      return "Contract";
    }
  }

  // 4. Full-time / Permanent
  return "Full-time";
}

export function getCompanyInitials(name) {
  if (!name || typeof name !== "string") return "JB";
  const clean = name.replace(/[^a-zA-Z0-9\s]/g, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return name.slice(0, 2).toUpperCase() || "JB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function normalizeJob(rawJob, index = 0) {
  if (!rawJob || typeof rawJob !== "object") {
    return null;
  }

  // Prefer MongoDB _id first, then fallback/legacy id or slug
  const id = String(
    rawJob._id || rawJob.id || rawJob.slug || `job-${index}-${Date.now()}`,
  );
  const title = (rawJob.title || "Untitled Position").trim();
  const company = (
    rawJob.companyName ||
    rawJob.company ||
    rawJob.company_name ||
    "Unknown Company"
  ).trim();
  const location = (
    rawJob.location || (rawJob.remote ? "Remote" : "Location not specified")
  ).trim();
  const description = rawJob.description || "";

  const rawSkills = Array.isArray(rawJob.requiredSkills)
    ? rawJob.requiredSkills
    : Array.isArray(rawJob.tags)
      ? rawJob.tags
      : [];
  const tags = rawSkills
    .filter((t) => typeof t === "string" && t.trim())
    .map((t) => t.trim());

  const workMode =
    normalizeWorkModeValue(rawJob.workMode) ||
    determineWorkMode(rawJob.remote, rawJob.location, tags, description);
  const jobType =
    normalizeJobTypeValue(rawJob.jobType) ||
    determineJobType(rawJob.job_types || rawJob.jobType, title, tags);

  const createdSource =
    rawJob.createdAt || rawJob.created_at || rawJob.postedAt;
  const postedAt = formatTimestamp(createdSource);
  const rawTimestamp = toUnixSeconds(
    rawJob.createdAt || rawJob.created_at || rawJob.rawTimestamp,
  );
  const applicationUrl = rawJob.applicationUrl || rawJob.url || "";
  const salary = rawJob.salary || "Not disclosed";
  const experience = rawJob.experience || rawJob.experience_required || "";
  const source = rawJob._id ? "JobShield" : rawJob.source || "JobShield";

  return {
    id,
    title,
    company,
    location,
    description,
    jobType,
    workMode,
    salary,
    experience,
    tags,
    postedAt,
    applicationUrl,
    source,
    rawTimestamp,
    isRemote:
      rawJob.remote === true ||
      workMode === "Remote" ||
      location.toLowerCase().includes("remote"),
    isActive: rawJob.isActive !== undefined ? Boolean(rawJob.isActive) : true,
    postedBy: rawJob.postedBy || null,
  };
}

export function normalizeJobsList(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((item, idx) => normalizeJob(item, idx)).filter(Boolean);
}
