const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'could', 'did', 'do', 'does',
  'for', 'from', 'had', 'has', 'have', 'he', 'her', 'here', 'him', 'his', 'how', 'i',
  'in', 'is', 'it', 'its', 'me', 'more', 'my', 'of', 'on', 'or', 'our', 'please', 'she',
  'should', 'so', 'some', 'tell', 'that', 'the', 'their', 'them', 'there', 'these',
  'they', 'this', 'to', 'us', 'was', 'we', 'were', 'what', 'when', 'where', 'which',
  'who', 'why', 'will', 'with', 'would', 'you', 'your', 'about', 'show', 'give', 'know',
]);

// Domain synonyms & query expansion for accurate lightweight keyword matching
const QUERY_SYNONYMS = {
  cv: ['experience', 'education', 'skills', 'background'],
  resume: ['experience', 'education', 'skills', 'background'],
  job: ['experience', 'swm', 'work', 'career', 'opportunities'],
  work: ['experience', 'swm', 'responsibilities', 'working'],
  swm: ['stadtwerke', 'munchen', 'munich', 'utility', 'experience'],
  munich: ['swm', 'stadtwerke', 'germany', 'grid'],
  study: ['education', 'degree', 'msc', 'nordhausen', 'rosenheim', 'griet'],
  university: ['education', 'degree', 'nordhausen', 'rosenheim', 'griet'],
  degree: ['education', 'msc', 'btech', 'academic'],
  thesis: ['master', 'nordhausen', 'pyqt5', 'oemof', 'pvlib', 'education'],
  email: ['contact', 'reach', 'linkedin', 'github'],
  hire: ['contact', 'opportunities', 'interests', 'full-time'],
  reach: ['contact', 'email', 'linkedin', 'github'],
  tech: ['skills', 'technologies', 'tools', 'stack'],
  stack: ['skills', 'technologies', 'tools'],
  solar: ['pv', 'pvlib', 'pvgis', 'autolayout', 'inverter', 'yield'],
  wind: ['windpowerlib', 'turbine', 'hybrid'],
  grid: ['pypsa', 'paccem', 'gridaware', 'explorer', 'electricity', 'network'],
  ev: ['gridaware', 'pv-invest', 'configurator', 'charging', 'electric'],
  jupyter: ['workflow', 'plot', 'vscode', 'notebook'],
  sql: ['postgres', 'postgresql', 'database', 'swm'],
  database: ['postgres', 'postgresql', 'supabase', 'sql'],
  languages: ['qualifications', 'english', 'german', 'telugu', 'hindi'],
};

const CATEGORY_INTENT_HINTS = [
  { pattern: /\b(who is|about sheri|background|introduce|bio|summary)\b/i, categories: ['identity', 'public-information'] },
  { pattern: /\b(education|degree|university|study|studying|msc|btech|thesis|languages|certif)\b/i, categories: ['education'] },
  { pattern: /\b(experience|work|job|swm|stadtwerke|intern|techno|responsibilit)\b/i, categories: ['experience'] },
  { pattern: /\b(skill|tech|stack|python|sql|pypsa|pvlib|react|fastapi|domain|expertise)\b/i, categories: ['skills', 'projects'] },
  { pattern: /\b(project|projects|built|build|portfolio|demo|github|repo|tool|tools|app|apps)\b/i, categories: ['projects'] },
  { pattern: /\b(contact|email|linkedin|github|behance|hire|collaborat|reach)\b/i, categories: ['public-information', 'interests'] },
  { pattern: /\b(interest|career|role|roles|looking for|seeking|goal)\b/i, categories: ['interests', 'identity'] },
  { pattern: /\b(gideon|yourself|who are you)\b/i, categories: ['identity', 'public-information', 'projects'] },
];

