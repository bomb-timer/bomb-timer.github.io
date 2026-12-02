# Bomb Timer

A free online bomb timer: **https://bomb-timer.github.io/**

- Presets from 10 seconds to 10 minutes, custom times from 5 seconds to 60 minutes, and pages for 16 fixed lengths
- Hidden fuse mode: a random secret time for pass-the-bomb and hot potato games
- 8 cartoon bombs with reacting faces and 10 animated backgrounds, all free
- Burning fuse, ticking that speeds up, explosion with particles and sound
- Sound loud, soft or off; motion and lite settings; full screen; keyboard shortcuts (Space, R, F)
- Share links that carry the time, for example `?t=120`; works offline and can be installed as an app

Made by [Pass and Play Games](https://passandplaygames.com/).

## How the site is built

- `src/pages.json`: the copy for every page (title, description, H1, sections, FAQs)
- `src/app.css`: the styles, inlined into each page at build time
- `assets/art.js`: the characters and backgrounds; `assets/app.js`: the timer engine
- `src/build.py`: builds every page, plus `sitemap.xml`, `robots.txt`, `llms.txt`, `sw.js`, `404.html` and the manifest, and checks title and description lengths and duplicates

Run `python -I src/build.py` after any change, then commit. A page's sitemap date changes only when its HTML changes.

Keyword plan: [docs/seo-keywords.md](docs/seo-keywords.md)

Found a bug? Please open an issue.
