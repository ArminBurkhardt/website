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
fact grid at four viewport widths, the hero field, metadata routes, and an axe accessibility
audit.

## Editing content

All copy lives in `src/content`. Nothing needs touching in components.

### Projects

`src/content/projects.ts` holds one entry per project. To add or change one, edit that file:

```ts
{
  id: 'my-project',
  year: '2026',
  domain: 'ml',              // quant | ml | law - shown in the row readout
  status: 'wip',             // live | wip
  links: { repo: null, site: null },
  de: { title, tagline, body, stack: ['…'], pendingNote: '…' },
  en: { title, tagline, body, stack: ['…'], pendingNote: '…' },
}
```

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
| `--fg-faint`   | `#69636f` | `#958fa2` | Mono labels                                          |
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

### Hero field

Behind the hero lies an out-of-focus colour field (`src/components/ColorField/`): five large
forms in eosin, rose and hematoxylin violet. It is CSS only. Each form is a radial gradient
with a gaussian-like falloff, so nothing is blurred at runtime, and only its `transform` is
animated. The forms follow the theme through the `--stain-*` tokens in `globals.css`: they
multiply onto the paper and screen onto the darkroom ground.

A mask keeps the field off the left edge, where the mono labels sit, holds it back under the
header and lets it run out into the page before the hero ends. On a phone, where the text runs
the full width, the colour stays above the text. A fine grain in the text ink dithers the
gradients, which would band otherwise. axe cannot judge text over gradients, so
`e2e/field.spec.ts` measures the contrast of the hero text against the rendered field in both
themes.

The forms drift on cycles of 46 to 70 seconds. Nothing is linked to scrolling. The drift pauses
while the hero is off screen or the tab is hidden (`data-state` on the field says which), and
under `prefers-reduced-motion` the field is still.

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