export function tokenize(text) {
  if (!text) return [];
  const normalized = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+#.-]+/g, ' ');

  return normalized
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function expandTerms(tokens) {
  const expanded = new Map();
  for (const token of tokens) {
    expanded.set(token, Math.max(expanded.get(token) || 0, 1.0));
    const syns = QUERY_SYNONYMS[token];
    if (syns) {
      for (const syn of syns) {
        if (!expanded.has(syn)) {
          expanded.set(syn, 0.55);
        }
      }
    }
  }
  return expanded;
}

function detectPreferredCategories(query) {
  const preferred = new Set();
  for (const hint of CATEGORY_INTENT_HINTS) {
    if (hint.pattern.test(query)) {
      hint.categories.forEach((c) => preferred.add(c));
    }
  }
  return preferred;
}

function countOccurrences(haystack, needle) {
  if (!needle || !haystack) return 0;
  let count = 0;
  let idx = 0;
  while ((idx = haystack.indexOf(needle, idx)) !== -1) {
    count += 1;
    idx += needle.length;
  }
  return count;
}

function scoreSection(section, queryLower, termWeights, preferredCategories) {
  const titleLower = section.docTitle.toLowerCase();
  const headingLower = section.heading.toLowerCase();
  const contentLower = section.content.toLowerCase();
  const tagsLower = section.tags.join(' ').toLowerCase();
  const docIdLower = section.docId.toLowerCase();

  let score = 0;
  let matchedTerms = 0;

  // Direct phrase match against document title or project name is a strong signal
  const cleanTitle = titleLower.replace(/[^a-z0-9\s]/g, ' ').trim();
  if (cleanTitle.length >= 4 && queryLower.includes(cleanTitle)) {
    score += 18;
  }

  for (const [term, weight] of termWeights.entries()) {
    let termHit = false;

    if (titleLower.includes(term) || docIdLower.includes(term) || section.category.includes(term)) {
      score += 5.0 * weight;
      termHit = true;
    }
    if (tagsLower.includes(term)) {
      score += 4.0 * weight;
      termHit = true;
    }
    if (headingLower.includes(term)) {
      score += 3.0 * weight;
      termHit = true;
    }

    const bodyHits = countOccurrences(contentLower, term);
    if (bodyHits > 0) {
      // Dampened TF so long sections do not drown out focused matches
      score += Math.min(bodyHits, 5) * 1.4 * weight;
      termHit = true;
    }

    if (termHit) matchedTerms += 1;
  }

  // Reward multi-term coverage
  if (termWeights.size > 1 && matchedTerms > 1) {
    score *= 1 + Math.min(matchedTerms / termWeights.size, 1) * 0.45;
  }

  // Mild category boost when user intent matches document category
  if (preferredCategories.has(section.category)) {
    score += 3.0;
  }

  return score;
}

/**
 * Retrieve the most relevant knowledge sections for a visitor's question
 * (optionally enriched with the previous user turn for follow-up questions).
 *
 * Modular interface designed so semantic / embedding retrieval can be added
 * later without changing callers.
 */
export function retrieveKnowledge(corpus, query, options = {}) {
  const {
    history = [],
    maxSections = 8,
    maxChars = 7500,
    minScore = 2.0,
    activeZone = null,
  } = options;

  // Include the most recent user message if the current question is a short follow-up
  let effectiveQuery = (query || '').trim();
  const isShortFollowUp = effectiveQuery.split(/\s+/).length <= 7;
  if (isShortFollowUp && Array.isArray(history) && history.length > 0) {
    const prevUserMsgs = history
      .filter((m) => m.role === 'user' && typeof m.text === 'string')
      .slice(-2)
      .map((m) => m.text);
    if (prevUserMsgs.length > 0) {
      effectiveQuery = `${effectiveQuery} ${prevUserMsgs.join(' ')}`;
    }
  }

  const queryLower = effectiveQuery.toLowerCase();
  const tokens = tokenize(effectiveQuery);
  const termWeights = expandTerms(tokens);
  const preferredCategories = detectPreferredCategories(effectiveQuery);

  // Subtle zone hint only if the query itself has no explicit category match
  if (preferredCategories.size === 0 && activeZone) {
    const zoneMap = {
      home: 'identity',
      about: 'identity',
      experience: 'experience',
      projects: 'projects',
      skills: 'skills',
      capabilities: 'skills',
      contact: 'public-information',
    };
    if (zoneMap[activeZone]) {
      preferredCategories.add(zoneMap[activeZone]);
    }
  }

  const scored = corpus.sections
    .map((section) => ({
      section,
      score: scoreSection(section, queryLower, termWeights, preferredCategories),
    }))
    .filter((entry) => entry.score >= minScore)
    .sort((a, b) => b.score - a.score);

  // Select sections with diversity across documents and matched categories so
  // multi-project and multi-intent questions (e.g., education + experience) receive balanced context.
  const selected = [];
  const selectedIds = new Set();
  const perDocCount = new Map();
  let totalChars = 0;

  const tryAdd = (entry, docCap) => {
    if (selected.length >= maxSections || selectedIds.has(entry.section.id)) return false;
    const docHits = perDocCount.get(entry.section.docId) || 0;
    if (docHits >= docCap) return false;

    const sectionChars = entry.section.content.length + entry.section.heading.length + 80;
    if (totalChars + sectionChars > maxChars && selected.length >= 2) return false;

    selected.push(entry);
    selectedIds.add(entry.section.id);
    perDocCount.set(entry.section.docId, docHits + 1);
    totalChars += sectionChars;
    return true;
  };

  // First pass: guarantee top section from each explicitly matched intent category
  if (preferredCategories.size > 1) {
    for (const cat of preferredCategories) {
      const topForCat = scored.find((e) => e.section.category === cat);
      if (topForCat) {
        tryAdd(topForCat, 2);
      }
    }
  }

  // Second pass: fill remaining budget by highest overall score with per-doc diversity
  for (const entry of scored) {
    if (selected.length >= maxSections) break;
    const docCap = selected.length === 0 ? 3 : 2;
    tryAdd(entry, docCap);
  }

  // Build deduplicated source list for transparent citations
  const sourceMap = new Map();
  for (const { section } of selected) {
    if (!sourceMap.has(section.docId)) {
      sourceMap.set(section.docId, {
        docId: section.docId,
        title: section.docTitle,
        category: section.category,
        headings: [],
      });
    }
    const src = sourceMap.get(section.docId);
    if (!src.headings.includes(section.heading)) {
      src.headings.push(section.heading);
    }
  }

  return {
    query: (query || '').trim(),
    sections: selected.map((s) => ({
      ...s.section,
      score: Number(s.score.toFixed(2)),
    })),
    sources: Array.from(sourceMap.values()),
    hasRelevantKnowledge: selected.length > 0,
  };
}

/**
 * Format retrieved sections into a clean, compact context block for the LLM prompt.
 */
export function formatRetrievedContext(retrievalResult) {
  if (!retrievalResult || retrievalResult.sections.length === 0) {
    return 'NO_RELEVANT_KNOWLEDGE_FOUND';
  }

  return retrievalResult.sections
    .map((sec, idx) => {
      const statusNote = sec.projectStatus ? ` | Project Status: ${sec.projectStatus}` : '';
      return [
        `[Source ${idx + 1}: ${sec.docTitle} (${sec.docId}) — Section: ${sec.heading}${statusNote}]`,
        sec.content,
      ].join('\n');
    })
    .join('\n\n---\n\n');
}
