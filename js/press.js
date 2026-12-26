// The press: one WebGL quad that prints every project's type in four shared inks,
// each on its own screen angle, the way an overprinted make-ready sheet is built up.
import { work, INK, INKS } from './data.js';
import { $, Spring, touch, lerp } from './util.js';

const N = work.length, S = 1024, cv = $('#press');
const gl = cv.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' });
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray;
uniform sampler2DArray uTex; uniform vec2 uRes; uniform float uPx, uGain, uCell; uniform vec3 uPtr;
uniform vec4 uBox[${N}]; uniform vec4 uOff[${N}]; uniform vec4 uRot[${N}]; uniform ivec2 uInk[${N}];
uniform vec3 uCol[4]; uniform vec4 uEdge; out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float dots(vec2 p,float a,float cell,float t){
  float c=cos(a),s=sin(a);vec2 q=mat2(c,s,-s,c)*p/cell*6.28318;
  float w=(cos(q.x)+cos(q.y))*.25+.5, e=2.4/(cell*uPx);
  return smoothstep(-e,e,t*(1.+2.*e)-e-(1.-w)); }
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uPx, view=uRes/uPx;
  float alpha=1.;
  if(uEdge.w>.5){ float d=(uEdge.x<.5?p.x:p.y)-uEdge.y;
    alpha=dots(p,.785,15.,clamp(d/uEdge.z+.5,0.,1.)); if(alpha<.004){o=vec4(0);return;} }
  vec4 ink=vec4(0);
  for(int i=0;i<${N};i++){
    vec2 am=uRot[i].zw; if(am.x+am.y<.004)continue;
    vec2 cs=uRot[i].xy; float lod=log2(${S}./(uBox[i].z*uPx));
    for(int k=0;k<2;k++){
      vec2 q=p-uBox[i].xy-(k==0?uOff[i].xy:uOff[i].zw);
      q=vec2(q.x*cs.x+q.y*cs.y,-q.x*cs.y+q.y*cs.x)/uBox[i].zw+.5;
      if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;
      vec2 s=textureLod(uTex,vec3(q,float(i)),max(lod,0.)).rg;
      float t=(k==0?s.r*am.x:s.g*am.y); int c=k==0?uInk[i].x:uInk[i].y;
      ink[c]=1.-(1.-ink[c])*(1.-t);
    }}
  float d=distance(p,uPtr.xy); ink*=1.+uPtr.z*exp(-d*d/16000.);
  float fibre=n(p*vec2(.9,.32)*uPx)*.5+h(floor(p*uPx))*.5, mott=n(p*.035)*.6+n(p*.22)*.4;
  vec3 col=vec3(.957,.957,.945)-(fibre-.5)*.022;
  float ang[4]=float[4](.262,1.309,.785,0.);
  for(int c=0;c<4;c++){ if(ink[c]<.012)continue;
    float t=clamp(ink[c]*(1.+uGain),0.,1.)*(1.-.10*mott);
    float cov=dots(p,ang[c],uCell,t), dens=.97-.11*mott-.10*smoothstep(.72,1.,fibre);
    col*=mix(vec3(1),uCol[c],cov*dens); }
  o=vec4(col*alpha,alpha);
}`;
const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`;

let U, aspects = [], ready = false, raf = 0, last = 0, dirty = false, shown = false;
const st = work.map((p, i) => ({
  amt: new Spring(0, 90, 19), reg: new Spring(0, 150, 15), hero: new Spring(0, 130, 21),
  miss: [[9, -7], [-11, 6], [7, 10], [-8, -9], [12, 4], [-6, 11], [10, -9], [-12, -4], [8, 9]][i] }));
const ptr = { x: new Spring(0, 260, 30), y: new Spring(0, 260, 30), g: new Spring(0, 120, 20) };
const edge = { on: 0, pos: new Spring(.5, 120, 20) };
let area = () => [0, 0, innerWidth, innerHeight];

function plate(p, layer) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d', { willReadFrequently: true }); x.font = '400 200px Dela'; x.textBaseline = 'alphabetic';
  // each line is set to the full width of the plate, like wood type locked up in a frame
  const L = p.plate.map(s => { const m = x.measureText(s); return { s, w: m.actualBoundingBoxRight + m.actualBoundingBoxLeft, l: m.actualBoundingBoxLeft, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent }; });
  const hs = L.map(l => Math.min((l.a + l.d) / l.w, .42)), gap = .025, tot = hs.reduce((a, b) => a + b) + gap * (L.length - 1);
  aspects[layer] = 1 / tot;
  const draw = g => {
    x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, S, S); x.fillStyle = '#fff'; let y = 0;
    L.forEach((l, i) => { const h = hs[i] / tot * S; x.save(); x.translate(0, y); x.scale(S / l.w, h / (l.a + l.d)); x.fillText(l.s, l.l, l.a); x.restore(); y += h + gap / tot * S; });
    x.globalCompositeOperation = 'multiply'; x.fillStyle = g; x.fillRect(0, 0, S, S);
    return x.getImageData(0, 0, S, S).data; };
  const grad = (a, b, flip) => { const g = x.createLinearGradient(flip ? S : 0, 0, flip ? S * .6 : S * .4, S); const f = v => `rgb(${v * 255 | 0},0,0)`; g.addColorStop(0, f(a)); g.addColorStop(1, f(b)); return g; };
  const A = draw(grad(1, .12)), B = draw(grad(.04, 1)), out = new Uint8Array(S * S * 2);
  for (let i = 0; i < S * S; i++) { out[i * 2] = A[i * 4]; out[i * 2 + 1] = B[i * 4]; }
  gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, S, S, 1, gl.RG, gl.UNSIGNED_BYTE, out);
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

