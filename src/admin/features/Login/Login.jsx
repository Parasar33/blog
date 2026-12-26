import { useRef, useState } from 'react';
import { useAuth } from '../../app/AuthProvider.jsx';
import { useTheme } from '../../../app/ThemeProvider.jsx';
import { REPO } from '../../../data/source.js';
import s from './Login.module.css';

export default function Login() {
  const { signIn, error, status } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const input = useRef(null);
  const busy = status === 'checking';
  const unconfigured = status === 'unconfigured';

  const submit = async (e) => {
    e.preventDefault();
    if (!password || busy) return;
    const ok = await signIn(password);
    if (ok) setPassword('');
    else input.current?.select();
  };

  return (
    <div className={s.page}>
      <header className={s.top}>
        <a href="./" className={s.back}>
          ← {REPO.owner.toLowerCase()}/verses
        </a>
        <button type="button" className={s.theme} onClick={toggleTheme}>
          {theme === 'dark' ? 'light' : 'dark'} mode
        </button>
      </header>

      <main className={s.main}>
        <section className={s.left}>
          <p className={s.kicker}>admin · {REPO.owner}/{REPO.name}</p>
          <h1 className={s.title}>
            Only one person
            <br />
            commits <em>here</em>.
          </h1>
          <p className={s.lede}>
            Everything you write on this page lands in the repo as a real commit. Say the word and the keys come out of
            the vault.
          </p>

          {unconfigured ? (
            <div className={s.form}>
              <p className={s.cmd}>$ git config --get admin.password</p>
              <p className={s.error} role="alert">
                <b>fatal:</b> this build has no admin key. Set <code>ADMIN_PASSWORD</code> and <code>GH_TOKEN</code>{' '}
                (repo secrets in CI, <code>.env.local</code> for dev) and build again.
              </p>
            </div>
          ) : (
            <form className={s.form} onSubmit={submit}>
              <label className={s.cmd} htmlFor="password">
                $ git unlock --vault
              </label>
              <div className={s.field} data-error={error ? '' : undefined}>
                <span className={s.prompt} aria-hidden>
                  password:
                </span>
                <input
                  ref={input}
                  id="password"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  spellCheck={false}
                  autoFocus
                  disabled={busy}
                />
                <button type="button" className={s.peek} onClick={() => setShow((v) => !v)} aria-pressed={show}>
                  {show ? 'hide' : 'show'}
                </button>
              </div>
              <button type="submit" className={s.go} disabled={busy || !password}>
                {busy ? 'unlocking…' : 'unlock →'}
              </button>
              {error && (
                <p className={s.error} role="alert">
                  <b>fatal:</b> {error}
                </p>
              )}
            </form>
          )}
        </section>

        <aside className={s.right}>
          <p className={s.cmd}>$ cat HOW_THIS_WORKS</p>
          <ol className={s.steps}>
            <li>
              Your password is hashed with <b>SHA-256</b> and checked against the hash baked into this build.
            </li>
            <li>
              The same password unseals the GitHub token, stored only as <code>AES-256-GCM</code> ciphertext.
            </li>
            <li>
              The token is checked with GitHub, and anything that can&rsquo;t push to <code>{REPO.name}</code> is
              refused.
            </li>
          </ol>
          <ul className={s.facts}>
            <li>The unsealed token stays in this tab and is gone when it closes.</li>
            <li>It is only ever sent to api.github.com.</li>
            <li>To change the password or token, update the repo secrets and redeploy.</li>
          </ul>
        </aside>
      </main>
    </div>
  );
}
