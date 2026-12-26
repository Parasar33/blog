import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../app/StoreProvider.jsx';
import { imageUrl } from '../../../data/source.js';
import { shaFor } from '../../../utils/hash.js';
import { branchOf } from '../../lib/entries.js';
import EditDialog from '../EditDialog/EditDialog.jsx';
import s from './History.module.css';

export default function History() {
  const { entries, status, remove, job } = useStore();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [arming, setArming] = useState(null); // id waiting for the second click
  const running = job?.state === 'running';

  // A delete needs two clicks within 4 seconds.
  useEffect(() => {
    if (!arming) return undefined;
    const t = setTimeout(() => setArming(null), 4000);
    return () => clearTimeout(t);
  }, [arming]);

  const list = useMemo(() => {
    const needle = q.trim().toLocaleLowerCase();
    return entries
      .map((e) => ({ entry: e, short: shaFor(e.id).slice(0, 7), branch: branchOf(e) }))
      .filter(({ entry, short }) =>
        !needle ? true : [entry.title, entry.description, short, ...(entry.tags || [])].some((f) => String(f || '').toLocaleLowerCase().includes(needle)),
      );
  }, [entries, q]);

  return (
    <section className={s.history} aria-labelledby="history-title">
      <header className={s.head}>
        <h2 id="history-title" className={s.cmd}>
          $ git log --oneline <span className={s.n}>{status === 'ready' ? entries.length : '…'}</span>
        </h2>
        <input
          className={s.search}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="filter…"
          aria-label="Filter posts"
        />
      </header>

      {status === 'loading' && <p className={s.empty}>reading metadata.json…</p>}
      {status === 'ready' && list.length === 0 && <p className={s.empty}>nothing matches.</p>}

      <ol className={s.list}>
        {list.map(({ entry, short, branch }) => (
          <li key={entry.id} className={s.item} data-branch={branch}>
            <span className={s.thumb}>
              <img src={imageUrl(entry.imagePath)} alt="" loading="lazy" />
            </span>
            <span className={s.info}>
              <span className={s.line}>
                <span className={s.sha}>{short}</span>
                <span className={s.branch}>{branch}</span>
                <span className={s.date}>{entry.creationDate}</span>
              </span>
              <span className={s.title} lang={branch === 'hindi' ? 'hi' : 'en'}>
                {entry.title}
              </span>
            </span>
            <span className={s.actions}>
              <button type="button" onClick={() => setEditing(entry)} disabled={running}>
                edit
              </button>
              <button
                type="button"
                className={s.del}
                data-armed={arming === entry.id || undefined}
                disabled={running}
                onClick={() => {
                  if (arming === entry.id) {
                    setArming(null);
                    remove(entry, branch);
                  } else setArming(entry.id);
                }}
                aria-label={arming === entry.id ? `Confirm delete ${entry.title}` : `Delete ${entry.title}`}
              >
                {arming === entry.id ? 'sure? rm' : 'rm'}
              </button>
            </span>
          </li>
        ))}
      </ol>

      {editing && <EditDialog entry={editing} onClose={() => setEditing(null)} />}
    </section>
  );
}
