import { photos } from './data.js';
import { $, $$, el, clamp, shuffle, rows, calm } from './util.js';
import { box } from './box.js';
const root = $('#wall'), sheet = $('.sheet', root);
let order = shuffle(photos), step = 2, els = new Map(), W = 0;
const STEPS = [90, 150, 230, 340, 520];
const height = () => STEPS[step] * (innerWidth < 760 ? .62 : 1);
function build() {
  photos.forEach(p => { const a = el('a', '', `<img src="${p.sm}" alt="${p.label}" loading="lazy" draggable="false"><span class="tag">${p.label}</span>`); a.href = '#gallery'; a.draggable = false;
    a.onclick = e => { e.preventDefault(); e.stopPropagation(); if (!pinched) box.open(order, order.indexOf(p), i => els.get(order[i]), { from: 'gallery' }); }; els.set(p, a); });
}
function lay(anim, ax = innerWidth / 2, ay = innerHeight / 2) {
  const old = anim && !calm.matches ? new Map(order.map(p => [p, els.get(p).getBoundingClientRect()])) : null;
  // keep whatever is under the pointer where it is while the wall reflows
  let keep; if (old && anim === 'zoom') { let d = 1e9; for (const [p, r] of old) { const q = Math.hypot(clamp(ax, r.left, r.right) - ax, clamp(ay, r.top, r.bottom) - ay); if (q < d) { d = q; keep = p; } } }
  W = sheet.clientWidth; const gap = step < 1 ? 3 : 6, b = rows(order, W, height(), gap);
  order.forEach((p, i) => { const [x, y, w, h] = b.boxes[i], a = els.get(p); a.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; if (a.parentNode !== sheet || sheet.children[i] !== a) sheet.insertBefore(a, sheet.children[i] || null); });
  sheet.style.height = b.height + 'px';
  if (keep) { const r = els.get(keep).getBoundingClientRect(), o = old.get(keep); scrollBy(0, r.top + r.height / 2 - (o.top + o.height / 2)); }
  if (old) order.forEach(p => { const a = els.get(p), o = old.get(p), r = a.getBoundingClientRect(); if ((o.bottom < -300 || o.top > innerHeight + 300) && (r.bottom < -300 || r.top > innerHeight + 300)) return;
    a.animate([{ transform: `translate(${o.left - r.left}px,${o.top - r.top}px) scale(${o.width / r.width},${o.height / r.height})` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.23,1,.32,1)' }); });
  $('[data-a=less]', root).disabled = step === 0; $('[data-a=more]', root).disabled = step === STEPS.length - 1;
}
const scale = (d, x, y) => { const s = clamp(step + d, 0, STEPS.length - 1); if (s === step) return; step = s; navigator.vibrate?.(4); lay('zoom', x, y); };
root.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'less') scale(-1); if (a === 'more') scale(1); if (a === 'shuffle') { order = shuffle(order); scrollTo({ top: 0 }); lay('mix'); } });
let acc = 0; root.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); acc -= e.deltaY; if (Math.abs(acc) > 28) { scale(Math.sign(acc), e.clientX, e.clientY); acc = 0; } }, { passive: false });
let p0 = 0, pinched = false; const gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
root.addEventListener('touchstart', e => { if (e.touches.length === 1) pinched = false; if (e.touches.length === 2) { p0 = gap(e.touches); pinched = true; } }, { passive: true });
root.addEventListener('touchmove', e => { if (e.touches.length !== 2) return; e.preventDefault(); const k = gap(e.touches) / p0, x = (e.touches[0].clientX + e.touches[1].clientX) / 2, y = (e.touches[0].clientY + e.touches[1].clientY) / 2; if (k > 1.28 || k < .78) { scale(k > 1 ? 1 : -1, x, y); p0 = gap(e.touches); } }, { passive: false });
addEventListener('resize', () => { if (!root.hidden && sheet.clientWidth !== W) lay(); });
export default { root, enter() { if (!els.size) build(); lay(); const p = box.wanted; box.wanted = null; if (!p) return; const a = els.get(photos.find(q => q.key === p.key)); a.scrollIntoView({ block: 'center' }); if (!calm.matches) order.forEach(q => { const e = els.get(q); if (e !== a) e.animate([{ opacity: .15 }, { opacity: .15, offset: .35 }, { opacity: 1 }], { duration: 1100 }); }); }, leave() { box.isOpen && box.close(); } };
