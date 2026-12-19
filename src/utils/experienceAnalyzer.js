function cleanText(description = "") {
  return (
    description
      // Decode HTML tags
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&nbsp;|&amp;nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")

      // Remove HTML tags
      .replace(/<[^>]*>/g, " ")

      // Clean extra spaces
      .replace(/\s+/g, " ")
      .toLowerCase()
  );
}

export function extractExperience(description = "") {
  const text = cleanText(description);

  const pattern =
    /\b(?:(at least|minimum of|min\.?)\s*)?(\d+)\s*(?:-|to)\s*(\d+)\s*\+?\s*(?:years?|yrs?)(?:\s+of)?\s+experience\b|\b(?:(at least|minimum of|min\.?)\s*)?(\d+)\s*(\+)?\s*(?:years?|yrs?)(?:\s+of)?\s+experience\b/g;

  const results = [];
  let match;

  while ((match = pattern.exec(text)) !== null) {
    let min;
    let max;

    if (match[2] !== undefined) {
      // Range: 2-4 years experience
      min = Number(match[2]);
      max = Number(match[3]);
    } else {
      // Single value: 3+ years or at least 3 years
      min = Number(match[5]);
      max = match[4] || match[6] ? null : min;
    }

    results.push({
      min,
      max,
      text: match[0].trim(),
    });
  }

  return results;
}

export function checkExperienceMismatch(listingExperience, description) {
  const requirements = extractExperience(description);

  if (
    listingExperience === null ||
    listingExperience === undefined ||
    String(listingExperience).trim() === ""
  ) {
    return {
      status: "unable_to_verify",
      message: "Structured experience requirement is not available.",
      requirements,
    };
  }

  if (requirements.length === 0) {
    return {
      status: "unable_to_verify",
      message: "Experience requirement was not found in the description.",
      requirements: [],
    };
  }

  const listing = String(listingExperience).match(/\d+/g)?.map(Number);

  if (!listing || listing.length === 0) {
    return {
      status: "unable_to_verify",
      message: "Listing experience format could not be understood.",
      requirements,
    };
  }

  const listingMin = listing[0];
  const listingMax = listing[1] ?? listing[0];

  const mismatch = requirements.some((item) => {
    const descriptionMax = item.max ?? Infinity;

    return item.min > listingMax || descriptionMax < listingMin;
  });

  return {
    status: mismatch ? "mismatch" : "consistent",
    message: mismatch
      ? "Experience requirements do not match."
      : "Experience requirements appear consistent.",
    requirements,
  };
}