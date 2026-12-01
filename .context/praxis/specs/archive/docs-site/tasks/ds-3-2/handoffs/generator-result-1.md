# Generator Result — ds-3-2

## What was implemented

Built one worked field-type page, `select`, that resolves and proves the exact
mechanism by which a hand-authored Starlight page includes a ds-3-1
`_generated` MDX fragment beneath its own prose, and documented that mechanism
as a reusable recipe on the page itself.

The spike settled on **component import of the generated `.mdx` file**, not a
content-collection reference. This package's only content collection
(`docs`, defined in `src/content.config.ts`) is scoped by
`@astrojs/starlight/loaders`'s `docsLoader()` to `src/content/docs/**`; the
`_generated/` fragments live under `src/lib/field-reference/_generated/`,
outside that glob, so there is no `getCollection()`/`render()` entry point
that could ever reach them — a content-collection reference was never a live
option for this source layout, not merely the less-preferred one. Verified
against installed source (not memory or WebFetch) that `@astrojs/mdx` is
available for a plain ESM import-and-render of an `.mdx` file anywhere in the
project: `node_modules/@astrojs/starlight/dist/index.js` shows Starlight
importing `@astrojs/mdx` and, inside its `astro:config:setup` hook, pushing
`mdx({ optimize: true })` into the integration list whenever
`@astrojs/mdx` is not already present (line ~56:
`if (!allIntegrations.find(({ name }) => name === "@astrojs/mdx")) integrations.push(mdx({ optimize: true }));`).
`docs-site/astro.config.mjs` and `docs-site/package.json` never declare
`@astrojs/mdx` directly — it arrives transitively via Starlight, confirmed
present in `node_modules/@astrojs/mdx` (v8.0.1) and in Starlight's own
`package.json` dependency (`^8.0.0`). This is the same mechanism ds-2-2 already
proved for `.astro` component imports (`Premium.astro` / `PremiumAside.astro`,
both documented with the identical relative-import usage-comment idiom) — the
include recipe generalizes "import a helper component into an MDX page" from
`.astro` files to `.mdx` files without any new integration or config.

The worked page imports the generated `select` fragment as a component:

```mdx
import SelectOptions from '../../../../lib/field-reference/_generated/select.mdx';
...
<SelectOptions />
```

