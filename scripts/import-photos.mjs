// Brings the photos over from a clone of jtq03/Portfolio-Photos, untouched, and writes content/photos.json.
// Run: node scripts/import-photos.mjs ../Portfolio-Photos
// Only what the site needs is written: capture times and original file names stay in the photos repo. The order is the order they were taken.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..'), from = path.resolve(process.argv[2] || '../Portfolio-Photos');
const all = JSON.parse(fs.readFileSync(path.join(from, 'photos.json'), 'utf8'));
for (const d of ['photos', 'thumbs']) fs.rmSync(path.join(ROOT, d), { recursive: true, force: true });
for (const p of all) {
  if (!/^[\w-]+\/[\w-]+$/.test(p.id) || p.src !== `photos/${p.id}.webp` || p.thumb !== `thumbs/${p.id}.webp`) throw Error('Unexpected record: ' + p.id);
  for (const f of [p.src, p.thumb]) { fs.mkdirSync(path.join(ROOT, path.dirname(f)), { recursive: true }); fs.copyFileSync(path.join(from, f), path.join(ROOT, f)); }
}
all.sort((a, b) => (a.taken || '').localeCompare(b.taken || '') || a.id.localeCompare(b.id));
fs.writeFileSync(path.join(ROOT, 'content/photos.json'), '[\n' + all.map(p => JSON.stringify({ id: p.id, w: p.width, h: p.height })).join(',\n') + '\n]\n');
const used = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'content/places.json'), 'utf8')).places.flatMap(p => p.albums)), loose = [...new Set(all.map(p => p.id.split('/')[0]))].filter(a => !used.has(a));
console.log(`${all.length} photos copied.` + (loose.length ? ` Not in content/places.json yet: ${loose.join(', ')}` : ''));
