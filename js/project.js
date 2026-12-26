import { work, INK } from './data.js';
import { $, $$, el, esc, rows } from './util.js';
import { note } from './notes.js';
import { box } from './box.js';
const root = $('#project'); let p;
const css = p => `--c:${INK[p.ink[0]][0]};--on:${INK[p.ink[0]][1]}`;
function lay() {
  const r = $('.rows', root); if (!r) return; const W = r.clientWidth, m = innerWidth < 760;
  const b = rows(p.rest, W, m ? Math.min(300, W * .74) : Math.min(520, innerHeight * .56), m ? 12 : 28);
  $$('a', r).forEach((a, i) => { const [x, y, w, h] = b.boxes[i]; a.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; }); r.style.height = b.height + 'px';
}
addEventListener('resize', () => !root.hidden && lay());
export default {
  root,
  enter(q) {
    p = q; const lead = p.pic[0].img, hero = lead && (p.images.find(i => i.sm === lead.src) || { sm: lead.src, r: lead.w / lead.h });
    p.rest = p.images.filter(i => i !== hero); const all = [hero, ...p.rest].filter(Boolean), nx = work[(p.n + 1) % work.length];
    const facts = [['Role', p.role], ['Year', p.year], ['Made with', p.tools?.join(', ')]].filter(f => f[1]).map(f => `<div><dt>${f[0]}</dt><dd>${esc(f[1])}</dd></div>`).join('')
      + p.links.map(l => `<div><dt>Live</dt><dd><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></dd></div>`).join('');
    root.innerHTML = `<header class="lede${hero ? '' : ' bare'}" style="${css(p)}"><div><h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p></div>${hero ? `<div class="hero"><a href="#${p.id}" data-i="0"><img src="${hero.lg || hero.sm}" alt="${esc(p.title)}"></a></div>` : ''}</header>
      <div class="body">${note(p.id) ? `<p class="why">${esc(note(p.id))}</p>` : ''}<dl class="facts">${facts}</dl>
      ${p.rest.length ? `<div class="rows">${p.rest.map((i, k) => `<a href="#${p.id}" data-i="${k + (hero ? 1 : 0)}"><img src="${i.sm}" loading="lazy" alt="${esc(p.title)}, image ${k + 2}"></a>`).join('')}</div>` : ''}
      <div class="text">${p.sections.map(s => `<div><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p></div>`).join('')}</div></div>
      <a class="next" href="#${nx.id}" style="${css(nx)}"><small>Next</small><span>${esc(nx.title)}</span></a>`;
    $$('[data-i]', root).forEach(a => a.onclick = e => { e.preventDefault(); e.stopPropagation(); box.open(all, +a.dataset.i, i => $(`[data-i="${i}"] img`, root), { lite: true }); });
    lay(); scrollTo(0, 0);
    $('.lede').style.setProperty('--x', 0);
  },
  leave() { root.replaceChildren(); } };
