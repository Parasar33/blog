import { useRepo } from '../../../app/RepoProvider.jsx';
import Blob from '../Blob/Blob.jsx';
import CommitDetail from '../CommitDetail/CommitDetail.jsx';
import s from './ShowPane.module.css';

// Right pane: whatever row is selected (hover, j/k, focus) is shown here.
export default function ShowPane() {
  const { selected, open, status } = useRepo();

  if (status !== 'ready' || !selected) {
    return (
      <div className={s.pane}>
        <p className={s.cmd}>$ git show</p>
        <div className={s.blank} />
      </div>
    );
  }

  return (
    <div className={s.pane}>
      <div className={s.bar}>
        <span className={s.cmd}>
          $ git show <b>{selected.short}</b>
        </span>
        <button type="button" className={s.open} onClick={() => open(selected)}>
          open <kbd>↵</kbd>
        </button>
      </div>
      <CommitDetail commit={selected} />
      <div className={s.preview}>
        <Blob key={selected.sha} commit={selected} onActivate={() => open(selected)} />
      </div>
      <p className={s.foot}>scroll to read · click to open it full size and leave a note.</p>
    </div>
  );
}
