// The slideshow: one place at a time, held long enough to look at, then signed.
import { photos } from './data.js';
import { $, el, clamp, shuffle, load, calm } from './util.js';
import { write } from './hand.js';
const root = $('#show'), stage = $('.stage', root), hand = $('.hand', root), playB = $('[data-a=play]', root), where = $('.where', root);
const HOLD = 22000, FADE = 1800, GAP = 14;
let deck = [], n = 0, cur, playing = true, timer, idleT, live = false, sig, gen = 0;
const tones = new Map();
const wide = () => innerWidth > innerHeight;

function tone(img, key) { // average colour, and how bright the corner under the signature is
  if (tones.has(key)) return tones.get(key); let o = { mat: '#171716', dark: false };
  try {
    const c = document.createElement('canvas'); c.width = 24; c.height = 16; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 24, 16);
    const d = x.getImageData(0, 0, 24, 16).data; let r = 0, g = 0, b = 0, l = 0, m = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; const q = i / 4; if (q % 24 < 10 && q / 24 >= 11) { l += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; m++; } }
    const k = 384, s = .34; o = { mat: `rgb(${r / k * s | 0},${g / k * s | 0},${b / k * s | 0})`, dark: l / m > 165 };
  } catch { }
  tones.set(key, o); return o;
}
// Upright photos share a wide screen in twos; wide photos stack in twos on a phone. Nothing is cropped to fit.
function deal(first) {
  const v = innerWidth / innerHeight, single = [], pair = new Map(), out = [];
  for (const p of shuffle(photos)) {
    const fits = wide() ? p.r < 1 : p.r >= 1 && p.r < 1.9;
    if (!fits || p === first) { single.push([p]); continue; }
    const q = pair.get(p.place); if (q) { single.push([q, p]); pair.delete(p.place); } else pair.set(p.place, p);
  }
  pair.forEach(p => single.push([p])); let pool = shuffle(single); if (first) pool = pool.filter(s => s[0] !== first);
  // never the same place twice running, while there is a choice
  let last = first?.place; if (first) out.push([first]);
  while (pool.length) { let i = pool.findIndex(s => s[0].place !== last); if (i < 0) i = 0; const [s] = pool.splice(i, 1); out.push(s); last = s[0].place; }
  return out;
}
async function make(ps) {
  const imgs = await Promise.all(ps.map(p => load(p.lg))), W = innerWidth, H = innerHeight, s = el('div', 'slide');
  const r = ps[0].r, v = W / H, seen = Math.min(r / v, v / r), t = tone(imgs[0], ps[0].id);
  imgs.forEach((im, i) => { im.alt = ps[i].label; im.draggable = false; });
  if (ps.length === 1 && seen > .84) { imgs[0].style.cssText = 'width:100%;height:100%'; s.full = true; }
  else {
    s.style.background = t.mat; const top = wide() ? 34 : 76, bot = wide() ? Math.max(120, H * .17) : 150, side = wide() ? 40 : 0, aw = W - side * 2, ah = H - top - bot;
    s.style.padding = `${top}px ${side}px ${bot}px`; s.style.gap = GAP + 'px';
    if (wide()) { const sum = ps.reduce((a, p) => a + p.r, 0), h = Math.min(ah, (aw - GAP * (ps.length - 1)) / sum); imgs.forEach((m, i) => { m.style.width = h * ps[i].r + 'px'; m.style.height = h + 'px'; }); }
    else { s.style.flexDirection = 'column'; const inv = ps.reduce((a, p) => a + 1 / p.r, 0), w = Math.min(aw, (ah - GAP * (ps.length - 1)) / inv); imgs.forEach((m, i) => { m.style.width = w + 'px'; m.style.height = w / ps[i].r + 'px'; }); }
  }
  s.append(...imgs); s.ps = ps; s.dark = s.full && t.dark; return s;
}
function sign(s, delay) {
  hand.getAnimations().forEach(a => a.cancel()); hand.style.color = s.dark ? '#141413' : '#fff';
  const text = s.ps[0].label, size = clamp(innerWidth * .058, 46, 92); write(hand, text, { size: Math.min(size, (innerWidth - 50) / text.length * 2.5), delay });
}
async function to(k, { ms = FADE, dx = 0 } = {}) {
  const my = ++gen; clearTimeout(timer); n = (k + deck.length) % deck.length;
  const s = await make(deck[n]); if (my !== gen || !live) return;
  const old = cur; cur = s; stage.append(s); where.href = '#' + s.ps[0].place;
  if (old) hand.animate([{ opacity: 1 }, { opacity: 0 }], { duration: Math.min(ms, 500), fill: 'forwards' });
  if (ms && !calm.matches) s.animate(dx ? [{ transform: `translateX(${dx}px)` }, { transform: 'none' }] : [{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: dx ? 'cubic-bezier(.32,.72,0,1)' : 'ease-in-out' });
  if (old) { if (dx) { old.style.transition = `transform ${ms}ms cubic-bezier(.32,.72,0,1)`; old.style.transform = `translateX(${-dx}px)`; } setTimeout(() => old.remove(), ms + 60); }
  clearTimeout(sig); sig = setTimeout(() => my === gen && sign(s, 0), old ? Math.min(ms, 1500) : 500);
  if (playing) timer = setTimeout(() => to(n + 1), HOLD);
  const nx = deck[(n + 1) % deck.length]; nx.forEach(p => load(p.lg));
}
function play(v) { playing = v; playB.textContent = v ? 'Pause' : 'Play'; clearTimeout(timer); if (v) timer = setTimeout(() => to(n + 1), HOLD / 3); lock(v); wake(); }
let wl; async function lock(v) { try { if (v) wl ??= await navigator.wakeLock?.request('screen'); else { wl?.release(); wl = null; } } catch { } }
function idle(v) { root.classList.toggle('idle', v); document.body.classList.toggle('idle', v); hand.classList.toggle('up', !v); }
function wake() { if (!live) return; idle(false); clearTimeout(idleT); idleT = setTimeout(() => live && playing && idle(true), 2600); }
root.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) wake(); });
document.addEventListener('visibilitychange', () => { if (!live) return; if (document.hidden) { clearTimeout(timer); wl = null; } else if (playing) play(true); });
root.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; wake();
  if (a === 'play') play(!playing); if (a === 'prev') to(n - 1, { ms: 350 }); if (a === 'next') to(n + 1, { ms: 350 });
  if (a === 'full') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); });
