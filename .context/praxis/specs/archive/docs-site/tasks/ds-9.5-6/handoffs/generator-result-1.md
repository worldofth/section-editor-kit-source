# Generator Result — ds-9.5-6: Screenshot wiring (dev track + reference + premium)

## What was implemented

Wired all 12 manifest shots assigned to this task's tracks (`defining-sections/*`,
`reference/*`, `schema-evolution/*`, and the premium admin pages within them) into their
`consumedBy` pages, each with a sentence or two of prose introducing what the image shows
in the surrounding context. This is the second and final screenshot-wiring task; ds-9.5-5
(prior task) wired the editor-track/getting-started/core-concepts tracks and left this
task's shots and pages entirely untouched — confirmed by re-reading its
`generator-result-1.md` at runtime (`handoff-runtime-read`) before starting.

The embed mechanism was carried over unchanged from ds-9.5-5's established pattern (a
plain Markdown image, `![alt](../../../assets/screenshots/<id>.png)`, at the depth every
`src/content/docs/<track>/<page>.mdx` page shares) — confirmed by reading a live ds-9.5-5
embed (`core-concepts/global-sections.mdx`, `editing/composing-pages.mdx`) before applying
the same relative path across all 6 pages in this task's tracks. No `astro:assets`
`<Image>` import was needed; Astro's built-in optimizer picked up every embed during
`npm run build` the same way it did for ds-9.5-5.

Two reconciliations were carried out per the task's explicit instructions (see Deviations):
the three field-ux shots' stale `reference/field-types/*` routes were dropped from the
manifest (those per-type pages never existed — confirmed against the live
`reference/` page tree, which lists only `cli.mdx`, `configuration.mdx`,
`field-types-catalogue.mdx`, `json-schema.mdx`, `rest-endpoints.mdx`, `sek-yml.mdx`), and
`premium-section-usage-list` (previously `consumedBy: []`) was wired into and pinned to
`defining-sections/config-editor.mdx`, its narrative home.

6 pages were touched, wiring 12 distinct shots across 15 (shot, page) pairs:

- `defining-sections/field-types.mdx` — new "## Nested fields in the editor" section
  (after "Three worked examples", before "## Reading a generated table") embedding
  `editor-nesting-children`, `editor-nesting-tabs`, `editor-nesting-repeater` together,
  since the page's existing "Three worked examples" only demonstrates `children` as a
  worked YAML/table example and has no existing anchor for `tabs`/`repeater` alone.
- `reference/field-types-catalogue.mdx` — the same three nesting shots, each placed
  immediately after its type's generated options table in "## Structural & layout"
  (`<TabsOptions />` → `editor-nesting-tabs`, `<RepeaterOptions />` →
  `editor-nesting-repeater`, `<ChildrenOptions />` → `editor-nesting-children`); plus the
  three field-ux shots, each immediately after its type's table in the section it
  belongs to (`<SelectOptions />` → `field-ux-select` in "Choice & selection",
  `<PostObjectOptions />` → `field-ux-post-object` in "Relational (WordPress)",
  `<WysiwygOptions />` → `field-ux-wysiwyg` in "Content & other"). Tying each screenshot
  to its adjacent generated table keeps the catalogue's existing per-type organisation
  intact.
