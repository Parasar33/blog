import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BRANCHES, fetchLog } from '../data/posts.js';

const RepoContext = createContext(null);

const norm = (s) => String(s || '').toLocaleLowerCase();

function matches(c, q) {
  if (!q) return true;
  return [c.title, c.body, c.short, c.branch, c.file, c.medium, ...c.tags].some((f) => norm(f).includes(q));
}

// Git-style decorations, computed on the whole history (refs don't move when you filter).
function decorate(commits) {
  const refs = new Map();
  const add = (sha, ref) => refs.set(sha, [...(refs.get(sha) || []), ref]);
  if (commits[0]) add(commits[0].sha, { kind: 'head', label: 'HEAD' });
  for (const b of BRANCHES) {
    const tip = commits.find((c) => c.branch === b.id);
    if (tip) add(tip.sha, { kind: 'branch', label: b.id, branch: b.id });
  }
  const root = commits[commits.length - 1];
  if (root) add(root.sha, { kind: 'root', label: 'root' });
  return refs;
}

const shaFromHash = () => window.location.hash.replace(/^#/, '').toLowerCase();

function writeHash(short) {
  const url = short ? `#${short}` : window.location.pathname + window.location.search;
  window.history.replaceState(null, '', url);
}

export function RepoProvider({ children }) {
  const [status, setStatus] = useState('loading');
  const [source, setSource] = useState(null);
  const [commits, setCommits] = useState([]);
  const [branch, setBranch] = useState('all');
  const [tag, setTag] = useState(null);
  const [query, setQuery] = useState('');
  const [selectedSha, setSelectedSha] = useState(null);
  const [openSha, setOpenSha] = useState(null);
  const pendingScroll = useRef(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchLog(ctrl.signal)
      .then(({ commits: list, source: src }) => {
        setCommits(list);
        setSource(src);
        setStatus('ready');
        const wanted = shaFromHash();
        const hit = wanted && list.find((c) => c.short === wanted || c.sha.startsWith(wanted));
        if (hit) {
          setSelectedSha(hit.sha);
          setOpenSha(hit.sha);
          pendingScroll.current = hit.short;
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });
    return () => ctrl.abort();
  }, []);

  const q = norm(query.trim());
  const visible = useMemo(
    () =>
      commits.filter(
        (c) => (branch === 'all' || c.branch === branch) && (!tag || c.tags.includes(tag)) && matches(c, q),
      ),
    [commits, branch, tag, q],
  );

  const refs = useMemo(() => decorate(commits), [commits]);

  // First/last row of each lane in the visible list, so a lane's line only spans its own commits.
  const laneSpan = useMemo(() => {
    const span = {};
    visible.forEach((c, i) => {
      const s = span[c.branch] || (span[c.branch] = { first: i, last: i });
      s.last = i;
    });
    return span;
  }, [visible]);

  const counts = useMemo(() => {
    const byBranch = { all: commits.length };
    const byTag = {};
    for (const c of commits) {
      byBranch[c.branch] = (byBranch[c.branch] || 0) + 1;
      for (const t of c.tags) byTag[t] = (byTag[t] || 0) + 1;
    }
    return { byBranch, byTag };
  }, [commits]);

  const selected = visible.find((c) => c.sha === selectedSha) || visible[0] || null;
  const opened = openSha ? commits.find((c) => c.sha === openSha) || null : null;

  // Scroll a row into view after the render that made it visible.
  useEffect(() => {
    const short = pendingScroll.current;
    if (!short) return;
    pendingScroll.current = null;
    document.getElementById(`c-${short}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

  const select = useCallback((sha) => setSelectedSha(sha), []);

  const open = useCallback((c) => {
    setSelectedSha(c.sha);
    setOpenSha(c.sha);
    writeHash(c.short);
  }, []);

  const close = useCallback(() => {
    setOpenSha(null);
    writeHash(null);
  }, []);

  // Move the selection (or the open commit) through the visible list.
  const step = useCallback(
    (delta) => {
      if (!visible.length) return;
      const from = opened || selected;
      const i = from ? visible.findIndex((c) => c.sha === from.sha) : -1;
      const next = visible[Math.min(visible.length - 1, Math.max(0, i + delta))];
      if (!next) return;
      setSelectedSha(next.sha);
      pendingScroll.current = next.short;
      if (opened) {
        setOpenSha(next.sha);
        writeHash(next.short);
      }
    },
    [visible, selected, opened],
  );

  // Bring a specific commit into view, clearing filters that hide it.
  const reveal = useCallback(
    (sha) => {
      const c = commits.find((x) => x.sha === sha);
      if (!c) return;
      if (!visible.some((x) => x.sha === sha)) {
        setBranch('all');
        setTag(null);
        setQuery('');
      }
      setSelectedSha(sha);
      pendingScroll.current = c.short;
    },
    [commits, visible],
  );

  const resetFilters = useCallback(() => {
    setBranch('all');
    setTag(null);
    setQuery('');
  }, []);

  const value = {
    status,
    source,
    commits,
    visible,
    refs,
    laneSpan,
    counts,
    branch,
    setBranch,
    tag,
    setTag,
    query,
    setQuery,
    selected,
    select,
    opened,
    open,
    close,
    step,
    reveal,
    resetFilters,
    filtered: branch !== 'all' || !!tag || !!q,
  };

  return <RepoContext.Provider value={value}>{children}</RepoContext.Provider>;
}

export function useRepo() {
  const ctx = useContext(RepoContext);
  if (!ctx) throw new Error('useRepo must be used inside <RepoProvider>');
  return ctx;
}
