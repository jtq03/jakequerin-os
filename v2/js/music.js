// A small record player that lives in the menu bar and keeps going while you look around.
// Sound comes from YouTube's own player, which is the picture on the record sleeve. It loads only when the widget is first opened.
import { tracks, INK, INKS } from './data.js';
import { $, $$, el, esc, clamp, calm } from './util.js';
import { note, draft } from './notes.js';
const btn = $('#music'), deck = $('#deck'), now = $('#now');
let i = -1, want = false, playing = false, vol = .35, engine, booting, open = false, pinned = false, misses = 0, changing = false, hoverT, ang = 0, speed = 0, raf = 0, last = 0, pulled = null, spun = null, tSwap;
try { const v = parseFloat(localStorage.getItem('jq-vol')); if (v >= 0 && v <= 1) vol = v; } catch { }
const ink = n => INK[INKS[n % INKS.length]], time = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const BTN = `<button class="mb" data-m="prev" aria-label="Previous song">⏮&#xFE0E;</button><button class="mb pp" data-m="play" aria-label="Play">▶&#xFE0E;</button><button class="mb" data-m="next" aria-label="Next song">⏭&#xFE0E;</button>`;
const VOL = `<label class="vol"><span>Volume</span><input type="range" min="0" max="100" value="${vol * 100}" aria-label="Volume"></label>`;

deck.innerHTML = `<div class="plate"><div class="disc" role="button" tabindex="0" aria-label="Play or pause"><div class="spin"><div class="lab"><b></b></div></div></div>
  <div class="sleeve"><div class="vid"><div id="yt"></div></div><p><b></b><span></span></p></div>
  <div class="arm" role="slider" tabindex="0" aria-label="Needle. Drag along the record to move through the song" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div></div>
  <div class="ctl">${BTN}<span class="time"></span>${VOL}</div><p class="msg" role="status"></p>
  <p class="why2"></p><ol>${tracks.map((t, n) => `<li><button data-n="${n}" style="--c:${ink(n)[0]};--on:${ink(n)[1]}"><i></i><b>${esc(t.title)}</b><span>${esc(t.artist)}</span></button></li>`).join('')}</ol>`;
now.innerHTML = `<button class="who" aria-label="Open the record player"><i class="mini"></i><span><b></b><small></small></span></button>${BTN}${VOL}`;
const plate = $('.plate', deck), disc = $('.disc', deck), spin = $('.spin', deck), arm = $('.arm', deck), msg = $('.msg', deck), minis = [$('.mini', now), $('.mini', btn)];

