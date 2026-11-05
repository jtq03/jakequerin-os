// Turns full-size photo exports into web-ready images + content/albums.json.
//
// Usage:  npm run photos -- <source-folder>
// The source folder holds one sub-folder per album, e.g.
//   ~/Exports/Portfolio/Lake Como/DSC04159.jpg
// Album details (title, place, blurb, order) live in content/albums.meta.json,
// keyed by the folder name. Anything not listed there still imports, with defaults.
//
// Output: media/photos/<album-slug>/<photo>-{sm,lg}.webp and content/albums.json

import sharp from 'sharp';
import exifr from 'exifr';
import fs from 'node:fs/promises';
import path from 'node:path';

const SRC = process.argv[2];
if (!SRC) { console.error('Usage: npm run photos -- <source-folder>'); process.exit(1); }
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'media/photos');
const SIZES = { sm: 560, lg: 2000 };
const slug = s => s.toLowerCase().replace(/edited|\(.*?\)/g, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const meta = JSON.parse(await fs.readFile(path.join(ROOT, 'content/albums.meta.json'), 'utf8').catch(() => '{}'));
const dirs = (await fs.readdir(SRC, { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);
const albums = [];

for (const dir of dirs) {
  const m = meta[dir] || {};
  if (m.skip) continue;
  const id = m.id || slug(dir);
  const files = (await fs.readdir(path.join(SRC, dir))).filter(f => /\.(jpe?g|png|tiff?)$/i.test(f)).sort();
  if (m.exclude) for (const x of m.exclude) { const i = files.indexOf(x); if (i > -1) files.splice(i, 1); }
  await fs.mkdir(path.join(OUT, id), { recursive: true });
  const photos = [];
  for (const f of files) {
    const src = path.join(SRC, dir, f);
    const base = path.parse(f).name.toLowerCase();
    const img = sharp(src).rotate();
    const { width, height } = await img.metadata();
    for (const [k, w] of Object.entries(SIZES)) {
      const dest = path.join(OUT, id, `${base}-${k}.webp`);
      await sharp(src).rotate().resize({ width: Math.min(w, width), withoutEnlargement: true }).webp({ quality: k === 'sm' ? 72 : 82 }).toFile(dest);
    }
    const { dominant } = await sharp(src).resize(64).stats();
    const ex = await exifr.parse(src, ['Make', 'Model', 'LensModel', 'FNumber', 'ExposureTime', 'ISO', 'FocalLength', 'DateTimeOriginal']).catch(() => ({})) || {};
    const rot = width && height ? (height > width ? 'portrait' : 'landscape') : 'landscape';
    photos.push({
      id: base,
      sm: `media/photos/${id}/${base}-sm.webp`,
      lg: `media/photos/${id}/${base}-lg.webp`,
      w: width, h: height, orientation: rot,
      color: `rgb(${dominant.r},${dominant.g},${dominant.b})`,
      exif: {
        camera: [ex.Make, ex.Model].filter(Boolean).join(' ').replace(/^SONY /, 'Sony ') || null,
        lens: ex.LensModel || null,
        aperture: ex.FNumber ? `f/${ex.FNumber}` : null,
        shutter: ex.ExposureTime ? (ex.ExposureTime >= 1 ? `${ex.ExposureTime}s` : `1/${Math.round(1 / ex.ExposureTime)}s`) : null,
        iso: ex.ISO || null,
        focal: ex.FocalLength ? `${Math.round(ex.FocalLength)}mm` : null,
        date: ex.DateTimeOriginal ? new Date(ex.DateTimeOriginal).toISOString().slice(0, 10) : null
      }
    });
    process.stdout.write('.');
  }
  const dates = photos.map(p => p.exif.date).filter(Boolean).sort();
  albums.push({
    id, title: m.title || dir.replace(/ Edited$/, ''), place: m.place || null, blurb: m.blurb || '',
    order: m.order ?? 99, date: dates[0] || null,
    cover: photos.find(p => p.id === m.cover)?.id || photos[0]?.id, photos
  });
  console.log(` ${id}: ${photos.length}`);
}
albums.sort((a, b) => a.order - b.order);
await fs.writeFile(path.join(ROOT, 'content/albums.json'), JSON.stringify({ generated: new Date().toISOString(), albums }, null, 1));
console.log(`Wrote ${albums.length} albums.`);
