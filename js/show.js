// The slideshow is a room of prints. Sideways is the next place; up and down is more from this one.
import { places, placeOf } from './data.js';
import { $, el, clamp, shuffle, calm, Spring } from './util.js';
import { write, measure } from './hand.js';
const root = $('#show'), stage = $('.stage', root), hand = $('.hand', root), playB = $('[data-a=play]', root), where = $('.where', root);
const HOLD = 18000, PER = 3, P = 1300, OVER = 1.45;
let cols = [], c = 0, r = 0, cards = new Map(), playing = true, timer, idleT, live = false, full = false, raf = 0, last = 0, clock = 0, seenCol = null, wT, drag = null;
const world = el('div', 'world'); stage.append(world);
const px = new Spring(0, 40, 12), py = new Spring(0, 40, 12), ox = new Spring(0, 160, 24), oy = new Spring(0, 160, 24), dolly = new Spring(0, 26, 9);
const mod = (a, n) => (a % n + n) % n, tall = () => innerHeight > innerWidth;
const col = i => cols[mod(i, cols.length)], photoAt = (i, j) => { const k = col(i); return k.photos[mod(j, k.photos.length)]; };
const rowOf = i => i === c ? r : col(i).row;

function fit(p) { const W = innerWidth, H = innerHeight, t = tall(), w = Math.min(W * (t ? .88 : .72), H * (t ? .60 : .76) * p.r); return { w, h: w / p.r }; }
const tones = new Map();
function tone(img, p) { // a dark version of the photo's own average colour, for the room
  if (!tones.has(p)) { let v = '#141413'; try { const n = document.createElement('canvas'); n.width = n.height = 12; const x = n.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 12, 12); const d = x.getImageData(0, 0, 12, 12).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) s[i % 4] += d[i]; v = `rgb(${s.map(q => Math.min(58, q / 144 * .32) | 0)})`; } catch { } tones.set(p, v); }
  return tones.get(p);
}
function card(i, j) {
  const key = i + ':' + j; let q = cards.get(key); if (q) return q;
  const p = photoAt(i, j), e = el('div', 'card', `<img src="${p.sm}" alt="${p.label}" draggable="false"><img class="sharp" alt="" draggable="false"><i></i>`), f = fit(p);
  q = { i, j, p, e, f, sharp: e.children[1], shade: e.children[2], s: {} }; e.style.width = f.w * OVER + 'px'; e.style.height = f.h * OVER + 'px'; e.style.margin = `${-f.h * OVER / 2}px 0 0 ${-f.w * OVER / 2}px`;
  const near = Math.abs(i - c) + Math.abs(j - rowOf(i));
  for (const k of ['x', 'y', 'z', 'ry', 'rx', 'dim', 'k', 'o']) q.s[k] = new Spring(0, 34 - Math.min(near, 2) * 5, 10.5);
  world.append(e); cards.set(key, q); q.fresh = true; return q;
}
function sharpen(q) { if (q.loading) return; q.loading = true; q.sharp.src = q.p.lg; q.sharp.decode().then(() => q.sharp.classList.add('in'), () => q.sharp.classList.add('in')); }

