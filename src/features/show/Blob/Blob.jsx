import { useCallback, useEffect, useRef, useState } from 'react';
import { imageUrl } from '../../../data/source.js';
import s from './Blob.module.css';

// The poem/sketch itself, in its own scroll box: poems are tall images, and shrinking
// them to fit makes the words unreadable. `mode="page"` fits the whole image instead.
// Keyed by sha from the parent, so every commit starts at the top, in "loading".
export default function Blob({ commit: c, fit = 'pane', mode = 'width', onActivate }) {
  const [state, setState] = useState('loading');
  const [more, setMore] = useState(false);
  const box = useRef(null);

  const measure = useCallback(() => {
    const el = box.current;
    if (el) setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 8);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(measure, [mode, state, measure]);

  return (
    <div className={s.wrap} data-fit={fit}>
      <div
        ref={box}
        className={s.blob}
        data-scrollbox={fit}
        data-mode={mode}
        data-state={state}
        onScroll={measure}
        onClick={onActivate}
        tabIndex={state === 'ready' ? 0 : -1}
        aria-label={`${c.title} — scrollable`}
      >
        {state !== 'error' && (
          <img
            className={s.img}
            src={imageUrl(c.imagePath)}
            alt={`${c.title} — ${c.branch === 'canvas' ? c.type : 'poem'} by Rishav Parasar`}
            decoding="async"
            draggable={false}
            onLoad={() => setState('ready')}
            onError={() => setState('error')}
          />
        )}
        {state === 'loading' && (
          <span className={s.note} aria-hidden>
            git cat-file -p {c.short}
            <span className={s.cursor} />
          </span>
        )}
        {state === 'error' && (
          <span className={s.note} role="status">
            <span className={s.err}>error:</span>&nbsp;unable to read blob {c.short}
          </span>
        )}
      </div>
      {more && (
        <button
          type="button"
          className={s.more}
          onClick={() => box.current?.scrollBy({ top: box.current.clientHeight * 0.8, behavior: 'smooth' })}
          aria-label="Scroll down"
        >
          scroll ↓
        </button>
      )}
    </div>
  );
}
