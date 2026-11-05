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

// A missing loader asset or an invalid music ID should stop publication.
const { execFileSync } = await import('node:child_process');
for (const file of fs.readdirSync(path.join(ROOT,'js')).filter(f=>f.endsWith('.js'))) {
 execFileSync(process.execPath,['--check',path.join(ROOT,'js',file)],{stdio:'pipe'});
}
const { tracks }=read('music.json');
if(!Array.isArray(tracks)||!tracks.length)throw new Error('Music queue is empty');
const videos=new Set();
for(const t of tracks){
 if(!t.title||!t.artist||!/^[-\w]{11}$/.test(t.video))throw new Error('Invalid music entry: '+JSON.stringify(t));
 if(videos.has(t.video))throw new Error('Duplicate music video: '+t.video);
 videos.add(t.video);
}
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
for(const [,asset] of html.matchAll(/(?:src|href)="([^"#]+)"/g)){
 if(!/^(https?:|data:)/.test(asset)&&!exists(asset))throw new Error('Missing HTML asset: '+asset);
}
console.log(`ok: all app scripts parse, HTML assets exist, ${tracks.length} music tracks`);
