import { photos, places, work, placeOf, projectOf, INK } from './data.js';
import { $, $$, Spring, shuffle, clamp, calm, load } from './util.js';
import { init, press } from './press.js';
import { flood } from './flood.js';
import { box } from './box.js';
import show from './show.js';
import wall from './wall.js';
import atlas from './atlas.js';
import desk from './work.js';
import project from './project.js';
import about from './about.js';
import notebook from './write.js';
import './music.js';

// ---- front door: one sheet of paper pulled across one photograph
const home = $('#home'), cover = $('#cover'), handle = $('.handle'); let first, drag = null, leaving = false;
const tall = () => innerHeight > innerWidth, at = e => tall() ? e.clientY / innerHeight : e.clientX / innerWidth;
const rest = { a: .5, get x() { return tall() ? .5 : .54; } };
press.onframe(() => { if (home.hidden) return; const p = press.edge.pos.x * 100; handle.style[tall() ? 'top' : 'left'] = p + '%'; handle.style[tall() ? 'left' : 'top'] = '50%'; $('.side.a').style.opacity = clamp((press.edge.pos.x - .12) * 6); $('.side.b').style.opacity = clamp((.88 - press.edge.pos.x) * 6); });
const door = {
  root: home,
  enter() { const pool = photos.filter(p => tall() ? p.r < 1 : p.r > 1.4 && p.r < 1.6); first = shuffle(pool)[0]; cover.src = first.lg; cover.style.display = 'block'; leaving = false; press.edge.on = 1; press.area(() => tall() ? [0, innerHeight * .42, innerWidth, innerHeight * .62] : [innerWidth * .42, 0, innerWidth * .62, innerHeight]); press.edge.pos.set(1.05); press.edge.pos.to = rest.x; press.all(0); press.show(true); press.all(.9, 60); },
  leave() { cover.style.display = 'none'; press.show(false); } };
async function push(side) { // the sheet slides all the way over, and what is left is the next page
  if (leaving) return; leaving = true; press.edge.pos.to = side ? -.02 : 1.02; press.kick(); if (!calm.matches) await new Promise(r => setTimeout(r, 420)); from = side ? 'paper' : 'photo'; location.hash = side ? 'work' : 'photos'; }
home.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, p: press.edge.pos.x - at(e), far: 0, l: at(e), t: e.timeStamp, v: 0 }; });
home.addEventListener('pointermove', e => {
  if (leaving) return;
  if (drag) { drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); if (drag.far > 6) { if (!home.classList.contains('drag')) { home.classList.add('drag'); home.setPointerCapture(e.pointerId); } drag.v = .6 * drag.v + .4 * (at(e) - drag.l) / Math.max(1, e.timeStamp - drag.t); drag.l = at(e); drag.t = e.timeStamp; press.edge.pos.to = at(e) + drag.p; press.kick(); } }
  else if (e.pointerType === 'mouse') { press.edge.pos.to = rest.x + (at(e) < press.edge.pos.x ? .05 : -.05); press.kick(); } });
const drop = () => { if (!drag) return; const d = drag; drag = null; home.classList.remove('drag'); if (d.far <= 6) return; const p = press.edge.pos.to; if (p > .74 || d.v > .0011) push(0); else if (p < .28 || d.v < -.0011) push(1); else { press.edge.pos.to = rest.x; press.kick(); } };
home.addEventListener('pointerup', drop); home.addEventListener('pointercancel', drop);
let skip = false; home.addEventListener('pointerup', () => { skip = home.dataset.d === '1'; }, true);
home.addEventListener('pointermove', () => { home.dataset.d = drag && drag.far > 6 ? '1' : ''; }); home.addEventListener('pointerdown', () => { home.dataset.d = ''; });
home.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (home.dataset.d === '1') { home.dataset.d = ''; return; } const a = e.target.closest('.side'); push(a ? +a.classList.contains('b') : e.detail === 0 ? 0 : +(at(e) > press.edge.pos.x)); });
handle.addEventListener('keydown', e => { const d = { ArrowLeft: -.08, ArrowUp: -.08, ArrowRight: .08, ArrowDown: .08 }[e.key]; if (!d) return; e.preventDefault(); const p = press.edge.pos.to + d; if (p > .8) return push(0); if (p < .2) return push(1); press.edge.pos.to = p; handle.setAttribute('aria-valuenow', Math.round(p * 100)); press.kick(); });

