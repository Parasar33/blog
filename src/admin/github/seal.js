/* global __ADMIN_CONFIG__ */
// Build-time admin config (see vite.config.js): { hash, salt, iv, data, iterations } or null.
export const ADMIN = typeof __ADMIN_CONFIG__ !== 'undefined' ? __ADMIN_CONFIG__ : null;

const enc = new TextEncoder();
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// 1) the old check: SHA-256(password) must equal the hash baked in at build time
// 2) the same password then unseals the GitHub token (PBKDF2 -> AES-256-GCM)
export async function unlock(password) {
  if (!ADMIN) throw new Error('Admin is not configured for this build.');
  if ((await sha256Hex(password)) !== ADMIN.hash) throw new Error('wrong password');
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: b64(ADMIN.salt), iterations: ADMIN.iterations, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(ADMIN.iv) }, key, b64(ADMIN.data));
    return new TextDecoder().decode(plain);
  } catch {
    throw new Error('The password matched but the token could not be unsealed — rebuild the site.');
  }
}
