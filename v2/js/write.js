// The notebook: room to write about every place and project.
import { places, work } from './data.js';
import { $, $$, el, esc } from './util.js';
import { written, put, keys, all, about, banked } from './notes.js';
const root = $('#write');
const row = (k, q, pic) => `<label class="nrow${pic ? '' : ' wide'}">${pic || ''}<span><b>${esc(q)}</b><textarea data-k="${esc(k)}" rows="2">${esc(written(k))}</textarea></span></label>`;
const count = () => { const k = keys().filter(x => !places.some(p => x.startsWith(p.id + '/'))), n = k.filter(x => written(x).trim()).length; $('.count', root).textContent = `${n} of ${k.length} written`; };
const say = t => { $('.said', root).textContent = t; };
const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
export default {
  root,
  enter() {
    root.innerHTML = `<div class="nhead"><h1>Notebook</h1><p>Write as you would talk. For a place, leave a blank line between thoughts and each one becomes its own note, scattered among the photos. It shows up on the site as soon as you type. When you are done, copy the notes and send them to Claude, or paste them over <code>content/notes.txt</code>.</p></div>
      <div class="nbar"><span class="count"></span><span class="said" role="status"></span><button class="btn main" data-a="copy">Copy notes</button></div>
      <h2>About you and the music</h2>${about.map(([k, q]) => row(k, q)).join('')}
      ${places.map(p => `<h2>${esc(p.short)}</h2>${row(p.id, 'What do you remember?')}<details><summary>Tie a note to one photo</summary>${p.photos.map((q, i) => row(q.key, `Photo ${i + 1}`, `<img src="${q.sm}" loading="lazy" alt="">`)).join('')}</details>`).join('')}
      ${banked.length ? `<h2>Waiting for photos</h2>${banked.map(k => row(k, k === 'malmo' ? 'Malmö' : k[0].toUpperCase() + k.slice(1).replace(/-/g, ' '))).join('')}` : ''}
      <h2>Projects</h2>${work.map(p => row(p.id, `${p.title}. Why did you make it?`, p.pic[0].img ? `<img src="${p.pic[0].img.src}" loading="lazy" alt="">` : '')).join('')}`;
    $$('textarea', root).forEach(t => { grow(t); t.oninput = () => { grow(t); say(put(t.dataset.k, t.value) ? 'Saved on this device' : 'This browser will not save. Copy before you leave.'); count(); }; });
    $('[data-a=copy]', root).onclick = async () => { try { await navigator.clipboard.writeText(all()); say('Copied'); } catch { // some frames block the clipboard, so show the text ready to copy
      let t = $('.dump', root); if (!t) { t = el('textarea', 'dump'); t.setAttribute('aria-label', 'All notes'); $('.nbar', root).after(t); } t.value = all(); t.focus(); t.select(); say('Select all and copy from the box below'); } };
    count();
  },
  leave() { root.replaceChildren(); } };
