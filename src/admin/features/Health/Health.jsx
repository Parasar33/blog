import { useStore } from '../../app/StoreProvider.jsx';
import s from './Health.module.css';

// `git fsck` for the content: offers a one-click commit when metadata.json still holds old mojibake.
export default function Health() {
  const { broken, status, loadError, refresh, heal, job } = useStore();
  const running = job?.state === 'running';

  if (status === 'error') {
    return (
      <div className={s.box} data-kind="error" role="alert">
        <p>
          <b>fatal:</b> could not read content/metadata.json — {loadError}
        </p>
        <button type="button" onClick={refresh}>
          retry
        </button>
      </div>
    );
  }
  if (status !== 'ready' || broken === 0) return null;

  return (
    <div className={s.box} data-kind="warn">
      <div>
        <p className={s.cmd}>$ git fsck content/metadata.json</p>
        <p>
          <b>{broken}</b> {broken === 1 ? 'entry has' : 'entries have'} double-encoded Hindi (old admin bug). The blog
          already shows them correctly; this commits the clean text back so the file itself is fixed.
        </p>
      </div>
      <button type="button" onClick={heal} disabled={running}>
        commit the fix →
      </button>
    </div>
  );
}
