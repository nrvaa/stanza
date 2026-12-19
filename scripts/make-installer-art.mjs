/**
 * Makes the NSIS installer artwork from the Stanza logos in src/img:
 *   src-tauri/installer/sidebar.bmp  164×314, the welcome / finish pages
 *   src-tauri/installer/header.bmp   150×57, the top of the other pages
 * NSIS only takes 24-bit BMP, which sharp can't write, so the BMP is encoded here.
 * Run again after changing the logo: node scripts/make-installer-art.mjs
 */
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const img = (f) => join(root, 'src', 'img', f);
const outDir = join(root, 'src-tauri', 'installer');
mkdirSync(outDir, { recursive: true });

/** RGB raw pixels → 24-bit bottom-up BMP. */
function bmp24(data, width, height) {
  const row = Math.ceil((width * 3) / 4) * 4;
  const size = 54 + row * height;
  const b = Buffer.alloc(size);
  b.write('BM', 0);
  b.writeUInt32LE(size, 2);
  b.writeUInt32LE(54, 10);
  b.writeUInt32LE(40, 14);
  b.writeInt32LE(width, 18);
  b.writeInt32LE(height, 22);
  b.writeUInt16LE(1, 26);
  b.writeUInt16LE(24, 28);
  b.writeUInt32LE(row * height, 34);
  b.writeInt32LE(2835, 38);
  b.writeInt32LE(2835, 42);
  for (let y = 0; y < height; y++) {
    const dst = 54 + (height - 1 - y) * row;
    for (let x = 0; x < width; x++) {
      const s = (y * width + x) * 3;
      b[dst + x * 3] = data[s + 2];
      b[dst + x * 3 + 1] = data[s + 1];
      b[dst + x * 3 + 2] = data[s];
    }
  }
  return b;
}

async function save(name, pipeline, w, h) {
  const { data } = await pipeline.flatten().removeAlpha().raw().toBuffer({ resolveWithObject: true });
  writeFileSync(join(outDir, name), bmp24(data, w, h));
  console.log('wrote', name);
}

const fit = (file, width, height) => sharp(img(file)).resize({ width, height, fit: 'inside' }).png().toBuffer();

/* Sidebar: dark panel, the mark and the word, a red rule, "by Terra Interactive". */
{
  const W = 164, H = 314;
  const mark = await fit('Frame 25.png', 64, 64);
  const word = await fit('Frame 24.png', 112, 40);
  const markMeta = await sharp(mark).metadata();
  const wordMeta = await sharp(word).metadata();
  const by = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="40">
      <rect x="${(W - 28) / 2}" y="0" width="28" height="2" rx="1" fill="#b22c2c"/>
      <text x="${W / 2}" y="24" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" fill="#8d95a7">by Terra Interactive</text>
    </svg>`,
  );
  const bg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs><radialGradient id="g" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#2a1a1c"/><stop offset="1" stop-color="#12151b"/></radialGradient></defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
    </svg>`,
  );
  await save(
    'sidebar.bmp',
    sharp(bg).composite([
      { input: mark, left: Math.round((W - markMeta.width) / 2), top: 92 },
      { input: word, left: Math.round((W - wordMeta.width) / 2), top: 92 + markMeta.height + 18 },
      { input: by, left: 0, top: H - 64 },
    ]),
    W,
    H,
  );
}

/* Header: white like the page under it, mark + word on the right. */
{
  const W = 150, H = 57;
  const mark = await fit('stanza 0202.png', 26, 26);
  const word = await fit('stanza 0103.png', 84, 22);
  const mm = await sharp(mark).metadata();
  const meta = await sharp(word).metadata();
  await save(
    'header.bmp',
    sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } }).composite([
      { input: mark, left: W - meta.width - mm.width - 18, top: Math.round((H - mm.height) / 2) },
      { input: word, left: W - meta.width - 10, top: Math.round((H - meta.height) / 2) },
    ]),
    W,
    H,
  );
}
