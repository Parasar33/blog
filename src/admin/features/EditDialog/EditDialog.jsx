import { useEffect, useState } from 'react';
import { useStore } from '../../app/StoreProvider.jsx';
import { imageUrl } from '../../../data/source.js';
import { shaFor } from '../../../utils/hash.js';
import { commitMessage, toForm } from '../../lib/entries.js';
import EntryFields from '../EntryFields/EntryFields.jsx';
import s from './EditDialog.module.css';

// `git commit --amend`, politely: edits metadata only; the image stays as it is.
export default function EditDialog({ entry, onClose }) {
  const { update, job } = useStore();
  const [form, setForm] = useState(() => toForm(entry));
  const [error, setError] = useState('');
  const running = job?.state === 'running';

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !running && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, running]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('a commit needs a title');
    if (!form.date) return setError('pick a date');
    const ok = await update(entry, form);
    if (ok) onClose();
  };

  return (
    <div className={s.layer}>
      <button type="button" className={s.scrim} aria-label="Close" tabIndex={-1} onClick={() => !running && onClose()} />
      <form className={s.panel} role="dialog" aria-modal="true" aria-labelledby="edit-title" onSubmit={submit} noValidate>
        <header className={s.bar}>
          <span id="edit-title" className={s.cmd}>
            $ git commit --amend <b>{shaFor(entry.id).slice(0, 7)}</b>
          </span>
          <button type="button" className={s.close} onClick={onClose} disabled={running}>
            esc ×
          </button>
        </header>
        <div className={s.body}>
          <div className={s.thumb}>
            <img src={imageUrl(entry.imagePath)} alt="" />
          </div>
          <div>
            <EntryFields form={form} patch={(c) => setForm((f) => ({ ...f, ...c }))} />
            {error && <p className={s.err}>{error}</p>}
            <div className={s.foot}>
              <code>{commitMessage('edit', form.branch, form.title.trim() || '…')}</code>
              <button type="submit" className={s.push} disabled={running}>
                {running ? 'pushing…' : 'amend & push →'}
              </button>
            </div>
            <p className={s.note}>The image can&rsquo;t be swapped here — rm the post and add it again for that.</p>
          </div>
        </div>
      </form>
    </div>
  );
}
