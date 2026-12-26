import RefsPanel from '../refs/RefsPanel/RefsPanel.jsx';
import Log from '../log/Log/Log.jsx';
import ShowPane from '../show/ShowPane/ShowPane.jsx';
import s from './Workspace.module.css';

// The three panes of a git client: refs | log | show.
export default function Workspace() {
  return (
    <div className={s.workspace} id="log">
      <aside className={s.refs} aria-label="Branches and tags">
        <RefsPanel />
      </aside>
      <section className={s.log} aria-label="Commit log">
        <Log />
      </section>
      <aside className={s.show} aria-label="Selected commit">
        <ShowPane />
      </aside>
    </div>
  );
}