and renders it directly beneath hand-authored intro prose explaining what the
`select` field type is and when a section author would reach for it (dropdown
vs. searchable combobox vs. transfer control; single vs. multi-select). A
full include-recipe section follows on the same page (see "Slug/sidebar
decision" below for why it lives here rather than in a separate doc), written
as regular Markdown prose with a fenced `mdx` code sample rather than as an
inline JSX comment — see Deviations for why a comment-block version was
rejected.

## Slug/sidebar decision

Chose **option (b)**: an unlinked standalone page at
`docs-site/src/content/docs/reference/field-types/select.mdx`, matching the
plan's named path. It is intentionally **not** wired into
`astro.config.mjs`'s sidebar — mirroring ds-2-2's `premium-badge-demo.mdx`
precedent (an unlinked, build-exercising reference page whose fate is
deferred to a later phase). Rationale for (b) over (a):

- (a) would have meant editing `defining-sections/field-types.mdx`, the stub
  ds-6-1 fully owns for authoring. Even "kept minimal," landing content there
  creates a merge/overlap surface ds-6-1 has to reconcile line-by-line rather
  than simply reading a recipe and applying it fresh.
- (b) keeps the diff single-purpose (net-new file only, zero edits to any
  existing stub or config) and gives ds-6-1/ds-8-1 a live, buildable
  reference they can open, copy from, and then either promote into the real
  sidebar-linked page or delete once the pattern is in active use — the exact
  disposition ds-2-2's demo page already established as an accepted pattern
  in this spec.
- The page includes an in-content `:::note[Mechanism proof — unlinked page]`
  callout (Starlight's built-in aside syntax) stating explicitly that it is
  unlinked and that its fate (keep / move under
  `defining-sections/field-types` / fold into
  `reference/field-types-catalogue`) is deferred to ds-6-1, ds-8-1, and the
  ds-9-1 consistency sweep — so a reader who lands on the route via search or
  direct link is not confused about its status.

No sidebar leaf was added; `astro.config.mjs` was not touched.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/reference/field-types/select.mdx` — new. The worked page: frontmatter (`title`/`description`), an unlinked-page note, hand-authored intro prose about the `select` field type, the `<SelectOptions />` component import + render (the included, not copied, generated options table), and a full "Include recipe" prose section covering import-path convention, the component-import-vs-content-collection rationale, render shape, the `.mdx`-extension rationale, and tiering guidance for premium types.

No other files were created or modified. `docs-site/astro.config.mjs`,
`docs-site/package.json`, `docs-site/package-lock.json`, the ds-3-1 generator
(`src/lib/field-reference/generate.mjs`, `integration.mjs`), the
`_generated/*.mdx` fragments, and every other existing content page are
byte-unchanged — confirmed via `git status --porcelain` (repo root, docs-site
scope): the only reported path is the new
`docs-site/src/content/docs/reference/field-types/` directory, nothing under
`docs-site/node_modules/` or `docs-site/dist/` (both gitignored, unlisted).

## Deviations

1. **Include-mechanism resolution — component import, not content-collection
   reference.** This is the spike's central outcome, described above under
   "What was implemented." Recorded here explicitly per the prompt's
   Deviations instruction: the plan's own uncertainty ("component import of
   generated MDX vs. content-collection reference") is resolved in favor of
   component import, and for a structural reason (the fragments live outside
   the `docs` collection's glob) rather than a mere preference — a
   content-collection reference was architecturally unavailable, not just
   less convenient.

2. **Slug/sidebar decision — option (b), unlinked standalone page.** Recorded
   above under "Slug/sidebar decision." Matches the plan's named path
   (`reference/field-types/select.mdx`) exactly; the deviation from the plan
   is only that it is deliberately unlinked, per the task prompt's explicit
   sanction of either (a) or (b).

3. **Include-recipe authored as visible prose, not a source comment.** The
   task description suggested "a doc section or a comment block" as
   acceptable recipe shapes. The first attempt authored the recipe as a
   trailing `{/* ... */}` JSX comment block (to mirror the generated
   fragments' own do-not-edit header style). That attempt broke the build:
   the recipe's prose needed to describe the fragment's own JSX-comment
   delimiter as an example, and quoting that literal `{/* ... */}` substring
   inside the outer comment closed the outer comment early at the embedded
   `*/`, producing `mdx-jsx:unexpected-character` / "Unexpected end of file in
   expression" from `@astrojs/mdx`'s vite plugin. Rewrote the recipe as a
   normal Markdown section (headings + a fenced ` ```mdx ` code sample for the
   one load-bearing import line) instead. This is both a bug-avoidance and a
   quality improvement: a visible prose section is what a content-phase
   author (ds-6-1, ds-8-1) will actually read when opening the page, whereas
   a page-source comment requires opening the raw file rather than the
   rendered preview.

4. **No fragment-extension friction with ds-3-1.** The plan flagged possible
   friction if the emitted extension made the include awkward. It did not:
   ds-3-1 emits `.mdx` (confirmed by reading the actual `select.mdx`
   fragment, which opens with a `{/* GENERATED by ... */}` JSX comment), and
   the component-import mechanism this spike settled on requires exactly that
   extension to compile as an importable MDX component with a suppressed
   do-not-edit comment. Had ds-3-1 emitted `.md` instead, the do-not-edit
   header would print literally in the rendered page (plain Markdown has no
   JSX-comment suppression) — this is recorded in the recipe itself as the
   reason future authors should not ask ds-3-1 to change the extension.

## Lessons applied

The task's prescribed `lessons` array is empty. Universals that were
load-bearing:

