# Map data

These build the files in `v2/map`. They are working scripts from the prototype, not a polished tool.

Run them from a scratch folder holding `geo/`, `tiles/`, `tone/` and `out/`, with `duckdb`, its `httpfs` and `spatial` extension packages, `shapely`, `numpy` and `pillow` installed.

1. `pull.py <place>`: water, roads and towns from Overture Maps (largely OpenStreetMap)
2. `tone.py`: shaded relief from Mapzen terrain tiles
3. `build.py world`: simplifies and clips everything. Needs `world-atlas` from npm and `geo/lakes.json` (Natural Earth 50m lakes)
4. `orient.py`: fixes polygon winding and writes `v2/map`

To add a place, add its town centre to `P` in the first three scripts and to `PLACE` in `v2/js/data.js`. Use the town centre, not where a photo was taken.
