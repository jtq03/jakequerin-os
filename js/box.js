// One photo at a time. Grows out of the thumbnail you pressed and shrinks back into it.
import { $, el, clamp, calm } from './util.js';
import { note } from './notes.js';
import { write, wrap } from './hand.js';
const root = $('#box'), track = $('.track', root), cap = $('.t', root), where = $('.where', root), every = $('.all', root), words = $('.words', root); let own, noted, source, wt;
let L, i, at, off = 0, z = { s: 1, x: 0, y: 0 }, cells = new Map(), isOpen = false, pts = new Map(), g = null, from;
const EASE = 'cubic-bezier(.32,.72,0,1)';
const fit = p => { const W = innerWidth, H = innerHeight, t = W > 760 ? 28 : 60, b = noted ? (W > 760 ? 170 : 190) : 92, aw = W * (L.length > 1 ? (W > 760 ? .74 : .82) : .94), ah = H - t - b; let w = Math.min(aw, ah * p.r); if (p.w) w = Math.min(w, p.w * 1.4); return { w, h: w / p.r, x: (W - w) / 2, y: t + (ah - w / p.r) / 2 }; };
function cell(n) {
  if (n < 0 || n >= L.length) return; let c = cells.get(n); if (c) return c;
  const p = L[n], f = fit(p); c = el('div', 'ph', `<img alt="${p.label}" draggable="false" src="${p.sm}">`);
  c.style.width = f.w + 'px'; c.style.height = f.h + 'px'; track.append(c); cells.set(n, c);
  if (p.lg !== p.sm) { const im = new Image(); im.src = p.lg; im.decode().then(() => c.firstChild.src = p.lg, () => {}); }
  return c;
}
function place(ms = 0) {
  for (const n of [i, i - 1, i + 1, i - 2, i + 2]) cell(n);
  // where print n stands when print c is in front: the ones beside it wait at the edges, smaller and dim
  const W = innerWidth, S = .84, slot = (n, c) => { const f = fit(L[n]); if (n === c) return [f.x, f.y, 1, 1]; const d = Math.sign(n - c), a = fit(L[c]), w = f.w * S, near = a.w / 2 + W * .025, edge = Math.min(near, W / 2 - W * .055), x = W / 2 + d * (Math.abs(n - c) > 1 ? W : edge); return [d > 0 ? x : x - w, f.y + f.h * (1 - S) / 2, S, Math.abs(n - c) > 1 ? 0 : z.s > 1.02 ? 0 : lite_ ? .28 : .34]; };
  const dir = off < 0 ? 1 : -1, to = off && L[i + dir] ? i + dir : i, k = to === i ? 0 : clamp(Math.abs(off) / (W * .7)), rub = to === i ? off : 0;
  for (const [n, c] of cells) {
    if (Math.abs(n - i) > 2) { c.remove(); cells.delete(n); continue; }
    const me = n === i, A = slot(n, i), B = k ? slot(n, to) : A, m = j => A[j] + (B[j] - A[j]) * k; c.style.transition = ms && !calm.matches ? `transform ${ms}ms ${EASE},opacity ${ms}ms` : 'none'; c.style.opacity = m(3); c.style.zIndex = me ? 2 : 1;
    c.style.transform = `translate(${m(0) + (me ? z.x : 0) + rub}px,${m(1) + (me ? z.y : 0) + (me ? g?.dy || 0 : 0)}px) scale(${me ? z.s * m(2) : m(2)})`;
    c.style.cursor = !me ? 'pointer' : z.s > 1 ? 'grab' : 'zoom-in'; c.firstChild.style.width = '100%';
  }
}
function info() { const p = L[i]; cap.textContent = p.label; where.hidden = !p.pinned; where.href = '#' + (p.place || 'map'); where.hidden ||= source === 'map'; every.hidden = !p.place || source === 'gallery';
  clearTimeout(wt); words.stopWriting?.(); words.replaceChildren(); const t = p.key && note(p.key); if (!t) return;
  wt = setTimeout(() => { if (!isOpen) return; if (t.length > 160) { words.innerHTML = '<p class="long"></p>'; words.firstChild.textContent = t; return; } let s = innerWidth > 760 ? 24 : 18, l = wrap(t, words.clientWidth, s); while (l.length > 2 && s > 12) l = wrap(t, words.clientWidth, --s); write(words, l.map(x => ({ text: x, size: s, lead: .32 })), { within: 500 + t.length * 16, label: t }); }, 380); }
