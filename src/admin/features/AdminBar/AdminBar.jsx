import { useAuth } from '../../app/AuthProvider.jsx';
import { useTheme } from '../../../app/ThemeProvider.jsx';
import s from './AdminBar.module.css';

export default function AdminBar() {
  const { session, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <header className={s.bar}>
        <span className={s.brand}>
          <span className={s.dot} aria-hidden />
          <span className={s.user}>{session.login}</span>
          <span className={s.at}>@</span>
          <span className={s.host}>verses</span>
        </span>
        <span className={s.cmd}>
          <span className={s.ref}>({session.branch})</span> $ git commit
        </span>
        <button type="button" className={s.cell} onClick={toggleTheme} aria-label="Toggle theme">
          <span className={s.switch} data-theme={theme}>
            <span>light</span>
            <span>dark</span>
          </span>
        </button>
        <a className={s.cell} href="./">
          <span className={s.long}>view </span>blog ↗
        </a>
        <button type="button" className={`${s.cell} ${s.out}`} onClick={signOut}>
          {session.avatar && <img src={session.avatar} alt="" className={s.avatar} />}
          sign out
        </button>
      </header>
      {session.warning && (
        <p className={s.warn} role="note">
          <b>warning:</b> {session.warning}
        </p>
      )}
    </>
  );
}
