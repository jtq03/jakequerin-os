# Portfolio prototype

Plain HTML, CSS and modules, no build step. Run `npm run dev` in the repo root and open `/v2/`. The current site is untouched.

- `js/data.js`: where each project sits in the pile, its two inks and its plate type; place names and map positions
- `js/press.js`: the overprinted ink layer (WebGL)
- `js/work.js`, `js/project.js`: the pile and project pages
- `js/show.js`, `js/wall.js`, `js/atlas.js`, `js/box.js`: slideshow, gallery, map, single photo
- `js/hand.js`: draws place names stroke by stroke. The pen paths in `data/hand.json` come from `scripts/hand/trace.py`, which can trace any handwriting font
- `map/tile-*.webp`: the small map shown in the slideshow, one per place, cropped from the map at country scale
- `map/`: real map data, built by `scripts/map`

Text and photos come from `/content` and `/media`.

Credits: map data © OpenStreetMap contributors and Overture Maps Foundation, Natural Earth, Mapzen terrain tiles. MapLibre GL JS (BSD). Fonts: Dela Gothic One, Familjen Grotesk (SIL OFL) and Rock Salt (Apache 2.0).
