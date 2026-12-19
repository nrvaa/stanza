// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// The public address, used for the canonical URL, link previews and the sitemap.
// SITE_URL wins if set (e.g. a custom domain); then Vercel's production URL, which
// Vercel provides at build time; otherwise the current address.
// (process is read through globalThis: the project has no Node type definitions.)
/** @type {Record<string, string | undefined>} */
const env = /** @type {any} */ (globalThis).process?.env ?? {};
const site =
  env.SITE_URL ||
  (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://stanza-terra.vercel.app');

// https://astro.build/config
export default defineConfig({
  site,
  security: {
    // Content Security Policy: a <meta> tag on every page saying what the page may
    // load and run. Astro adds the SHA-256 hash of each of its inline scripts and
    // styles, so only code that shipped with Stanza runs. The same policy protects
    // the website and the desktop app. Keep it in step with src-tauri/tauri.conf.json.
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        // Cover art, storyboard sketches and photos are data: or blob: URLs.
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "media-src 'self' data: blob:",
        // The desktop app talks to Rust over ipc: (http://ipc.localhost on Windows).
        "connect-src 'self' ipc: http://ipc.localhost",
        // The PDF import worker (pdf.js) is a file of our own.
        "worker-src 'self' blob:",
        "object-src 'none'",
        "frame-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: {
        resources: ["'self'"],
      },
      styleDirective: {
        // Inline style="" attributes (colours, positions) are needed by the editor.
        // They can't run code; <style> elements still need a hash.
        resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
      },
    },
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
