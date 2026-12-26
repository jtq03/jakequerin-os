import { work, INK } from './data.js';
import { $, el, esc, clamp, touch, calm, index } from './util.js';
import { press } from './press.js';

const root = $('#work'), pile = $('.pile', root), nav = $('.index', root), btn = $('.tidy', root), acts = $('.acts', root);
let tidy = false, on = -1, z = 20, list, raf = 0, built = false, open;
const parts = [];

const region = () => {
  const W = innerWidth, H = innerHeight, m = touch.matches;
  return m ? [0, 64, W, H - 64 - 92] : [Math.min(230, W * .2), 40, W - Math.min(230, W * .2), H - 40]; };

function build() {
  work.forEach((p, n) => {
    p.pic.forEach((c, k) => {
      const a = el('a', 'piece' + (c.img ? c.img.cut ? ' cut' : '' : ' set'));
      a.href = '#' + p.id; a.draggable = false; a.setAttribute('aria-label', p.title); if (k) a.tabIndex = -1;
      a.innerHTML = c.img ? `<span class="in"><img src="${c.img.src}" width="${c.img.w}" height="${c.img.h}" alt="" draggable="false"></span>`
        : `<span class="in" style="background:${INK[p.ink[0]][0]};color:${INK[p.ink[0]][1]}">${p.plate.map(s => `<span style="font-size:${Math.min(34, 104 / s.length)}cqw">${esc(s)}</span>`).join('')}</span>`;
      pile.append(a);
      const q = { a, p, n, k, c, x: 0, y: 0, r: 0, s: 1, w: 0, h: 0, vx: 0, vy: 0, vr: 0, moved: false, ratio: c.img ? c.img.h / c.img.w : 1 };
      parts.push(q); drag(q);
    });
    p.cap = el('div', 'caption', `${esc(p.title)}<small>${esc(p.kind)}</small>`); pile.append(p.cap);
  });
  list = index(nav, work.map(p => ({ id: p.id, text: p.title, css: `--c:${INK[p.ink[0]][0]};--on:${INK[p.ink[0]][1]}` })),
    { preview: n => touch.matches ? focus(n) : nudge(n), leave: () => nudge(-1), pick: (n, e) => press_(n, e) });
  $('[data-a=open]', acts).onclick = e => open(work[on], e);
  $('[data-a=close]', acts).onclick = () => shut();
  addEventListener('keydown', e => { if (e.key === 'Escape' && !root.hidden && on >= 0) shut(); });
  btn.onclick = () => { tidy = !tidy; btn.firstChild.textContent = tidy ? 'Mess it up' : 'Tidy up'; btn.setAttribute('aria-pressed', tidy); shut(); if (!tidy) parts.forEach(q => q.moved = false); layout(true); if (!tidy) scrollTo({ top: 0 }); };
  // tapping bare paper lets go of whatever is selected
  pile.addEventListener('click', e => { if (e.target === pile && !tidy) shut(); });
  let t; addEventListener('resize', () => { if (!root.hidden) { clearTimeout(t); t = setTimeout(() => layout(false), 60); } });
}
const put = q => q.a.style.transform = `translate(${q.x - q.w / 2}px,${q.y - q.h / 2}px) rotate(${q.r}deg) scale(${q.s * (q.up || 1)})`;