// ---- routes
const views = { home: door, photos: show, gallery: wall, map: atlas, work: desk, project, about, write: notebook };
let now = null, from = '', seen = false;
const read = () => { const h = location.hash.slice(1); if (h === 'tour') return ['map', 'tour']; if (placeOf(h)?.at) return ['map', h]; if (placeOf(h)) { box.from = h; return ['gallery']; } if (projectOf(h)) return ['project', projectOf(h)]; return [views[h] && h !== 'project' ? h : 'home']; };
// A photo travels between the slideshow and its pin, so the two never feel like separate pages.
const flying = async (src, a, b, ms) => { if (calm.matches) return; const im = document.createElement('img'); im.id = 'fly'; im.src = src; const w = innerWidth, set = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(im); await im.decode().catch(() => { }); const an = im.animate([set(a), set(b)], { duration: ms, easing: 'cubic-bezier(.6,0,.15,1)', fill: 'both' }); return { im, done: an.finished }; };
async function toMap(id) {
  const cur = show.current; if (!cur) return location.hash = 'map';
  const src = cur.photo.lg, r = cur.rect, f = await flying(src, r, r, 1); from = 'fly'; const there = new Promise(q => addEventListener('hashchange', q, { once: true })); location.hash = 'map';
  await there; await atlas.ready; if (now !== atlas) return f?.im.remove(); atlas.frame(id); await new Promise(q => setTimeout(q, 180)); const pin = atlas.pin(id);
  if (!f) return; if (!pin) return f.im.remove(); pin.el.style.visibility = 'hidden';
  const an = f.im.animate([{ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }, { left: pin.rect.left + 'px', top: pin.rect.top + 'px', width: pin.rect.width + 'px', height: pin.rect.height + 'px' }], { duration: 850, easing: 'cubic-bezier(.6,0,.15,1)', fill: 'both' });
  await an.finished; pin.el.style.visibility = ''; f.im.remove(); pin.el.animate([{ scale: 1.25 }, { scale: 1 }], { duration: 380, easing: 'cubic-bezier(.3,1.6,.4,1)' });
}
async function fromMap() { // the slideshow starts with a photo picked up off the map
  const ids = shuffle(atlas.visible()), pin = ids.map(i => atlas.pin(i)).find(Boolean); if (!pin || calm.matches) return location.hash = 'photos';
  const p = pin.photo, k = Math.max(innerWidth / p.r, innerHeight), W = Math.max(innerWidth, innerHeight * p.r), H = W / p.r; await load(p.lg);
  const f = await flying(p.lg, pin.rect, pin.rect, 1); pin.el.style.visibility = 'hidden';
  await f.im.animate([{ left: pin.rect.left + 'px', top: pin.rect.top + 'px', width: pin.rect.width + 'px', height: pin.rect.height + 'px' }, { left: (innerWidth - W) / 2 + 'px', top: (innerHeight - H) / 2 + 'px', width: W + 'px', height: H + 'px' }], { duration: 700, easing: 'cubic-bezier(.6,0,.15,1)', fill: 'both' }).finished;
  pin.el.style.visibility = ''; first = p; from = 'photo'; location.hash = 'photos'; await new Promise(r => setTimeout(r, 160)); f.im.remove();
}
const NAME = { home: '', photos: 'Slideshow', gallery: 'Gallery', map: 'Map', work: 'Work', about: 'About', write: 'Notebook' };
let topTone = '', topInk = '';
// once content slides under it, the bar picks up a paper backing
function bar() { const s = scrollY > 24; document.body.dataset.tone = s ? 'label' : topTone; $('#bar').style.color = s ? '' : topInk; }
addEventListener('scroll', bar, { passive: true });
function route() {
  const [k, arg] = read(), v = views[k], old = now; if (box.isOpen) box.close();
  if (old && old !== v) { const y = scrollY; old.y = y; old.leave?.(); old.root.hidden = true; }
  now = v; v.root.hidden = false; document.body.dataset.view = v.root.id;
  document.body.dataset.tone = k === 'photos' ? 'light' : k === 'home' || k === 'work' || k === 'map' ? 'label' : '';
  topTone = document.body.dataset.tone; topInk = k === 'project' ? INK[arg.ink[0]][1] : ''; bar();
  const name = k === 'project' ? arg.title : placeOf(arg)?.short || NAME[k]; document.title = name ? name + ', Jake Querin' : 'Jake Querin';
  $$('#bar nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + (k === 'project' ? 'work' : k)));
  if (old !== v) scrollTo(0, 0);
  if (k === 'work') { v.enter(!seen || from === 'paper'); seen = true; if (from === 'back') scrollTo(0, v.y || 0); } else if (k === 'photos') v.enter(from === 'photo' ? first : null); else { const w = v.enter(arg); if (v === atlas) atlas.ready = w; }
  if (k === 'photos') setTimeout(() => now === show && atlas.warm(), 4200);
  if (k !== 'project' && old && old !== v && !from) v.root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
  from = '';
}
addEventListener('hashchange', route);
// place changes on the map replace the address, so Back leaves the map instead of replaying it
atlas.onGo((id, replace) => { if (replace) { try { history.replaceState(null, '', '#' + id); route(); return; } catch { } } location.hash = id; });
const openProject = (p, e) => flood(e, INK[p.ink[0]][0], () => new Promise(r => { from = 'ink'; location.hash = p.id; setTimeout(r, 60); }), true);
desk.onOpen(openProject);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.defaultPrevented) return; const id = a.hash.slice(1), p = projectOf(id);
  if (id === location.hash.slice(1)) return e.preventDefault();
  const kb = e.detail === 0; if (kb) return;
  if (p) { e.preventDefault(); return openProject(p, e); }
  if (now === show && id === 'map') { e.preventDefault(); return toMap(show.current?.photo.place); }
  if (now === atlas && id === 'photos' && !document.querySelector('.place.open')) { e.preventDefault(); return fromMap(); }
  const toWork = id === 'work', isWork = now === desk || now === project;
  if (now !== door && now !== about && now !== notebook && id !== 'about' && toWork !== isWork || now === project && toWork) { e.preventDefault(); if (id === 'home') { location.hash = id; return; } flood(e, toWork ? '#f4f4f1' : id === 'photos' ? '#141413' : '#f4f4f1', () => new Promise(r => { from = 'ink'; location.hash = id; setTimeout(r, 60); })); }
});
addEventListener('resize', () => { if (now === door && !drag) { press.edge.pos.to = rest.x; press.kick(); } });

await init();
route();
