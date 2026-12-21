# arminburkhardt.com

Personal portfolio for [arminburkhardt.com](https://arminburkhardt.com). Bilingual
(German at `/`, English at `/en`), fully statically prerendered, deployed on GitHub Pages.

## Local development

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

## Checks

```bash
npm run check
```

That runs `typecheck`, the unit tests, and a production build. The end-to-end suite runs
separately and builds the site itself:

```bash
npm run e2e
```

The e2e suite covers both locales, both themes, the project accordion, the skills section, the
fact grid at four viewport widths, the organisation links and logos, the colour field,
metadata routes, and an axe accessibility audit.

## Editing content

All copy lives in `src/content`. Nothing needs touching in components.

### Projects

`src/content/projects.ts` holds one entry per project. To add or change one, edit that file:

```ts
{
  id: 'my-project',
  year: '2026',
  domain: 'ml',              // quant | ml | law - shown in the row readout
  status: 'wip',             // live | wip | prototype
  links: { repo: null, site: null },
  de: { title, tagline, body, stack: ['…'], pendingNote: '…' },
  en: { title, tagline, body, stack: ['…'], pendingNote: '…' },
}
```

The `prototype` status marks a finished prototype that is not running anywhere, such as a hackathon project.

**`links.repo: null` renders a "releasing soon" note instead of a link.** Paste a repository
URL there and it becomes a real link - nothing else changes. The same applies to
`links.site`. Use `pendingNote` to say something specific (e.g. "currently training");
without it, the locale's `defaultPendingNote` is used.

Unit tests enforce that ids are unique, both locales are filled in, stacks match across
locales, links are absolute `https:` URLs, and that a work-in-progress project with no links
carries a pending note.

### CV

`src/content/cv.ts` holds the CV entries - education, experience, engagement and awards.
Each entry names its `group` and carries `de`/`en` copy (`title`, `org`, `period`, optional
`mode`, `detail` and `points`; `points` are the bullets under an entry and need the same
count in both locales). List entries in group order, newest first within a group. The current
grade sits on the education entry as `grade: 1.08` and is formatted per locale (`1,08` /
`1.08`); update it there when it changes.

### Organisation links and logos

An entry may carry `orgUrl`, the official website of the organisation named in `org`; the org
line then becomes a link that opens in a new tab. Give one URL, or `{ de, en }` where the site
has a page per language.

Every entry also names an `icon`, one of the drawn marks in `src/components/OrgIcon.tsx`
(`src/content/icons.ts` lists them). An icon shows what the entry is about, a degree, a prize
or a chip, and is nobody's logo. `logo` puts the organisation's own logo in its place, inside
the same link:

```ts
{
  id: 'abitur',
  icon: 'book',
  orgUrl: 'https://www.mpg-bb.de/',
  logo: 'mpg-boeblingen',   // a key of src/content/logos.ts
  …
}
```

To add a logo, put the file in `public/logos`, list its source in `public/logos/SOURCES.md`
and register it in `src/content/logos.ts` with its pixel size and a `tone`: `colour` (an ink
silhouette that shows its colours on hover and focus), `mono` (a one-colour mark that stays in
the text ink) or `tile` (a mark on its own ground, greyed at rest). `chip: true` lays a paper
ground behind a mark whose dark lines would vanish in the darkroom. Take logos only from the
organisation's own site or press kit, and read its logo policy first: the University of Tübingen
and the Studienstiftung do not allow this use, so their entries are text links. Logos always
render as `<img>`, never as inline SVG.

`ORG_MARKS` in `src/config/site.ts` chooses between the two: `'mixed'` shows a logo where
an entry has one and the icon elsewhere, `'icons'` shows the drawn icons throughout and no
third-party logo anywhere on the site.

The icons share one plate style: a 32 unit grid, a single line weight of 1.65 units (about
1.25px at the 24px they are shown at), cut ends, mitred corners and no fills. They draw in
`currentColor`, so they take the muted ink of the org line and the signal colour while their
link is hovered or focused. To add one, add its id to `ICON_IDS` and its paths to `ICONS`.

A project can name the organisation behind its occasion with
`org: { name, url, logo }`; the logo then appears alone at the foot of the open row, with
`name` as its alt text. It is left out under `ORG_MARKS: 'icons'`.

Unit tests check that every link is `https:`, that a logo never comes without a link, that
each registered file exists, is used and has a SOURCES entry, and that SVGs carry no script or
external reference.

### Skills

`skills.groups` in `src/content/site.ts` is a list of `{ label, items }` per locale. Each group
renders as one row of the skills table; add an item to the array and it appears, add a group and
it gets its own row. The section sits between the CV (`03`) and Contact (`05`).

### Fact grid

`intro.facts` holds exactly five facts (a test enforces the count). They render five across on a
desktop, three over two on a tablet and as label/value rows on a phone.

### Everything else

`src/content/site.ts` holds the `de` and `en` dictionaries: hero, intro, fact grid, skills,
section labels, footer, and accessibility strings. Both locales are typed against one `Dict` shape,
so a missing key fails the build, and a test asserts the two key trees match exactly.

## Configuration

`src/config/site.ts`:

- `DEFAULT_THEME` - `'dark'` or `'light'`. The site loads with this; a blocking inline script
  applies it before first paint, so there is no flash. `prefers-color-scheme` is deliberately
  not consulted - the configured default wins until a visitor uses the toggle, and their
  choice then persists in `localStorage`.
- `THEME_COLOR` - the browser chrome colour per theme; keep it in step with `--bg` in
  `src/app/globals.css`.
- `ORG_MARKS` - `'mixed'` or `'icons'`; see "Organisation links and logos" above.
- `DEFAULT_LOCALE`, `SITE_URL`, and `LINKS` (LinkedIn and GitHub).

## Design notes

The site reads like a page from a medical journal: a paper theme by default and a darkroom theme
behind the toggle, ruled with hairlines instead of boxes and shadows.

### Colour

Tokens live in `src/app/globals.css`. The palette follows an H&E-stained slide; eosin (rose) is
the accent and hematoxylin (indigo) is the signal colour.

| Token          | Paper     | Darkroom  | Used for                                             |
| -------------- | --------- | --------- | ---------------------------------------------------- |
| `--bg`         | `#f5f2ec` | `#121019` | Page                                                 |
| `--fg`         | `#1c1a24` | `#ece7ef` | Text                                                 |
| `--fg-muted`   | `#55505c` | `#aba5b6` | Secondary text                                       |
| `--fg-faint`   | `#625c68` | `#9f99ac` | Mono labels                                          |
| `--eosin`      | `#ad2f57` | `#e77a99` | `--accent`: section marks, progress bar, wip status  |
| `--hematoxylin`| `#3a3888` | `#a3a1ec` | `--signal`: links, row hairlines, focus              |

Components only read `--accent` and `--signal`, so a different stain is a one-line change in
each theme block. The verdigris alternative is `#1b5e63` on paper and `#56a3a6` in the darkroom.
Every text colour clears WCAG AA (4.5:1) against `--bg`; check that again after changing one.
`opengraph-image.tsx`, `icon.svg` and `THEME_COLOR` cannot read CSS variables and carry their
own copies of the hex values.

### Type

Three roles, loaded with `next/font` in `src/app/shell.tsx` and exposed as `--display`,
`--sans` and `--mono`:

- **Display**: Newsreader, with its optical-size axis. It sets the name, headings, titles, the
  hero and intro paragraphs and the grade.
- **Sans**: Instrument Sans for body text.
- **Mono**: Azeret Mono for section marks, labels, dates, status and chips (the `.mono` class).

To swap a face, change the import and the call in `shell.tsx`; nothing else names a family. The
open graph image is the exception; it reads static woff files from `@fontsource` because
`next/og` cannot use `next/font`. Numbers are tabular everywhere.

### Layout motifs

- **Margin column**: `--margin-col` holds the `01` section numbers, CV group labels, project
  numbers and skill labels. Text starts on one shared line to the right of it.
- **Section heads**: a hairline with a registration tick, the mark, the heading and a count set
  like a figure legend (`n = 5`) where the section is a list.
- **Projects**: an index with a fixed readout of domain, year and status per row. A row opens
  into its sheet in the text column.
- **CV**: period, rail, entry. The rail is a ruler with one long tick per entry. It is a ruling
  and not a time scale, as the periods are free text per locale.
- **Hover**: a 2px signal hairline on the left of a row, underlines that move down slightly and
  arrows that move 2px. Nothing bounces or glows.

### Colour field

The page lies on an out-of-focus colour field in eosin, rose and hematoxylin violet
(`src/components/ColorField/`). Every form is a radial gradient with a gaussian-like falloff
(`soft.module.css`), so nothing is blurred at runtime. The forms follow the theme through the
`--stain-*` tokens in `globals.css`: they multiply onto the paper and screen onto the darkroom
ground.

**Hero.** Five large forms drift behind the hero on cycles of 46 to 70 seconds; only their
`transform` is animated. A mask keeps them off the left edge, where the mono labels sit, holds
them back under the header and lets them run out before the hero ends. A fine grain in the text
ink dithers the gradients, which would band otherwise.

In that field lies a small microscopy field: cells of different sizes at different focal depths,
which also read as points in an embedding space. Most lie in the right part of the hero, six on
a desktop; a few far ones lie in the upper left corner. At most one is near focus, and even that
one stays soft: cytoplasm, a membrane that is a gradient and not a line, and a hematoxylin
nucleus. The others are out-of-focus discs and rims that run into the colour forms. Their inks
are the `--cell-*` tokens, and the canvas blends like the forms, so the cells stain the paper
and glow in the darkroom.

A cell close to focus shows what is inside it: a double membrane, vesicles, mitochondria, the folds around the nucleus and a nucleolus. These details fade in with the focus, while cells out of focus stay plain discs.

All cells are one WebGL canvas, only as large as the field, drawn at 30 frames a second below
screen resolution (pixel ratio capped at 1.5, about 1.6 million pixels at most), as nothing in
it is sharp. `geometry.ts` holds the model: the slots, each cell's depth, the drift and the focus.
Each cell drifts a few pixels on its own two-minute course. The focus starts on the smaller,
lower of two cells and every 32 seconds pulls over about 19 seconds to the other one and back;
a cell's blur is its distance from the focal plane.

A stroke of the mouse past a cell drags it along a little, as if the fluid had been stirred
(`drag.ts`): the stroke gives the cell a push, a damped spring brings it back within about two
seconds, the membrane is drawn out slightly along the way and the nucleus trails behind. Only
the movement counts, never the pointer's position. A cell in focus gives up to 14px, the far
ones about half of that or less. It runs in the existing render loop, and touch, pen and reduced
motion are left out.

`placeCells` moves and shrinks each cell until, at its most blurred, farthest adrift and
dragged as far as it gives, it clears the header, the section marker and every text marked
`data-cell-avoid`, so no ink ever lies behind the hero text. On a phone and a tablet the cells
stay above the text; with no room there are none, and without WebGL the hero keeps the forms
alone.

**Page.** `Stains.tsx` carries the same stains down the page. Each section sits in a band with
two to four forms, placed in percent of the band so they keep their place when a row opens.
Their centres lie at or beyond the side edges, so the colour gathers in the margins and stays
faint behind the text column; below the full page width, where the margins go, they are weaker.
They do not move. The page stains carry the hero's grain at 70% of its strength; otherwise, the wide pale gradients would show rings at 8 bits. `main` is the ground they blend against, so it
paints `--bg` itself and neither a band nor its wrapper may become a stacking context.

**Motion and contrast.** Nothing is linked to scrolling. The drift and the cells pause while the
hero is off screen or the tab is hidden (`data-state` on the field says which), and under
`prefers-reduced-motion` both stand still. axe cannot judge text over gradients, so
`e2e/field.spec.ts` measures it: the hero text at three poses of the drift, and every line of
text on the page, the header and the section marker included, a screen at a time, in both themes
and from phone to desktop widths.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds a static export
(`next build` with `output: 'export'`) and publishes it via GitHub Pages. In the repo's
**Settings → Pages**, set the source to "GitHub Actions". The custom domain is configured via
`public/CNAME`; point the domain's DNS at GitHub Pages (an `ALIAS`/`ANAME`/`A` record for the
apex, per [GitHub's docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)),
then set it again under **Settings → Pages → Custom domain** so GitHub provisions HTTPS.

Note: GitHub Pages serves static files only and doesn't support custom response headers, so the
`X-Content-Type-Options` / `Referrer-Policy` / `Permissions-Policy` headers Vercel used to send
are no longer set.