function go(d, ms = 340) { const n = clamp(i + d, 0, L.length - 1); i = n; z = { s: 1, x: 0, y: 0 }; off = 0; info(); place(ms); }
function bound() { const f = fit(L[i]), mx = Math.max(0, (f.w * z.s - innerWidth) / 2), my = Math.max(0, (f.h * z.s - innerHeight) / 2), cx = f.x + f.w * z.s / 2 + z.x - innerWidth / 2, cy = f.y + f.h * z.s / 2 + z.y - innerHeight / 2; z.x -= cx - clamp(cx, -mx, mx); z.y -= cy - clamp(cy, -my, my); if (z.s <= 1.02) z = { s: 1, x: 0, y: 0 }; }
function zoom(s, px, py) { const f = fit(L[i]), k = s / z.s; z.x = px - f.x - (px - f.x - z.x) * k; z.y = py - f.y - (py - f.y - z.y) * k; z.s = s; }
let lite_ = false;
function open(list, n, thumb, { lite, from: src } = {}) {
  lite_ = !!lite; source = src; L = list; noted = list.some(p => p.key && note(p.key)); i = n; at = thumb; off = 0; z = { s: 1, x: 0, y: 0 }; cells.forEach(c => c.remove()); cells.clear();
  root.hidden = false; isOpen = true; from = document.activeElement; info(); place();
  $('.back', root).style.background = lite ? 'var(--paper)' : ''; $('.cap', root).style.color = lite ? 'var(--ink)' : '';
  document.documentElement.style.overflow = 'hidden'; root.offsetWidth; root.classList.add('on');
  grow(true); $('[data-a=close]', root).focus({ preventScroll: true });
}
function grow(on) {
  const t = at?.(i), c = cells.get(i); if (calm.matches || !t) return Promise.resolve();
  const r = t.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) return c.animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], { duration: 180 }).finished;
  const b = c.getBoundingClientRect(), f = fit(L[i]), small = { transform: `translate(${r.left}px,${r.top}px) scale(${r.width / f.w},${r.height / f.h})` }, big = { transform: getComputedStyle(c).transform };
  t.style.visibility = 'hidden';
  return c.animate(on ? [small, big] : [big, small], { duration: on ? 380 : 300, easing: EASE, fill: on ? 'none' : 'forwards' }).finished.finally(() => t.style.visibility = '');
}
async function close() {
  if (!isOpen) return; isOpen = false; clearTimeout(wt); words.stopWriting?.(); words.replaceChildren(); root.classList.remove('on');
  cells.forEach((c, n) => n !== i && c.remove()); await grow(false).catch(() => {});
  root.hidden = true; document.documentElement.style.overflow = ''; from?.focus?.({ preventScroll: true });
}
root.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'close') close(); if (a === 'prev') go(-1); if (a === 'next') go(1); if (e.target.closest('.where,.all')) { if (e.target.closest('.all')) box.wanted = L[i]; words.stopWriting?.(); isOpen = false; root.hidden = true; root.classList.remove('on'); document.documentElement.style.overflow = ''; } });
addEventListener('keydown', e => { if (!isOpen) return; e.stopImmediatePropagation(); if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') go(-1, 260); if (e.key === 'ArrowRight') go(1, 260);
  if (e.key === 'Tab') { const f = [...root.querySelectorAll('a:not([hidden]),button')].filter(n => n.offsetParent), k = f.indexOf(document.activeElement), n = (k + (e.shiftKey ? -1 : 1) + f.length) % f.length; e.preventDefault(); f[n].focus(); } }, true);
root.addEventListener('wheel', e => { e.preventDefault(); zoom(clamp(z.s * Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .0022)), 1, 5), e.clientX, e.clientY); bound(); place(); }, { passive: false });
track.addEventListener('pointerdown', e => { if (e.button) return; track.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size === 1) g = { x: e.clientX, y: e.clientY, t: e.timeStamp, zx: z.x, zy: z.y, dy: 0, ax: 0, far: 0, hit: (h => h ? [...cells].find(([, c]) => c === h)?.[0] ?? -1 : -1)(document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest?.('.ph')).find(Boolean)) };
  if (pts.size === 2) { const [a, b] = [...pts.values()]; g.pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); g.s = z.s; off = 0; g.dy = 0; g.far = 99; } });
track.addEventListener('pointermove', e => { if (!pts.has(e.pointerId) || !g) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (g.pinch && pts.size === 2) { const [a, b] = [...pts.values()]; zoom(clamp(g.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / g.pinch, .8, 5), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return place(); }
  if (g.pinch) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; g.far = Math.max(g.far, Math.hypot(dx, dy)); if (g.far < 5) return;
  if (z.s > 1) { z.x = g.zx + dx; z.y = g.zy + dy; return place(); }
  g.ax ||= Math.abs(dx) > Math.abs(dy) ? 1 : 2;
  if (g.ax === 1) off = (i === 0 && dx > 0) || (i === L.length - 1 && dx < 0) ? dx * .3 : dx; else { g.dy = dy > 0 ? dy : dy * .3; $('.back', root).style.opacity = clamp(1 - Math.max(0, dy) / 500, .2, 1); }
  place(); });
const end = e => { if (!pts.delete(e.pointerId) || !g || pts.size) return; const dt = Math.max(1, e.timeStamp - g.t), dx = e.clientX - g.x, dy = e.clientY - g.y, was = g; $('.back', root).style.opacity = '';
  if (was.ax === 2 && (dy > 120 || dy / dt > .5) && dy > 20) { close(); g = null; return; }
  g = null;
  if (was.far < 5) { if (z.s > 1) z = { s: 1, x: 0, y: 0 }; else if (was.hit >= 0 && was.hit !== i) return go(was.hit - i); else if (was.hit === i) { zoom(2.4, e.clientX, e.clientY); bound(); } else return close(); return place(260); }
  if (was.ax === 1 && (Math.abs(dx) > innerWidth * .28 || Math.abs(dx) / dt > .35)) return go(dx < 0 ? 1 : -1, 280);
  off = 0; bound(); place(260); };
track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
addEventListener('resize', () => { if (isOpen) { cells.forEach(c => c.remove()); cells.clear(); place(); } });
export const box = { open, close, wanted: null, from: null, get isOpen() { return isOpen; } };
