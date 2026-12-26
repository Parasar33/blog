// Wraps case-insensitive matches of `query` in <mark>. Works for Devanagari too,
// since it splits on the lowered string and maps the offsets back.
export default function Highlight({ text, query }) {
  const q = String(query || '').trim().toLocaleLowerCase();
  const s = String(text || '');
  if (!q) return s;
  const lower = s.toLocaleLowerCase();
  if (lower.length !== s.length) return s; // offsets would drift; skip highlighting
  const out = [];
  let from = 0;
  let at = lower.indexOf(q);
  while (at !== -1) {
    if (at > from) out.push(s.slice(from, at));
    out.push(<mark key={at}>{s.slice(at, at + q.length)}</mark>);
    from = at + q.length;
    at = lower.indexOf(q, from);
  }
  if (from < s.length) out.push(s.slice(from));
  return out;
}
