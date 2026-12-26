import { useEffect, useMemo, useRef } from 'react';
import { useRepo } from '../../../app/RepoProvider.jsx';
import { addDays, dayKey, shortDate, startOfDay } from '../../../utils/date.js';
import s from './Heatmap.module.css';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// The contributions graph, except every square is a poem — coloured by the branch it landed on.
export default function Heatmap() {
  const { commits, status, reveal, selected } = useRepo();
  const scroller = useRef(null);

  const grid = useMemo(() => {
    if (!commits.length) return null;
    const byDay = new Map();
    for (const c of commits) {
      const k = dayKey(c.date);
      byDay.set(k, [...(byDay.get(k) || []), c]);
    }
    const root = commits[commits.length - 1].date;
    const start = addDays(startOfDay(root), -root.getDay()); // the Sunday on/before the root commit
    const today = startOfDay(new Date());
    const end = addDays(today, 6 - today.getDay());
    const days = [];
    const months = [];
    let week = 0;
    for (let d = start; d <= end; d = addDays(d, 1)) {
      if (d.getDay() === 0 && d.getDate() <= 7) months.push({ week, label: MONTHS[d.getMonth()], year: d.getFullYear() });
      days.push({ key: dayKey(d), date: d, commits: byDay.get(dayKey(d)) || [], future: d > today, week });
      if (d.getDay() === 6) week++;
    }
    return { days, months, weeks: week };
  }, [commits]);

  // Show the most recent weeks first when the graph is wider than the screen.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [grid]);

  if (status !== 'ready' || !grid) {
    return <div className={s.placeholder} aria-hidden />;
  }

  const total = commits.length;

  return (
    <figure className={s.wrap}>
      <figcaption className={s.caption}>
        <span>
          <b>{total}</b> contributions since {shortDate(commits[commits.length - 1].date)}
        </span>
        <span className={s.legend} aria-hidden>
          <i data-branch="english" /> english
          <i data-branch="hindi" /> hindi
          <i data-branch="canvas" /> canvas
        </span>
      </figcaption>
      <div className={s.scroller} ref={scroller}>
        <div className={s.months} style={{ '--weeks': grid.weeks + 1 }} aria-hidden>
          {grid.months.map((m) => (
            <span key={`${m.year}-${m.label}`} style={{ gridColumn: m.week + 1 }}>
              {m.label === 'jan' ? `${m.label} ’${String(m.year).slice(2)}` : m.label}
            </span>
          ))}
        </div>
        <div className={s.grid} style={{ '--weeks': grid.weeks + 1 }} role="group" aria-label="Posts per day">
          {grid.days.map((d) => {
            const c = d.commits[0];
            if (!c) return <span key={d.key} className={s.cell} data-future={d.future || undefined} aria-hidden />;
            const label = `${d.commits.length} ${d.commits.length > 1 ? 'commits' : 'commit'} on ${shortDate(d.date)}: ${d.commits
              .map((x) => x.title)
              .join(', ')}`;
            return (
              <button
                key={d.key}
                type="button"
                className={s.cell}
                data-branch={c.branch}
                data-active={selected && d.commits.some((x) => x.sha === selected.sha) ? '' : undefined}
                title={label}
                aria-label={label}
                onClick={() => reveal(c.sha)}
              />
            );
          })}
        </div>
      </div>
      <p className={s.foot} aria-hidden>
        each square is a day · click a coloured one to jump to that commit
      </p>
    </figure>
  );
}
