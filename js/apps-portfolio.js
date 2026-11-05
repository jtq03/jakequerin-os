/* =========================================================
   PORTFOLIO: real content plumbing + the apps that show it
   - photo(): placeholder generator replaced by real photos
   - caseStudy(): "JakePad Reader", the case study viewer every app opens
   - projectsApp(): My Projects folder (Build 95 front door)
   - sayHi(): contact card (both OSes)
   ========================================================= */

// DATA is set by the loader in index.html before any app script runs.
DATA.photos = DATA.albums.flatMap(a => a.photos.map(p => ({ ...p, album: a.id, albumTitle: a.title })));
const projectById = id => DATA.projects.find(p => p.id === id);
const media = p => p ? 'media/' + p : null;

// Every legacy photo(seed,w,h) call now pulls a real photo, deterministically by seed.
function photo(seed, w = 800, h = 600) {
  const all = DATA.photos; const p = all[Math.abs(Math.floor(seed)) % all.length];
  return (w > 700 || h > 700) ? p.lg : p.sm;
}

// Typographic stand-in for projects that don't have images yet.
function coverPH(title, col = '#3a6ea5') {
  const t = esc(title).slice(0, 26);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'><rect width='800' height='500' fill='${col}'/><g opacity='.18' stroke='#fff' stroke-width='2'>${Array.from({ length: 12 }, (_, i) => `<line x1='${i * 70}' y1='0' x2='${i * 70 - 200}' y2='500'/>`).join('')}</g><text x='40' y='270' font-family='DM Sans,Arial' font-weight='800' font-size='64' fill='#fff'>${t}</text><text x='42' y='320' font-family='IBM Plex Mono,monospace' font-size='22' fill='#fff' opacity='.8'>photos coming soon</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg).replace(/'/g, '%27');
}

/* ---------- JakePad Reader (case study) ---------- */
function caseStudy(id, from) {
  const p = projectById(id); if (!p) { toast('That project wandered off.'); return; }
  const imgs = (p.images || []).map(media);
  const col = PCOLS[DATA.projects.indexOf(p) % PCOLS.length];
  const hero = imgs[0] || coverPH(p.title, col);
  const others = DATA.projects.filter(x => x.id !== p.id);
  const next = others[(others.indexOf(others.find(x => DATA.projects.indexOf(x) > DATA.projects.indexOf(p))) + others.length) % others.length] || others[0];
  const el = win({
    id: 'cs-' + id, title: `${p.title} · JakePad Reader`, cls: 'csw', w: 820, h: 640, from, menu: true,
    status: `${p.kind}${p.year ? ' · ' + p.year : ''}${p.draft ? ' · WIP' : ''}`,
    html: `<article class="cs" style="--pc:${col}">
  <header class="cs-hero"><img alt="" src="${hero}" class="cs-heroimg"></header>
  <div class="cs-head">
   <div class="cs-kind">${esc(p.kind)}${p.year ? ' · ' + p.year : ''}</div>
   <h1>${esc(p.title)}${p.draft ? ' <span class="cs-wip" title="' + esc(p.draftNote || '') + '">WIP</span>' : ''}</h1>
   <p class="cs-sum">${esc(p.summary)}</p>
   <dl class="cs-meta"><div><dt>Role</dt><dd>${esc(p.role || '')}</dd></div><div><dt>Tools</dt><dd>${esc((p.tools || []).join(', '))}</dd></div>${p.tags ? `<div><dt>Tags</dt><dd>${p.tags.map(t => `<span class="cs-tag">${esc(t)}</span>`).join('')}</dd></div>` : ''}</dl>
   ${(p.links || []).length ? `<div class="cs-links">${p.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}</div>` : ''}
  </div>
  <div class="cs-body">${(p.sections || []).map((s, i) => `<section><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p></section>${imgs[i + 1] ? `<figure><img loading="lazy" alt="" src="${imgs[i + 1]}"></figure>` : ''}`).join('')}
   ${imgs.length > (p.sections || []).length + 1 ? `<div class="cs-gal">${imgs.slice((p.sections || []).length + 1).map(s => `<img loading="lazy" alt="" src="${s}">`).join('')}</div>` : ''}
   ${p.draft ? `<p class="cs-note">Work in progress: ${esc(p.draftNote || 'more coming soon.')}</p>` : ''}
  </div>
  <footer class="cs-foot"><button data-next="${next.id}">Next: ${esc(next.title)} →</button><button data-hi>Want something like this? Say hi</button></footer>
 </article>`
  });
  if (el._w) return; el._w = 1;
  el.querySelector('[data-next]').onclick = e => caseStudy(e.currentTarget.dataset.next, e.currentTarget.getBoundingClientRect());
  el.querySelector('[data-hi]').onclick = e => sayHi(e.currentTarget.getBoundingClientRect());
  el.querySelectorAll('.cs-body img, .cs-heroimg').forEach(im => im.onclick = () => lightbox(im.src));
}

