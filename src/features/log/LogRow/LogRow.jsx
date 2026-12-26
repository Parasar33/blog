import { memo } from 'react';
import Highlight from '../../../components/Highlight/Highlight.jsx';
import { relative, shortDate } from '../../../utils/date.js';
import Graph from '../Graph/Graph.jsx';
import s from './LogRow.module.css';

const finePointer = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function LogRow({ commit: c, index, lanes, laneSpan, refs = [], selected, query, onOpen, onSelect }) {
  const meta = c.branch === 'canvas' ? [c.type, c.medium.toLowerCase()].filter(Boolean).join(' · ') : '';

  return (
    <li className={s.row} id={`c-${c.short}`} data-selected={selected || undefined} style={{ '--n': Math.min(index, 14), '--lanes': lanes.length }}>
      <Graph lanes={lanes} laneSpan={laneSpan} index={index} branch={c.branch} selected={selected} />
      <a
        className={s.body}
        href={`#${c.short}`}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          onOpen(c);
        }}
        // mousemove, not mouseenter: rows scrolling under a still cursor (j/k) must not steal the selection
        onMouseMove={finePointer && !selected ? () => onSelect(c.sha) : undefined}
        onFocus={() => onSelect(c.sha)}
        aria-current={selected || undefined}
      >
        <span className={s.line}>
          <span className={s.sha}>
            <Highlight text={c.short} query={query} />
          </span>
          {refs.map((r) => (
            <span key={r.kind + r.label} className={s.ref} data-kind={r.kind} data-branch={r.branch}>
              {r.kind === 'head' ? 'HEAD' : r.label}
            </span>
          ))}
          {c.tags.map((t) => (
            <span key={t} className={s.ref} data-kind="tag">
              tag: <Highlight text={t} query={query} />
            </span>
          ))}
          <time className={s.date} dateTime={c.date.toISOString()} title={relative(c.date)}>
            {shortDate(c.date)}
          </time>
        </span>
        <span className={s.title} lang={c.lang}>
          <Highlight text={c.title} query={query} />
        </span>
        {(c.body || meta) && (
          <span className={s.msg} lang={c.lang}>
            {c.body && <Highlight text={c.body} query={query} />}
            {meta && <span className={s.meta}>{c.body ? ' — ' : ''}{meta}</span>}
          </span>
        )}
      </a>
    </li>
  );
}

export default memo(LogRow);
