import { useStore } from '../../app/StoreProvider.jsx';
import s from './PushLog.module.css';

// The terminal that narrates a push: every API step as it happens, then the commit link.
export default function PushLog() {
  const { job, dismissJob } = useStore();
  if (!job) return null;

  return (
    <aside className={s.log} data-state={job.state} role="status" aria-live="polite">
      <header className={s.bar}>
        <span className={s.light} aria-hidden />
        <span className={s.title}>{job.title}</span>
        {job.state !== 'running' && (
          <button type="button" className={s.close} onClick={dismissJob} aria-label="Dismiss">
            ×
          </button>
        )}
      </header>
      <ol className={s.lines}>
        {job.lines.map((line, i) => (
          <li
            key={i}
            data-kind={i === 0 ? 'cmd' : line.startsWith('✓') ? 'ok' : line.startsWith('error') ? 'err' : undefined}
          >
            {line}
          </li>
        ))}
        {job.state === 'running' && (
          <li>
            <span className={s.cursor} aria-hidden />
          </li>
        )}
      </ol>
      {job.state === 'done' && (
        <footer className={s.foot}>
          <a href={job.result.url} target="_blank" rel="noreferrer">
            view commit ↗
          </a>
          <span>live on the blog within a few minutes (GitHub&rsquo;s file cache)</span>
        </footer>
      )}
    </aside>
  );
}
