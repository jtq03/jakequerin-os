# Jake OS

Jake Querin’s portfolio as two focused operating systems. Plain HTML, CSS and JavaScript, published to GitHub Pages.

- **Shutter OS 9** is a photo studio: Photo Library, album contact sheets, Loupe, saved picks, Light Table comparison, Photo Atlas, Slideshow, Camera Bag, Field Notes and Brightroom’s develop playground.
- **Build 95** is the project workspace: searchable case files, project collections, Design Files / Photoshoppe, Slice Studio, Skills / Wee Menu, JPaint and jqTerm.
- **Jamp** is shared. The official YouTube player stays mounted while you minimize, focus another app, or switch OS. It moves to a corner widget; closing it stops playback. The queue lives in `content/music.json`.

The windows support dragging, corner resizing, keyboard resizing, maximize / restore, minimize and close. Double-click a title bar to maximize. Use the shelf or taskbar to restore a minimized app. Shutter’s menus open actual tools and manage windows. On small screens, apps use the available workspace with touch-sized controls.

## Run and check

```sh
npm run dev
npm run check
```

The site needs a local server because it loads JSON. The image-processing dependencies are needed only when processing new source images, not for running or deploying the existing site. `npm run check` validates project and photo references, JavaScript syntax, entry-point assets and the music queue. The same checks run before GitHub Pages deploys.

## Content and implementation

| File | Purpose |
| --- | --- |
| `content/site.json` | Identity, links, contact preferences and skills |
| `content/projects.json` | Case file text, role, context, outcomes, collections and imagery |
| `content/albums.json` | Published albums and photo references |
| `content/albums.meta.json` | Album processing metadata |
| `content/music.json` | Jamp queue: title, artist, 11-character official YouTube video ID |
| `js/core.js` | Window manager, OS shell, menus and switching |
| `js/apps-studio.js` | Photo Studio tools and desktop shortcuts |
| `js/apps-portfolio.js` | Searchable project browser, case files, contact and image viewer |
| `js/apps-system.js` | Persistent YouTube playback and remaining system tools |
| `css/studio.css` | Workspace layouts, device framing and responsive refinements |

Project descriptions distinguish independent concepts, team work, professional role overviews and physical prototypes. Prototype diagrams are explicitly labelled; they do not stand in for photos of a finished product. Flightdeck visuals are captures from the real working app, presented in CSS device frames. They are portfolio imagery, not current weather information.

## Privacy and local preferences

The public album JSON omits capture dates and uses regional, rounded map pins. Keep those protections when importing new photos. The image processors should be reviewed before regenerating published metadata. Photo picks and click-sound/wallpaper preferences are stored only in the visitor’s browser. No visitor photo selections are uploaded.

The contact email is still marked as a placeholder. The contact app uses Jake’s existing social links until a real address is configured.

## Deep links

- `?boot=shutter` / `?boot=b95` — open a workspace
- `?album=lake-como` — open an album contact sheet
- `?project=flightdeck` — open a project case file

## Publishing

The repository is `jtq03/jakequerin-os`. Pushing to `main` runs `.github/workflows/pages.yml`, checks the source, and deploys to `https://jtq03.github.io/jakequerin-os/`. GitHub Pages uses **GitHub Actions** as its source.

YouTube playback uses the official IFrame Player API. It starts only after a visitor chooses a track. Region restrictions, embed restrictions, browser autoplay settings or content blockers may require the provided **YouTube ↗** link. Queue entries were matched to the artist’s official channel; `Capo (feat. Sampha)` is the Mustafa track matching Jake’s “Cap” request. `Imaan` is an additional selection.
