// Mapping between the admin form and the metadata.json entry shape the blog reads.
// The shape is unchanged from the old blog, so nothing about existing posts has to migrate.

export const KINDS = { english: ['poem'], hindi: ['poem'], canvas: ['sketch', 'painting'] };

const LANG_TAG = { english: 'English', hindi: 'Hindi' };
const AUTO = new Set(['english', 'hindi', 'sketch']);

export function autoTags(branch, kind) {
  if (LANG_TAG[branch]) return [LANG_TAG[branch]];
  return kind === 'sketch' ? ['Sketch'] : [];
}

export function branchOf(entry) {
  const type = String(entry.type || '').toLowerCase();
  if (type === 'sketch' || type === 'painting') return 'canvas';
  return (entry.tags || []).some((t) => String(t).toLowerCase() === 'hindi') ? 'hindi' : 'english';
}

// existing entry -> form values
export function toForm(entry) {
  const branch = branchOf(entry);
  return {
    branch,
    kind: branch === 'canvas' ? String(entry.type).toLowerCase() : 'poem',
    title: entry.title || '',
    description: entry.description || '',
    medium: entry.medium || '',
    date: entry.creationDate || today(),
    extras: (entry.tags || []).filter((t) => !AUTO.has(String(t).toLowerCase())).join(', '),
  };
}

export function parseExtras(text) {
  const seen = new Set();
  return String(text || '')
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase()));
}

// form values (+ the bits a form doesn't own) -> metadata entry
export function toEntry(form, { id, imagePath, timestamp }) {
  const kind = form.branch === 'canvas' ? form.kind : 'poem';
  const extras = parseExtras(form.extras).filter((t) => !AUTO.has(t.toLowerCase()));
  return {
    id,
    title: form.title.trim(),
    type: kind,
    medium: form.branch === 'canvas' ? form.medium.trim() : '',
    dimensions: '',
    creationDate: form.date,
    description: form.description.trim(),
    tags: [...autoTags(form.branch, kind), ...extras],
    imagePath,
    timestamp,
  };
}

// "Ek Kshama Maang Raha Hoon!" -> "ek-kshama-maang-raha-hoon"
export function slugify(text) {
  return String(text || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const commitMessage = (verb, branch, title) => `${verb}(${branch}): ${title}`;

export const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
export const MAX_IMAGE = 8 * 1024 * 1024;

export function readAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Could not read the file.'));
    reader.readAsDataURL(file);
  });
}