// Where every print stands, given which one we are looking at.
function arrange(snap) {
  const W = innerWidth, H = innerHeight, t = tall(), cur = photoAt(c, r), cf = fit(cur), keep = new Set();
  const cover = Math.max(W / cf.w, H / cf.h), hold = Math.min(W / cf.w, H / cf.h), fk = cover / hold < 1.75 || full === 'cover' ? cover : hold;
  const cw = cf.w * (full ? fk : 1) / 2, ch = cf.h * (full ? fk : 1) / 2;
  for (const [di, dj] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const i = c + di, j = rowOf(i) + dj, q = card(i, j); keep.add(q); const T = {}, z = di || dj ? -300 - (di && dj ? 220 : 0) : 0, s = P / (P - z), f = q.f;
    const gx = t ? 14 : W * .04, gy = t ? 16 : H * .035, side = card(i, rowOf(i)).f; // beside us, a column lines up on its own middle print
    const ex = full ? W / 2 + 30 : Math.min(cw + gx, W / 2 - W * (t ? .035 : .06)), ey = full ? H / 2 + 30 : Math.min((di ? side.h * s / 2 : ch) + gy, H / 2 - H * .055);
    T.x = di * (ex + (dj ? side : f).w * s / 2) / s; T.y = dj * (ey + f.h * s / 2) / s; T.z = z; T.ry = -di * (t ? 10 : 15); T.rx = dj * (t ? 8 : 11);
    T.dim = di || dj ? (di && dj ? .72 : .5) : 0; T.k = di || dj ? 1 : full ? fk : 1; T.o = 1;
    if (q.fresh) { for (const k in T) q.s[k].set(T[k]); if (!snap) { q.s.o.set(0); q.s.z.set(z - 500); q.s.x.set(T.x * 1.35); q.s.y.set(T.y * 1.35); } q.fresh = false; }
    for (const k in T) q.s[k].to = T[k]; if (snap) for (const k in T) q.s[k].set(T[k]);
    q.e.classList.toggle('cur', !di && !dj); if (!di && !dj) { sharpen(q); const im = q.e.firstChild, go = () => q.e.classList.contains('cur') && (stage.style.backgroundColor = tone(im, q.p)); im.complete ? go() : im.onload = go; }
  }
  for (const [k, q] of cards) if (!keep.has(q)) { q.s.o.to = 0; q.s.z.to = -900; if (q.s.o.x < .02 || snap) { q.e.remove(); cards.delete(k); } }
  [photoAt(c, r + 1), photoAt(c + 1, col(c + 1).row)].forEach(p => { new Image().src = p.lg; });
}
function draw(now) {
  raf = 0; if (!live) return; const dt = Math.min(.033, (now - last) / 1000 || .016); last = now; clock += dt;
  for (const s of [px, py, ox, oy, dolly]) s.step(dt);
  const still = calm.matches || full ? 0 : 1, sx = still * (px.x + Math.sin(clock * .21) * .35), sy = still * (py.x + Math.cos(clock * .17) * .35);
  world.style.transform = `translate3d(${ox.x}px,${oy.x}px,${dolly.x}px) rotateY(${sx * 3.4}deg) rotateX(${-sy * 2.6}deg)`;
  hand.style.translate = `${-sx * 16}px ${-sy * 11}px`;
  for (const [k, q] of cards) { const s = q.s; for (const n in s) s[n].step(dt);
    if (s.o.to === 0 && s.o.x < .02) { q.e.remove(); cards.delete(k); continue; }
    q.e.style.transform = `translate3d(${s.x.x}px,${s.y.x}px,${s.z.x}px) rotateY(${s.ry.x}deg) rotateX(${s.rx.x}deg) scale(${s.k.x / OVER})`; q.shade.style.opacity = s.dim.x; q.e.style.opacity = clamp(s.o.x); }
  raf = requestAnimationFrame(draw);
}
function sign(delay) {
  clearTimeout(wT); const p = col(c); if (seenCol === p) return; seenCol = p; const [a, b] = p.label.split(', ');
  where.hidden = !placeOf(p.id).at; where.href = '#map'; where.dataset.place = p.id; if (!where.hidden) $('img', where).src = `map/tile-${p.id}.webp`; where.setAttribute('aria-label', `See ${a} on the map`);
  if (hand.firstChild) hand.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
  const size = Math.min(tall() ? 92 : 190, innerWidth * (tall() ? .86 : .5) / measure(a), innerHeight * .2);
  wT = setTimeout(() => live && write(hand, b ? [{ text: a, size }, { text: b, size: Math.max(22, size * .36) }] : [{ text: a, size }], { underline: true, label: p.label, speed: 1 }), delay);
}
function move(di, dj, { swipe } = {}) {
  if (di) { col(c).row = r; c += di; r = col(c).row; } else r += dj;
  if (full === 'cover') full = false;
  if (!swipe && !calm.matches) { dolly.v = 0; dolly.to = -420; setTimeout(() => dolly.to = 0, 330); } // step back, turn, step in
  arrange(); if (di) sign(swipe ? 500 : 1100); beat();
}
let shown = 1;
function beat() { clearTimeout(timer); if (playing && live) timer = setTimeout(() => { if (++shown > PER) { shown = 1; move(1, 0); } else move(0, 1); }, HOLD); }
function play(v) { playing = v; playB.textContent = v ? 'Pause' : 'Play'; beat(); lock(v); wake(); }
let wl; async function lock(v) { try { if (v) wl ??= await navigator.wakeLock?.request('screen'); else { wl?.release(); wl = null; } } catch { } }
function idle(v) { root.classList.toggle('idle', v); document.body.classList.toggle('idle', v); }
function wake(ms = 2800) { if (!live) return; idle(false); clearTimeout(idleT); idleT = setTimeout(() => live && playing && idle(true), ms); }
const step = (di, dj, o) => { shown = 1; move(di, dj, o); wake(); };
root.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; px.to = e.clientX / innerWidth * 2 - 1; py.to = e.clientY / innerHeight * 2 - 1; if (e.movementX || e.movementY) wake(); });
document.addEventListener('visibilitychange', () => { if (!live) return; if (document.hidden) { clearTimeout(timer); wl = null; } else { beat(); if (playing) lock(true); } });
root.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; if (a === 'play') play(!playing); if (a === 'prev') step(-1, 0); if (a === 'next') step(1, 0);
  if (a === 'full') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => { }); });
