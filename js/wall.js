import { photos, places } from './data.js';
import { $, $$, el, clamp, shuffle, rows, calm } from './util.js';
import { box } from './box.js';
import { story } from './notes.js';
import { fill } from './hand.js';
const root = $('#wall'), sheet = $('.sheet', root);
const pick = $('.pick select', root);
let order = shuffle(photos), step = 2, only = '', els = new Map(), W = 0, flow = [], io, shown = new Set();
const notes = places.flatMap(p => story(p.id).map(text => ({ text, place: p.id, label: p.short })));
function mix() { // each note goes in after a photo from its own place, never too close to another note
  flow = [...order]; for (const n of shuffle(notes)) { if (only && n.place !== only) continue; const ok = flow.map((q, i) => i).filter(i => flow[i].place === n.place && !flow[i].text && !flow.slice(Math.max(0, i - 3), i + 5).some(q => q.text)); if (ok.length) flow.splice(ok[Math.random() * ok.length | 0] + 1, 0, n); } }
// one place at a time runs in the order it was shot; everything together is shuffled
function choose(id) { only = id; pick.value = id; order = id ? [...places.find(p => p.id === id).photos] : shuffle(photos); mix(); }
const STEPS = [90, 150, 230, 340, 520];
const height = () => STEPS[step] * (innerWidth < 760 ? .62 : 1);
function build() {
  pick.innerHTML = `<option value="">Everything</option>` + places.map(p => `<option value="${p.id}">${p.short}</option>`).join('');
  pick.onchange = () => { choose(pick.value); scrollTo({ top: 0 }); lay('mix'); };
  photos.forEach(p => { const a = el('a', '', `<img src="${p.sm}" alt="${p.label}" loading="lazy" draggable="false"><span class="tag">${p.label}</span>`); a.href = '#gallery'; a.draggable = false;
    a.onclick = e => { e.preventDefault(); e.stopPropagation(); if (!pinched) box.open(order, order.indexOf(p), i => els.get(order[i]), { from: 'gallery' }); }; els.set(p, a); });
  notes.forEach(n => { const a = el('div', 'wnote', `<div></div><span>${n.label}</span>`); els.set(n, a); }); mix();
  io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const n = notes.find(n => els.get(n) === e.target); ink(n, shown.has(n)); shown.add(n); }), { threshold: .4 });
}
const ink = (n, instant) => { const a = els.get(n); fill(a.firstChild, n.text, a.clientWidth - 40, a.clientHeight - 66, { instant }); };
function arrange() { // small thumbnails leave no room to read, so notes step aside there
  const h = height(), gap = step < 1 ? 3 : 6;
  if (innerWidth < 760) { // on a phone a note takes the full width, under the row holding its photo
    if (step < 1) return [order, rows(order, W, h, gap)];
    const b = rows(order, W, h, gap), list = [], boxes = []; let add = 0, held = [];
    order.forEach((q, i) => { const [x, y, w, k] = b.boxes[i]; list.push(q); boxes.push([x, y + add, w, k]); const n = flow[flow.indexOf(q) + 1]; if (n?.text) held.push(n);
      if (!b.boxes[i + 1] || b.boxes[i + 1][1] > y) { for (const n of held) { const H = n.text.length > 110 ? Math.ceil(n.text.length / ((W - 40) / 8.6)) * 24 + 78 : 150; list.push(n); boxes.push([0, y + k + gap + add, W, H]); add += H + gap; } held = []; } });
    return [list, { boxes, height: b.height + add }]; }
  let list = h < 135 ? order : flow.filter(q => { if (!q.text) return true; const low = h * .82, need = (q.text.length * (q.text.length > 110 ? 215 : 330) / (low - 66) + 40) / low; q.r = Math.max(.85, need); return need < 3.2 && q.r * h < W * .8; }); let b; // rows can come out shorter than asked, so notes leave room for that
  for (let k = 0; k < 6; k++) { b = rows(list, W, h, gap); const i = list.findIndex((q, i) => i && q.text && b.boxes[i][0] === 0 && !list[i - 1].text && b.boxes[i - 1][0] > 0); if (i < 0) break; list = [...list]; [list[i - 1], list[i]] = [list[i], list[i - 1]]; } // keep a note on the same row as its photo
  return [list, b]; }
