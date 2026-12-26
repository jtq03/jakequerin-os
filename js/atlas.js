import { mapped as places, bounds, placeOf, ROOT } from './data.js';
import { $, $$, el, clamp, lerp, touch, calm, index, Spring } from './util.js';
import { write, measure, fill } from './hand.js';
import { box } from './box.js';
import { story } from './notes.js';
import { tour, next } from './tour.js';
const root = $('#atlas'), pins = $('.pins', root), sheet = $('.place', root), strip = $('.strip', root), nav = $('.index', root);
let map, list, open = null, nodes = [], go, loaded = new Set(), detail = {}, live = false, layRaf = 0;
const abs = u => new URL(u, document.baseURI).href, json = u => fetch(u).then(r => r.json());
const empty = { type: 'FeatureCollection', features: [] };

// Relief and water are painted flat first, then this layer re-reads the frame and prints it.
// The middle of the sheet is plain black dots. Toward the edges a slight lens bends the map outward, red, green and blue
// stop lining up, and the dots shrink away to paper. Water is blue dots that thin out from the shore.
const BEND = .10; // how far the lens pulls; the pins use the same number so they stay on their towns
const bend = (x, y, W, H) => { const hx = W / 2, hy = H / 2, L = hx * hx + hy * hy, qx = x - hx, qy = y - hy; let sx = qx, sy = qy; for (let i = 0; i < 5; i++) { const m = Math.min(1.3, (sx * sx + sy * sy) / L), k = 1 - BEND * m * m; sx = qx / k; sy = qy / k; } return { x: sx + hx, y: sy + hy }; };
const at = ll => { const c = map.getCenter().lng, lng = ll[0] + 360 * Math.round((c - ll[0]) / 360), q = map.project([lng, ll[1]]); return bend(q.x, q.y, map.getContainer().clientWidth, map.getContainer().clientHeight); }; // nearest copy of the world
const screen = {
  id: 'screen', type: 'custom', renderingMode: '2d', px: 0, py: 0, vx: 0, vy: 0,
  onAdd(m, gl) {
    const V = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`, F = `#version 300 es
precision highp float;uniform sampler2D t;uniform vec2 r,o,v;uniform float d,c,a;out vec4 f;
const float A=.7854;const mat2 M=mat2(.70711,.70711,-.70711,.70711);
float dry(vec4 x){return 1.-clamp(x.r-x.g,0.,1.);} // water is painted pure red underneath, land is grey
vec3 look(vec2 s){ // tone, how much land is nearby (soft), land right here
  vec2 u=clamp(s/r,.002,.998);vec4 x=textureLod(t,u,0.);float l=0.;
  float L=log2(10.*d);vec2 e=9.*d/r;
  l+=dry(textureLod(t,u,L))*.2;for(int i=0;i<6;i++){float b=float(i)*1.0472;l+=dry(textureLod(t,u+vec2(cos(b),sin(b))*e*1.5,L))*.1333;}
  return vec3(1.-x.r,l,dry(x));}
float dotAt(vec2 p,int k,float away){ // one ink's coverage
  vec2 q=M*p/c,g=(floor(q)+.5)*c,s=(transpose(M)*g-o)*d;s.y=r.y-s.y;vec3 n=look(s);float tone;
  if(k==0)tone=n.z>.5?n.x*smoothstep(.25,.95,n.y):0.;            // land ink, easing off as it nears water
  else tone=n.z>.5?.30*(1.-smoothstep(.45,1.,n.y)):.46*pow(smoothstep(.0,.72,n.y),1.5); // shore ink
  tone*=away;float R=sqrt(tone/3.14159)*1.13,D=length(fract(q)-.5),e=.8/(c*d);return tone<.004?0.:smoothstep(R+e,R-e,D);}
void main(){
  vec2 s=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/d,h=r/d*.5,q=s-h;float m=dot(q,q)/dot(h,h);
  vec2 b=abs(q/h);b*=b;b*=b;float e=pow(b.x+b.y,.25);              // 0 in the middle, 1 at the frame
  float away=1.-smoothstep(.70,1.03,e),split=smoothstep(.42,1.,e)*a;
  vec2 p=h+q*(1.-${BEND.toFixed(3)}*m*m)+o,w=normalize(q+.001)*split+v;
  vec3 K=vec3(dotAt(p-w,0,away),dotAt(p,0,away),dotAt(p+w,0,away)); // one black ink, read once per colour channel
  vec3 C=mix(vec3(.957,.957,.945),vec3(.078,.078,.075),K);
  C*=mix(vec3(1),vec3(.10,.30,.86),dotAt(p,1,away)*(1.-K.g));
  f=vec4(C,1);}`;
    const p = this.p = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); this.u = Object.fromEntries(['t', 'r', 'o', 'd', 'c', 'v', 'a'].map(k => [k, gl.getUniformLocation(p, k)]));
    this.tex = gl.createTexture(); this.vao = gl.createVertexArray();
  },
  render(gl) {
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, c = maplibregl.MercatorCoordinate.fromLngLat(map.getCenter()), s = 512 * 2 ** map.getZoom(), z = map.getZoom();
    // dots travel with the paper when you pan, and hold their size when you zoom
    let mx = 0, my = 0; if (this.c) { const dx = c.x - this.c.x; mx = (dx - Math.round(dx)) * s; my = (c.y - this.c.y) * s; this.px = (this.px + mx) % 1e4; this.py = (this.py + my) % 1e4; }
    const dz = Math.min(1, Math.abs(z - (this.z ?? z)) * 14), slip = v => calm.matches ? 0 : clamp(v * .11, -2.6, 2.6); this.c = c; this.z = z;
    this.vx = lerp(this.vx, slip(mx), .16); this.vy = lerp(this.vy, slip(my), .16); this.vz = lerp(this.vz || 0, calm.matches ? 0 : dz, .12);
    if (Math.abs(this.vx) + Math.abs(this.vy) + this.vz > .02) map.triggerRepaint();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, W, H, 0); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.useProgram(this.p); gl.bindVertexArray(this.vao); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE);
    const u = this.u, w = map.getContainer().clientWidth;
    gl.uniform1i(u.t, 0); gl.uniform2f(u.r, W, H); gl.uniform2f(u.o, this.px, this.py); gl.uniform1f(u.d, W / w); gl.uniform1f(u.c, touch.matches ? 4.6 : 5); gl.uniform2f(u.v, this.vx, this.vy); gl.uniform1f(u.a, (touch.matches ? 1.9 : 2.8) + this.vz * 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  } };

async function build() {
  const world = await json('map/world.json');
  const img = k => { const [w, n, e, s] = bounds[k]; return { type: 'image', url: abs(`map/${k}.webp`), coordinates: [[w, n], [e, n], [e, s], [w, s]] }; };
  const ras = (id, op) => ({ id, type: 'raster', source: id, paint: { 'raster-opacity': op, 'raster-fade-duration': 0 } });
  const w = (a, b, c) => ['interpolate', ['exponential', 1.6], ['zoom'], 7, a, 11, b, 14, c];
  map = new maplibregl.Map({
    container: 'map', attributionControl: false, renderWorldCopies: true, dragRotate: false, pitchWithRotate: false, touchPitch: false, minZoom: floorZ(), maxZoom: 13.6, fadeDuration: 150,
    ...home(), localIdeographFontFamily: false,
    style: { version: 8, sources: { world: img('world'), europe: img('europe'), sea: { type: 'geojson', data: world.sea, tolerance: .2 }, water: { type: 'geojson', data: world.water, tolerance: .2 } },
      layers: [{ id: 'paper', type: 'background', paint: { 'background-color': '#fff' } }, ras('world', 1), ras('europe', ['interpolate', ['linear'], ['zoom'], 4, 0, 5, 1]),
        { id: 'sea', type: 'fill', source: 'sea', paint: { 'fill-color': '#f00', 'fill-opacity': .996, 'fill-antialias': false } },
        { id: 'water', type: 'fill', source: 'water', paint: { 'fill-color': '#f00', 'fill-opacity': .996 } }] } });
  map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
  map.on('style.load', () => map.addLayer(screen));
  map.on('render', () => { if (!layRaf) layRaf = requestAnimationFrame(pinsUp); });
  map.on('moveend', near);
  places.forEach(p => {
    const ps = p.photos, lead_ = ps.find(x => x.id === p.cover) || ps[0], more = ps.filter(x => x !== lead_), a = el('a', 'pin', `<b></b><b style="background-image:url(${lead_.sm})"></b><b></b>`), lead = el('div', 'lead'), dot = el('div', 'dot');
    a.href = '#' + p.id; a.setAttribute('aria-label', p.label); pins.append(lead, dot, a);
    const n = { p, a, lead, dot, x: 0, y: 0, f: new Spring(0, 220, 20), sides() { this.sides = null; [0, 2].forEach((k, i) => a.children[k].style.backgroundImage = `url(${more[Math.floor(more.length * (i + 1) / 3)].sm})`); } }; nodes.push(n);
    a.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; n.hot = true; a.classList.add('on'); list.mark(places.indexOf(p)); map.triggerRepaint(); });
    a.addEventListener('pointerleave', () => { n.hot = false; a.classList.remove('on'); list.mark(-1); map.triggerRepaint(); });
  });
  list = index(nav, places.map(p => ({ id: p.id, text: p.short })), {
    preview: n => { nodes.forEach((m, i) => { m.hot = i === n; m.a.classList.toggle('on', i === n); }); if (touch.matches) fly({ center: places[n].at, zoom: Math.max(4.2, Math.min(map.getZoom(), 5.5)), duration: 700 }); else map.triggerRepaint(); },
    leave: () => { nodes.forEach(m => { m.hot = false; m.a.classList.remove('on'); }); map.triggerRepaint(); } });
}
const floorZ = () => Math.max(.6, Math.log2(innerWidth / 512) + .02); // never wide enough to show the same place twice
addEventListener('resize', () => map?.setMinZoom(floorZ()));
const home = () => touch.matches && innerWidth < innerHeight ? { center: [11, 55.5], zoom: 2.55 } : { bounds: [[-128, 2], [32, 66]], fitBoundsOptions: { padding: { left: 190, top: 90, right: 50, bottom: 60 } } };
const frameFor = p => { const h = home(); if (!h.bounds) return { center: p.at, zoom: Math.max(3, h.zoom) }; const c = map.cameraForBounds(h.bounds, { padding: h.fitBoundsOptions.padding }); return { center: c.center, zoom: c.zoom }; };
const fly = o => calm.matches ? map.jumpTo(o) : map.flyTo({ curve: 1.5, essential: true, ...o });

// Pins keep to their towns but push each other apart until none overlap.
let was = 0, held; const towns = [];
function pinsUp(now) {
  layRaf = 0; if (!live) return; const dt = Math.min(.033, (now - was) / 1000); was = now; const z = map.getZoom(), S = touch.matches ? 54 : 68, W = innerWidth, H = innerHeight; let busy = false;
  const fan = clamp((z - 4.4) / 3) * S * .62;
  // towns that land almost on top of each other share the first one's pin until you zoom in
  const spots = new Map(nodes.map(n => [n, at(n.p.at)])), up = [], first = n => n.hot ? 0 : n.p.id === held ? 1 : 2;
  for (const n of [...nodes].sort((a, b) => first(a) - first(b))) { const q = spots.get(n), was = n.folded; n.folded = !n.hot && up.some(o => Math.hypot(o.x - q.x, o.y - q.y) < S * .24); if (!n.folded && !n.hot) up.push(q); if (was !== n.folded) for (const e of [n.a, n.lead]) e.classList.toggle('folded', n.folded); }
  const T = nodes.filter(n => !n.folded).map(n => { const q = spots.get(n); return { n, ax: q.x, ay: q.y, x: q.x, y: q.y - S * .95, r: S * .56 }; });
  for (const n of nodes) if (n.folded) { const q = spots.get(n); n.x = n.y = 0; n.dot.style.display = ''; n.dot.style.transform = `translate(${q.x}px,${q.y}px)`; }
  for (let k = 0; k < 40; k++) for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    const a = T[i], b = T[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = S * 1.22; if (d < m) { const s = (m - d) / d / 2; a.x -= dx * s; a.y -= dy * s; b.x += dx * s; b.y += dy * s; } }
  for (const t of T) {
    const n = t.n, ox = t.x - t.ax, oy = t.y - t.ay; if (n.x === 0 && n.y === 0) { n.x = ox; n.y = oy; }
    n.x = lerp(n.x, ox, .18); n.y = lerp(n.y, oy, .18); if (Math.hypot(n.x - ox, n.y - oy) > .3) busy = true;
    n.f.to = n.hot ? Math.max(fan, S * .62) : fan; if (n.f.to > 0) n.sides?.(); if (n.f.step(dt || .016)) busy = true;
    const vis = t.ax > -120 && t.ax < W + 120 && t.ay > -120 && t.ay < H + 160; for (const e of [n.a, n.lead, n.dot]) e.style.display = vis ? '' : 'none'; if (!vis) continue;
    n.a.style.transform = `translate(${t.ax + n.x}px,${t.ay + n.y}px)`; n.a.style.setProperty('--w', S + 'px'); n.a.style.setProperty('--f', n.f.x);
    n.dot.style.transform = `translate(${t.ax}px,${t.ay}px)`; n.lead.style.width = Math.hypot(n.x, n.y) + 'px'; n.lead.style.transform = `translate(${t.ax}px,${t.ay}px) rotate(${Math.atan2(n.y, n.x)}rad)`;
  }
  // town names, biggest first, dropped where they would touch each other or a pin
  const put = nodes.map(n => { const q = at(n.p.at); return [q.x - 10, q.y - 10, q.x + 10, q.y + 10]; }), floor = H - (open ? sheet.offsetHeight : 0);
  for (const t of towns) {
    const q = at(t.at); let ok = z > 8.6 && q.x > 0 && q.x < W && q.y > 90 && q.y < floor - 10;
    if (ok) { t.w ||= (t.e.style.display = '', t.e.offsetWidth); const r = [q.x - t.w / 2, q.y - 12, q.x + t.w / 2, q.y + 12]; ok = r[0] > 4 && r[2] < W - 4 && !put.some(b => r[0] < b[2] + 16 && r[2] > b[0] - 16 && r[1] < b[3] + 12 && r[3] > b[1] - 12); if (ok) { put.push(r); t.e.style.transform = `translate(${r[0]}px,${r[1]}px)`; } }
    t.e.style.display = ok ? '' : 'none';
  }
  if (busy) layRaf = requestAnimationFrame(pinsUp);
}
async function street(p) { // roads, shoreline and town names load only for places you visit
  const k = p.area; if (loaded.has(k)) return; loaded.add(k); const d = await json(`map/${k}.json`), [w, n, e, s] = bounds[k], z = (a, b) => ['interpolate', ['linear'], ['zoom'], a, 0, b, 1];
  const put = () => {
    map.addSource(k + '-t', { type: 'image', url: abs(`map/${k}.webp`), coordinates: [[w, n], [e, n], [e, s], [w, s]] });
    map.addLayer({ id: k + '-t', type: 'raster', source: k + '-t', paint: { 'raster-opacity': z(6.5, 8), 'raster-fade-duration': 0 } }, 'sea');
    const water = map.getSource('water'); detail[k] = d.water.features; const feats = [...worldWater.filter(f => !detail[f.properties.k]), ...Object.values(detail).flat()]; water.setData({ type: 'FeatureCollection', features: feats });
    map.addSource(k + '-r', { type: 'geojson', data: d.roads, tolerance: .3 });
    const width = ['interpolate', ['exponential', 1.5], ['zoom'], 8, ['match', ['get', 'c'], ['motorway', 'trunk'], .9, 'primary', .6, 0], 11, ['match', ['get', 'c'], ['motorway', 'trunk'], 2.6, 'primary', 2, 'secondary', 1.4, 'tertiary', .9, .3], 13.6, ['match', ['get', 'c'], ['motorway', 'trunk'], 8, 'primary', 6.5, 'secondary', 5, 'tertiary', 4, 2.4]];
    map.addLayer({ id: k + '-r', type: 'line', source: k + '-r', minzoom: 8, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#f4f4f1', 'line-width': width } });
    d.towns.features.forEach(f => { const e = el('span', 'town'); e.textContent = f.properties.n; pins.prepend(e); towns.push({ e, at: f.geometry.coordinates, k, w: 0 }); });
    map.triggerRepaint();
  };
  map.isStyleLoaded() || map.getLayer('screen') ? put() : map.once('load', put);
}
let worldWater = [];
// zooming in far enough by hand opens the place; zooming back out closes it
function near(e) { if (!live || tour.live || !e.originalEvent) return; const z = map.getZoom();
  if (open && z < 7.2) return go('map', true);
  if (!open && z > 8) { const mid = n => { const q = at(n.p.at); return Math.hypot(q.x - innerWidth / 2, q.y - innerHeight / 2); }, n = [...nodes].sort((a, b) => mid(a) - mid(b)).find(n => { const q = at(n.p.at); return q.x > innerWidth * .1 && q.x < innerWidth * .9 && q.y > 0 && q.y < innerHeight; }); if (n) { quiet = true; go(n.p.id, true); } } }
let quiet = false, seen;
function show(p) {
  open = p; root.classList.toggle('opened', !!p); sheet.classList.toggle('open', !!p); sheet.inert = !p; $('.hand', sheet).stopWriting?.(); $('.hand', sheet).replaceChildren();
  $('.head .all', sheet).onclick = () => { box.from = p?.id; };
  if (!p) return; list.reset(); street(p);
  { const h = $('.hand', sheet), t = touch.matches; write(h, [{ text: p.short, size: Math.min(t ? 60 : 118, innerWidth * (t ? .5 : .55) / measure(p.short)) }], { delay: 420, halo: '#f4f4f1', underline: !t, label: p.label, speed: 1.25 }); }
  const [first, ...rest] = story(p.id), n = $('.about', sheet); n.textContent = first || ''; n.hidden = !first;
  // the other notes are spread evenly between the photos
  const P = p.photos.length, after = new Map(rest.slice(0, P).map((t, j, a) => [Math.floor((j + 1) * P / (a.length + 1) - 1e-6), j]));
  strip.innerHTML = p.photos.map((q, i) => `<a href="#${p.id}" style="aspect-ratio:${q.r}" draggable="false"><img src="${q.sm}" alt="${p.label}, photo ${i + 1}" draggable="false"${i > 8 ? ' loading="lazy"' : ''}></a>` + (after.has(i) ? `<div class="card-note" data-t="${after.get(i)}"></div>` : '')).join(''); strip.scrollLeft = 0;
  const cards = $$('a', strip), H = cards[0].clientHeight; seen?.disconnect(); seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); const c = e.target; fill(c, rest[c.dataset.t], c.clientWidth - 36, H - 36); }), { root: strip, threshold: .3 });
  $$('.card-note', strip).forEach(c => { c.style.width = Math.min(innerWidth * .8, clamp(190 + rest[c.dataset.t].length * 1.1, 260, 460)) + 'px'; seen.observe(c); });
  cards.forEach((a, i) => { a.onclick = e => { e.preventDefault(); e.stopPropagation(); if (!moved) box.open(p.photos, i, k => cards[k], { from: 'map' }); }; });
  if (!calm.matches) [...strip.children].slice(0, 7).forEach((a, i) => a.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120 + i * 45, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' }));
  const i = places.indexOf(p), k = places.length; $('[data-a=prev]', sheet).onclick = () => go(places[(i + k - 1) % k].id, true); $('[data-a=next]', sheet).onclick = () => go(places[(i + 1) % k].id, true);
}
let moved = false, sd; // drag the strip with a mouse; touch scrolls it natively
strip.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; sd = { x: e.clientX, s: strip.scrollLeft, v: 0, l: e.clientX, t: e.timeStamp }; moved = false; });
addEventListener('pointermove', e => { if (!sd) return; const dx = e.clientX - sd.x; if (Math.abs(dx) > 5) { moved = true; strip.style.scrollSnapType = 'none'; } if (moved) { strip.scrollLeft = sd.s - dx; sd.v = .7 * sd.v + .3 * (sd.l - e.clientX) / Math.max(1, e.timeStamp - sd.t); sd.l = e.clientX; sd.t = e.timeStamp; } });
addEventListener('pointerup', () => { if (!sd) return; let v = sd.v * 16; sd = null; const roll = () => { if (Math.abs(v) < .3 || sd) { strip.style.scrollSnapType = ''; return; } strip.scrollLeft += v; v *= .94; requestAnimationFrame(roll); }; if (moved) roll(); setTimeout(() => moved = false); });
strip.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); strip.scrollLeft += e.deltaY; } }, { passive: false });
addEventListener('keydown', e => { if (live && open && !box.isOpen && e.key === 'Escape') go('map', true); if (live && tour.live && e.key === 'Escape') go('map', true); });

let making; // the map builds itself behind the slideshow, so it is ready when you ask for it
const make = () => making ??= (async () => { worldWater = (await json('map/world.json')).water.features; await build(); if (!map.loaded()) await new Promise(r => { map.once('load', r); setTimeout(r, 6000); });
})();
let last;
function begin() { // pull back, cross the world, settle over somewhere
  if (open) show(null); root.classList.add('touring'); pins.style.setProperty('--n', 0); const p = next(); last = p.id; nodes.forEach(n => { n.hot = false; n.dot.classList.toggle('goal', n.p === p); }); list.reset();
  tour.start(p, { again: begin, nudge: k => map.easeTo({ center: [p.at[0] + [.02, -.015, .01, -.02][k % 4] * 2 ** (10.5 - p.z), p.at[1]], duration: 1800, essential: true }),
    travel: q => new Promise(r => { street(q); const done = () => { clearTimeout(t); map.off('moveend', done); r(); }, t = setTimeout(done, 7500);
      if (calm.matches) { map.jumpTo({ center: q.at, zoom: q.z - .5, padding: { top: 0, left: 0, right: 0, bottom: 0 } }); return done(); }
      map.stop(); map.flyTo({ center: q.at, zoom: q.z - .5, padding: { top: 0, left: 0, right: 0, bottom: 0 }, curve: 1.6, duration: 4600, essential: true }); map.on('moveend', done); }) });
}
function endTour() { if (!tour.live) return; tour.stop(); root.classList.remove('touring'); nodes.forEach(n => n.dot.classList.remove('goal')); }
export default {
  root, onGo: f => go = f,
  warm() { if (making || !root.hidden) return; root.classList.add('warm'); root.hidden = false; make().finally(() => { root.classList.remove('warm'); if (!live) root.hidden = true; }); },
  frame(id) { held = id; map.jumpTo({ ...frameFor(placeOf(id)), padding: { top: 0, left: 0, right: 0, bottom: 0 } }); },
  pin(id) { const n = nodes.find(n => n.p.id === id); if (!n || n.folded || n.a.style.display === 'none') return; const r = n.a.children[1].getBoundingClientRect(); return r.width ? { el: n.a, rect: r, photo: n.p.photos.find(q => q.id === n.p.cover) || n.p.photos[0] } : null; },
  visible() { return nodes.filter(n => !n.folded && n.a.style.display !== 'none').map(n => n.p.id); },
  async enter(id) {
    live = true; const p = id && placeOf(id), fresh = !map, was = tour.live; endTour(); root.classList.remove('warm'); await make(); map.resize();
    if (!live) return; if (id === 'tour') return begin(); if (was && !p) { const f = frameFor(placeOf(last)); fly({ ...f, padding: { top: 0, left: 0, right: 0, bottom: 0 }, duration: 1800 }); return; }
    if (p === open && !fresh) return; const hand = quiet; quiet = false; const had = open; show(p || null);
    const pad = { top: 60, left: 0, right: 0, bottom: p ? sheet.offsetHeight : 0 };
    if (p) { if (hand) map.easeTo({ padding: pad, duration: 400 }); else fly({ center: p.at, zoom: p.z, padding: pad, duration: fresh && !had ? 2200 : 2400 }); }
    else if (had && map.getZoom() > 7.2) { const h = home(); if (h.bounds) { const c = map.cameraForBounds(h.bounds, { padding: h.fitBoundsOptions.padding }); fly({ center: had.at, zoom: 4.4, padding: pad, duration: 1500 }); } else fly({ center: had.at, zoom: 3.6, padding: pad, duration: 1500 }); }
    map.triggerRepaint();
  },
  leave() { live = false; endTour(); if (box.isOpen) box.close(); if (open) { show(null); } } };