- `defining-sections/config-editor.mdx` — `config-editor-section-list` after the
  "Sections and Post Types" list-behaviour paragraph; `config-editor-field-tabs-content-
  options` after the paragraph describing the section editor's inline field-type config
  (Content/Options tabs); `premium-section-usage-list` after the "Premium admin surfaces"
  bullet list, with product-tier-label-only prose ("Here's what the Section Usage
  screen's ranked table looks like — a premium-download feature").
- `schema-evolution/mass-migration.mdx` — `premium-mass-migration-admin` right after the
  intro paragraph, before "## Scope: section or content type", with product-tier-label-
  only prose.
- `defining-sections/global-sections-authoring.mdx` — `premium-global-sections-list`
  (ONLY this page, not `core-concepts/global-sections`, which is ds-9.5-5's) after the
  "Where the shared content itself is authored" paragraph describing the premium
  Global Sections list-and-edit admin pages, with product-tier-label-only prose.
- `defining-sections/render-pipeline.mdx` — `frontend-render-premium-cta` (ONLY this
  page, not `core-concepts/handles-and-blade`, which is ds-9.5-5's) after the "Classic
  PHP vs Blade" section's allowlist paragraph, tying the Blade render branch to its
  live rendered output on the premium showcase.

## Shot → page reconcile table (enumerate-then-reconcile)

Enumerated independently from the manifest by grepping every `assets/screenshots/*.png`
reference actually embedded in `defining-sections/*`, `reference/*`, `schema-evolution/*`
after wiring (`rg -n 'assets/screenshots/[a-z-]+\.png' defining-sections reference
schema-evolution`, run from `src/content/docs/`) — 15 lines, matching the expected 15
(shot, page) pairs exactly — then reconciled each row against the manifest's `consumedBy`
entry for that shot.

| shot id | page(s) wired (my tracks) | consumedBy action |
|---|---|---|
| `editor-nesting-children` | `defining-sections/field-types`, `reference/field-types-catalogue` | matches manifest — no change |
| `editor-nesting-tabs` | `defining-sections/field-types`, `reference/field-types-catalogue` | matches manifest — no change |
| `editor-nesting-repeater` | `defining-sections/field-types`, `reference/field-types-catalogue` | matches manifest — no change |
| `field-ux-post-object` | `reference/field-types-catalogue` | **stale-route reconciliation**: dropped `reference/field-types/post-object` (page never existed — confirmed against live `reference/` page tree) from `consumedBy`; now `[reference/field-types-catalogue]` |
| `field-ux-wysiwyg` | `reference/field-types-catalogue` | **stale-route reconciliation**: dropped `reference/field-types/wysiwyg` (never existed) from `consumedBy`; now `[reference/field-types-catalogue]` |
| `field-ux-select` | `reference/field-types-catalogue` | **stale-route reconciliation**: dropped `reference/field-types/select` (never existed) from `consumedBy`; now `[reference/field-types-catalogue]` |
| `config-editor-section-list` | `defining-sections/config-editor` | matches manifest — no change |
| `config-editor-field-tabs-content-options` | `defining-sections/config-editor` | matches manifest — no change |
| `premium-mass-migration-admin` | `schema-evolution/mass-migration` | matches manifest — no change |
| `premium-global-sections-list` | `defining-sections/global-sections-authoring` (ONLY; manifest's other entry `core-concepts/global-sections` is ds-9.5-5's, already wired by that task, untouched here) | manifest's my-tracks entry (`defining-sections/global-sections-authoring`) already present and matches; out-of-tracks entry left alone |
| `premium-section-usage-list` | `defining-sections/config-editor` | **pinned-home reconciliation**: `consumedBy` was `[]`; set to `[defining-sections/config-editor]` per the task's explicit pinned-home instruction |
| `frontend-render-premium-cta` | `defining-sections/render-pipeline` (ONLY; manifest's other entry `core-concepts/handles-and-blade` is ds-9.5-5's, already wired by that task, untouched here) | manifest's my-tracks entry (`defining-sections/render-pipeline`) already present and matches; out-of-tracks entry left alone |

Every route named in the manifest's (post-reconciliation) `consumedBy` for shots in my
tracks resolves to a real, existing `.mdx` page (all 6 pages listed under "Files changed"
existed before this task edited them; verified via the `find` listing of
`src/content/docs/reference/` at authoring time, plus direct `Read` of all 6 target pages
and their sibling premium pages before editing). The independent embed enumeration (15
lines) matches the manifest's per-shot `consumedBy` count for my tracks pair-for-pair,
confirming no shot was under- or over-wired and no page received a shot it wasn't assigned.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/field-types.mdx` — added "## Nested fields in the editor" section embedding `editor-nesting-children`, `editor-nesting-tabs`, `editor-nesting-repeater`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/reference/field-types-catalogue.mdx` — embedded `editor-nesting-tabs`, `editor-nesting-repeater`, `editor-nesting-children` (each after its type's table in "Structural & layout"), `field-ux-select` (after `<SelectOptions />`), `field-ux-post-object` (after `<PostObjectOptions />`), `field-ux-wysiwyg` (after `<WysiwygOptions />`).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/config-editor.mdx` — embedded `config-editor-section-list`, `config-editor-field-tabs-content-options`, `premium-section-usage-list`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/schema-evolution/mass-migration.mdx` — embedded `premium-mass-migration-admin`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx` — embedded `premium-global-sections-list`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/render-pipeline.mdx` — embedded `frontend-render-premium-cta`.
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/manifest.yaml` — reconciled `consumedBy` for `field-ux-post-object`/`field-ux-wysiwyg`/`field-ux-select` (dropped the three stale `reference/field-types/*` per-type routes, each replaced with an inline comment recording why) and for `premium-section-usage-list` (empty `[]` → `[defining-sections/config-editor]`, with an inline comment recording the pinned-home decision). No other `consumedBy` entries in the manifest were touched — `premium-global-sections-list` and `frontend-render-premium-cta` already carried the correct my-tracks entry alongside ds-9.5-5's entry and needed no edit.

No screenshot PNG was touched, re-captured, or edited.

## Deviations

**Stale field-ux `consumedBy` routes corrected** — per the task's "Known reconciliation"
section, confirmed `reference/field-types/post-object`, `.../wysiwyg`, `.../select` do
not exist (live `find` of `docs-site/src/content/docs/reference/` lists only 6 files, none
matching) and reconciled all three onto `reference/field-types-catalogue`, embedding the
three field-ux shots there with prose tied to each type's existing generated-options
table. `pre_approved: true`, `budget_counted: false` — sanctioned reconciliation named
explicitly in the task prompt.

**`premium-section-usage-list` wired into its pinned home** — per the task's
"premium-section-usage-list — currently unconsumed (pinned home)" section, wired the shot
into `defining-sections/config-editor.mdx` (the page that already names "Section Usage
<Premium/> — a rebuild-index button and a ranked table" among its admin surfaces) and set
`consumedBy` to `[defining-sections/config-editor]`. Did NOT wire it into
`reference/rest-endpoints.mdx`, per the explicit prohibition. `pre_approved: true`,
`budget_counted: false` — sanctioned reconciliation named explicitly in the task prompt.

No other deviations. The plan (Step 1 read ground truth → Step 2 verify embed mechanism →
Step 3 embed with prose → Step 4 reconcile consumedBy → Step 5 docs-build → Step 6 browser
road-test) was followed as written.

## Coordination notes

This task shares two shots with ds-9.5-5's tracks: `premium-global-sections-list` (also
consumed by `core-concepts/global-sections`, ds-9.5-5's page) and
`frontend-render-premium-cta` (also consumed by `core-concepts/handles-and-blade`,
ds-9.5-5's page). Both were already embedded by ds-9.5-5 into its own tracked page before
this task ran (confirmed by reading ds-9.5-5's `generator-result-1.md`, which explicitly
states it left this task's pages untouched); this task embedded each shot only into its
own assigned page (`defining-sections/global-sections-authoring`,
`defining-sections/render-pipeline` respectively), per the task's explicit boundary. No
file owned by ds-9.5-5 (`editing/*`, `getting-started/*`, `core-concepts/*`, or their
`consumedBy` manifest entries) was touched by this task.

## Step 5 — docs-build

```
cd docs-site && npm run build
```

Ran with `node_modules` already present. Build completed with **exit code 0** — 33 pages
built, no errors. All 23 manifest shots (12 in this task's scope + the 13 already wired by
ds-9.5-5's prior task) were picked up by Astro's image optimizer during the run (10
cache-reused entries from ds-9.5-5's embeds, 13 new/regenerated entries covering this
task's embeds). The one pre-existing `[WARN] [content] Entry docs → 404 was not found.`
warning predates this task and does not affect the build's exit status. Full detail in
`handoffs/validation-evidence.md`.

## Step 6 — Browser road-test

Recorded in `handoffs/validation-evidence.md`: all 6 in-track pages opened via
`agent-browser` on the main thread against the built-and-served docs site (`npm run
preview -- --port 4322`), `reduced-motion` set first, every embedded `<img>` confirmed
loaded (`naturalWidth: 1920`, `complete: true`, no 404 placeholder — 15/15 images across
the 6 pages), 6 screenshots captured to `handoffs/screenshots/` (absolute paths), and an
md5sum-equality determinism check on a repeat capture of `/defining-sections/render-
pipeline/`.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3, explicitly
  load-bearing per the task prompt's "Completeness contract" section) — ran an
  independent `rg` enumeration of every `assets/screenshots/*.png` reference actually
  embedded across my tracks (15 lines) rather than seeding from the task prompt's table
  alone, then reconciled each of the 12 distinct shots row-by-row against the live
  manifest's `consumedBy` entries. This is the discipline that surfaced (and let me
  verify, rather than assume) the two sanctioned reconciliations landed correctly in the
  manifest — the greppable `consumedBy` array, not just this handoff's prose — per the
  lesson's emphasis that completeness must land in the durable artefact a downstream
  sweep actually scans.
- **`handoff-runtime-read`** (weight 5) — re-read ds-9.5-5's `generator-result-1.md` in
  full before starting, to confirm exactly which shots/pages it had already wired (and
  correspondingly, which it explicitly left for this task) rather than trusting the task
  prompt's static table alone; also re-read ds-9.5-4's `generator-result-2.md` (the
  latest iteration, not iteration-1) to confirm `premium-global-sections-list` and
  `premium-section-usage-list` were captured as non-empty, real PNGs before wiring them,
  per the task's explicit Step 1 instruction to check that predecessor's latest handoff.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4) — the
  render road-test in Step 6 was driven via `agent-browser` directly on the main
  conversation thread against the built-and-served docs site, not via a Playwright spec
  (also required structurally: the task prompt states a dispatched subagent
  auto-denies `agent-browser`, so this generator ran that step itself rather than
  delegating).
- **`test-failures-never-out-of-scope`** (weight 5) — the docs-build was run to
  completion and its exit code asserted from a redirected log (not just the tail of
  streamed output) before considering Step 5 done.
- **`spec-assumption-verification`** — verified the three `reference/field-types/*`
  per-type routes named in the manifest do not exist by listing the live
  `docs-site/src/content/docs/reference/` directory before editing the manifest, rather
  than trusting the task prompt's claim at face value; also verified the relative embed
  path depth against a live, already-built page (ds-9.5-5's embeds) rather than
  re-deriving it from first principles.
