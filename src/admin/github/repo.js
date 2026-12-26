import { repairEntry } from '../../data/repair.js';
import { REPO } from '../../data/source.js';
import { RAW, REPO_PATH } from './client.js';

export const METADATA_PATH = 'content/metadata.json';

const sortEntries = (list) =>
  [...list].sort(
    (a, b) => String(b.creationDate).localeCompare(String(a.creationDate)) || Number(b.id) - Number(a.id),
  );

// Read metadata.json as UTF-8 text (the raw media type), then peel off any old mojibake.
// `broken` counts entries that needed repair, so the UI can offer to commit a clean file.
export async function readMetadata(gh, ref = REPO.branch) {
  let text;
  try {
    text = await gh(`${REPO_PATH}/contents/${METADATA_PATH}?ref=${encodeURIComponent(ref)}`, { accept: RAW });
  } catch (e) {
    if (e.status === 404) return { entries: [], broken: 0 };
    throw e;
  }
  const raw = JSON.parse(text);
  const list = Array.isArray(raw) ? raw : [];
  const entries = list.map(repairEntry);
  const broken = entries.filter((e, i) => JSON.stringify(e) !== JSON.stringify(list[i])).length;
  return { entries: sortEntries(entries), broken };
}

/**
 * Make ONE commit on the branch: upload new files, delete old ones and rewrite metadata.json
 * together, through the Git Data API. Nothing is half-written: the branch only moves at the end,
 * and only fast-forward. If someone else pushed in between, it re-reads and tries again.
 *
 * plan(entries) -> { entries, add?: [{ path, base64 }], remove?: [path] }
 */
export async function commitChange(gh, { branch = REPO.branch, message, plan, onStep = () => {} }) {
  const blobCache = new Map();

  for (let attempt = 1; attempt <= 3; attempt++) {
    onStep('resolving HEAD');
    const ref = await gh(`${REPO_PATH}/git/ref/heads/${branch}`);
    const headSha = ref.object.sha;
    const head = await gh(`${REPO_PATH}/git/commits/${headSha}`);

    onStep(`reading ${METADATA_PATH} @ ${headSha.slice(0, 7)}`);
    const { entries: current } = await readMetadata(gh, headSha);
    const next = plan(current);

    const tree = [];
    for (const file of next.add || []) {
      if (!blobCache.has(file.path)) {
        onStep(`uploading blob ${file.path}`);
        const blob = await gh(`${REPO_PATH}/git/blobs`, {
          method: 'POST',
          body: { content: file.base64, encoding: 'base64' },
        });
        blobCache.set(file.path, blob.sha);
      }
      tree.push({ path: file.path, mode: '100644', type: 'blob', sha: blobCache.get(file.path) });
    }
    for (const path of next.remove || []) {
      tree.push({ path, mode: '100644', type: 'blob', sha: null });
    }
    // Text entries in a tree are stored as UTF-8 by GitHub — no base64 round-trip to get wrong.
    tree.push({
      path: METADATA_PATH,
      mode: '100644',
      type: 'blob',
      content: `${JSON.stringify(sortEntries(next.entries), null, 2)}\n`,
    });

    onStep('writing tree');
    const newTree = await gh(`${REPO_PATH}/git/trees`, { method: 'POST', body: { base_tree: head.tree.sha, tree } });

    onStep('creating commit');
    const commit = await gh(`${REPO_PATH}/git/commits`, {
      method: 'POST',
      body: { message, tree: newTree.sha, parents: [headSha] },
    });

    onStep(`pushing ${commit.sha.slice(0, 7)} → ${branch}`);
    try {
      await gh(`${REPO_PATH}/git/refs/heads/${branch}`, { method: 'PATCH', body: { sha: commit.sha, force: false } });
    } catch (e) {
      // 422 = not a fast-forward: the branch moved under us. Re-read and rebuild on the new HEAD.
      if (e.status === 422 && attempt < 3) {
        onStep('branch moved — rebasing and retrying');
        continue;
      }
      throw e;
    }
    return { sha: commit.sha, url: `https://github.com/${REPO.owner}/${REPO.name}/commit/${commit.sha}`, entries: sortEntries(next.entries) };
  }
  throw new Error('Could not push after 3 attempts.');
}