document.addEventListener('fullscreenchange', () => $('[data-a=full]', root).textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen');
if (!document.documentElement.requestFullscreen) $('[data-a=full]', root).hidden = true;
addEventListener('keydown', e => { if (!live || e.metaKey || e.ctrlKey) return; const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
  if (d) { e.preventDefault(); step(...d, { swipe: true }); } else if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); play(!playing); } else if (e.key === 'f') $('[data-a=full]', root).click(); else if (e.key === 'Escape' && full) { full = false; arrange(); } });
stage.addEventListener('pointerdown', e => { if (e.button || drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, ax: 0, idle: root.classList.contains('idle') }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.ax && Math.hypot(dx, dy) > 7) drag.ax = Math.abs(dx) > Math.abs(dy) ? 1 : 2; if (drag.ax === 1) ox.set(dx); if (drag.ax === 2) oy.set(dy); });
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const g = drag; drag = null; const dx = e.clientX - g.x, dy = e.clientY - g.y, dt = Math.max(1, e.timeStamp - g.t); ox.to = oy.to = 0;
  if (!g.ax) { const hit = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.classList?.contains('card')), q = hit && [...cards.values()].find(q => q.e === hit);
    if (q && !hit.classList.contains('cur')) { const di = q.i - c; return step(di, di ? 0 : q.j - r); }
    if (e.pointerType !== 'mouse' && g.idle) return wake(4500);
    if (q) { full = !full; arrange(); } return wake(); }
  const v = (g.ax === 1 ? dx : dy), go = Math.abs(v) > (g.ax === 1 ? innerWidth : innerHeight) * .2 || Math.abs(v) / dt > .35; if (go) g.ax === 1 ? step(v < 0 ? 1 : -1, 0, { swipe: true }) : step(0, v < 0 ? 1 : -1, { swipe: true }); };
stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
let wh = 0, whT = 0; stage.addEventListener('wheel', e => { e.preventDefault(); const h = Math.abs(e.deltaX) > Math.abs(e.deltaY), v = h ? e.deltaX : e.deltaY; if (e.timeStamp - whT > 260) wh = 0; whT = e.timeStamp; if (wh === 1e9) return; wh += v; if (Math.abs(wh) > 50) { const s = Math.sign(wh); wh = 1e9; h ? step(s, 0, { swipe: true }) : step(0, s, { swipe: true }); } }, { passive: false });
let rz; addEventListener('resize', () => { if (!live) return; clearTimeout(rz); rz = setTimeout(() => { cards.forEach(q => q.e.remove()); cards.clear(); arrange(true); seenCol = null; sign(0); }, 160); });

export default {
  root,
  // the print you are looking at, so the map can take it from here
  get current() { const q = cards.get(c + ':' + r); return q && { photo: q.p, rect: q.e.getBoundingClientRect() }; },
  enter(first) {
    live = true; playing = true; shown = 1; playB.textContent = 'Pause'; lock(true); cards.forEach(q => q.e.remove()); cards.clear(); hand.stopWriting?.(); hand.replaceChildren(); seenCol = null; [px, py, ox, oy, dolly].forEach(s => s.set(0));
    cols = shuffle(places).map(p => ({ id: p.id, label: p.label, photos: shuffle(p.photos), row: 0 })); c = 0; r = 0;
    if (first) { const i = cols.findIndex(k => k.id === first.place); [cols[0], cols[i]] = [cols[i], cols[0]]; const k = cols[0].photos; k.splice(k.indexOf(first), 1); k.unshift(first); }
    // arrive filling the screen, then ease back until the rest of the room comes into view
    full = first ? 'cover' : false; arrange(true); last = 0; raf ||= requestAnimationFrame(draw);
    if (first) setTimeout(() => { if (live && full === 'cover') { full = false; arrange(); } }, 1500);
    sign(first ? 2300 : 700); beat(); wake(7000);
  },
  leave() { live = false; cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); clearTimeout(idleT); clearTimeout(wT); hand.stopWriting?.(); lock(false); document.body.classList.remove('idle'); } };
