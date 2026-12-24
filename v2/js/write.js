// The notebook: every place, photo and project with room to write beside it.
import { places, work } from './data.js';
import { $, $$, el, esc } from './util.js';
import { written, put, keys, all, about } from './notes.js';
const root = $('#write');
const row = (k, q, pic) => `<label class="nrow${pic ? '' : ' wide'}">${pic || ''}<span><b>${esc(q)}</b><textarea data-k="${esc(k)}" rows="2">${esc(written(k))}</textarea></span></label>`;
const count = () => { const k = keys(), n = k.filter(x => written(x).trim()).length; $('.count', root).textContent = `${n} of ${k.length} written`; };
const say = t => { $('.said', root).textContent = t; };
const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
export default {
  root,
  enter() {
    root.innerHTML = `<div class="nhead"><h1>Notebook</h1><p>Write as you would talk. It shows up on the site as soon as you type. Anything under about 160 characters gets handwritten; longer notes are set in type. When you are done, copy the notes and send them to Claude, or paste them over <code>content/notes.txt</code>.</p></div>
      <div class="nbar"><span class="count"></span><span class="said" role="status"></span><button class="btn" data-a="save">Download</button><button class="btn main" data-a="copy">Copy notes</button></div>
      <h2>About you</h2>${about.map(([k, q]) => row(k, q)).join('')}
      ${places.map(p => `<h2>${esc(p.short)}</h2>${row(p.id, 'What do you remember first?')}${p.photos.map((q, i) => row(q.key, `Photo ${i + 1}. What was going on when you took it?`, `<img src="${q.sm}" loading="lazy" alt="">`)).join('')}`).join('')}
      <h2>Projects</h2>${work.map(p => row(p.id, `${p.title}. Why did you make it?`, p.pic[0].img ? `<img src="${p.pic[0].img.src}" loading="lazy" alt="">` : '')).join('')}`;
    $$('textarea', root).forEach(t => { grow(t); t.oninput = () => { grow(t); say(put(t.dataset.k, t.value) ? 'Saved on this device' : 'This browser will not save. Copy before you leave.'); count(); }; });
    $('[data-a=copy]', root).onclick = async () => { try { await navigator.clipboard.writeText(all()); say('Copied'); } catch { // some frames block the clipboard, so show the text ready to copy
      let t = $('.dump', root); if (!t) { t = el('textarea', 'dump'); t.setAttribute('aria-label', 'All notes'); $('.nbar', root).after(t); } t.value = all(); t.focus(); t.select(); say('Select all and copy from the box below'); } };
    $('[data-a=save]', root).onclick = () => { const a = el('a'); a.href = URL.createObjectURL(new Blob([all()], { type: 'text/plain' })); a.download = 'notes.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    count();
  },
  leave() { root.replaceChildren(); } };
