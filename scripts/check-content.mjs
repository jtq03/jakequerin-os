// Sanity-checks content/*.json before deploy: valid JSON, unique ids, and every referenced image exists.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'));
const errs = [], warn = [];
const exists = p => fs.existsSync(path.join(ROOT, p));
const site = read('site.json'), { albums } = read('albums.json'), { projects } = read('projects.json');
const ids = new Set();
for (const p of projects) {
  if (ids.has(p.id)) errs.push(`duplicate project id: ${p.id}`); ids.add(p.id);
  for (const k of ['title', 'kind', 'summary', 'apps']) if (!p[k]) errs.push(`${p.id}: missing ${k}`);
  for (const im of [p.cover, ...(p.images || [])].filter(Boolean)) if (!exists('media/' + im)) errs.push(`${p.id}: missing image media/${im}`);
  if (p.draft) warn.push(`${p.id} is a draft: ${p.draftNote || ''}`);
}
for (const s of site.skills) for (const id of s.projects || []) if (!ids.has(id)) errs.push(`skill ${s.id}: unknown project ${id}`);
for (const a of albums) for (const ph of a.photos) for (const k of ['sm', 'lg']) if (!exists(ph[k])) errs.push(`${a.id}: missing ${ph[k]}`);
if (site.emailIsPlaceholder) warn.push(`site.email (${site.email}) is still a placeholder`);
warn.forEach(w => console.log('warn:', w));
if (errs.length) { errs.forEach(e => console.error('error:', e)); process.exit(1); }
console.log(`ok: ${projects.length} projects, ${albums.length} albums, ${albums.reduce((n, a) => n + a.photos.length, 0)} photos`);
