// Page turn: dots grow out of the point you pressed until they close up into solid ink.
import { $, calm, clamp } from './util.js';
const cv = $('#flood'), c = cv.getContext('2d');
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
let busy = false;
function run(x, y, col, ms, out) {
  return new Promise(done => {
    const d = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight, g = Math.max(20, Math.min(W, H) / 26);
    cv.width = W * d; cv.height = H * d; cv.style.display = 'block'; c.setTransform(d, 0, 0, d, 0, 0);
    const R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)), soft = R * .55, t0 = performance.now(), pts = [];
    for (let j = -1, yy = 0; yy < H + g; yy += g / 2, j++) for (let xx = (j & 1) * g / 2; xx < W + g; xx += g) pts.push(xx, yy, Math.hypot(xx - x, yy - y));
    const tick = now => {
      const k = clamp((now - t0) / ms), T = ease(k) * (R + soft);
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.fillStyle = col;
      if (out) { c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-out'; }
      c.beginPath();
      for (let i = 0; i < pts.length; i += 3) { const r = clamp((T - pts[i + 2]) / soft) * g * .54; if (r > .4) { c.moveTo(pts[i] + r, pts[i + 1]); c.arc(pts[i], pts[i + 1], r, 0, 7); } }
      c.fill();
      if (k < 1) requestAnimationFrame(tick); else { if (out) cv.style.display = 'none'; done(); }
    };
    requestAnimationFrame(tick);
  });
}
// `keep`: the next page starts in the same solid colour, so the ink simply becomes the page
export async function flood(e, col, swap, keep) {
  if (calm.matches || busy) return swap();
  busy = true;
  const x = e?.clientX || innerWidth / 2, y = e?.clientY || innerHeight / 2;
  try { await run(x, y, col, 380); await swap(); if (keep) cv.style.display = 'none'; else await run(x, y, col, 420, true); }
  finally { busy = false; cv.style.display = 'none'; }
}
