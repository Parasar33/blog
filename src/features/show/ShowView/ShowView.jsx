import { useEffect, useRef, useState } from 'react';
import { useRepo } from '../../../app/RepoProvider.jsx';
import { githubFileUrl } from '../../../data/source.js';
import Blob from '../Blob/Blob.jsx';
import CommitDetail from '../CommitDetail/CommitDetail.jsx';
import NotesForm from '../NotesForm/NotesForm.jsx';
import s from './ShowView.module.css';

const FIT_KEY = 'verses:fit';
const readFit = () => {
  try {
    return localStorage.getItem(FIT_KEY) === 'page' ? 'page' : 'width';
  } catch {
    return 'width';
  }
};

// Full `git show`: the piece at full size, its message, and a place to leave a note.
export default function ShowView() {
  const { opened, close, step, visible } = useRepo();
  const panel = useRef(null);
  const returnTo = useRef(null);
  const [mode, setMode] = useState(readFit);

  const toggleFit = () => {
    const next = mode === 'width' ? 'page' : 'width';
    setMode(next);
    try {
      localStorage.setItem(FIT_KEY, next);
    } catch {
      /* not persisted in private mode */
    }
  };

  // Lock page scroll, move focus in, and put it back where it was on close.
  useEffect(() => {
    if (!opened) return undefined;
    returnTo.current = returnTo.current || document.activeElement;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    panel.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = prev;
    };
  }, [opened]);

  useEffect(() => {
    if (opened) return;
    const el = returnTo.current;
    returnTo.current = null;
    if (el && document.contains(el)) el.focus({ preventScroll: true });
  }, [opened]);

  if (!opened) return null;

  const i = visible.findIndex((c) => c.sha === opened.sha);
  const newer = i > 0 ? visible[i - 1] : null;
  const older = i >= 0 && i < visible.length - 1 ? visible[i + 1] : null;

  return (
    <div className={s.layer}>
      <button type="button" className={s.scrim} aria-label="Close" tabIndex={-1} onClick={close} />
      <div
        ref={panel}
        className={s.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="show-title"
        tabIndex={-1}
        data-branch={opened.branch}
        onKeyDown={trapFocus}
      >
        <header className={s.bar}>
          <span className={s.cmd} id="show-title">
            $ git show <b>{opened.short}</b>
          </span>
          <nav className={s.nav} aria-label="Browse commits">
            <button type="button" onClick={() => step(-1)} disabled={!newer} title="Newer (k / ←)">
              ← newer
            </button>
            <button type="button" onClick={() => step(1)} disabled={!older} title="Older (j / →)">
              older →
            </button>
          </nav>
          <button
            type="button"
            className={s.fit}
            onClick={toggleFit}
            aria-pressed={mode === 'page'}
            title={mode === 'width' ? 'Fit the whole page on screen' : 'Back to readable width (scroll)'}
          >
            {mode === 'width' ? 'fit page ⤢' : 'fit width ⤡'}
          </button>
          <button type="button" className={s.close} onClick={close} aria-label="Close (Esc)">
            esc ×
          </button>
        </header>

        <div className={s.body}>
          <div className={s.stage}>
            <Blob key={opened.sha} commit={opened} fit="view" mode={mode} />
          </div>
          <aside className={s.side}>
            <CommitDetail commit={opened} size="view" />
            <div className={s.links}>
              <CopyLink short={opened.short} />
              <a href={githubFileUrl(opened.imagePath)} target="_blank" rel="noreferrer">
                view raw ↗
              </a>
            </div>
            <div className={s.notes}>
              <NotesForm key={opened.sha} commit={opened} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

// Keep Tab inside the dialog while it is open.
function trapFocus(e) {
  if (e.key !== 'Tab') return;
  const items = [...e.currentTarget.querySelectorAll('button:not(:disabled), a[href], input, textarea')].filter(
    (el) => el.tabIndex !== -1 && el.offsetParent !== null,
  );
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && (document.activeElement === first || document.activeElement === e.currentTarget)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

function CopyLink({ short }) {
  const [state, setState] = useState('idle');
  useEffect(() => setState('idle'), [short]);

  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${short}`;
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('blocked');
    }
    setTimeout(() => setState('idle'), 1600);
  };

  return (
    <button type="button" onClick={copy} aria-live="polite">
      {state === 'copied' ? 'link copied ✓' : state === 'blocked' ? 'copy blocked' : 'copy link'}
    </button>
  );
}
