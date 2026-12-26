import { useRepo } from '../../../app/RepoProvider.jsx';
import { BRANCHES } from '../../../data/posts.js';
import { PROFILE } from '../../../data/source.js';
import { relative, shortDate } from '../../../utils/date.js';
import Heatmap from '../Heatmap/Heatmap.jsx';
import Latest from '../Latest/Latest.jsx';
import s from './RepoHeader.module.css';

export default function RepoHeader() {
  const { commits, status, source, counts } = useRepo();
  const ready = status === 'ready' && commits.length > 0;
  const first = ready ? commits[commits.length - 1] : null;
  const last = ready ? commits[0] : null;
  const lastPush = ready ? commits.reduce((a, c) => (c.pushed && c.pushed > a ? c.pushed : a), last.date) : null;

  return (
    <section className={s.wrap} aria-labelledby="repo-title">
      <div className={s.intro}>
        <div>
          <div className={s.path}>
            <a href={PROFILE.portfolio}>{PROFILE.handle}</a>
            <span className={s.slash}>/</span>
            <strong>{PROFILE.repo}</strong>
            <span className={s.badge}>public</span>
          </div>

          <h1 id="repo-title" className={s.title}>
            A <em>git log</em> of
            <br />
            the things I couldn&rsquo;t <em>say out loud.</em>
          </h1>

          <p className={s.lede}>
            Poems in English and <span lang="hi">हिंदी</span>, pencil sketches and the odd painting — committed
            whenever something needed saying. Every post is a commit. Every language is a branch.
          </p>
        </div>
        <div className={s.latest}>
          <Latest />
        </div>
      </div>

      <dl className={s.stats}>
        <div>
          <dt>commits</dt>
          <dd>{ready ? commits.length : '—'}</dd>
        </div>
        <div>
          <dt>branches</dt>
          <dd>
            {BRANCHES.map((b) => (
              <span key={b.id} className={s.branch} data-branch={b.id}>
                {b.id} <b>{counts.byBranch[b.id] || 0}</b>
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt>root commit</dt>
          <dd>{first ? shortDate(first.date) : '—'}</dd>
        </div>
        <div>
          <dt>last push</dt>
          <dd>{lastPush ? relative(lastPush) : '—'}</dd>
        </div>
      </dl>

      <Heatmap />

      {source === 'snapshot' && (
        <p className={s.offline} role="status">
          warning: could not reach origin — showing the last bundled snapshot.
        </p>
      )}
    </section>
  );
}
