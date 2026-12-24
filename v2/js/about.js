import { site, tracks } from './data.js';
import { $, esc, calm } from './util.js';
import { note } from './notes.js';
import { write, measure } from './hand.js';
const root = $('#about'), draftFrame = 'draft' in document.documentElement.dataset;
const para = t => t.split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('');
const part = (k, h) => note(k) ? `<section><h2>${h}</h2>${para(note(k))}</section>` : '';
export default {
  root,
  enter() {
    const links = site.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');
    root.innerHTML = `<div class="hi"><h1 class="hand"></h1><div class="intro">${para(note('about'))}</div></div>
      ${site.portrait ? `<img class="me" src="${esc(site.portrait)}" alt="Jake Querin">` : draftFrame ? '<div class="me empty"><span>Your portrait goes here</span></div>' : ''}
      <div class="parts">${part('about/now', 'Right now')}${part('about/before', 'Before this')}
        <section class="tracks"><h2>On repeat</h2><ol>${tracks.slice(0, 8).map(t => `<li><a href="https://www.youtube.com/watch?v=${esc(t.video)}" target="_blank" rel="noopener">${esc(t.title)}<small>${esc(t.artist)}</small></a></li>`).join('')}</ol></section>
        <section><h2>Say hello</h2>${note('about/hello') ? para(note('about/hello')) : ''}<p class="links">${site.emailIsPlaceholder ? '' : `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>`}${links}</p></section></div>
      <div class="sign"><div class="hand"></div><div class="grp"><a class="btn main" href="#tour">Take me somewhere</a>${draftFrame ? '<a class="btn" href="#write">Open notebook</a>' : ''}</div></div>`;
    const h = $('h1', root), s = "Hi, I'm Jake"; write(h, [{ text: s, size: Math.min(170, h.parentNode.clientWidth * .96 / measure(s)) }], { delay: 200, label: s, speed: 1.3 });
    const sg = $('.sign .hand', root), sign = () => write(sg, [{ text: 'Jake', size: 110 }], { delay: 150, underline: true });
    if (calm.matches) sign(); else { this.io = new IntersectionObserver(e => { if (e[0].isIntersecting) { this.io.disconnect(); sign(); } }, { threshold: .4 }); sg.style.minHeight = '150px'; this.io.observe(sg); }
  },
  leave() { this.io?.disconnect(); $('h1', root)?.stopWriting?.(); root.replaceChildren(); } };
