import { useMemo } from 'react';
import { useRepo } from '../../../app/RepoProvider.jsx';
import { BRANCHES } from '../../../data/posts.js';
import LogRow from '../LogRow/LogRow.jsx';
import s from './Log.module.css';

export default function Log() {
  const { status, visible, commits, laneSpan, refs, selected, query, branch, tag, filtered, resetFilters, open, select } =
    useRepo();

  // Only lanes that have something to show get a column, so a filtered log doesn't leave gaps.
  const lanes = useMemo(() => BRANCHES.map((b) => b.id).filter((id) => laneSpan[id]), [laneSpan]);

  if (status === 'loading') return <Fetching />;

  return (
    <div className={s.log}>
      <div className={s.head}>
        <span className={s.cmd}>
          $ git log --graph
          {branch !== 'all' && <span className={s.arg}> {branch}</span>}
          {tag && <span className={s.arg}> --tags={tag}</span>}
          {query.trim() && <span className={s.arg}> --grep=&quot;{query.trim()}&quot;</span>}
        </span>
        {filtered && (
          <button type="button" className={s.reset} onClick={resetFilters}>
            {visible.length} of {commits.length} · reset
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className={s.empty} role="status">
          <p>
            <span className={s.fatal}>fatal:</span> your search did not match any commits.
          </p>
          <p className={s.hint}>Try another word — titles, descriptions and tags are all searched, in both scripts.</p>
          <button type="button" className={s.emptyBtn} onClick={resetFilters}>
            git log --all
          </button>
        </div>
      ) : (
        <ol className={s.rows}>
          {visible.map((c, i) => (
            <LogRow
              key={c.sha}
              commit={c}
              index={i}
              lanes={lanes}
              laneSpan={laneSpan}
              refs={refs.get(c.sha)}
              selected={selected?.sha === c.sha}
              query={query}
              onOpen={open}
              onSelect={select}
            />
          ))}
        </ol>
      )}

      {visible.length > 0 && !filtered && (
        <p className={s.end}>
          <span className={s.endDot} aria-hidden />
          that&rsquo;s the root commit. everything before it was just thinking.
        </p>
      )}
    </div>
  );
}

function Fetching() {
  return (
    <div className={s.fetch} role="status" aria-label="Loading posts">
      <p>
        <span className={s.cmd}>$ git fetch origin</span>
      </p>
      <p>remote: Enumerating objects… done.</p>
      <p>
        Receiving objects: <span className={s.bar} aria-hidden />
        <span className={s.cursor} aria-hidden />
      </p>
    </div>
  );
}