function lightbox(src) {
  const lb = document.createElement('div'); lb.className = 'lbx';
  lb.innerHTML = `<img alt="" src="${src}"><span>click anywhere to close</span>`;
  lb.onclick = () => lb.remove(); document.body.appendChild(lb);
}

/* ---------- My Projects (explorer) ---------- */
function projectsApp(from) {
  const P = DATA.projects;
  const el = win({
    id: 'proj', title: 'C:\\JAKE\\PROJECTS', cls: 'explorer projx', w: 640, h: 420, from, menu: true,
    status: `${P.length} object(s) · ${P.filter(p => p.draft).length} still cooking`,
    html: `<div class="px-addr sunk">Address: <b>C:\\JAKE\\PROJECTS</b></div><div class="px-grid">${P.map(p => `<button class="px-item" data-p="${p.id}"><span class="px-th" style="background-image:url('${p.cover ? media(p.cover) : coverPH(p.title, PCOLS[P.indexOf(p) % PCOLS.length])}')">${p.draft ? '<i>WIP</i>' : ''}</span><span class="px-nm">${esc(p.title)}</span><span class="px-k">${esc(p.kind.split('/')[0].trim())}</span></button>`).join('')}</div>`
  });
  if (el._w) return; el._w = 1;
  el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => caseStudy(b.dataset.p, b.getBoundingClientRect()));
}

/* ---------- Say Hi ---------- */
function sayHi(from) {
  const S = DATA.site;
  win({
    id: 'hi', title: 'New Message', cls: 'hiw', w: 440, h: 360, from,
    html: `<div class="hi-row"><span>To:</span><b>${esc(S.name)} &lt;${esc(S.email)}&gt;</b></div><div class="hi-row"><span>Subject:</span><b>I saw your portfolio and</b></div>
  <div class="hi-msg"><p>${esc(S.available)}</p><p class="hi-links">${S.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(' · ')}</p></div>
  <div class="hi-act"><a class="hi-send" href="mailto:${esc(S.email)}?subject=${encodeURIComponent('Hi Jake, I saw your portfolio')}">Send</a><button class="hi-copy">Copy email</button></div>`
  });
  const el = openWins.hi; if (el._w) return; el._w = 1;
  el.querySelector('.hi-copy').onclick = () => { navigator.clipboard?.writeText(S.email); toast('Copied. Your move.'); };
}

/* ---------- registry additions ---------- */
function openApp(k, from) { APPS[k] && APPS[k].f(from); }
Object.assign(APPS, {
  projects: { n: 'My Projects', i: 'folder', f: f => projectsApp(f) },
  hi: { n: 'Say Hi', i: 'mail', f: f => sayHi(f) },
  flightdeck: { n: 'Flightdeck', i: 'plane', f: f => caseStudy('flightdeck', f) }
});
I.folder = I.folder || `<svg viewBox="0 0 32 32"><path d="M3 8 H12 L14 10 H29 V26 H3Z" fill="#f2d16b" stroke="#000"/><path d="M3 12 H29" stroke="#c9a33c"/></svg>`;
I.mail = `<svg viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="2" fill="#fff" stroke="#000"/><path d="M3 8 L16 18 L29 8" fill="none" stroke="#000"/><circle cx="25" cy="8" r="4.5" fill="#e5484d"/></svg>`;
I.plane = `<svg viewBox="0 0 32 32"><rect x="2.5" y="2.5" width="27" height="27" rx="7" fill="#2b2d5c"/><path d="M6 18 L26 10 L22 22 L17 19 L14 24 L13 18Z" fill="#f4f1ff"/></svg>`;
DESK.shutter = ['brightroom', 'phone', 'flightdeck', 'chat', 'term', 'jamp', 'about', 'hi', 'trash', 'reboot'];
DESK.b95 = ['projects', 'clout', 'slice', 'wee', 'vision', 'paint', 'chat', 'term', 'jamp', 'hi', 'clip', 'dont', 'bin', 'reboot'];
