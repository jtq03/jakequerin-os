# Jake Querin

Jake's portfolio: photography on one side, design work on the other. Plain HTML, CSS and JavaScript modules with no build step. Live at https://jtq03.github.io/jakequerin-os/

```sh
npm run dev     # http://localhost:4173
npm run check   # runs before every deploy too
```

Pushing to `main` checks and publishes the site.

## Changing things

| File | What it holds |
| --- | --- |
| `content/notes.txt` | Everything personal, under one `[heading]` per place or project. See `content/VOICE.md` |
| `content/places.json` | Places: which albums they hold, their cover, where the pin goes, and which spare edits are hidden |
| `content/photos.json` | Every photo and its size, in the order taken. Written by `npm run photos` |
| `content/projects.json` | Design projects |
| `content/music.json` | The record player's songs. Covers are in `media/covers` |
| `content/site.json` | Links and email |
| `js/data.js` | How each project is laid out on the pile |

Add `?draft` to the address to see placeholders for anything unwritten. The notebook at `#write` edits the notes in the browser and copies them out.

## Photos

They come from [jtq03/Portfolio-Photos](https://github.com/jtq03/Portfolio-Photos) and are copied as they are, never resized or renamed. `photos/` is the full view, `thumbs/` is for grids. To bring in new ones, clone that repo beside this one and run `npm run photos`, then add any new album to a place in `content/places.json`.

Photos are grouped by location, not by album. Pins sit on town centres, never where a photo was taken. Capture times stay out of this repo.

## Maps

`map/` is real map data built by `scripts/map`. A new pinned place needs an `area` there, plus a `map/tile-<place>.webp`, the small map in the slideshow.

## Credits

Map data © OpenStreetMap contributors and Overture Maps Foundation, Natural Earth, Mapzen terrain tiles. MapLibre GL JS (BSD). Fonts: Dela Gothic One, Familjen Grotesk (SIL OFL) and Rock Salt (Apache 2.0). Handwriting is traced by `scripts/hand/trace.py`. Music plays through YouTube.
