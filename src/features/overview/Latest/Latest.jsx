import { useState } from 'react';
import { useRepo } from '../../../app/RepoProvider.jsx';
import { imageUrl } from '../../../data/source.js';
import { relative } from '../../../utils/date.js';
import s from './Latest.module.css';

// `git log -1 HEAD`: the newest piece, up front, one click from reading it.
export default function Latest() {
  const { commits, status, open } = useRepo();
  const [loaded, setLoaded] = useState(false);
  const head = status === 'ready' ? commits[0] : null;

  if (!head) return <div className={s.card} data-empty aria-hidden />;

  return (
    <button type="button" className={s.card} data-branch={head.branch} onClick={() => open(head)}>
      <span className={s.cmd}>
        $ git log -1 <b>HEAD</b>
      </span>
      <span className={s.frame}>
        <img
          src={imageUrl(head.imagePath)}
          alt=""
          className={s.img}
          data-loaded={loaded || undefined}
          onLoad={() => setLoaded(true)}
          decoding="async"
        />
      </span>
      <span className={s.meta}>
        <span className={s.sha}>{head.short}</span>
        <span className={s.branch}>{head.branch}</span>
        <span className={s.when}>{relative(head.date)}</span>
      </span>
      <span className={s.title} lang={head.lang}>
        {head.title}
      </span>
      <span className={s.read}>read the latest →</span>
    </button>
  );
}