document.addEventListener('fullscreenchange', () => $('[data-a=full]', root).textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen');
if (!document.documentElement.requestFullscreen) $('[data-a=full]', root).hidden = true;
addEventListener('keydown', e => { if (!live || e.metaKey || e.ctrlKey) return; const k = e.key; if (k === 'ArrowRight') to(n + 1, { ms: 0 }); else if (k === 'ArrowLeft') to(n - 1, { ms: 0 }); else if (k === ' ' && !e.target.closest('button,a')) { e.preventDefault(); play(!playing); } else if (k === 'f') $('[data-a=full]', root).click(); });
let g; stage.addEventListener('pointerdown', e => { if (e.button) return; g = { x: e.clientX, t: e.timeStamp, dx: 0, was: root.classList.contains('idle') }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => { if (!g || !cur) return; g.dx = e.clientX - g.x; if (Math.abs(g.dx) > 6) { cur.style.transition = 'none'; cur.style.transform = `translateX(${g.dx}px)`; } });
const end = e => { if (!g) return; const { dx, t, was } = g; g = null; const v = Math.abs(dx) / Math.max(1, e.timeStamp - t);
  if (Math.abs(dx) <= 6) { if (e.pointerType === 'mouse') play(!playing); else was ? wake() : playing ? idle(true) : wake(); return; }
  if (Math.abs(dx) > innerWidth * .25 || v > .35) to(n + (dx < 0 ? 1 : -1), { ms: 380, dx: dx < 0 ? innerWidth : -innerWidth });
  else { cur.style.transition = 'transform .3s cubic-bezier(.23,1,.32,1)'; cur.style.transform = ''; } };
stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
let rz; addEventListener('resize', () => { if (!live) return; clearTimeout(rz); rz = setTimeout(() => { const f = cur?.ps[0]; deck = deal(f); to(0, { ms: 0 }); }, 200); });
export default {
  root,
  enter(first) { live = true; playing = true; playB.textContent = 'Pause'; lock(true); deck = deal(first); stage.replaceChildren(); hand.replaceChildren(); cur = null; to(0, { ms: first ? 0 : 500 }); wake(); },
  leave() { live = false; gen++; clearTimeout(timer); clearTimeout(idleT); clearTimeout(sig); lock(false); document.body.classList.remove('idle'); } };