// ---- the two things that can keep time: YouTube, or a silent stand-in while drafting where YouTube is blocked
const api = () => window.YT?.Player ? Promise.resolve() : new Promise((ok, no) => { window.onYouTubeIframeAPIReady = ok; const s = el('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = no; document.head.append(s); setTimeout(no, 6000); });
const youtube = () => new Promise((ok, no) => {
  const p = new YT.Player('yt', { width: '100%', height: '100%', playerVars: { playsinline: 1, controls: 0, rel: 0, ...(location.protocol.startsWith('http') ? { origin: location.origin } : {}) }, events: {
    onReady: () => { p.setVolume(vol * 100); ok({ load: v => p.loadVideoById(v), play: () => p.playVideo(), pause: () => p.pauseVideo(), seek: s => p.seekTo(s, true), vol: v => p.setVolume(v * 100), get t() { return p.getCurrentTime?.() || 0; }, get d() { return p.getDuration?.() || 0; } }); },
    onStateChange: e => { if (e.data === 1) { misses = 0; want = true; say(''); set(true); } else if (e.data === 2) { if (!changing) want = false; set(false); } else if (e.data === 0) skip(1); }, onError: failed } });
  setTimeout(no, 9000); });
const silent = () => { let t = 0, a = 0, run = false; const D = 200, me = { quiet: true, load() { t = 0; me.play(); }, play() { a = performance.now(); run = true; set(true); }, pause() { t = me.t; run = false; set(false); }, seek(s) { t = s; a = performance.now(); }, vol() { }, get t() { return Math.min(D, run ? t + (performance.now() - a) / 1000 : t); }, d: D }; setInterval(() => run && me.t >= D && skip(1), 1000); return me; };
const boot = () => booting ??= api().then(youtube).catch(() => draft ? silent() : null).then(e => { engine = e; if (e?.quiet) { deck.classList.add('quiet'); say('No sound in this preview, because YouTube is blocked here. It will play on the real site.'); } return e; });
const say = (t, link) => { msg.textContent = t; if (link) { const a = el('a'); a.href = 'https://www.youtube.com/watch?v=' + link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open it on YouTube'; msg.append(' ', a); } };
function failed() { const t = tracks[i]; if (t.fallback && !t.tried) { t.tried = true; return engine.load(t.fallback); } want = false; set(false); say('YouTube will not play this one here.', t.video); if (++misses < 3) tSwap = setTimeout(() => skip(1), 2600); }

function set(p) { playing = p; document.body.classList.toggle('playing', p); $$('[data-m=play]').forEach(b => { b.innerHTML = (p ? '⏸' : '▶') + '&#xFE0E;'; b.setAttribute('aria-label', p ? 'Pause' : 'Play'); }); btn.setAttribute('aria-label', p ? `Music, playing ${tracks[i].title}` : 'Music'); wake(); }
async function put(n) { // take the old record off, slide the new one out of its sleeve, drop the needle
  clearTimeout(tSwap); n = (n + tracks.length) % tracks.length; const same = n === i, t = tracks[n], first = i < 0; i = n; want = true; if (same && engine) { engine.play(); return; }
  deck.classList.remove('out'); say(engine?.quiet ? msg.textContent : ''); const dress = () => { const [c, on] = ink(n); for (const e of [deck, now, btn]) { e.style.setProperty('--c', c); e.style.setProperty('--on', on); } $('.sleeve b', deck).textContent = $('.who b', now).textContent = t.title; $('.sleeve span', deck).textContent = $('.who small', now).textContent = t.artist; $('.lab b', deck).textContent = t.title; $$('ol button', deck).forEach((b, k) => b.toggleAttribute('aria-current', k === n)); deck.classList.add('has', 'out'); document.body.classList.add('music'); };
  changing = true; engine?.pause(); if (first || calm.matches) dress(); else setTimeout(() => i === n && dress(), 420);
  if (!engine) { say('Getting the record out…'); await boot(); } else if (!calm.matches) await new Promise(r => setTimeout(r, 700)); if (i !== n) return; changing = false; if (!want) return;
  if (!engine) return say('YouTube could not load here.', t.video); if (!engine.quiet) say(''); engine.load(t.tried ? t.fallback : t.video);
  tSwap = setTimeout(() => { if (want && !playing && i === n && !engine.quiet) say('Press play once more to start it.'); }, 5000);
}
const toggle = () => { if (i < 0) return put(0); if (playing) { want = false; engine.pause(); } else if (engine) { want = true; engine.play(); } };
const skip = d => put(i < 0 ? 0 : i + d);
function volume(v) { vol = v; engine?.vol(v); $$('.vol input').forEach(r => { r.value = v * 100; r.style.setProperty('--v', v * 100 + '%'); }); try { localStorage.setItem('jq-vol', v); } catch { } }

// ---- turning, and the needle. 12 degrees is the outer groove, 33 the last one, -7 is its rest.
const A0 = 12, A1 = 33, REST = -7; let theta = REST;
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(turn); } };
function turn(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t; speed += ((playing && !spun ? 200 : 0) - speed) * Math.min(1, dt * 2.6); if (!spun && !calm.matches) ang = (ang + speed * dt) % 360;
  const d = engine?.d || 0, f = d ? clamp((engine.t) / d) : 0, goal = pulled ?? (i >= 0 && (playing || f > 0) && want ? A0 + (A1 - A0) * f : REST); theta += (goal - theta) * (pulled != null || calm.matches ? 1 : Math.min(1, dt * 5));
  spin.style.transform = `rotate(${ang}deg)`; minis.forEach(m => m.style.transform = `rotate(${ang}deg)`); arm.style.transform = `rotate(${theta}deg)`;
  if (open && d) { $('.time', deck).textContent = `${time(engine.t)} / ${time(d)}`; arm.setAttribute('aria-valuenow', Math.round(f * 100)); arm.setAttribute('aria-valuetext', time(engine.t)); }
  raf = playing || speed > .5 || spun || pulled != null || Math.abs(goal - theta) > .05 ? requestAnimationFrame(turn) : 0;
}
const seek = f => { if (engine?.d) engine.seek(clamp(f, 0, .995) * engine.d); wake(); };
arm.addEventListener('pointerdown', e => { if (i < 0) return; e.preventDefault(); arm.setPointerCapture(e.pointerId); pulled = theta; wake(); });
arm.addEventListener('pointermove', e => { if (pulled == null) return; const r = plate.getBoundingClientRect(); pulled = clamp(Math.atan2(-(e.clientX - r.right + 20), e.clientY - r.top - 28) * 57.2958, REST, A1); });
const drop = () => { if (pulled == null) return; const a = pulled; pulled = null; if (a < A0 - 6) { want = false; engine?.pause(); } else { seek((a - A0) / (A1 - A0)); if (!playing) { want = true; engine?.play(); } } wake(); };
arm.addEventListener('pointerup', drop); arm.addEventListener('pointercancel', drop);
arm.addEventListener('keydown', e => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (d && engine?.d) { e.preventDefault(); seek((engine.t + d) / engine.d); } });
const turnAt = e => { const r = disc.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 57.2958; };
disc.addEventListener('pointerdown', e => { if (e.button) return; disc.setPointerCapture(e.pointerId); spun = { a: turnAt(e), far: 0, sum: 0, t: engine?.t || 0 }; wake(); });
disc.addEventListener('pointermove', e => { if (!spun) return; let d = turnAt(e) - spun.a; d -= 360 * Math.round(d / 360); spun.a += d; spun.sum += d; spun.far += Math.abs(d); ang += d; });
disc.addEventListener('pointerup', () => { if (!spun) return; const s = spun; spun = null; if (s.far < 5) toggle(); else if (engine?.d) seek((s.t + s.sum / 360 * 10) / engine.d); }); disc.addEventListener('pointercancel', () => spun = null); // one turn by hand is ten seconds
disc.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });

// ---- opening and closing. Hover peeks, a click keeps it open.
function show(v, pin = false) { clearTimeout(hoverT); if (v) { pinned ||= pin; boot(); if (!open) { const t = note('music'); $('.why2', deck).textContent = t; $('.why2', deck).hidden = !t; } wake(); } else pinned = false; open = v; deck.classList.toggle('open', v); deck.inert = !v; btn.setAttribute('aria-expanded', v); }
btn.addEventListener('click', () => { if (open && pinned) show(false); else show(true, true); });
const enter = e => { if (e.pointerType !== 'mouse') return; clearTimeout(hoverT); if (!open) hoverT = setTimeout(() => show(true), 160); }, leave = e => { if (e.pointerType !== 'mouse') return; clearTimeout(hoverT); if (open && !pinned && !e.buttons) hoverT = setTimeout(() => show(false), 380); };
for (const e of [btn, deck]) { e.addEventListener('pointerenter', enter); e.addEventListener('pointerleave', leave); }
deck.addEventListener('pointerdown', () => pinned = true);
document.addEventListener('pointerdown', e => { if (open && !e.target.closest('#deck,#music,#now,[data-music]')) show(false); });
document.addEventListener('click', e => { if (e.target.closest('[data-music]')) { show(true, true); $('ol button', deck).focus({ preventScroll: true }); } });
$('.who', now).addEventListener('click', () => show(!open, true));
for (const r of [deck, now]) {
  r.addEventListener('click', e => { const m = e.target.closest('[data-m]')?.dataset.m, n = e.target.closest('[data-n]'); if (m === 'play') toggle(); if (m === 'prev') engine?.t > 4 ? seek(0) : skip(-1); if (m === 'next') skip(1); if (n) +n.dataset.n === i && playing ? toggle() : put(+n.dataset.n); });
  r.addEventListener('input', e => { if (e.target.type === 'range') volume(e.target.value / 100); });
  r.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { show(false); btn.focus(); } e.stopPropagation(); }); // so arrows here do not also turn the slideshow
}
addEventListener('keydown', e => { if (e.key === 'Escape' && open) show(false); });
volume(vol);
