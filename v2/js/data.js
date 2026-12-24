// Content comes from ../content/*.json. This file only holds how it is presented.
export const ROOT = document.documentElement.dataset.root;
const json = u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); });
const [albums, projects, sizes, glyphs, bounds, site, music, notesText] = await Promise.all([
  json(ROOT + 'content/albums.json'), json(ROOT + 'content/projects.json'),
  json('data/sizes.json'), json('data/hand.json'), json('map/bounds.json'),
  json(ROOT + 'content/site.json'), json(ROOT + 'content/music.json'), fetch(ROOT + 'content/notes.txt').then(r => r.ok ? r.text() : '')]);
export { glyphs, bounds, site, notesText };
export const tracks = music.tracks;

export const INK = {
  red: ['#ff4a2e', '#141413'], yellow: ['#ffcb05', '#141413'],
  blue: ['#1b4fe0', '#ffffff'], green: ['#12b886', '#141413'] };
export const INKS = Object.keys(INK);

// Town centres, never the spot a photo was taken. `z` is how close the map flies in.
const PLACE = {
  'lake-como': ['Lake Como, Italy', 9.24, 45.99, 10.2],
  'chamonix': ['Chamonix, France', 6.87, 45.925, 10.9],
  'bergen': ['Bergen, Norway', 5.32, 60.392, 11.2],
  'banff': ['Banff, Alberta', -116.0, 51.35, 9.8],
  'copenhagen-christmas': ['Copenhagen, Denmark', 12.58, 55.682, 12],
  'stockholm': ['Stockholm, Sweden', 18.07, 59.325, 11.8],
  'costa-rica': ['Costa Rica', -84.1, 9.95, 9.4],
  'porsche-tour': ['Porsche Tour', -79.38, 43.66, 11] };
export const places = albums.albums.map(a => {
  const [label, lng, lat, z] = PLACE[a.id];
  return { id: a.id, cover: a.cover, label, short: label.split(',')[0], at: [lng, lat], z, photos: a.photos.map(p => ({
    id: p.id, key: a.id + '/' + p.id, sm: ROOT + p.sm, lg: ROOT + p.lg, r: p.w / p.h, place: a.id, label })) };
});
export const photos = places.flatMap(p => p.photos);
export const placeOf = id => places.find(p => p.id === id);

// plate: lines of type. ink: the two inks it is printed in. at: x, y, width (share of the sheet), turn.
// pieces: image, x, y, width (share of the pile), tilt. m = same on a phone. The first piece leads.
const P = {
  'flightdeck': { plate: ['FLIGHT', 'DECK'], ink: ['blue', 'yellow'], at: [.36, .24, .62, -4], m: [.5, .2, 1.1, -5],
    pieces: [['screen-desktop.png', .30, .30, .27, -5], ['screen-phone.png', .425, .42, .105, 7]], mp: [[.30, .27, .50, -6], [.60, .33, .21, 7]] },
  'beyond-the-seat': { plate: ['BEYOND', 'THE SEAT'], ink: ['red', 'yellow'], at: [.78, .3, .56, 5], m: [.62, .5, 1.2, 4],
    pieces: [['09.webp', .80, .25, .29, 4], ['13.webp', .665, .33, .16, -8]], mp: [[.74, .20, .55, 5], [.86, .37, .30, -8]] },
  'design-different': { plate: ['DESIGN', 'DIFFERENT'], ink: ['green', 'red'], at: [.55, .56, .7, -2], m: [.42, .78, 1.1, -3],
    pieces: [['12.webp', .56, .66, .27, -3], ['04.webp', .565, .50, .23, 4], ['08.webp', .915, .57, .12, 9]], mp: [[.36, .60, .56, -4], [.30, .47, .46, 5], [.87, .55, .24, 8]] },
  'safe-space': { plate: ['SAFE', 'SPACE'], ink: ['blue', 'red'], at: [.82, .74, .42, 90], m: [.85, .3, .8, 90],
    pieces: [['12.webp', .77, .73, .27, -4], ['03.webp', .885, .82, .085, 11]], mp: [[.70, .66, .54, -5], [.13, .40, .17, 10]] },
  'eastwood-lions': { plate: ['LIONS'], ink: ['red', 'blue'], at: [.4, .82, .55, 3], m: [.3, .56, 1, -90],
    pieces: [['01.webp', .40, .76, .20, 6], ['02.webp', .275, .64, .14, -7]], mp: [[.27, .75, .38, 7], [.55, .85, .28, -6]] },
  'shoe-box': { plate: ['SHOE', 'BOX'], ink: ['green', 'yellow'], at: [.13, .56, .4, -90], m: [.72, .92, .7, 6],
    pieces: [['02.webp', .67, .885, .20, 3], ['01.webp', .47, .13, .115, -9]], mp: [[.78, .81, .42, 4], [.52, .13, .22, -9]] },
  'thockwheel': { plate: ['THOCK', 'WHEEL'], ink: ['yellow', 'red'], at: [.62, .1, .5, 180], m: [.4, .05, .9, 180],
    pieces: [[null, .605, .16, .11, 8]], mp: [[.16, .16, .25, 9]] },
  'iphone-air-flow': { plate: ['AIR', 'FLOW'], ink: ['green', 'blue'], at: [.95, .5, .36, -86], m: [.1, .4, .7, -90],
    pieces: [[null, .925, .36, .10, -6]], mp: [[.90, .72, .23, -10]] },
  'lumeto': { plate: ['LUMETO'], ink: ['blue', 'green'], at: [.68, .95, .66, -1], m: [.5, .68, 1.1, 2],
    pieces: [[null, .545, .885, .125, -8]], mp: [[.56, .70, .27, -7]] } };

const src = (id, f) => 'projects/' + (id === 'eastwood-lions' ? 'logo' : id) + '/' + f;
const size = k => sizes[k] || [1, 1, 0];
export const work = Object.entries(P).map(([id, v], n) => {
  const c = projects.projects.find(p => p.id === id);
  const real = c.images.filter(i => !i.endsWith('.svg')); // the svgs are diagrams, not pictures of the work
  return { ...v, id, n, title: c.title, year: c.year, kind: c.kind, role: c.role, tools: c.tools, summary: c.summary, sections: c.sections, links: c.links || [],
    pic: v.pieces.map((p, i) => ({ d: p, m: v.mp[i], img: p[0] && { src: ROOT + 'media/' + src(id, p[0]), w: size(src(id, p[0]))[0], h: size(src(id, p[0]))[1], cut: size(src(id, p[0]))[2] } })),
    images: real.map(k => ({ sm: ROOT + 'media/' + k, lg: ROOT + 'media/' + k, r: size(k)[0] / size(k)[1], w: size(k)[0], cut: size(k)[2], label: c.title })) };
});
export const projectOf = id => work.find(p => p.id === id);
