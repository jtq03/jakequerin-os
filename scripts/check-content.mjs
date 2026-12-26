// Runs before every deploy: valid JSON, unique ids, and every file the site points to exists.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(import.meta.dirname, '..'), at = f => path.join(ROOT, f), exists = f => fs.existsSync(at(f));
const read = f => JSON.parse(fs.readFileSync(at(f), 'utf8')), errs = [], warn = [];
const site = read('content/site.json'), { projects } = read('content/projects.json'), shots = read('content/photos.json'), { places, hide } = read('content/places.json'), { tracks } = read('content/music.json'), bounds = read('map/bounds.json');

const ids = new Set();
for (const p of projects) {
  if (ids.has(p.id)) errs.push(`duplicate project ${p.id}`); ids.add(p.id);
  for (const k of ['title', 'kind', 'summary']) if (!p[k]) errs.push(`${p.id}: missing ${k}`);
  for (const f of [p.cover, ...(p.images || [])].filter(Boolean)) if (!exists('media/' + f)) errs.push(`${p.id}: missing media/${f}`);
  if (p.draft) warn.push(`${p.id} is a draft: ${p.draftNote || ''}`);
}
for (const s of site.skills || []) for (const id of s.projects || []) if (!ids.has(id)) errs.push(`skill ${s.id}: unknown project ${id}`);

const byId = new Map(shots.map(p => [p.id, p])), hidden = new Set(hide), owner = new Map();
if (byId.size !== shots.length) errs.push('photos.json has a repeated id');
for (const p of shots) { if (!(p.w > 0 && p.h > 0)) errs.push(`${p.id}: no size`); for (const d of ['photos', 'thumbs']) if (!exists(`${d}/${p.id}.webp`)) errs.push(`missing ${d}/${p.id}.webp`); }
for (const p of places) {
  if (ids.has(p.id)) errs.push(`${p.id} is used twice`); ids.add(p.id);
  for (const a of p.albums) { if (owner.has(a)) errs.push(`album ${a} is in both ${owner.get(a)} and ${p.id}`); owner.set(a, p.id); if (!shots.some(s => s.id.startsWith(a + '/'))) errs.push(`${p.id}: album ${a} has no photos`); }
  if (!byId.has(p.cover) || hidden.has(p.cover) || !p.albums.includes(p.cover?.split('/')[0])) errs.push(`${p.id}: cover ${p.cover} is not one of its photos`);
  if (p.at) for (const f of [`map/${p.area}.json`, `map/${p.area}.webp`, `map/tile-${p.id}.webp`]) if (!exists(f)) errs.push(`${p.id}: missing ${f}`);
  if (p.at && !bounds[p.area]) errs.push(`${p.id}: no bounds for ${p.area}`);
}
for (const s of shots) if (!owner.has(s.id.split('/')[0])) errs.push(`${s.id}: its album is not in places.json`);
for (const h of hide) if (!byId.has(h)) errs.push(`hide: no photo ${h}`);

const videos = new Set();
for (const t of tracks) { if (!t.title || !t.artist || !/^[-\w]{11}$/.test(t.video)) errs.push('bad track ' + t.title); if (videos.has(t.video)) errs.push('repeated video ' + t.video); videos.add(t.video); if (t.cover && !exists(t.cover)) errs.push(`missing ${t.cover}`); }
for (const f of fs.readdirSync(at('js'))) try { execFileSync(process.execPath, ['--check', '--input-type=module'], { input: fs.readFileSync(at('js/' + f)), stdio: 'pipe' }); } catch (e) { errs.push(`js/${f}: ${String(e.stderr).split('\n')[4]}`); }
for (const [, f] of fs.readFileSync(at('index.html'), 'utf8').matchAll(/(?:src|href)="([^"#]+)"/g)) if (!/^(https?:|data:)/.test(f) && !exists(f)) errs.push('index.html: missing ' + f);

const notes = [...fs.readFileSync(at('content/notes.txt'), 'utf8').matchAll(/^\[(.+)\]\s*$/gm)].map(m => m[1]);
for (const n of notes) if (n.includes('/') && !n.startsWith('about/') && !byId.has(n)) errs.push(`notes.txt: no photo ${n}`);
if (site.emailIsPlaceholder) warn.push('no email on the About page yet');
warn.forEach(w => console.log('warn:', w)); errs.forEach(e => console.error('error:', e));
if (errs.length) process.exit(1);
console.log(`ok: ${projects.length} projects, ${places.length} places, ${shots.length} photos (${hide.length} spare edits hidden), ${tracks.length} tracks`);