export async function init() {
  if (!gl) return;
  await document.fonts.load('200px Dela', 'ABC');
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); }
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
  U = new Proxy({}, { get: (o, k) => o[k] ??= gl.getUniformLocation(pr, k) });
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.RG8, S, S, N);
  work.forEach(plate);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform3fv(U.uCol, INKS.flatMap(k => hex(INK[k][0])));
  gl.uniform2iv(U.uInk, work.flatMap(p => p.ink.map(k => INKS.indexOf(k))));
  ready = true; size(); addEventListener('resize', size);
  addEventListener('pointermove', e => {
    if (!shown) return; if (ptr.g.x < .01) { ptr.x.set(e.clientX); ptr.y.set(e.clientY); }
    ptr.x.to = e.clientX; ptr.y.to = e.clientY; ptr.g.to = e.pointerType === 'mouse' ? .5 : .7; kick(); }, { passive: true });
  const off = () => { ptr.g.to = 0; kick(); };
  document.documentElement.addEventListener('pointerleave', off);
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') off(); });
}
function size() {
  const d = Math.min(devicePixelRatio || 1, touch.matches ? 2 : 1.75);
  cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); kick();
}
function kick() { dirty = true; if (!raf && shown && ready) { last = performance.now(); raf = requestAnimationFrame(frame); } }

function frame(now) {
  const dt = Math.min(.033, (now - last) / 1000 || .016); last = now; let go = false; dirty = false;
  for (const s of st) for (const k of ['amt', 'reg', 'hero']) go = s[k].step(dt) || go;
  for (const k in ptr) go = ptr[k].step(dt) || go;
  go = edge.pos.step(dt) || go;
  const W = cv.clientWidth, H = cv.clientHeight, px = cv.width / W, small = touch.matches || W < H, [ax, ay, aw, ah] = area();
  const box = [], off = [], rot = [];
  work.forEach((p, i) => {
    const s = st[i], [x, y, w, r] = small ? p.m : p.at, h = s.hero.x;
    const base = w * (small ? aw : Math.min(aw, ah * 1.75)), asp = aspects[i];
    const big = Math.min(aw * (small ? 1.0 : .92), ah * .8 * asp);
    const ww = lerp(base, big, h);
    let turn = r; if (turn > 90) turn -= 0; const a = lerp(turn, small ? -4 : -3, h) * Math.PI / 180;
    box.push(ax + lerp(x, .5, h) * aw, ay + lerp(y, .5, h) * ah, ww, ww / asp);
    const m = 1 - s.reg.x; off.push(s.miss[0] * m, s.miss[1] * m, -s.miss[1] * m, s.miss[0] * m);
    rot.push(Math.cos(a), Math.sin(a), s.amt.x, s.amt.x);
  });
  gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uPx, px); gl.uniform1f(U.uGain, .06); gl.uniform1f(U.uCell, small ? 6.5 : 7.5);
  gl.uniform3f(U.uPtr, ptr.x.x, ptr.y.x, Math.max(0, ptr.g.x));
  gl.uniform4fv(U.uBox, box); gl.uniform4fv(U.uOff, off); gl.uniform4fv(U.uRot, rot);
  const ax2 = W < H ? 1 : 0, len = ax2 ? H : W, soft = Math.max(120, len * .2);
  gl.uniform4f(U.uEdge, ax2, lerp(-soft * .55, len + soft * .55, edge.pos.x), soft, edge.on);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  onframe?.();
  raf = go || dirty ? requestAnimationFrame(frame) : 0;
}
let onframe;
export const press = {
  edge, kick, area: f => { area = f; kick(); }, onframe: f => onframe = f,
  show(v) { shown = v; cv.style.display = v ? '' : 'none'; if (v) size(); else { cancelAnimationFrame(raf); raf = 0; } },
  // every plate at strength v; `stagger` lays the inks down one after another
  all(v, stagger = 0) { st.forEach((s, i) => { s.reg.to = 0; s.hero.to = 0; if (stagger) setTimeout(() => { if (press.solo < 0) { s.amt.to = v; kick(); } }, i * stagger); else s.amt.to = v; }); press.solo = -1; press.base = v; kick(); },
  solo: -1, base: 0,
  focus(n) { press.solo = n; st.forEach((s, i) => { const on = i === n; s.amt.to = n < 0 ? press.base : on ? 1 : 0; s.reg.to = on ? 1 : 0; s.hero.to = on ? 1 : 0; }); kick(); } };
