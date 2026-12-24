// "Take me somewhere": the map picks a place, flies there, and lays the photos down on it one at a time with their notes.
// Every print stays on the map once you have seen it, so by the end the whole trip is spread out in front of you.
import { places } from './data.js';
import { $, el, touch, calm, shuffle, clamp } from './util.js';
import { write, measure, wrap } from './hand.js';
import { note, written } from './notes.js';
const root = $('.tour'), table = $('.prints', root), hand = $('.hand', root), ticks = $('.ticks', root), playB = $('[data-a=play]', root), end = $('.done', root);
let p, set = [], els = [], at = -1, live = false, playing = true, timer, queue = [], api, run = 0;
export const next = () => { if (!queue.length) { queue = shuffle(places); if (queue[0] === p) queue.push(queue.shift()); } return queue.shift(); };
// photos you wrote about come first; otherwise the cover and an even spread
function choose(q) { const w = q.photos.filter(x => written(x.key)); if (w.length >= 3) return w.slice(0, 8);
  const c = q.photos.find(x => x.id === q.cover) || q.photos[0], rest = q.photos.filter(x => x !== c && !w.includes(x)); return [...new Set([c, ...w, ...rest.filter((_, i) => i % Math.max(1, Math.floor(rest.length / 4)) === 0)])].slice(0, 5); }
