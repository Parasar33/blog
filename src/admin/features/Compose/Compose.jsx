import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../app/StoreProvider.jsx';
import { commitMessage, IMAGE_TYPES, MAX_IMAGE, SLUG_RE, slugify, today } from '../../lib/entries.js';
import EntryFields from '../EntryFields/EntryFields.jsx';
import s from './Compose.module.css';

const blank = () => ({
  branch: 'english',
  kind: 'poem',
  title: '',
  slug: '',
  slugTouched: false,
  description: '',
  medium: '',
  date: today(),
  extras: '',
});

const kb = (n) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export default function Compose() {
  const { create, job } = useStore();
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState(null); // { file, url, w, h }
  const [errors, setErrors] = useState({});
  const [drag, setDrag] = useState(false);
  const input = useRef(null);
  const running = job?.state === 'running';

  // The file name follows the title until it is edited by hand. Editing a field clears its error.
  const patch = (changes) => {
    setForm((f) => {
      const next = { ...f, ...changes };
      if ('title' in changes && !next.slugTouched) next.slug = slugify(next.title);
      return next;
    });
    setErrors((e) => {
      const next = { ...e };
      for (const k of Object.keys(changes)) delete next[k];
      if ('title' in changes) delete next.slug;
      return next;
    });
  };

  useEffect(() => () => file?.url && URL.revokeObjectURL(file.url), [file]);

  const pick = (f) => {
    if (!f) return;
    if (!IMAGE_TYPES[f.type]) return setErrors((e) => ({ ...e, file: 'jpg, png, webp or gif only' }));
    if (f.size > MAX_IMAGE) return setErrors((e) => ({ ...e, file: `too large (${kb(f.size)}) — max ${kb(MAX_IMAGE)}` }));
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => setFile({ file: f, url, w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => setErrors((e) => ({ ...e, file: 'that image could not be read' }));
    img.src = url;
    setErrors((e) => ({ ...e, file: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'a commit needs a title';
    if (!SLUG_RE.test(form.slug)) next.slug = 'latin letters, digits and dashes — e.g. ek-shaam';
    if (!form.date) next.date = 'pick a date';
    if (!file) next.file = 'attach the poem / sketch image';
    setErrors(next);
    if (Object.keys(next).length) return;
    const result = await create(form, file.file);
    if (result) {
      setForm(blank());
      setFile(null);
    }
  };

  const message = commitMessage('add', form.branch, form.title.trim() || '…');

  return (
    <section className={s.compose} aria-labelledby="compose-title">
      <header className={s.head}>
        <h2 id="compose-title" className={s.cmd}>
          $ git add images/ content/ &amp;&amp; git commit
        </h2>
        <p className={s.hint}>a new post is one commit: the image and its metadata land together.</p>
      </header>

      <form className={s.form} onSubmit={submit} noValidate>
        <div
          className={s.drop}
          data-drag={drag || undefined}
          data-has={file ? '' : undefined}
          data-invalid={errors.file ? '' : undefined}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            pick(e.dataTransfer.files?.[0]);
          }}
        >
          {file ? (
            <>
              <div className={s.preview}>
                <img src={file.url} alt="Preview of the image to upload" />
              </div>
              <p className={s.meta}>
                <span className={s.add}>+</span> {file.file.name}
                <br />
                {file.w}×{file.h} · {kb(file.file.size)}
              </p>
              <button type="button" className={s.swap} onClick={() => input.current?.click()}>
                replace
              </button>
            </>
          ) : (
            <button type="button" className={s.pick} onClick={() => input.current?.click()}>
              <span className={s.plus}>+</span>
              <span>drop the image here</span>
              <small>or click to choose · jpg png webp gif · ≤ 8 MB</small>
            </button>
          )}
          <input
            ref={input}
            type="file"
            accept={Object.keys(IMAGE_TYPES).join(',')}
            hidden
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {errors.file && <p className={s.err}>{errors.file}</p>}
        </div>

        <div className={s.side}>
          <EntryFields form={form} patch={patch} errors={errors} slug />
          <div className={s.commit}>
            <code className={s.msg} lang={form.branch === 'hindi' ? 'hi' : 'en'}>
              {message}
            </code>
            <button type="submit" className={s.push} disabled={running}>
              {running ? 'pushing…' : 'commit & push →'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
