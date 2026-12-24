export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const touch = matchMedia('(max-width: 760px), (hover: none)');
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const load = src => { const i = new Image(); i.src = src; return i.decode().then(() => i, () => i); };

// A damped spring you can retarget at any moment without losing its speed.
export class Spring {
  constructor(x = 0, k = 170, d = 24) { this.x = this.to = x; this.v = 0; this.k = k; this.d = d; }
  set(x) { this.x = this.to = x; this.v = 0; }
  step(dt) {
    if (calm.matches) { this.set(this.to); return false; }
    for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += (this.k * (this.to - this.x) - this.d * this.v) * h; this.x += this.v * h; }
    if (Math.abs(this.v) < .0008 && Math.abs(this.to - this.x) < .0004) { this.x = this.to; this.v = 0; return false; }
    return true;
  }
}

// Justified rows: every image whole, every row the same width.
export function rows(items, width, height, gap, out = []) {
  let row = [], sum = 0, y = 0;
  const flush = last => {
    let h = (width - gap * (row.length - 1)) / sum;
    if (last) h = Math.min(h, height * 1.25);
    let x = 0;
    for (const it of row) { out.push([x, y, it.r * h, h]); x += it.r * h + gap; }
    y += h + gap; row = []; sum = 0;
  };
  for (const it of items) { row.push(it); sum += it.r; if (sum * height + gap * (row.length - 1) >= width) flush(); }
  if (row.length) flush(true);
  return { boxes: out, height: Math.max(0, y - gap) };
}

// Shared list behaviour: hover previews with a mouse, scrubbing previews with a thumb, tap or click opens.
export function index(nav, items, { preview, leave, pick }) {
  nav.innerHTML = items.map(i => `<a href="#${i.id}" style="${i.css || ''}"><i></i>${esc(i.text)}</a>`).join('');
  const as = [...nav.children]; let cur = -1, armed = false, t;
  const on = n => { if (n === cur) return; cur = n; as.forEach((a, i) => a.classList.toggle('on', i === n)); };
  as.forEach((a, n) => {
    a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !touch.matches) { on(n); preview(n); } });
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { on(n); preview(n); } });
    a.addEventListener('blur', () => { if (!touch.matches) { on(-1); leave?.(); } });
  });
  // `pick` decides whether a press opens the link or only selects it
  if (pick) as.forEach((a, n) => a.addEventListener('click', e => { if (!pick(n, e)) { e.preventDefault(); e.stopPropagation(); } }));
  nav.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !touch.matches) { on(-1); leave?.(); } });
  nav.addEventListener('pointerdown', () => armed = true);
  nav.addEventListener('wheel', () => armed = true, { passive: true });
  nav.addEventListener('scroll', () => {
    if (!armed || !touch.matches) return;
    const mid = nav.scrollLeft + nav.clientWidth / 2;
    let best = 0, d = 1e9;
    as.forEach((a, i) => { const q = Math.abs(a.offsetLeft + a.offsetWidth / 2 - mid); if (q < d) { d = q; best = i; } });
    if (best !== cur) { on(best); navigator.vibrate?.(4); clearTimeout(t); t = setTimeout(() => preview(best), 70); }
  }, { passive: true });
  return { mark: on, reset() { armed = false; clearTimeout(t); on(-1); },
    to(n) { on(n); if (touch.matches) { armed = false; const a = as[n]; nav.scrollTo({ left: a.offsetLeft + a.offsetWidth / 2 - nav.clientWidth / 2, behavior: 'smooth' }); } } };
}
