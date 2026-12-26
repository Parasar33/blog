// The old admin panel read metadata.json with bare atob() (bytes, not UTF-8) and wrote it back
// UTF-8 encoded, so every save wrapped non-ASCII text in one more layer of mojibake:
//   "एक" -> "à¤à¤" -> "Ã Â¤ÂÃ" -> ...
// This peels those layers off. Each step must decode as valid UTF-8, so clean text
// (English, or Hindi that is already correct) passes through untouched.

const strict = new TextDecoder('utf-8', { fatal: true });
const loose = new TextDecoder('utf-8');

export function repairText(input) {
  if (typeof input !== 'string') return input;
  let cur = input;
  for (let i = 0; i < 8; i++) {
    // Only Latin-1 range chars can be misread bytes; anything wider means we're done.
    if (!/[\u0080-ÿ]/.test(cur) || /[^\u0000-ÿ]/.test(cur)) break;
    const bytes = Uint8Array.from(cur, (c) => c.charCodeAt(0));
    let next;
    try {
      next = strict.decode(bytes);
    } catch {
      // Some titles were cut mid-character; allow a broken sequence only at the very end.
      const trimmed = loose.decode(bytes).replace(/�+$/, '');
      if (trimmed.includes('�')) break;
      next = trimmed;
    }
    if (next === cur) break;
    cur = next;
  }
  return cur.normalize('NFC');
}

export function repairEntry(entry) {
  return {
    ...entry,
    title: repairText(entry.title),
    description: repairText(entry.description),
    medium: repairText(entry.medium),
    tags: Array.isArray(entry.tags) ? entry.tags.map(repairText) : [],
  };
}
