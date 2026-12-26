import s from './Graph.module.css';

// One row's slice of `git log --graph`. Each lane is a vertical line that only runs
// between that branch's first and last visible commit; the row's own lane gets the dot.
export default function Graph({ lanes, laneSpan, index, branch, selected }) {
  return (
    <div className={s.graph} style={{ '--lanes': lanes.length }} aria-hidden>
      {lanes.map((id, li) => {
        const span = laneSpan[id];
        const up = span.first < index;
        const down = span.last > index;
        const own = id === branch;
        if (!own && !(up && down)) return null;
        return (
          <span key={id} className={s.lane} data-branch={id} style={{ '--i': li }}>
            {up && <span className={s.up} />}
            {down && <span className={s.down} />}
            {own && <span className={s.dot} data-selected={selected || undefined} />}
          </span>
        );
      })}
    </div>
  );
}
