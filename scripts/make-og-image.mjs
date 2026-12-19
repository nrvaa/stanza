/**
 * Makes public/og.png (1200×630), the picture shown when a Stanza link is shared
 * (WhatsApp, Discord, X, LinkedIn…). Run again after changing the logo or tagline:
 *   node scripts/make-og-image.mjs
 */
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const W = 1200, H = 630;
const fit = (file, width, height) =>
  sharp(join(root, 'src', 'img', file)).resize({ width, height, fit: 'inside' }).png().toBuffer();

const mark = await fit('Frame 25.png', 132, 132);
const word = await fit('Frame 24.png', 330, 110);
const mm = await sharp(mark).metadata();
const wm = await sharp(word).metadata();

const font = "Segoe UI, Inter, Helvetica, Arial, sans-serif";
const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="g" cx="30%" cy="35%" r="85%"><stop offset="0" stop-color="#3a1d1f"/><stop offset="0.55" stop-color="#1a1418"/><stop offset="1" stop-color="#101318"/></radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity="0.035"/></pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <rect width="100%" height="100%" fill="url(#grid)"/>
  <text x="96" y="132" font-family="Courier New, monospace" font-weight="700" font-size="22" letter-spacing="3" fill="#f69494">1.  INT. YOUR STORY - DAY</text>
  <text x="96" y="420" font-family="${font}" font-weight="700" font-size="52" fill="#ffffff">Screenwriting &amp; songwriting.</text>
  <text x="96" y="480" font-family="${font}" font-weight="400" font-size="34" fill="#c3c8d4">Free and open source. In your browser or on Windows.</text>
  <rect x="96" y="530" width="56" height="4" rx="2" fill="#b22c2c"/>
  <text x="170" y="538" font-family="${font}" font-size="22" fill="#8d95a7">by Terra Interactive</text>
</svg>`);

await sharp(bg)
  .composite([
    { input: mark, left: 96, top: 190 },
    { input: word, left: 96 + mm.width + 32, top: 190 + Math.round((mm.height - wm.height) / 2) },
  ])
  .png({ compressionLevel: 9 })
  .toFile(join(root, 'public', 'og.png'));
console.log('wrote public/og.png');
