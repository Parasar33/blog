import { repairEntry } from './repair.js';
import { METADATA_URL } from './source.js';
import snapshot from './snapshot.json';
import { shaFor } from '../utils/hash.js';
import { parseDay } from '../utils/date.js';

// Branches are the lanes of the graph. Order here = lane order, left to right.
export const BRANCHES = [
  { id: 'english', label: 'english', note: 'poems, in english' },
  { id: 'hindi', label: 'hindi', note: 'कविताएँ, हिंदी में' },
  { id: 'canvas', label: 'canvas', note: 'sketches & paintings' },
];

function branchOf(raw) {
  const type = String(raw.type || '').toLowerCase();
  if (type === 'sketch' || type === 'painting') return 'canvas';
  return raw.tags.some((t) => t.toLowerCase() === 'hindi') ? 'hindi' : 'english';
}

// "images/1781973519515-shabd.png" -> "shabd.png"
function fileName(path) {
  const base = String(path || '').split('/').pop() || 'untitled';
  return base.replace(/^\d+-/, '').replace(/-\./, '.') || base;
}

// Tags that only repeat what the branch already says are dropped from the decorations.
const REDUNDANT = new Set(['english', 'hindi', 'sketch']);

export function toCommit(rawEntry) {
  const raw = repairEntry(rawEntry);
  const sha = shaFor(raw.id);
  const branch = branchOf(raw);
  const description = String(raw.description || '').trim();
  return {
    id: String(raw.id),
    sha,
    short: sha.slice(0, 7),
    title: String(raw.title || 'untitled').trim(),
    body: /^[.\s]*$/.test(description) ? '' : description,
    branch,
    type: String(raw.type || 'poem').toLowerCase(),
    medium: raw.medium || '',
    tags: raw.tags.filter((t) => !REDUNDANT.has(t.toLowerCase())).map((t) => t.toLowerCase()),
    date: parseDay(raw.creationDate),
    pushed: raw.timestamp ? new Date(raw.timestamp) : null,
    imagePath: raw.imagePath,
    file: `${branch}/${fileName(raw.imagePath)}`,
    lang: branch === 'hindi' ? 'hi' : 'en',
  };
}

export function toLog(list) {
  return (Array.isArray(list) ? list : [])
    .filter((e) => e && e.id && e.imagePath)
    .map(toCommit)
    .sort((a, b) => b.date - a.date || Number(b.id) - Number(a.id));
}

// Live data from the repo; the bundled snapshot only covers a failed fetch (offline, GitHub down).
export async function fetchLog(signal) {
  try {
    const res = await fetch(METADATA_URL, { cache: 'no-cache', signal });
    if (!res.ok) throw new Error(`metadata.json ${res.status}`);
    return { commits: toLog(await res.json()), source: 'origin' };
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return { commits: toLog(snapshot), source: 'snapshot' };
  }
}
