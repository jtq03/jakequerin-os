// Everything written by hand on the site comes from content/notes.txt: a [heading] per place, photo or project, words underneath.
// The notebook (#write) edits the same notes in the browser and hands back a finished file.
import { places, work, notesText } from './data.js';
export const draft = 'draft' in document.documentElement.dataset; // while set, unwritten notes show a placeholder
export const parse = t => { const o = {}; let k; for (const l of t.split(/\r?\n/)) { const m = l.match(/^\[(.+)\]\s*$/); if (m) o[k = m[1].trim()] = ''; else if (k && !(l.startsWith('#') && !o[k])) o[k] += l + '\n'; } for (const k in o) o[k] = o[k].trim(); return o; };
const KEY = 'jq-notes', file = parse(notesText); let mine = {};
try { mine = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }
export const about = [['about', 'Who are you, in a few sentences?'], ['about/now', 'What are you into right now?'], ['about/before', 'What came before design, and what did it teach you?'], ['about/hello', 'What should someone get in touch about?']];
const PLACEHOLDER = { about: 'Your introduction goes here. A few sentences, the way you would say it out loud to someone you just met.', 'about/now': 'What you are into right now goes here. Work, hobbies, whatever has your attention.', 'about/before': 'What came before design goes here, and what it taught you.', 'about/hello': 'What people should get in touch about goes here.' };
const hold = k => PLACEHOLDER[k] || (k.includes('/') ? 'Your note about this photo goes here.' : places.some(p => p.id === k) ? 'Your opening line about this place goes here. One or two sentences is plenty.' : 'Why you made this goes here, in your own words.');
export const written = k => mine[k] ?? file[k] ?? '';
export const note = k => written(k) || (draft ? hold(k) : '');
export function put(k, v) { mine[k] = v; try { localStorage.setItem(KEY, JSON.stringify(mine)); return true; } catch { return false; } }
export const keys = () => [...about.map(a => a[0]), ...places.flatMap(p => [p.id, ...p.photos.map(q => q.key)]), ...work.map(p => p.id)];
export const all = () => '# Write under a [heading]. Leave it blank and nothing shows on the site.\n\n' + keys().map(k => `[${k}]\n${written(k).trim()}\n`).join('\n');
