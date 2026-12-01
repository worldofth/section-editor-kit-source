## What was implemented

Replaced the docs-site home stub (`docs-site/src/content/docs/index.mdx`, previously a
placeholder reading "Real content is authored in later docs-site tasks") with a real
docs-home orientation page. The page uses Starlight's `template: splash` layout with a
`hero:` block (name + one-line tagline + two install/first-section CTA actions), followed
by two `<CardGrid>` sections built from `<LinkCard>`: a "Find your track" section giving
the dev/editor fork prominence immediately below the hero, and "The seven-part spine"
section listing all seven sidebar parts in reading order with one-line descriptions.

Design decisions:

- Kept the register orienting rather than persuasive — no pricing, no feature-benefit
  copy, no urgency language. The tagline states what SEK *is* ("a config-driven section
  editor for WordPress") rather than why to buy it.
- Put the dev/editor fork ("Find your track") ahead of the full seven-part spine in
  document order, per the task's instruction to give the fork prominence — a reader who
  already knows their role self-selects in the first screenful; the full spine below it
  serves readers who want the complete map or are just starting at Getting Started.
- The fork's two `LinkCard`s intentionally point at the same routes as spine items 3 and
  4 (`defining-sections/config-and-yaml`, `editing/composing-pages`). This is deliberate
  duplication, not an error — the fork is a shortcut into the spine, not a separate
  section of content.
- No hero `image` — no landing-page artwork exists in the repo and the task didn't ask
  for one; the schema allows omitting it (`image` is optional per `HeroSchema`).
- Kept premium entirely out of the copy. The instruction was "if you mention tiering at
  all, it is a label" — the page doesn't mention Global Sections / Mass Migration by name
  at all, since the spine descriptions are part-level (Core Concepts, Schema Evolution)
  and the Premium badging already lives at the sidebar-item level for those specific
  pages. Nothing on this page needed a Premium badge.

## Verified Starlight API facts (read from installed source, not memory)

- **Frontmatter `template`**: `docs-site/node_modules/@astrojs/starlight/dist/schema.js`
  line 36 — `template: z.enum(["doc", "splash"]).default("doc")`. Used `template: splash`.
- **`hero:` shape**: `docs-site/node_modules/@astrojs/starlight/dist/schemas/hero.d.ts`.
  `title` (optional, defaults to page title), `tagline` (optional string), `image`
  (optional, omitted here), `actions` (array of `{ text, link, variant?, icon?, attrs? }`,
  `variant` defaults but enum is `primary | secondary | minimal`). Used `text`, `link`,
  `variant`, and `icon` (from the large verified icon enum — `rocket` and `right-arrow`
  are both present in the enum at lines ~73 and ~42 of `hero.d.ts`).
- **Hero rendering**: `docs-site/node_modules/@astrojs/starlight/dist/components/Hero.astro`
  confirms `actions` render via `LinkButton` with `href`/`variant`/`icon` props matching
  the schema — no drift between the schema and the render component.
- **`CardGrid` props**: `docs-site/node_modules/@astrojs/starlight/dist/user-components/CardGrid.astro`
  — single optional `stagger?: boolean` prop; children go in the default slot. Did not use
  `stagger` (not needed for a landing page with even item counts).
- **`LinkCard` props**: `docs-site/node_modules/@astrojs/starlight/dist/user-components/LinkCard.astro`
  — `title: string` (required), `description?: string`, plus any `<a>` attribute via
  `HTMLAttributes<'a'>` (used `href`). Confirmed by reading the component, not from
  memory — the props I used (`title`, `description`, `href`) are exactly this shape.
- **`Card` component**: read for completeness (`.../user-components/Card.astro`,
  `title` + optional `icon` + slot body) but not used — `LinkCard` was the right primitive
  since every grid item is itself a navigation link, not just a labelled callout.

## Routes linked (all confirmed to resolve — verified against `dist/` after build)

Read `docs-site/astro.config.mjs` for the authoritative slug list, then confirmed via a
post-build `dist/` file-existence check (see Build/verification below) — every route
below has a corresponding `dist/<route>/index.html`:

| Link text | Route | Section |
|---|---|---|
| Install SEK (hero primary action) | `/getting-started/install/` | Hero |
| Build your first section (hero secondary action) | `/getting-started/your-first-section/` | Hero |
| For developers → Defining Sections | `/defining-sections/config-and-yaml/` | Find your track |
| For content editors → Editing | `/editing/composing-pages/` | Find your track |
| 1. Getting Started | `/getting-started/install/` | Seven-part spine |
| 2. Core Concepts | `/core-concepts/sections-and-fields/` | Seven-part spine |
| 3. Defining Sections — for developers | `/defining-sections/config-and-yaml/` | Seven-part spine |
| 4. Editing — for content editors | `/editing/composing-pages/` | Seven-part spine |
| 5. Schema Evolution | `/schema-evolution/changing-config-safely/` | Seven-part spine |
| 6. Reference | `/reference/configuration/` | Seven-part spine |
| 7. Changelog | `/changelog/` | Seven-part spine |

8 distinct routes total (some repeated between the hero/fork and the spine by design).
Every route's page `title` was read from its own frontmatter before use (e.g.
`getting-started/install.mdx` → `title: "Install"`, `reference/configuration.mdx` →
`title: "Configuration reference"`) to keep the home page's card copy accurate to what
the destination page actually says.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/index.mdx` — full
  rewrite from the placeholder stub to the splash-template landing page described above.
  No other files touched (sidebar config, other pages, and CSS were left untouched per
  the task's boundary).

## Build / verification

Ran `cd docs-site && npm run build` (node_modules already present, no install needed).
Build exited 0, produced 33 pages including `/index.html`. Verified specifically:

- `rg -o 'href="/[a-z0-9/-]+/"' dist/index.html | sort -u` → the 8 distinct routes listed
  above, exactly.
- For each of the 8 routes, confirmed `dist/<route>/index.html` exists on disk (all 8
  `OK`).
- Read the rendered `dist/index.html` directly: hero markup (`<div class="hero">`, `<h1>`
  title, tagline, two `<a class="sl-link-button">` actions with the correct hrefs and
  inlined SVG icons) and both `<div class="card-grid">` blocks (fork + spine, 2 + 7
  `<div class="sl-link-card">` entries respectively) render as expected — no malformed
  component props, no broken hero block.
- Live visual check via `agent-browser` against `astro preview` (port 4322, started and
  stopped from a clean state): screenshotted the hero (`Install SEK` primary button +
  `Build your first section` secondary button, both rendered with the SEK brand skin —
  Bitter heading font, Manrope body, brand green/cream palette already flowing through
  from `docs-site/src/styles/skin.css`, which this task did not touch) and, after
  scrolling, the "Find your track" fork cards and the seven-part spine grid. All content
  matched the built HTML; no visual breakage. Screenshots taken to
  `/tmp/claude-1000/-data-projects-wp-component-editor/9bf6c4af-2e66-4f2e-8257-43d7dc82cdbc/scratchpad/home-1.png`
  and `home-2.png` (scratchpad, not committed). Preview server confirmed stopped by
  probing port 4322 (`curl` → connection refused) after `kill`, not by a `pgrep` match on
  the launch command, per the `browser-testing-agent` port-probe lesson in the project's
  memory.

## Sweep Table

Not applicable — `fix-all-errors` was not prescribed and this is a single-file content
task with no bundled findings.

## Deviations

1. **Spec out-of-scope-vs-phase-9.5 tension** (pre-approved per the task prompt).
   `pre_approved: true`, `budget_counted: false`. The docs-site spec's v1 "Out of scope"
   list explicitly named "a dedicated docs landing/marketing page (the website routes
   readers here)" as excluded. This task (`ds-9.5-7`) deliberately supersedes that line
   for a lightweight **docs-home orientation page** — not the marketing/conversion
   landing page the v1 out-of-scope line was written to exclude. The page built here
   carries no pricing, no persuasion copy, no conversion mechanics; it is purely a
   "what's here, where do I start" orientation surface for a reader who already wants
   SEK, which is a materially narrower thing than "a docs landing/marketing page." The
   supersession is scoped to exactly this narrow orientation surface and should not be
   read as reopening the broader marketing-landing exclusion.

No other deviations — the task's Step 1/2/3 sequence, the "edit only index.mdx" boundary,
and the no-sub-agent / no-git-commit constraints were all followed as written.

## Coordination notes

None. This task touches only `index.mdx`, which no sibling task in Phase 9.5 owns or
depends on.

## Lessons applied

- `verify-framework-specifics-against-installed-source` — read `Hero.astro`, `hero.d.ts`,
  `schema.js`, `CardGrid.astro`, `Card.astro`, and `LinkCard.astro` directly from
  `docs-site/node_modules/@astrojs/starlight/dist/` before authoring any frontmatter or
  component usage, rather than assuming the shape from general Starlight familiarity.
  This caught the exact `actions` array shape (`text`/`link`/`variant`/`icon`, not e.g.
  `label`/`href`) and confirmed `LinkCard`'s `href` (not `link` or `url`) prop name.
- `test-failures-never-out-of-scope` — the build was run to completion and confirmed
  green (exit 0) rather than treated as advisory; no failures occurred, so no fix was
  needed, but the discipline of actually running and checking the exit code (twice, to
  confirm reproducibility) was applied rather than assuming a clean build from the first
  pass's tail output alone.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` — used `agent-browser`
  directly (not Playwright) for the live visual sanity check against the built preview
  server, consistent with this spec's established pattern for docs-site visual
  verification.
- `spec-assumption-verification` — did not assume the seven-part spine's routes or
  labels from the task prompt's prose; re-read `astro.config.mjs`'s live sidebar array as
  the authoritative source, and re-read each destination page's own frontmatter `title`
  before writing card copy that references it.
