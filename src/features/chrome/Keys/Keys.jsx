import { useEffect, useRef, useState } from 'react';
import { useRepo } from '../../../app/RepoProvider.jsx';
import { useTheme } from '../../../app/ThemeProvider.jsx';
import { GREP_ID } from '../TopBar/TopBar.jsx';
import s from './Keys.module.css';

const SHORTCUTS = [
  ['j', 'next (older) commit'],
  ['k', 'previous (newer) commit'],
  ['↵', 'open the selected commit'],
  ['← →', 'newer / older, while open'],
  ['↑ ↓ space', 'scroll the poem, while open'],
  ['/', 'search — git log --grep'],
  ['t', 'toggle light / dark'],
  ['esc', 'close · clear search'],
  ['?', 'this help'],
];

const typing = (el) =>
  el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

// Global keyboard layer. Never fires while typing or with modifier keys held.
export default function Keys() {
  const { step, open, close, opened, selected, status } = useRepo();
  const { toggleTheme } = useTheme();
  const [help, setHelp] = useState(false);
  const latest = useRef({});
  latest.current = { step, open, close, opened, selected, status, help };

  useEffect(() => {
    const onKey = (e) => {
      const k = latest.current;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') {
        // In a half-written note, Esc only leaves the field — it must not throw the text away.
        if (typing(e.target)) e.target.blur();
        else if (k.help) setHelp(false);
        else if (k.opened) k.close();
        return;
      }
      if (typing(e.target) || k.status !== 'ready') return;

      switch (e.key) {
        case 'j':
          e.preventDefault();
          k.step(1);
          break;
        case 'k':
          e.preventDefault();
          k.step(-1);
          break;
        case 'ArrowRight':
          if (k.opened) {
            e.preventDefault();
            k.step(1);
          }
          break;
        case 'ArrowLeft':
          if (k.opened) {
            e.preventDefault();
            k.step(-1);
          }
          break;
        case 'ArrowDown':
        case 'ArrowUp':
        case 'PageDown':
        case 'PageUp':
        case ' ': {
          // While a commit is open, these scroll the poem rather than the page behind it.
          if (!k.opened || e.target.closest?.('button, a')) break;
          const box = document.querySelector('[role="dialog"] [data-scrollbox="view"]');
          if (!box) break;
          e.preventDefault();
          const page = box.clientHeight * 0.85;
          const by = { ArrowDown: 80, ArrowUp: -80, PageDown: page, PageUp: -page, ' ': e.shiftKey ? -page : page }[e.key];
          box.scrollBy({ top: by, behavior: 'smooth' });
          break;
        }
        case 'Enter':
          // Links and buttons handle Enter themselves.
          if (!k.opened && k.selected && !e.target.closest?.('a, button')) {
            e.preventDefault();
            k.open(k.selected);
          }
          break;
        case '/':
          if (k.opened) break;
          e.preventDefault();
          document.getElementById(GREP_ID)?.focus();
          break;
        case 't':
          toggleTheme();
          break;
        case '?':
          setHelp((h) => !h);
          break;
        default:
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleTheme]);

  if (!help) return null;
  return (
    <div className={s.layer} role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
      <button type="button" className={s.scrim} aria-label="Close" onClick={() => setHelp(false)} />
      <div className={s.card}>
        <p className={s.cmd}>$ git help verses</p>
        <dl className={s.list}>
          {SHORTCUTS.map(([key, what]) => (
            <div key={key}>
              <dt>
                <kbd>{key}</kbd>
              </dt>
              <dd>{what}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className={s.close} onClick={() => setHelp(false)} autoFocus>
          got it
        </button>
      </div>
    </div>
  );
}
