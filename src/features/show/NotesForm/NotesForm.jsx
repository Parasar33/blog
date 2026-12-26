import { useState } from 'react';
import { githubFileUrl, WEB3FORMS_KEY } from '../../../data/source.js';
import s from './NotesForm.module.css';

// `git notes add` — a private note to Rishav about one commit. Sent through Web3Forms in
// the same shape the old blog used, so existing inbox filters keep working.
export default function NotesForm({ commit: c }) {
  const [state, setState] = useState('idle'); // idle | sending | sent | error
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!message.trim() || state === 'sending') return;
    if (new FormData(e.currentTarget).get('botcheck')) return; // honeypot
    setState('sending');
    const link = `${window.location.origin}${window.location.pathname}#${c.short}`;
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `verses · note on "${c.title}"`,
          title: 'PARASAR- NEW COMMENT FROM BLOG',
          from_name: 'rishav/verses',
          name: name.trim() || 'anonymous',
          message: [
            `Artwork Title: [${c.title}]`,
            `Tags: [${[c.branch, ...c.tags].join(', ')}]`,
            `Link: ${githubFileUrl(c.imagePath)}`,
            `Post: ${link}`,
            `Message: ${message.trim()}`,
          ].join('\n'),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || `HTTP ${res.status}`);
      setState('sent');
      setMessage('');
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div className={s.done} role="status">
        <p>
          <span className={s.ok}>✓</span> note pushed to refs/notes/rishav
        </p>
        <p className={s.sub}>It went straight to my inbox — nobody else can see it. Thank you.</p>
        <button type="button" className={s.again} onClick={() => setState('idle')}>
          write another
        </button>
      </div>
    );
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <p className={s.cmd}>
        $ git notes add <span className={s.arg}>{c.short}</span>
      </p>
      <label className={s.field}>
        <span>name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="anonymous"
          maxLength={60}
          autoComplete="nickname"
        />
      </label>
      <label className={s.field}>
        <span>note</span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="what did it make you think of?"
          rows={4}
          required
          maxLength={2000}
        />
      </label>
      <input type="checkbox" name="botcheck" className={s.trap} tabIndex={-1} autoComplete="off" aria-hidden />
      <div className={s.actions}>
        <button type="submit" className={s.push} disabled={state === 'sending' || !message.trim()}>
          {state === 'sending' ? 'pushing…' : 'push note →'}
        </button>
        <span className={s.priv}>private · only I read these</span>
      </div>
      {state === 'error' && (
        <p className={s.error} role="alert">
          error: failed to push some refs. Check your connection and try again.
        </p>
      )}
    </form>
  );
}
