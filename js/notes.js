// Everything personal on the site comes from content/notes.txt: a [heading] per place or project, words underneath.
// A place's notes are separated by blank lines and get scattered among its photos.
// The notebook (#write) edits the same notes in the browser and hands back a finished file.
import { places, work, notesText } from './data.js';
export const draft = 'draft' in document.documentElement.dataset; // while set, unwritten notes show a placeholder
export const parse = t => { const o = {}; let k; for (const l of t.split(/\r?\n/)) { const m = l.match(/^\[(.+)\]\s*$/); if (m) o[k = m[1].trim()] = ''; else if (k && !(l.startsWith('#') && !o[k])) o[k] += l + '\n'; } for (const k in o) o[k] = o[k].trim(); return o; };
const KEY = 'jq-notes-2', file = parse(notesText); let mine = {};
try { mine = JSON.parse(localStorage.getItem(KEY)); if (!mine) { mine = JSON.parse(localStorage.getItem('jq-notes')) || {}; for (const k in mine) if (k.startsWith('about') || !mine[k].trim()) delete mine[k]; } } catch { mine ||= {}; } // older drafts carry over, except the About page, which has been rewritten since
export const about = [['about', 'Introduction'], ['about/school', 'School'], ['about/lumeto', 'Lumeto'], ['about/dance', 'Dance'], ['about/making', 'Making things'], ['about/hello', 'Say hello'], ['music', 'Record player note']];
const isPlace = k => places.find(p => p.id === k);
const hold = k => { const p = isPlace(k); return p ? `Your opening line about ${p.short} goes here.\n\nA story from ${p.short} goes here. Something that happened, someone you met, whatever you would tell a friend about first. This one runs longer so you can see how a longer note sits beside the photos.\n\nA small detail you remember goes here.\n\nWhat you would tell someone going to ${p.short} goes here.` : work.some(w => w.id === k) ? 'Why you made this goes here, in your own words.' : ''; };
export const written = k => mine[k] ?? file[k] ?? '';
export const note = k => written(k) || (draft ? hold(k) : '');
export const story = id => note(id).split(/\n\s*\n/).map(t => t.trim().replace(/\s*\n\s*/g, ' ')).filter(Boolean); // a place's notes, one per paragraph
export function put(k, v) { mine[k] = v; try { localStorage.setItem(KEY, JSON.stringify(mine)); return true; } catch { return false; } }
const known = new Set([...about.map(a => a[0]), ...places.map(p => p.id), ...work.map(p => p.id)]);
export const banked = Object.keys(file).filter(k => !known.has(k) && !k.includes('/')); // written ahead, for places whose photos are not in yet
export const keys = () => [...about.map(a => a[0]), ...places.flatMap(p => [p.id, ...p.photos.map(q => q.key)]), ...work.map(p => p.id), ...banked];
export const all = () => '# Everything personal on the site. Write under a [heading].\n# Places: leave a blank line between thoughts. Each one becomes its own note. The first is the opening line.\n# Places with no photos yet can sit here too. Their notes show up once an album with the same name is added.\n# To tie a note to one photo, add a heading like [lake-como/dsc04267-2].\n\n' + keys().filter(k => !k.includes('/') || written(k).trim()).map(k => `[${k}]\n${written(k).trim()}\n`).join('\n');
