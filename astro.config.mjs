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
  vite: {
    plugins: [tailwindcss()]
  }
});