let list = [];
function lay(anim, ax = innerWidth / 2, ay = innerHeight / 2) {
  const old = anim && !calm.matches ? new Map(list.map(p => [p, els.get(p).getBoundingClientRect()])) : null; // where everything was, so it can glide
  // keep whatever is under the pointer where it is while the wall reflows
  let keep; if (old && anim === 'zoom') { let d = 1e9; for (const [p, r] of old) { const q = Math.hypot(clamp(ax, r.left, r.right) - ax, clamp(ay, r.top, r.bottom) - ay); if (q < d) { d = q; keep = p; } } }
  W = sheet.clientWidth; let b; [list, b] = arrange(); { const on = new Set(list); els.forEach((a, p) => { if (!on.has(p)) a.remove(); }); }
  list.forEach((p, i) => { const [x, y, w, h] = b.boxes[i], a = els.get(p); a.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; if (a.parentNode !== sheet || sheet.children[i] !== a) sheet.insertBefore(a, sheet.children[i] || null); });
  sheet.style.height = b.height + 'px';
  notes.forEach(n => { io.unobserve(els.get(n)); if (list.includes(n)) shown.has(n) ? ink(n, true) : io.observe(els.get(n)); });
  if (keep && list.includes(keep)) { const r = els.get(keep).getBoundingClientRect(), o = old.get(keep); scrollBy(0, r.top + r.height / 2 - (o.top + o.height / 2)); }
  if (old) list.forEach(p => { const a = els.get(p), o = old.get(p); if (!o?.width) return; const r = a.getBoundingClientRect(); if ((o.bottom < -300 || o.top > innerHeight + 300) && (r.bottom < -300 || r.top > innerHeight + 300)) return;
    a.animate([{ transform: `translate(${o.left - r.left}px,${o.top - r.top}px) scale(${o.width / r.width},${o.height / r.height})` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.23,1,.32,1)' }); });
  $('[data-a=less]', root).disabled = step === 0; $('[data-a=more]', root).disabled = step === STEPS.length - 1;
}
const scale = (d, x, y) => { const s = clamp(step + d, 0, STEPS.length - 1); if (s === step) return; step = s; navigator.vibrate?.(4); lay('zoom', x, y); };
root.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'less') scale(-1); if (a === 'more') scale(1); if (a === 'shuffle') { order = shuffle(order); mix(); scrollTo({ top: 0 }); lay('mix'); } });
let acc = 0; root.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); acc -= e.deltaY; if (Math.abs(acc) > 28) { scale(Math.sign(acc), e.clientX, e.clientY); acc = 0; } }, { passive: false });
let p0 = 0, pinched = false; const gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
root.addEventListener('touchstart', e => { if (e.touches.length === 1) pinched = false; if (e.touches.length === 2) { p0 = gap(e.touches); pinched = true; } }, { passive: true });
root.addEventListener('touchmove', e => { if (e.touches.length !== 2) return; e.preventDefault(); const k = gap(e.touches) / p0, x = (e.touches[0].clientX + e.touches[1].clientX) / 2, y = (e.touches[0].clientY + e.touches[1].clientY) / 2; if (k > 1.28 || k < .78) { scale(k > 1 ? 1 : -1, x, y); p0 = gap(e.touches); } }, { passive: false });
addEventListener('resize', () => { if (!root.hidden && sheet.clientWidth !== W) lay(); });
export default { root, enter() { if (!els.size) build(); const p = box.wanted, f = box.from; box.wanted = box.from = null; if (f) choose(f); else if (only && p?.place !== only) choose(''); lay(); if (!p) return; const a = els.get(photos.find(q => q.key === p.key)); a.scrollIntoView({ block: 'center' }); if (!calm.matches) list.forEach(q => { const e = els.get(q); if (e !== a) e.animate([{ opacity: .15 }, { opacity: .15, offset: .35 }, { opacity: 1 }], { duration: 1100 }); }); }, leave() { box.isOpen && box.close(); } };