function glide(q, ms, delay = 0) {
  if (!ms || calm.matches) return put(q);
  const from = getComputedStyle(q.a).transform; put(q); const to = q.a.style.transform;
  q.a.getAnimations().forEach(a => a.id === 'g' && a.cancel());
  const an = q.a.animate([{ transform: from === 'none' ? to : from }, { transform: to }], { duration: ms, delay, easing: 'cubic-bezier(.3,1.15,.35,1)', fill: 'backwards' }); an.id = 'g';
}
function layout(move) {
  const [X, Y, W, H] = region(), m = touch.matches;
  pile.classList.toggle('tidied', tidy);
  press.all(tidy ? 0 : .9);
  parts.forEach(q => { q.up = 1; q.lift = false; });
  if (tidy) {
    const pad = m ? 16 : 32, cols = m ? 2 : innerWidth > 1200 ? 4 : 3, gap = m ? 16 : 36, cw = (innerWidth - pad * 2 - gap * (cols - 1)) / cols, ih = cw * (m ? .84 : .82);
    let y = 100, i = 0;
    work.forEach((p, n) => {
      const c = n % cols, r = n / cols | 0, x = pad + c * (cw + gap), top = y + r * (ih + (m ? 84 : 96));
      parts.filter(q => q.n === n).forEach(q => {
        const f = q.k === 0; q.s = Math.min(cw / q.w, ih / q.h) * (f ? 1 : .5); q.r = 0;
        q.x = x + q.w * q.s / 2; q.y = top + ih - q.h * q.s / 2; if (!f) { q.a.style.visibility = 'hidden'; }
        glide(q, move ? 620 : 0, move ? i++ * 14 : 0); });
      p.cap.style.transform = `translate(${x}px,${top + ih + 12}px)`; p.cap.style.width = cw + 'px';
    });
    pile.style.height = y + Math.ceil(work.length / cols) * (ih + 96) + 90 + 'px';
  } else {
    pile.style.height = '';
    parts.forEach((q, i) => {
      const d = m ? [null, ...q.c.m] : q.c.d;
      if (!q.w || !move) { q.w = d[3] * (m ? W : Math.min(W, H * 1.75)); q.h = q.w * q.ratio; q.a.style.width = q.w + 'px'; }
      q.a.style.visibility = ''; q.s = 1;
      if (!q.moved) { q.x = X + d[1] * W; q.y = Y + d[2] * H; q.r = d[4]; }
      q.x = clamp(q.x, 0, innerWidth); q.y = clamp(q.y, 0, innerHeight);
      glide(q, move ? 620 : 0, move ? i * 12 : 0);
    });
  }
}
const shut = () => { focus(-1); list.reset(); };
// Hovering only makes a project's prints swell a little. Nothing else on the table moves.
function nudge(n) { if (touch.matches) return; parts.forEach(q => q.a.classList.toggle('near', q.n === n && on < 0)); list.mark(on >= 0 ? on : n); }
// The one rule: first press brings a project forward, the second opens it.
function press_(n, e) { if (tidy || n === on) { open(work[n], e); return false; } nudge(-1); focus(n); list.to(n); return false; }
function focus(n) {
  const lift = n >= 0; if (n === on && n >= 0) return; on = n;
  acts.classList.toggle('on', n >= 0 && !tidy); acts.inert = n < 0 || tidy; if (n >= 0) acts.style.setProperty('--c', INK[work[n].ink[0]][0]), acts.style.setProperty('--on', INK[work[n].ink[0]][1]);
  pile.classList.toggle('picked', n >= 0);
  if (!tidy || n < 0) press.focus(tidy ? -1 : n);
  parts.forEach(q => {
    const me = q.n === n; q.a.classList.toggle('off', n >= 0 && !me && !tidy);
    const was = q.lift; q.lift = false;
    if (tidy) return;
    if (me && lift) {
      const [X, Y, W, H] = region(); q.a.style.zIndex = ++z; q.lift = true;
      if (!was) q.home = [q.x, q.y, q.r];
      const same = parts.filter(o => o.n === n), one = Math.min(W * (touch.matches ? .74 : .40) / q.w, H * .62 / q.h, touch.matches ? 2.2 : 1.7);
      if (q.k === 0) { q.x = X + W * (same.length > 1 ? .46 : .5); q.y = Y + H * .5; q.r = same.length > 1 ? -2 : 0; q.up = one; }
      else { const side = q.k === 1 ? 1 : -1; q.x = X + W * (.5 + side * (touch.matches ? .27 : .25)); q.y = Y + H * (.5 + (touch.matches ? .24 : .14) * (q.k === 1 ? 1 : -1.1)); q.r = side * 5; q.up = Math.min(1.25, one * .8); }
      glide(q, 420);
    } else if (was) { [q.x, q.y, q.r] = q.home; q.up = 1; glide(q, 380); }
  });
}
function drag(q) {
  const { a } = q; let s, hist, block = false;
  a.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || e.buttons || held || on >= 0 || tidy) return; nudge(q.n); });
  a.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !held) nudge(-1); });
  a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { nudge(q.n); if (tidy) a.scrollIntoView({ block: 'nearest' }); } });
  a.addEventListener('blur', () => nudge(-1));
  a.addEventListener('pointerdown', e => {
    if (tidy || e.button || held) return; e.preventDefault(); block = false;
    // pick up from wherever it is mid-flight
    const m = new DOMMatrix(getComputedStyle(a).transform); a.getAnimations().forEach(n => n.id === 'g' && n.cancel());
    q.x = m.e + q.w / 2; q.y = m.f + q.h / 2; const k = Math.hypot(m.a, m.b);
    const o = new DOMPoint(q.w / 2, q.h / 2); q.r = Math.atan2(m.b, m.a) * 57.2958; q.up = k / q.s; put(q);
    // transform-origin is the centre, so the matrix translation already carries it
    const c = a.getBoundingClientRect(); q.x += c.left + c.width / 2 - q.x; q.y += c.top + c.height / 2 + scrollY - q.y; put(q);
    held = q; q.vx = q.vy = q.vr = 0; a.setPointerCapture(e.pointerId); a.style.zIndex = ++z; a.classList.add('held');
    s = { id: e.pointerId, x: e.clientX, y: e.clientY, qx: q.x, qy: q.y, arm: (e.clientX - q.x) / q.w, armY: (e.clientY - q.y) / q.h, far: 0 }; hist = [[e.clientX, e.clientY, e.timeStamp]];
  });
  a.addEventListener('pointermove', e => {
    if (!s || e.pointerId !== s.id) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; s.far = Math.max(s.far, Math.hypot(dx, dy));
    if (s.far < 6) return; block = true; q.moved = true; q.lift = false;
    const px = hist[hist.length - 1]; q.r += clamp((s.arm * (e.clientY - px[1]) - s.armY * (e.clientX - px[0])) * .09, -4, 4); // it swings from where you hold it
    q.x = s.qx + dx; q.y = s.qy + dy; put(q); hist.push([e.clientX, e.clientY, e.timeStamp]); if (hist.length > 6) hist.shift();
  });
  const up = e => {
    if (!s || e.pointerId !== s.id) return; a.classList.remove('held'); held = null;
    if (block && q.up !== 1) { q.up = 1; glide(q, 200); }
    if (block) { const f = hist[0], dt = Math.max(16, e.timeStamp - f[2]), idle = e.timeStamp - hist[hist.length - 1][2] > 60; if (!idle) { q.vx = (e.clientX - f[0]) / dt; q.vy = (e.clientY - f[1]) / dt; q.vr = clamp((s.arm * q.vy - s.armY * q.vx) * .05, -.15, .15); throwIt(); } }
    s = null;
  };
  a.addEventListener('pointerup', up); a.addEventListener('pointercancel', up);
  a.addEventListener('click', e => { if (block) { e.preventDefault(); e.stopPropagation(); block = false; return; } e.preventDefault(); e.stopPropagation(); press_(q.n, e); });
}
let held = null, prev = 0;
function throwIt() { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(slide); } }
function slide(now) {
  const dt = Math.min(32, now - prev); prev = now; let go = false; const f = Math.exp(-dt / 190), W = innerWidth, H = innerHeight;
  for (const q of parts) {
    if (q === held || !(q.vx || q.vy)) continue;
    q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; q.vx *= f; q.vy *= f; q.vr *= f;
    if (q.x < 30 || q.x > W - 30) { q.vx *= -.45; q.x = clamp(q.x, 30, W - 30); }
    if (q.y < 80 || q.y > H - 30) { q.vy *= -.45; q.y = clamp(q.y, 80, H - 30); }
    if (Math.hypot(q.vx, q.vy) < .012) q.vx = q.vy = q.vr = 0; else go = true; put(q);
  }
  raf = go ? requestAnimationFrame(slide) : 0;
}
export default {
  root, onOpen: f => open = f,
  enter(first) {
    if (!built) { build(); built = true; }
    press.edge.on = 0; press.area(region); press.show(true); layout(false); focus(-1); list.reset();
    if (first) { // inks go down one at a time, then the prints land
      press.all(0); press.all(.9, 70);
      if (!calm.matches && !tidy) parts.forEach((q, i) => q.a.animate([{ opacity: 0, transform: `translate(${q.x - q.w / 2}px,${q.y - q.h / 2 - 50}px) rotate(${q.r + (i % 2 ? 9 : -9)}deg) scale(1.12)` }, { opacity: 1, transform: q.a.style.transform }], { duration: 480, delay: 260 + i * 45, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' }));
    }
  },
  leave() { shut(); press.show(false); } };
