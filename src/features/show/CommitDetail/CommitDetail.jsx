import { PROFILE } from '../../../data/source.js';
import { gitDate } from '../../../utils/date.js';
import s from './CommitDetail.module.css';

// The header block of `git show`, with the message set as a poem title instead of a subject line.
export default function CommitDetail({ commit: c, size = 'pane' }) {
  return (
    <div className={s.detail} data-size={size}>
      <dl className={s.head}>
        <div>
          <dt>commit</dt>
          <dd className={s.sha}>{size === 'pane' ? `${c.sha.slice(0, 20)}…` : c.sha}</dd>
        </div>
        <div>
          <dt>Author:</dt>
          <dd>{PROFILE.name}</dd>
        </div>
        <div>
          <dt>Date:</dt>
          <dd>{gitDate(c.date)}</dd>
        </div>
        <div>
          <dt>Branch:</dt>
          <dd className={s.branch} data-branch={c.branch}>
            {c.branch}
            {c.tags.length > 0 && <span className={s.tags}> · {c.tags.map((t) => `tag: ${t}`).join(', ')}</span>}
          </dd>
        </div>
      </dl>

      <div className={s.message}>
        <h2 className={s.title} lang={c.lang}>
          {c.title}
        </h2>
        {c.body && (
          <p className={s.body} lang={c.lang}>
            {c.body}
          </p>
        )}
      </div>

      <p className={s.stat}>
        <span className={s.plus}>+</span> {c.file}
        {c.medium && <span className={s.medium}> · {c.medium.toLowerCase()}</span>}
      </p>
    </div>
  );
}
