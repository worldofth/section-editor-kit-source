# Generator — ds-9.5-7: Home landing page

You are a generator replacing the docs-site home stub with a real landing page. The
current `docs-site/src/content/docs/index.mdx` is a placeholder ("Real content is
authored in later docs-site tasks"). Author a docs-home landing page: a hero with an
install call-to-action, the seven-part spine, and the dev/editor fork entry points.

Working directory: `/data/projects/wp-component-editor/`.

## What this page is (and is not)

This is the docs site's **home / orientation page** — it welcomes a reader who already
wants to use SEK and routes them into the seven-part spine. It is NOT a marketing page:
persuasion, pricing, and conversion live on the product website, which routes readers
here. Keep the register docs-deep and orienting (what's here, where to start), not
salesy. The spec's v1 "Out of scope" list names "a dedicated docs landing/marketing
page (the website routes readers in)"; this phase-9.5 task deliberately supersedes that
for a lightweight docs-home orientation page — note the tension as a finding in your
handoff, and keep the page an orientation surface (not a marketing landing) so the
supersession stays narrow.

## Step 1 — Read the ground truth (runtime-read list)

No static context is staged. Read live:

- `docs-site/src/content/docs/index.mdx` — the stub you are replacing (note its
  frontmatter `title` / `description`).
- `docs-site/astro.config.mjs` — the authoritative sidebar spine and every page `slug`.
  The seven parts and their routes come from here, not from memory. The spine is:
  Getting Started, Core Concepts, Defining Sections · For developers, Editing · For
  content editors, Schema Evolution, Reference, Changelog. The dev/editor fork is the
  two "· For developers" / "· For content editors" groups.
- The installed Starlight component source for the landing-page primitives you use —
  `docs-site/node_modules/@astrojs/starlight/` (the splash template, and the
  `Card` / `CardGrid` / `LinkCard` user-components exported from
  `@astrojs/starlight/components`). Apply `verify-framework-specifics-against-installed-
  source`: confirm the frontmatter `template: splash` + `hero` shape and the component
  props (e.g. `<LinkCard title href>`, `<CardGrid>`) against the installed source, not
  from memory — the hero `actions` shape and the Card props must match the installed
  version.
- One or two destination pages (e.g. `getting-started/install.mdx`) to confirm titles
  and that the routes you link resolve.

## Step 2 — Author the landing page

Rewrite `index.mdx` as a Starlight splash/landing page containing:

- **A hero** — the SEK name, a one-line tagline describing what SEK is (a config-driven
  section editor for WordPress), and an **install CTA action** linking to
  `/getting-started/install/` (plus optionally a secondary action to the first-section
  walkthrough). Use the frontmatter `hero:` block with `actions:` per the verified
  Starlight splash shape.
- **The seven-part spine** — a card grid (or link-card list) with one entry per part,
  each linking to that part's landing/first page and a one-line description of what the
  part covers. Use the real slugs from `astro.config.mjs`.
- **The dev/editor fork entry points** — make the two audience tracks visually distinct
  and clearly labelled ("For developers → Defining Sections" and "For content editors →
  Editing") so a reader self-selects. These are the fork the whole IA is built around;
  give them prominence.

Every link MUST resolve to a real page route present in the sidebar config. Do not
invent routes. Keep premium mentions product-tier-label-only (the Global Sections /
Mass Migration parts are badged Premium in the sidebar; if you mention tiering at all,
it is a label, never build/flag mechanics).

## Step 3 — docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if `node_modules` is absent.) The build
must be green — a bad component prop, a malformed hero block, or a broken link fails
here. Per `test-failures-never-out-of-scope`, fix any breakage; never hand a red build
forward. After the build, confirm (via the build output or a grep of `dist/`) that the
home route emitted and the links point at real routes.

## Boundaries

- Edit ONLY `index.mdx`. Do not restructure the sidebar or other pages.
- A docs-home orientation page, not marketing copy.
- Do NOT spawn sub-agents. Do NOT run `git add`/`git commit`.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`, including the verified Starlight
splash/Card API facts and the list of routes you linked (each confirmed to resolve).
Record the spec-out-of-scope-vs-phase-9.5 tension as a deviation (`pre_approved: true`,
`budget_counted: false` — the phase-9.5 task supersedes the v1 out-of-scope line for a
lightweight docs-home). After the work, write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
