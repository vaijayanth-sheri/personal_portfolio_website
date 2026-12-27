import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Files that must never be indexed into Gideon's public retrieval corpus
const EXCLUDED_FILES = new Set([
  'README.md',
  'projects/individual-projects/solarops-360.md',
]);

// Patterns stripped from shared index files to enforce strict exclusion boundaries
const EXCLUDED_LINE_PATTERNS = [/solarops\s*-?\s*360/i, /solarops-360\.md/i];

let cachedCorpus = null;
let cachedRoot = null;

/**
 * Parse simple YAML frontmatter (key: value and key: ["a", "b"]) without external dependencies.
 */
export function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { metadata: {}, body: normalized };
  }

  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { metadata: {}, body: normalized };
  }

  const fmBlock = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const metadata = {};

  for (const line of fmBlock.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    let val = line.slice(colonIdx + 1).trim();

    if (val.startsWith('[') && val.endsWith(']')) {
      try {
        metadata[key] = JSON.parse(val);
      } catch {
        metadata[key] = val
          .slice(1, -1)
          .split(',')
          .map((item) => item.trim().replace(/^["']|["']$/g, ''))
          .filter(Boolean);
      }
    } else {
      metadata[key] = val.replace(/^["']|["']$/g, '');
    }
  }

  return { metadata, body };
}

/**
 * Remove excluded project references (e.g. SolarOps360) from index/summary lines.
 */
function sanitizeExcludedLines(text) {
  return text
    .split('\n')
    .filter((line) => !EXCLUDED_LINE_PATTERNS.some((re) => re.test(line)))
    .join('\n')
    .trim();
}

/**
 * Split a Markdown document into section-level chunks while preserving heading hierarchy.
 */
export function chunkMarkdownBySections(docId, title, category, metadata, body) {
  const lines = body.split('\n');
  const sections = [];
  let currentHeading = title || docId;
  let currentLines = [];

  const flush = () => {
    const content = currentLines.join('\n').trim();
    if (!content) return;
    sections.push({
      id: `${docId}#${sections.length}`,
      docId,
      docTitle: title,
      category,
      heading: currentHeading,
      projectStatus: metadata.project_status || null,
      tags: Array.isArray(metadata.tags) ? metadata.tags : [],
      content,
    });
  };

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flush();
      currentHeading = headingMatch[2].trim();
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  flush();

  return sections;
}

async function walkMarkdownFiles(dir, rootDir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const nested = await walkMarkdownFiles(fullPath, rootDir);
      results.push(...nested);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');
      if (!EXCLUDED_FILES.has(relPath)) {
        results.push({ fullPath, relPath });
      }
    }
  }

  return results;
}

export function resolveKnowledgeRoot(customRoot) {
  if (customRoot) return customRoot;

  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(process.cwd(), 'gideon-knowledge'),
    path.resolve(moduleDir, '../../gideon-knowledge'),
    path.resolve(moduleDir, '../../../gideon-knowledge'),
    path.resolve('/var/task', 'gideon-knowledge'),
  ];

  for (const dir of candidates) {
    if (fsSync.existsSync(dir)) {
      return dir;
    }
  }

  return candidates[0];
}

/**
 * Load and cache all approved Markdown knowledge documents and section chunks.
 */
export async function loadKnowledgeBase(options = {}) {
  const rootDir = resolveKnowledgeRoot(options.rootDir);
  if (!options.forceReload && cachedCorpus && cachedRoot === rootDir) {
    return cachedCorpus;
  }

  const files = await walkMarkdownFiles(rootDir, rootDir);
  const documents = [];
  const sections = [];

  for (const { fullPath, relPath } of files) {
    const raw = await fs.readFile(fullPath, 'utf-8');
    const { metadata, body } = parseFrontmatter(raw);
    const cleanedBody = sanitizeExcludedLines(body);

    const docId = relPath.replace(/\.md$/, '');
    const title = metadata.title || path.basename(docId);
    const category = metadata.category || relPath.split('/')[0] || 'general';

    const docSections = chunkMarkdownBySections(docId, title, category, metadata, cleanedBody);

    documents.push({
      id: docId,
      path: relPath,
      title,
      category,
      projectStatus: metadata.project_status || null,
      status: metadata.status || 'unknown',
      tags: Array.isArray(metadata.tags) ? metadata.tags : [],
      body: cleanedBody,
      sections: docSections,
    });

    sections.push(...docSections);
  }

  cachedRoot = rootDir;
  cachedCorpus = {
    rootDir,
    loadedAt: new Date().toISOString(),
    documents,
    sections,
  };

  return cachedCorpus;
}

export function clearKnowledgeCache() {
  cachedCorpus = null;
  cachedRoot = null;
}
