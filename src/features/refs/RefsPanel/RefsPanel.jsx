import { useRepo } from '../../../app/RepoProvider.jsx';
import { BRANCHES } from '../../../data/posts.js';
import s from './RefsPanel.module.css';

// `git branch` + `git tag`, as filters. The checked-out branch gets git's own "*".
export default function RefsPanel() {
  const { branch, setBranch, tag, setTag, counts, status } = useRepo();
  const tags = Object.entries(counts.byTag).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const rows = [{ id: 'all', label: 'all', note: 'everything' }, ...BRANCHES];

  return (
    <div className={s.panel}>
      <div className={s.group}>
        <h2 className={s.head}>
          <span className={s.cmd}>$ git branch</span>
        </h2>
        <ul className={s.list}>
          {rows.map((b) => {
            const on = branch === b.id;
            return (
              <li key={b.id}>
                <button
                  type="button"
                  className={s.ref}
                  data-branch={b.id}
                  aria-pressed={on}
                  onClick={() => setBranch(b.id)}
                  title={b.note}
                >
                  <span className={s.star} aria-hidden>
                    {on ? '*' : ''}
                  </span>
                  <span className={s.swatch} aria-hidden />
                  <span className={s.name}>{b.label}</span>
                  <span className={s.n}>{status === 'ready' ? counts.byBranch[b.id] || 0 : ''}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {tags.length > 0 && (
        <div className={s.group}>
          <h2 className={s.head}>
            <span className={s.cmd}>$ git tag</span>
          </h2>
          <ul className={s.list}>
            {tags.map(([t, n]) => {
              const on = tag === t;
              return (
                <li key={t}>
                  <button
                    type="button"
                    className={`${s.ref} ${s.tag}`}
                    aria-pressed={on}
                    onClick={() => setTag(on ? null : t)}
                  >
                    <span className={s.star} aria-hidden>
                      {on ? '*' : ''}
                    </span>
                    <span className={s.name}>{t}</span>
                    <span className={s.n}>{n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className={s.keys}>
        <kbd>j</kbd>
        <kbd>k</kbd> move · <kbd>↵</kbd> open · <kbd>?</kbd> keys
      </p>
    </div>
  );
}