- **`verify-framework-specifics-against-installed-source`** — the include
  mechanism was resolved by reading
  `docs-site/node_modules/@astrojs/starlight/dist/index.js` directly (the
  `@astrojs/mdx` not-already-present check and `mdx({ optimize: true })`
  injection at Starlight's `astro:config:setup` hook) and
  `docs-site/node_modules/@astrojs/mdx/package.json` (version 8.0.1) and
  `docs-site/src/content.config.ts` (the `docsLoader()` glob scope), rather
  than trusting general Astro/MDX documentation prose or memory about how MDX
  imports behave. WebFetch was not used at all for this spike — the installed
  source answered the exact-import-string question directly. The mechanism
  was then confirmed empirically with a green `cd docs-site && npm run build`
  followed by inspecting the built HTML at
  `docs-site/dist/reference/field-types/select/index.html` to verify the
  intro prose, the `<h3 id="select">`, and all four generated table rows
  (`display`, `multiple`, `options`, `searchable`) are present verbatim from
  the fragment.
- **`cross-category-schema-parity-via-predecessor-read`** — read ds-3-1's
  latest-iteration handoff (`generator-result-2.md`, per the lesson's
  latest-iteration extension: iter-1's fragment-shape facts carried forward
  unchanged, but iter-2 is the authoritative handoff to cite) before drafting
  anything, learning the actual `_generated/` directory path, the `.mdx`
  extension, the per-fragment shape (do-not-edit header + `###` heading +
  table, no frontmatter), and the emitted `select.mdx` fragment's exact
  content — then read the live fragment file directly rather than trusting
  the handoff's prose description alone.
- **`test-failures-never-out-of-scope`** — when the first build attempt
  failed (`mdx-jsx:unexpected-character` from the self-quoting comment
  delimiter, see Deviations #3), the fix was applied at the source (rewrote
  the recipe's authoring shape) rather than working around it or declaring
  the build failure "a spike hazard, not a blocker." All three docs-site
  gates are green: `npm run build` exit 0 (35 pages, including the new
  `/reference/field-types/select/` route), `npm run type-check` → `astro
  check`: 0 errors/0 warnings/0 hints across 11 files, `npm test` → 16/16
  vitest tests pass across 2 files. (The task prompt explicitly scopes out
  the *root* project's gates as not covering the isolated docs package; these
  three are docs-site's own gates, run because they were free to run and the
  lesson's discipline is to never leave a reachable gate unexercised.)

## Acceptance-gate self-check results

1. `cd docs-site && npm run build` → exit 0, 35 pages built (34 existing + 1
   new: `/reference/field-types/select/index.html`).
2. Built-HTML inspection of
   `docs-site/dist/reference/field-types/select/index.html` confirms BOTH the
   hand-authored intro prose (e.g. "renders a picker over a fixed list of
   options...") AND the generated table (`<h3 id="select"><code>select</code></h3>`
   followed by a `<table>` with all four option rows — `display`, `multiple`,
   `options`, `searchable` — matching the `_generated/select.mdx` fragment
   byte-for-byte) are present. The fragment's do-not-edit JSX comment does
   NOT leak into the rendered output (confirmed absent from the built HTML),
   proving it was included as a component, not pasted as literal text.
3. The include recipe (page section "Include recipe (for ds-6-1 / ds-8-1)")
   names the exact import-path convention (relative import, level-counted
   from the importing page's directory up to `src/`, then into
   `lib/field-reference/_generated/<field-type>.mdx`), the exact binding-name
   convention (`<PascalCase(fieldType)>Options`), and the exact render shape
   (`<ComponentName />` placed wherever the table belongs in page body) — a
   content-phase author can mechanically apply it to any of the other 42
   fragments.
4. Slug/sidebar decision made and recorded (option b, unlinked standalone
   page at the plan's named path); diff reflects it (net-new file only, no
   `astro.config.mjs` edit).
5. `git status --porcelain` (docs-site scope, excluding `node_modules/`/
   `dist/`) shows exactly one new path:
   `docs-site/src/content/docs/reference/field-types/` — no generator/fragment
   changes, no new sidebar leaves, nothing under `node_modules/` or `dist/`.
