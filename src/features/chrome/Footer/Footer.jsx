import { PROFILE } from '../../../data/source.js';
import s from './Footer.module.css';

const REMOTES = [
  ['portfolio', PROFILE.portfolio, 'parasar33.github.io'],
  ['github', PROFILE.github, 'github.com/parasar33'],
  ['linkedin', PROFILE.linkedin, 'in/rishav-parasar'],
];

export default function Footer() {
  return (
    <footer className={s.foot}>
      <div className={s.inner}>
        <div className={s.remotes}>
          <p className={s.cmd}>$ git remote -v</p>
          <ul>
            {REMOTES.map(([name, href, label]) => (
              <li key={name}>
                <span className={s.name}>{name}</span>
                <a href={href} target={name === 'portfolio' ? undefined : '_blank'} rel="noreferrer">
                  {label}
                </a>
                <span className={s.fetch}>(fetch)</span>
              </li>
            ))}
          </ul>
        </div>
        <p className={s.sign}>
          <span lang="hi">कुछ शब्द, कुछ लकीरें</span>
          <br />
          written by hand, versioned by habit.
        </p>
      </div>
      <div className={s.base}>
        <span>© {new Date().getFullYear()} {PROFILE.name}</span>
        <span className={s.keys}>
          press <kbd>?</kbd> for keys
        </span>
        <a className={s.admin} href="./admin.html" aria-label="Admin">
          ⌘ admin
        </a>
      </div>
    </footer>
  );
}
