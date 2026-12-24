// Writes text stroke by stroke with a single-line font (EMS Felix, OFL).
import { glyphs } from './data.js';
import { calm } from './util.js';
const NS = 'http://www.w3.org/2000/svg';
export function write(host, text, { size = 64, delay = 0, halo = false, speed = 1 } = {}) {
  const sc = size / 1000, svg = document.createElementNS(NS, 'svg'), strokes = []; let x = 0;
  for (const ch of text) {
    const g = glyphs[ch]; if (!g) { x += 300; continue; }
    for (const d of g[1].split(/(?=M)/).filter(s => s.trim())) strokes.push([x, d]);
    x += g[0];
  }
  const w = (x + 60) * sc, h = size * 1.15;
  svg.setAttribute('viewBox', `-40 -820 ${x + 80} 1150`); svg.setAttribute('width', w); svg.setAttribute('height', h);
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', text);
  host.replaceChildren(svg); let t = delay;
  const parts = strokes.map(([dx, d]) => {
    const mk = c => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('transform', `translate(${dx}) scale(1,-1)`); p.style.strokeWidth = c ? 270 : 50; if (c) p.classList.add(c); return p; };
    return [mk(), halo && mk('halo')]; });
  parts.forEach(p => p[1] && svg.append(p[1])); parts.forEach(p => svg.append(p[0]));
  if (calm.matches) return 0;
  for (const [p, q] of parts) {
    const L = p.getTotalLength(), dur = Math.max(45, L * .30 / speed);
    for (const n of [p, q]) if (n) { n.style.strokeDasharray = `${L} ${L + 400}`; n.animate([{ strokeDashoffset: L, opacity: 0 }, { strokeDashoffset: L * .98, opacity: 1, offset: .02 }, { strokeDashoffset: 0, opacity: 1 }], { duration: dur, delay: t, fill: 'both', easing: 'cubic-bezier(.4,.1,.5,1)' }); }
    t += dur + 38 / speed;
  }
  return t;
}
