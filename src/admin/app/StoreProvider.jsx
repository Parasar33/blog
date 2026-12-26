import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { commitChange, readMetadata } from '../github/repo.js';
import { commitMessage, readAsBase64, toEntry, IMAGE_TYPES } from '../lib/entries.js';
import { useAuth } from './AuthProvider.jsx';

const StoreContext = createContext(null);

// The repo as the admin sees it: entries straight from the API (no raw-CDN lag), plus every
// write as a single commit with a live log of what it's doing.
export function StoreProvider({ children }) {
  const { gh, session } = useAuth();
  const branch = session?.branch || 'main';
  const [entries, setEntries] = useState([]);
  const [broken, setBroken] = useState(0);
  const [status, setStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [job, setJob] = useState(null); // { title, lines, state: running|done|error, result?, error? }
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (!gh) return;
    setStatus('loading');
    try {
      const data = await readMetadata(gh, branch);
      setEntries(data.entries);
      setBroken(data.broken);
      setStatus('ready');
      setLoadError('');
    } catch (e) {
      setStatus('error');
      setLoadError(e.message);
    }
  }, [gh, branch]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const run = useCallback(
    async (title, message, plan) => {
      if (busy.current) return null;
      busy.current = true;
      const lines = [`$ git commit -m "${message}" && git push`];
      setJob({ title, lines: [...lines], state: 'running' });
      try {
        const result = await commitChange(gh, {
          branch,
          message,
          plan,
          onStep: (line) => {
            lines.push(line);
            setJob((j) => ({ ...j, lines: [...lines] }));
          },
        });
        lines.push(`✓ ${result.sha.slice(0, 7)} on ${branch}`);
        setJob({ title, lines: [...lines], state: 'done', result });
        setEntries(result.entries);
        setBroken(0); // every commit rewrites metadata.json cleanly
        return result;
      } catch (e) {
        lines.push(`error: ${e.message}`);
        setJob({ title, lines: [...lines], state: 'error', error: e.message });
        return null;
      } finally {
        busy.current = false;
      }
    },
    [gh, branch],
  );

  const create = useCallback(
    async (form, file) => {
      const id = Date.now();
      const ext = IMAGE_TYPES[file.type] || file.name.split('.').pop().toLowerCase();
      const imagePath = `images/${id}-${form.slug}.${ext}`;
      const base64 = await readAsBase64(file);
      const entry = toEntry(form, { id, imagePath, timestamp: new Date().toISOString() });
      return run(`add ${entry.title}`, commitMessage('add', form.branch, entry.title), (current) => ({
        entries: [entry, ...current.filter((e) => e.id !== id)],
        add: [{ path: imagePath, base64 }],
      }));
    },
    [run],
  );

  const update = useCallback(
    (original, form) => {
      const entry = toEntry(form, { id: original.id, imagePath: original.imagePath, timestamp: original.timestamp });
      return run(`edit ${entry.title}`, commitMessage('edit', form.branch, entry.title), (current) => {
        if (!current.some((e) => e.id === original.id)) throw new Error('That post no longer exists on main.');
        return { entries: current.map((e) => (e.id === original.id ? entry : e)) };
      });
    },
    [run],
  );

  const remove = useCallback(
    (entry, branchName) =>
      run(`remove ${entry.title}`, commitMessage('remove', branchName, entry.title), (current) => ({
        entries: current.filter((e) => e.id !== entry.id),
        remove: current.some((e) => e.id === entry.id && e.imagePath) ? [entry.imagePath] : [],
      })),
    [run],
  );

  // readMetadata already repaired the text; committing it back makes the fix permanent in the repo.
  const heal = useCallback(
    () => run('repair metadata.json', 'fix(content): repair double-encoded UTF-8 in metadata.json', (current) => ({ entries: current })),
    [run],
  );

  const value = useMemo(
    () => ({ entries, broken, status, loadError, refresh, job, dismissJob: () => setJob(null), create, update, remove, heal }),
    [entries, broken, status, loadError, refresh, job, create, update, remove, heal],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
