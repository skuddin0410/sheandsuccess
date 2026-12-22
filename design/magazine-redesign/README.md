# She & Success Magazine: new website design

The new design for sheandsuccess.ca, made in Claude Design and copied here on December 22, 2026.
It is a design reference only. The website in `apps/web` still has the previous WordPress (SmartMag) look
and does not use anything in this folder.

| File | What it is |
| --- | --- |
| `index.html` | The whole design: every page, with its wording, layout and styles |
| `support.js` | Script the design needs to run (loads React from unpkg.com) |
| `assets/` | Logos and magazine covers |
| `data/` | 485 articles used in the design (list in `posts-index.json`, text in `posts-0` to `posts-9`) |

## View it

Opening `index.html` by double-clicking will not load the articles. From this folder run
`python3 -m http.server 8080`, then open http://localhost:8080. An internet connection is needed.

## When building it into `apps/web`

- Take articles from the CMS, not from `data/`: the WordPress import has 517 articles, this copy has 485.
- Article pictures link to `sheandsuccess.ca/wp-content/...`; use the CMS copies instead, because these
  links stop working once WordPress is switched off.
- The forms in the design are for show. Connect them to the existing `/api/forms` routes.
- The design still links to Issuu; the live website code now uses read.canadiansme.ca.
