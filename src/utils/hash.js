// A stable, git-looking 40-char hex "sha" derived from a post id.
// Not cryptographic — it only has to look right and never change for the same post.
function fnv1a(str, seed) {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

export function shaFor(id) {
  const s = String(id);
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += fnv1a(`${s}:${i}`, 0x811c9dc5 + i * 0x9e3779b9).toString(16).padStart(8, '0');
  }
  return out;
}
