import { useRef } from 'react';
import { useRepo } from '../../../app/RepoProvider.jsx';
import { useTheme } from '../../../app/ThemeProvider.jsx';
import { PROFILE } from '../../../data/source.js';
import s from './TopBar.module.css';

export const GREP_ID = 'grep';

export default function TopBar() {
  const { query, setQuery, branch, visible, commits, status } = useRepo();
  const { theme, toggleTheme } = useTheme();
  const input = useRef(null);
  const next = theme === 'dark' ? 'light' : 'dark';

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      if (query) setQuery('');
      else input.current?.blur();
    }
    if (e.key === 'Enter') input.current?.blur();
  };

  return (
    <header className={s.bar}>
      <a
        className={s.brand}
        href="./"
        aria-label="rishav/verses, back to top"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <span className={s.dot} aria-hidden />
        <span className={s.user}>{PROFILE.handle}</span>
        <span className={s.at}>@</span>
        <span className={s.host}>{PROFILE.repo}</span>
      </a>

      <label className={s.cmd} htmlFor={GREP_ID}>
        <span className={s.ref}>({branch === 'all' ? 'main' : branch})</span>
        <span className={s.sigil}>$</span>
        <span className={s.git}>
          <span className={s.long}>
            git log <span className={s.flag}>--graph</span> --grep=
          </span>
          <span className={s.short}>grep </span>&quot;
        </span>
        <input
          ref={input}
          id={GREP_ID}
          className={s.input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="search"
          spellCheck={false}
          autoComplete="off"
          aria-label="Search poems and sketches"
          style={{ width: `${Math.max(6, query.length + 1)}ch` }}
        />
        <span className={s.git}>&quot;</span>
        {query ? (
          <button type="button" className={s.clear} onClick={() => setQuery('')} aria-label="Clear search">
            ×
          </button>
        ) : (
          <kbd className={s.hint}>/</kbd>
        )}
      </label>

      {status === 'ready' && (
        <span className={s.count} aria-live="polite">
          {visible.length === commits.length ? `${commits.length} commits` : `${visible.length}/${commits.length}`}
        </span>
      )}

      <button
        type="button"
        className={s.theme}
        onClick={toggleTheme}
        aria-label={`Switch to ${next} mode`}
        title="Toggle theme (t)"
      >
        <span className={s.switch} data-theme={theme}>
          <span>light</span>
          <span>dark</span>
        </span>
      </button>
      <a className={s.out} href={PROFILE.portfolio}>
        portfolio <span aria-hidden>↗</span>
      </a>
    </header>
  );
}
