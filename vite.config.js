import { createCipheriv, createHash, pbkdf2Sync, randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const PBKDF2_ITERATIONS = 210000;

// Admin login = the old SHA-256 password check. The GitHub token the admin writes with is
// baked in at build time like before, but sealed with the password (PBKDF2 -> AES-256-GCM),
// so the shipped JS carries ciphertext instead of a readable token.
function sealAdmin(password, token) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, 32, 'sha256');
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  // WebCrypto expects ciphertext || authTag
  const data = Buffer.concat([cipher.update(token, 'utf8'), cipher.final(), cipher.getAuthTag()]);
  return {
    hash: createHash('sha256').update(password, 'utf8').digest('hex'),
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    data: data.toString('base64'),
    iterations: PBKDF2_ITERATIONS,
  };
}

// Content-Security-Policy for the built pages (GitHub Pages can't send headers, so it goes in a
// <meta>). Inline scripts are allowed only by their exact sha256, computed from the final HTML.
// Build-only: Vite's dev server injects its own inline scripts.
function contentSecurityPolicy() {
  return {
    name: 'verses-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const admin = ctx.filename.endsWith('admin.html');
        const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
          (m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`,
        );
        const connect = admin
          ? ['https://api.github.com']
          : ['https://raw.githubusercontent.com', 'https://api.web3forms.com'];
        const policy = [
          "default-src 'self'",
          `script-src 'self' ${hashes.join(' ')}`.trim(),
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          'font-src https://fonts.gstatic.com',
          `img-src 'self' data: blob: https://raw.githubusercontent.com${admin ? ' https://avatars.githubusercontent.com' : ''}`,
          `connect-src 'self' ${connect.join(' ')}`,
          "object-src 'none'",
          "base-uri 'none'",
          "form-action 'none'",
        ].join('; ');
        return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`);
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  // '' prefix: also read ADMIN_PASSWORD / GH_TOKEN (CI secrets, or .env.local in dev)
  const env = loadEnv(mode, process.cwd(), '');
  const admin = env.ADMIN_PASSWORD && env.GH_TOKEN ? sealAdmin(env.ADMIN_PASSWORD, env.GH_TOKEN.trim()) : null;

  return {
    // Relative base: the build works at parasar33.github.io/blog/ and under `vite preview` alike.
    base: './',
    plugins: [react(), contentSecurityPolicy()],
    define: {
      __ADMIN_CONFIG__: JSON.stringify(admin),
    },
    build: {
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
          admin: resolve(__dirname, 'admin.html'),
        },
      },
    },
  };
});
