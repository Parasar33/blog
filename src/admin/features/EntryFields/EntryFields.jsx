import { autoTags, KINDS, parseExtras } from '../../lib/entries.js';
import s from './EntryFields.module.css';

const BRANCH_NOTES = { english: 'poem, english', hindi: 'कविता, हिंदी', canvas: 'sketch / painting' };

// The fields a post is made of. Owns no state: `form` in, `patch(changes)` out.
export default function EntryFields({ form, patch, errors = {}, slug = false }) {
  const isHindi = form.branch === 'hindi';
  const tags = [...autoTags(form.branch, form.kind), ...parseExtras(form.extras)];

  return (
    <div className={s.fields}>
      <fieldset className={s.row}>
        <legend className={s.label}>branch</legend>
        <div className={s.seg} role="radiogroup">
          {Object.keys(KINDS).map((b) => (
            <button
              key={b}
              type="button"
              role="radio"
              aria-checked={form.branch === b}
              data-branch={b}
              onClick={() => patch({ branch: b, kind: KINDS[b][0] })}
            >
              <span className={s.swatch} aria-hidden />
              {b}
              <small>{BRANCH_NOTES[b]}</small>
            </button>
          ))}
        </div>
      </fieldset>

      {form.branch === 'canvas' && (
        <div className={s.pair}>
          <fieldset className={s.row}>
            <legend className={s.label}>kind</legend>
            <div className={s.seg} role="radiogroup">
              {KINDS.canvas.map((k) => (
                <button key={k} type="button" role="radio" aria-checked={form.kind === k} onClick={() => patch({ kind: k })}>
                  {k}
                </button>
              ))}
            </div>
          </fieldset>
          <label className={s.row}>
            <span className={s.label}>medium</span>
            <input className={s.input} value={form.medium} onChange={(e) => patch({ medium: e.target.value })} placeholder="pencil" />
          </label>
        </div>
      )}

      <label className={s.row}>
        <span className={s.label}>title</span>
        <input
          className={`${s.input} ${s.title}`}
          lang={isHindi ? 'hi' : 'en'}
          value={form.title}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder={isHindi ? 'शीर्षक' : 'what is it called?'}
          aria-invalid={!!errors.title}
          maxLength={140}
        />
        {errors.title && <span className={s.err}>{errors.title}</span>}
      </label>

      {slug && (
        <label className={s.row}>
          <span className={s.label}>file name</span>
          <span className={s.slug}>
            <span className={s.dim}>images/…-</span>
            <input
              className={s.input}
              value={form.slug}
              onChange={(e) => patch({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'), slugTouched: true })}
              placeholder={isHindi ? 'latin letters, e.g. ek-shaam' : 'auto from title'}
              aria-invalid={!!errors.slug}
              maxLength={60}
            />
          </span>
          {errors.slug && <span className={s.err}>{errors.slug}</span>}
        </label>
      )}

      <label className={s.row}>
        <span className={s.label}>message</span>
        <textarea
          className={s.input}
          lang={isHindi ? 'hi' : 'en'}
          value={form.description}
          onChange={(e) => patch({ description: e.target.value })}
          placeholder="one line about it — shows under the title"
          rows={2}
          maxLength={400}
        />
      </label>

      <div className={s.pair}>
        <label className={s.row}>
          <span className={s.label}>date</span>
          <input
            type="date"
            className={s.input}
            value={form.date}
            onChange={(e) => patch({ date: e.target.value })}
            aria-invalid={!!errors.date}
          />
        </label>
        <label className={s.row}>
          <span className={s.label}>tags</span>
          <input className={s.input} value={form.extras} onChange={(e) => patch({ extras: e.target.value })} placeholder="series, rain" />
        </label>
      </div>

      <p className={s.tags} aria-label="Tags that will be saved">
        {tags.length ? tags.map((t) => <span key={t}>{t}</span>) : <span className={s.dim}>no tags</span>}
      </p>
    </div>
  );
}
