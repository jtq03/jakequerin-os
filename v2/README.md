# Portfolio prototype

Plain HTML, CSS and modules, no build step. Run `npm run dev` in the repo root and open `/v2/`. The current site is untouched.

- `js/data.js`: where each project sits in the pile, its two inks and its plate type; place names and map positions
- `js/press.js`: the overprinted ink layer (WebGL)
- `js/work.js`, `js/project.js`: the pile and project pages
- `js/show.js`, `js/wall.js`, `js/atlas.js`, `js/box.js`: slideshow, gallery, map, single photo
- `js/tour.js`: "Take me somewhere". `js/about.js`, `js/write.js`: about page and notebook
- `js/notes.js`: reads `content/notes.txt`, the one file all personal writing lives in
- `js/hand.js`: draws place names stroke by stroke. The pen paths in `data/hand.json` come from `scripts/hand/trace.py`, which can trace any handwriting font
- `map/tile-*.webp`: the small map shown in the slideshow, one per place, cropped from the map at country scale
- `map/`: real map data, built by `scripts/map`

Text and photos come from `/content` and `/media`.

Credits: map data © OpenStreetMap contributors and Overture Maps Foundation, Natural Earth, Mapzen terrain tiles. MapLibre GL JS (BSD). Fonts: Dela Gothic One, Familjen Grotesk (SIL OFL) and Rock Salt (Apache 2.0).

## Writing

Open `#write` (linked from About while drafting), type beside each photo, place or project, then copy the result over `content/notes.txt`. Drafts are kept in that browser only until then.

`data-draft` on `<html>` in `index.html` shows placeholders for anything unwritten, plus the notebook link. Remove it before going live and unwritten notes disappear. For a portrait, add `"portrait": "path/to/image"` to `content/site.json`.
