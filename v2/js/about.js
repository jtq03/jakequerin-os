import { site, ROOT } from './data.js';
import { $, $$, esc, calm } from './util.js';
import { note } from './notes.js';
import { box } from './box.js';
import { write, measure } from './hand.js';
const root = $('#about');
const PIC = { mailbox: [1240, 1550, 'Jake giving a thumbs up beside a yellow mailbox in Paris with JACOB written on it in marker'], paris: [1223, 1600, 'Jake leaning on a wall by the Seine with the Eiffel Tower behind'], cocoa: [825, 1080, 'Jake in a blue beanie holding a cookie and a cup topped with whipped cream'], camera: [1240, 1442, 'Jake looking down at a camera in a wide cobbled square'], dog: [820, 1050, 'Jake sitting on the floor hugging a big white dog'] };
const names = Object.keys(PIC), list = names.map(k => ({ sm: `${ROOT}media/about/${k}.webp`, lg: `${ROOT}media/about/${k}.webp`, r: PIC[k][0] / PIC[k][1], w: PIC[k][0], label: PIC[k][2] }));
const pic = k => `<a class="pic ${k}" href="#about" data-k="${names.indexOf(k)}"><img src="${ROOT}media/about/${k}.webp" width="${PIC[k][0]}" height="${PIC[k][1]}" alt="${esc(PIC[k][2])}" ${k === 'mailbox' ? '' : 'loading="lazy"'}></a>`;
const para = t => t.split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('');
const part = (k, h, more = '') => note(k) ? `<div><h2>${h}</h2>${para(note(k))}${more}</div>` : '';
const OSM = 'https://www.openstreetmap.org/copyright';
export default {
  root,
  enter() {
    const links = site.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');
    root.innerHTML = `<section class="hi"><div><h1 class="hand"></h1><div class="intro">${para(note('about'))}</div></div>${pic('mailbox')}</section>
      <section class="flip">${pic('paris')}<div class="stack">${part('about/school', 'School')}${part('about/lumeto', 'Lumeto')}</div></section>
      <section>${part('about/dance', 'Dance', '<button class="btn" data-music>Put a record on</button>')}${pic('cocoa')}</section>
      <section class="flip">${pic('camera')}${part('about/making', 'Making things', '<a class="btn" href="#tour">Take me somewhere</a>')}</section>
      <section>${part('about/hello', 'Say hello', `<p class="links">${site.emailIsPlaceholder ? '' : `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>`}${links}</p><div class="sign hand"></div>`)}${pic('dog')}</section>
      <footer><span>Map data © <a href="${OSM}" target="_blank" rel="noopener">OpenStreetMap contributors</a>, Overture Maps, Natural Earth and Mapzen terrain. Music plays through YouTube.</span>${'draft' in document.documentElement.dataset ? '<a href="#write">Open notebook</a>' : ''}</footer>`;
    $$('.pic', root).forEach(a => a.onclick = e => { e.preventDefault(); e.stopPropagation(); box.open(list, +a.dataset.k, n => $(`[data-k="${n}"] img`, root), { lite: true }); });
    const h = $('h1', root), s = "Hi, I'm Jake"; write(h, [{ text: s, size: Math.min(170, h.clientWidth * .96 / measure(s)) }], { delay: 200, label: s, speed: 1.3 });
    const sg = $('.sign', root), sign = () => write(sg, [{ text: 'Jake', size: 110 }], { delay: 150, underline: true });
    if (sg) { if (calm.matches) sign(); else { this.io = new IntersectionObserver(e => { if (e[0].isIntersecting) { this.io.disconnect(); sign(); } }, { threshold: .4 }); this.io.observe(sg); } }
  },
  leave() { box.isOpen && box.close(); this.io?.disconnect(); $('h1', root)?.stopWriting?.(); root.replaceChildren(); } };
