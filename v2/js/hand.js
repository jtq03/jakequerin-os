// Writes words the way a felt-tip would: each letter is a real pen path (traced from Rock Salt),
// uncovered at pen speed, with pauses where the pen lifts and a quick underline to sign off.
import { glyphs } from './data.js';
import { calm, clamp } from './util.js';
const outlines = {}, outline = ch => outlines[ch] ??= new Path2D(glyphs[ch].d);
const wob = i => Math.sin(i * 12.9898) * .5 + Math.sin(i * 4.1) * .5; // the same wobble every time, like a habit
const TR = -28, lead_ = ls => ls.some(l => l.lead);

export const clean = t => [...t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/\s+/g, ' ')].map(c => glyphs[c] ? c : glyphs[c.normalize('NFD')[0]] ? c.normalize('NFD')[0] : '').join('');
export function wrap(t, w, size) { const out = []; let l = ''; for (const x of clean(t).split(' ')) { const n = l ? l + ' ' + x : x; if (l && measure(n) * size > w) { out.push(l); l = x; } else l = n; } if (l) out.push(l); return out; }
export const measure = t => [...t].reduce((a, c) => a + (glyphs[c]?.w ?? 400) + TR, 0) / 1000;

// lines: [{ text, size, speed?, lead?, indent? }]. `within` caps how long the whole thing may take, in ms.
export function write(host, lines, { delay = 0, speed = 1, halo = '', underline = false, label, within = 0, instant = false } = {}) {
  host.stopWriting?.();
  const d = Math.min(devicePixelRatio || 1, 2), pad = lines[0].size * .3, jobs = []; let y = pad, W = 0, t = delay, n = 0, first = null;
  const pace = speed;
  for (const { text, size, lead = .12, indent, speed: own } of lines) { const speed = own || pace;
    const k = size / 1000, base = y + size * .98; let x = pad + (indent ?? (size < lines[0].size && !lead_(lines) ? lines[0].size * .22 : 0));
    for (const ch of text) {
      const g = glyphs[ch]; n++; if (!g || !g.s.length) { x += (g?.w ?? 400) * k * .8; t += 70 / speed; continue; }
      const J = { g, ch, x, y: base + wob(n) * size * .022, k: k * (1 + wob(n + 7) * .03), r: wob(n + 3) * .028, parts: [], t0: t };
      for (const s of g.s) {
        let len = 0; const cum = [0]; for (let i = 2; i < s.length; i += 2) cum.push(len += Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1]));
        const dur = Math.max(26, len ** .78 * .92) / speed; J.parts.push({ s, cum, len, t, dur }); t += dur + (len > 250 ? 34 : 6) / speed; }
      J.t1 = t; jobs.push(J); x += (g.w + TR) * k;
    }
    W = Math.max(W, x); first ??= { x, base, size }; y = base + size * lead; t += 150 / speed;
  }
  if (within && t - delay > within) { const f = within / (t - delay), q = v => delay + (v - delay) * f; for (const J of jobs) { J.t0 = q(J.t0); J.t1 = q(J.t1); for (const p of J.parts) { p.t = q(p.t); p.dur *= f; } } t = delay + within; }
  const H = y + lines[0].size * .55, cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.width = Math.ceil((W + pad * 2) * d); cv.height = Math.ceil(H * d); cv.style.cssText = `display:block;width:${W + pad * 2}px;height:${H}px;margin:${-pad * .6}px 0 0 ${-pad}px`;
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', label || lines.map(l => l.text).join(', ')); host.replaceChildren(cv);
  const done = document.createElement('canvas'); done.width = cv.width; done.height = cv.height; const dc = done.getContext('2d');
  const tmp = document.createElement('canvas'), tc = tmp.getContext('2d', { willReadFrequently: false }); let color = getComputedStyle(host).color;
  const at = (x, J) => { x.translate(J.x, J.y); x.rotate(J.r); x.scale(J.k, J.k); };
  const pull = (x, p, f, w) => { // the first f of a stroke
    const L = p.len * f, s = p.s; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(s[0], s[1]); let i = 1;
    for (; i < p.cum.length && p.cum[i] <= L; i++) x.lineTo(s[i * 2], s[i * 2 + 1]);
    if (i < p.cum.length) { const q = (L - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1] || 1); x.lineTo(s[i * 2 - 2] + (s[i * 2] - s[i * 2 - 2]) * q, s[i * 2 - 1] + (s[i * 2 + 1] - s[i * 2 - 1]) * q); }
    x.stroke(); };
  const edge = (x, J, f) => { if (!halo) return; x.save(); at(x, J); x.strokeStyle = halo; for (const p of J.parts) { const v = f(p); if (v > 0) pull(x, p, v, J.g.m + 70); } x.restore(); };
  const whole = (x, J) => { x.save(); at(x, J); x.fillStyle = color; x.fill(outline(J.ch)); x.restore(); };
  const line = (x, f) => { // underline: pressed hard, then flicked off the page
    const { x: X, base, size } = first, a = pad * .7, b = X + size * .12, yy = base + size * .2 + (lines[1] ? lines[1].size * 1.12 : 0); x.fillStyle = color; x.beginPath(); const N = 46, up = [], dn = [];
    for (let i = 0; i <= N * f; i++) { const q = i / N, px = a + (b - a) * q, py = yy - size * .10 * q + Math.sin(q * 5.2) * size * .016, w = size * .034 * (1 - q ** 3 * .9) * (.7 + .3 * Math.sin(q * 9 + 1)) * Math.min(1, q * 9 + .5); up.push([px, py - w]); dn.push([px, py + w]); }
    [...up, ...dn.reverse()].forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill(); };
  const uT = t + 60, uD = 420 / speed, end = underline ? uT + uD : t; let k = 0, raf = 0, t0 = 0;
  dc.setTransform(d, 0, 0, d, 0, 0);
  const finish = () => { c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W * 2, H * 2); jobs.forEach(J => edge(c, J, () => 1)); jobs.forEach(J => whole(c, J)); if (underline) line(c, 1); };
  const frame = now => {
    t0 ||= now; const T = now - t0; if (T >= end) return finish();
    while (k < jobs.length && T >= jobs[k].t1) { edge(dc, jobs[k], () => 1); k++; for (let i = Math.max(0, k - 2); i < k; i++) whole(dc, jobs[i]); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(done, 0, 0); c.setTransform(d, 0, 0, d, 0, 0);
    const J = jobs[k];
    if (J && T > J.t0) { const f = p => { const q = clamp((T - p.t) / p.dur); return q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2; };
      edge(c, J, f); if (k) whole(c, jobs[k - 1]);
      const M = J.g.w * J.k + 500 * J.k, w = Math.ceil(M * d), h = Math.ceil(1900 * J.k * d); if (tmp.width < w || tmp.height < h) { tmp.width = w; tmp.height = h; }
      tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, tmp.width, tmp.height);
      const ox = 250 * J.k, oy = 1250 * J.k; tc.setTransform(d * J.k, 0, 0, d * J.k, ox * d, oy * d); tc.strokeStyle = '#000'; for (const p of J.parts) if (T > p.t) pull(tc, p, f(p), J.g.m);
      tc.globalCompositeOperation = 'source-in'; tc.fillStyle = color; tc.fill(outline(J.ch));
      c.save(); c.translate(J.x, J.y); c.rotate(J.r); c.drawImage(tmp, -ox, -oy, tmp.width / d, tmp.height / d); c.restore(); }
    if (underline && T > uT) line(c, 1 - (1 - (T - uT) / uD) ** 3);
    raf = requestAnimationFrame(frame); };
  host.stopWriting = () => cancelAnimationFrame(raf);
  if (calm.matches || instant) finish(); else raf = requestAnimationFrame(frame);
  return end;
}

// Fits a note to a card: penned when it is short, set in type when it is not.
export function fill(host, text, w, h, { instant = false } = {}) {
  host.stopWriting?.();
  if (text.length <= 110) { let s = Math.min(38, h * .3), ls; do ls = wrap(text, w * .96, s -= 1); while (s > 13 && ls.length * s * 1.3 > h * .9); write(host, ls.map(t => ({ text: t, size: s, lead: .32 })), { instant, within: 500 + text.length * 18, label: text }); return; }
  const p = document.createElement('p'); p.textContent = text; host.replaceChildren(p); let s = 30; do p.style.fontSize = --s + 'px'; while (s > 13 && p.offsetHeight > h);
}