const tall = () => innerHeight > innerWidth;
const SPOT = [[.13, .27, -5], [.87, .30, 4], [.14, .68, 3], [.86, .70, -4], [.37, .17, 2], [.64, .16, -3], [.36, .84, -2], [.65, .85, 3]], SPOTm = [[.24, .19, -5], [.77, .21, 4], [.22, .72, 4], [.78, .71, -4], [.5, .14, 2], [.5, .78, -2], [.14, .45, 3], [.88, .46, -3]];
function lay(ms = 900) {
  const W = innerWidth, H = innerHeight, t = tall(), N = set.length; let floor = H; // landed prints stay clear of the note while one is showing
  if (set[at] && note(set[at].key)) { const h = Math.min(H - 76 - (t ? 200 : 178), W * (t ? .9 : .66) / set[at].r); floor = 76 + h + (t ? Math.max(0, (H - 276 - h) * .4) : 0); }
  els.forEach((e, k) => {
    const q = set[k], here = k === at, text = here && note(q.key), room = text ? (t ? 200 : 178) : 100, top = 76;
    const h0 = Math.min(H - top - room, (W * (t ? .9 : .66)) / q.r), w = h0 * q.r, h = h0; let x, y, s, r = 0, o = 1;
    e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
    if (here) { x = W / 2; y = top + h / 2 + (t ? Math.max(0, (H - top - room - h) * .4) : 0); s = 1; }
    else if (k < at) { const [sx, sy, sr] = (t ? SPOTm : SPOT)[k]; const m = (t ? W * .36 : Math.min(W * .19, H * .32)); x = sx * W; y = Math.min(sy * H, floor - m * .5); r = sr; s = m / Math.max(w, h); o = 1; }
    else { x = W / 2; y = H * .46; s = .12; o = 0; }
    e.style.transitionDuration = calm.matches ? '0s' : ms + 'ms'; e.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`; e.style.opacity = o; e.style.zIndex = here ? 20 : k; e.classList.toggle('here', here);
  });
  if (at >= 0 && at < N) { const q = set[at]; const t = tall(); const h0 = Math.min(H - 76 - (note(q.key) ? (t ? 200 : 178) : 100), W * (t ? .9 : .66) / q.r), w = h0 * q.r, y = 76 + h0 + (t ? Math.max(0, (H - 76 - 200 - h0) * .4) : 0);
    hand.style.cssText = `left:${t ? 18 : clamp((W - Math.max(w, 620)) / 2, 24, W)}px;top:${y + 12}px;width:${t ? W - 36 : Math.max(w, 620)}px`; }
}
function say(text, size, delay = 0, max = 2) { // a note: penned when short, set in type when long
  if (!text) { hand.stopWriting?.(); hand.replaceChildren(); return delay; } const w = hand.clientWidth || innerWidth - 40;
  if (text.length > 160) { hand.stopWriting?.(); hand.innerHTML = '<p class="long"></p>'; hand.firstChild.textContent = text; return text.length * 45; }
  let ls = wrap(text, w, size); while (ls.length > max && size > 13) ls = wrap(text, w, size -= 1);
  return write(hand, ls.map(t => ({ text: t, size, lead: .32 })), { delay, halo: '#f4f4f1', within: 900 + text.length * 26, label: text }) + text.length * 30;
}
function step(n) {
  if (!live) return; clearTimeout(timer); run++; at = clamp(n, -1, set.length); const N = set.length; root.dataset.at = at < 0 ? 'intro' : at === N ? 'end' : 'photo';
  [...ticks.children].forEach((t, i) => { t.className = i < at ? 'past' : i === at ? 'now' : ''; }); lay(); $('[data-a=prev]', root).disabled = at < 0; end.inert = at !== N; $('.run', root).inert = at === N;
  let ms = 0;
  if (at === -1) ms = title(true, 300);
  else if (at === N) title(false, 500);
  else { ms = say(note(set[at].key), tall() ? 19 : 25, 650); if (!calm.matches) api.nudge(at); if (set[at + 1]) new Image().src = set[at + 1].lg; }
  if (playing && at < N) timer = setTimeout(() => step(at + 1), Math.max(6500, ms + 2400));
}
function title(withNote, delay) {
  const W = innerWidth, H = innerHeight, t = tall(), big = Math.min(t ? 92 : 170, W * (t ? .82 : .5) / measure(p.short)), w = Math.max(big * measure(p.short), t ? W * .84 : 560), text = withNote ? note(p.id) : '';
  const long = text.length > 160, ns = t ? 21 : 28, ls = text && !long ? wrap(text, w, ns) : []; hand.style.cssText = `left:${(W - w) / 2}px;top:${H * (withNote ? .26 : .33)}px;width:${w}px`;
  const ms = write(hand, [{ text: p.short, size: big, lead: ls.length ? .26 : undefined, indent: ls.length ? 0 : Math.max(0, (w - big * measure(p.short)) / 2) }, ...ls.map(s => ({ text: s, size: ns, lead: .32, speed: 3.2 }))], { delay, halo: '#f4f4f1', label: p.label + (text ? '. ' + text : '') });
  if (long) { const e = el('p', 'long'); e.textContent = text; hand.append(e); } return ms + text.length * 30;
}
const play = v => { playing = v; playB.textContent = v ? 'Pause' : 'Play'; clearTimeout(timer); if (v && live) timer = setTimeout(() => step(at + 1), 2500); };
root.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'next') step(at + 1); else if (a === 'prev') step(at - 1); else if (a === 'play') play(!playing); else if (a === 'again') { e.stopPropagation(); api.again(); } else if (e.target.closest('.print')) { const k = els.indexOf(e.target.closest('.print')); step(k === at ? at + 1 : k); } });
let g; root.addEventListener('pointerdown', e => { g = [e.clientX, e.clientY]; }); root.addEventListener('pointerup', e => { if (!g) return; const dx = e.clientX - g[0], dy = e.clientY - g[1]; g = null; if (e.pointerType !== 'mouse' && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(at + (dx < 0 ? 1 : -1)); });
addEventListener('keydown', e => { if (!live || root.dataset.at === 'fly') return; if (e.key === 'ArrowRight') step(at + 1); if (e.key === 'ArrowLeft') step(at - 1); if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); play(!playing); } });
document.addEventListener('visibilitychange', () => { if (!live || root.dataset.at === 'fly') return; if (document.hidden) clearTimeout(timer); else if (playing) play(true); });
let rz; addEventListener('resize', () => { if (!live || root.dataset.at === 'fly') return; clearTimeout(rz); rz = setTimeout(() => step(at), 150); });
export const tour = {
  get live() { return live; },
  async start(q, a) { // `a.travel` resolves on arrival
    this.stop(); api = a; p = q; live = true; root.hidden = false; root.dataset.at = 'fly'; at = -1; const me = ++run; set = choose(q); playing = true; playB.textContent = 'Pause'; end.inert = true; $('.run', root).inert = false;
    table.replaceChildren(...els = set.map((x, i) => { const e = el('button', 'print', `<img src="${x.sm}" alt="${x.label}, photo ${i + 1}" draggable="false">`); const im = new Image(); im.src = x.lg; im.decode().then(() => e.firstChild.src = x.lg, () => { }); return e; }));
    ticks.innerHTML = set.map(() => '<i></i>').join(''); $('.seeall', root).href = '#' + q.id; $('.seeall', root).textContent = `See all ${q.photos.length} photos`; lay(0);
    await a.travel(q); if (live && me === run) step(-1);
  },
  stop() { live = false; run++; clearTimeout(timer); hand.stopWriting?.(); hand.replaceChildren(); table.replaceChildren(); els = []; root.hidden = true; } };
