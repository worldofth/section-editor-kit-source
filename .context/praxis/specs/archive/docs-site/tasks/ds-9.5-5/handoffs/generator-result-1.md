# Generator Result — ds-9.5-5: Screenshot wiring (editor track + getting-started + core-concepts)

## What was implemented

Wired all 13 manifest shots assigned to this task's tracks (`editing/*`,
`getting-started/*`, `core-concepts/*`) into their `consumedBy` pages, each with a
sentence or two of prose introducing what the image shows at that point in the page.
No docs page embedded an image before this task; the embed mechanism (a Markdown
image with a relative path from `src/content/docs/<track>/<page>.mdx` to
`src/assets/screenshots/<id>.png`) was verified against a green build before being
applied across all 10 pages, per Step 2's instruction not to trust memory for the
relative depth.

Every page in scope sits at the same tree depth
(`src/content/docs/<track>/<page>.mdx`), so a single relative depth —
`../../../assets/screenshots/<id>.png` — applies uniformly to all 19 embeds (three
levels up from `<track>/<page>.mdx` to `src/`, then down into `assets/screenshots/`).
Astro's built-in image optimisation picked up every embed automatically (converted
each PNG to an optimised `.webp` with a content-hash filename during
`npm run build`), confirming the Markdown-image form is the correct mechanism — no
`astro:assets` `<Image>` import was needed.

10 pages were touched, wiring 13 distinct shots across 19 (shot, page) pairs (several
shots are consumed by two pages in this task's tracks, per the manifest):

- `getting-started/your-first-section.mdx` — `editor-empty-state` (before Step 4's
  numbered list, illustrating the brand-new page's empty editor state) and
  `editor-add-section-picker` (inline under the "Open the add-section picker" step).
- `editing/composing-pages.mdx` — `editor-section-list-populated` and
  `editor-section-expanded-fields` under "## The section list";
  `editor-add-section-picker` under "## Adding a section";
  `editor-drag-handle-reorder` under "## Reordering by dragging";
  `editor-duplicate-remove-confirm` under "## Duplicating and removing".
- `core-concepts/sections-and-fields.mdx` — `editor-section-list-populated` and
  `frontend-render-free-hero`, both appended after the "Section type vs section"
  prose (editor-side instances, then the live front-end render).
- `editing/editing-values.mdx` — `editor-section-expanded-fields`, after the opening
  paragraph describing the field-editing form.
- `editing/lost-values.mdx` and `core-concepts/lost-values.mdx` —
  `editor-inactive-fields-panel`, each under their respective "## The Inactive Fields
  panel" section (same shot, prose tailored to the editor-track vs concept-track
  framing already present on each page).
- `editing/history-and-clipboard.mdx` — `editor-undo-redo-toolbar` under "## Undo /
  redo"; `editor-source-json-view` under "## Source (JSON) view".
- `editing/live-preview.mdx` — `editor-live-preview-split-pane` under "## The split
  pane".
- `core-concepts/handles-and-blade.mdx` — `frontend-render-free-hero` and
  `frontend-render-premium-cta`, added after the `<Tabs>` block (tying the
  PHP/Blade contract to its identical rendered output on both showcases), before
  "## Output helpers". The existing `<Tabs syncKey="theme-lang">` structure from
  ds-9.5-3 was left untouched.
- `core-concepts/global-sections.mdx` — `premium-global-sections-list` under a new
  "## What it looks like" heading, before "## Where to go next"; prose kept to
  product-tier-label-only description (what the admin list table shows), matching
  the page's existing `<PremiumAside>` discipline.

`frontend-render-premium-cta` was embedded **only** into `core-concepts/handles-and-blade`
(not `defining-sections/render-pipeline`, which is ds-9.5-6's page) and
`premium-global-sections-list` **only** into `core-concepts/global-sections` (not
`defining-sections/global-sections-authoring`, ds-9.5-6's page), per the task's explicit
boundary.

## Shot → page reconcile table (enumerate-then-reconcile)

Enumerated independently from the manifest by grepping every `assets/screenshots/*.png`
reference actually embedded in `editing/*`, `getting-started/*`, `core-concepts/*`
after wiring (19 lines, `rg -n 'assets/screenshots/[a-z-]+\.png' editing
getting-started core-concepts`), then reconciled each row against the manifest's
`consumedBy` entry for that shot:

| shot id | page(s) wired (my tracks) | consumedBy action |
|---|---|---|
| `editor-empty-state` | `getting-started/your-first-section` | matches manifest — no change |
| `editor-add-section-picker` | `getting-started/your-first-section`, `editing/composing-pages` | matches manifest — no change |
| `editor-section-list-populated` | `editing/composing-pages`, `core-concepts/sections-and-fields` | matches manifest — no change |
| `editor-section-expanded-fields` | `editing/composing-pages`, `editing/editing-values` | matches manifest — no change |
| `editor-drag-handle-reorder` | `editing/composing-pages` | matches manifest — no change |
| `editor-duplicate-remove-confirm` | `editing/composing-pages` | matches manifest — no change |
| `editor-inactive-fields-panel` | `editing/lost-values`, `core-concepts/lost-values` | matches manifest — no change |
| `editor-source-json-view` | `editing/history-and-clipboard` | matches manifest — no change |
| `editor-undo-redo-toolbar` | `editing/history-and-clipboard` | matches manifest — no change |
| `editor-live-preview-split-pane` | `editing/live-preview` | matches manifest — no change |
| `frontend-render-free-hero` | `core-concepts/sections-and-fields`, `core-concepts/handles-and-blade` | matches manifest — no change |
| `frontend-render-premium-cta` | `core-concepts/handles-and-blade` (ONLY; manifest's third entry `defining-sections/render-pipeline` is ds-9.5-6's page, untouched) | manifest's my-tracks entry matches; the out-of-tracks entry left alone (owned by ds-9.5-6) |
| `premium-global-sections-list` | `core-concepts/global-sections` (ONLY; manifest's second entry `defining-sections/global-sections-authoring` is ds-9.5-6's page, untouched) | manifest's my-tracks entry matches; the out-of-tracks entry left alone (owned by ds-9.5-6) |

Every route named in the manifest's `consumedBy` for shots in my tracks resolves to a
real, existing `.mdx` page (verified by listing `src/content/docs/{editing,
getting-started,core-concepts}/*.mdx` before wiring) — no stale/renamed route was
found, so **no manifest edit was required**: the manifest's `consumedBy` entries for
this task's tracks were already accurate before this task ran, and remain accurate
after. The independent embed enumeration (19 lines) matches the manifest's per-shot
`consumedBy` count for my tracks pair-for-pair, confirming no shot was under- or
over-wired.

Three shots from the manifest are explicitly out of scope for this task and were left
untouched (their `consumedBy` lists name only pages outside `editing/*`,
`getting-started/*`, `core-concepts/*`): `editor-nesting-children`,
`editor-nesting-tabs`, `editor-nesting-repeater` (→ `defining-sections/field-types`,
`reference/field-types-catalogue`); `field-ux-post-object`, `field-ux-wysiwyg`,
`field-ux-select` (→ `reference/field-types/*`, `reference/field-types-catalogue`);
`config-editor-section-list`, `config-editor-field-tabs-content-options` (→
`defining-sections/config-editor`); `premium-mass-migration-admin` (→
`schema-evolution/mass-migration`); `premium-section-usage-list` (`consumedBy: []`,
no page anywhere yet).

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/getting-started/your-first-section.mdx` — embedded `editor-empty-state`, `editor-add-section-picker`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/composing-pages.mdx` — embedded `editor-section-list-populated`, `editor-section-expanded-fields`, `editor-add-section-picker`, `editor-drag-handle-reorder`, `editor-duplicate-remove-confirm`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/sections-and-fields.mdx` — embedded `editor-section-list-populated`, `frontend-render-free-hero`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/editing-values.mdx` — embedded `editor-section-expanded-fields`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/lost-values.mdx` — embedded `editor-inactive-fields-panel`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/lost-values.mdx` — embedded `editor-inactive-fields-panel`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/history-and-clipboard.mdx` — embedded `editor-undo-redo-toolbar`, `editor-source-json-view`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/live-preview.mdx` — embedded `editor-live-preview-split-pane`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` — embedded `frontend-render-free-hero`, `frontend-render-premium-cta` (after the existing `<Tabs>` block, structure preserved).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/global-sections.mdx` — embedded `premium-global-sections-list` under a new "What it looks like" heading.

No manifest edit was needed (see reconcile table above — `consumedBy` for my tracks
was already accurate). No screenshot PNG was touched, re-captured, or edited.

## Deviations

**Manifest `consumedBy` reconciliation was a no-op finding** — the task prompt frames
Step 4 as an active reconciliation step ("Update the manifest `consumedBy` entries to
reflect what is now wired... If a `consumedBy` route in your tracks does not resolve
to a real page... correct it"). Running the independent enumerate-then-reconcile audit
(per the `enumerate-then-reconcile-for-completeness-contracts` lesson) found the
manifest already accurate for every shot in my tracks — no stale routes, no
under/over-wiring. No manifest file edit was made. `pre_approved: true`,
`budget_counted: false` — this finding corrects the task's implicit assumption that a
reconciliation edit would be needed; the reconciliation discipline was still run in
full (independent grep enumeration + row-by-row disposition table above), it simply
concluded "no change" rather than producing a diff.

No other deviations. The plan (Step 1 read ground truth → Step 2 verify embed
mechanism → Step 3 embed with prose → Step 4 reconcile consumedBy → Step 5
docs-build → Step 6 browser road-test) was followed as written.

## Coordination notes

None. This task did not touch any file owned by ds-9.5-6 (its `defining-sections/*`,
`reference/*`, `schema-evolution/*` pages, or the `consumedBy` entries pointing at
them) — the two shots shared with ds-9.5-6's tracks
(`frontend-render-premium-cta`, `premium-global-sections-list`) were embedded only
into this task's own page for each, leaving ds-9.5-6's target pages and manifest
entries untouched for that task to wire.

## Step 5 — docs-build

```
cd docs-site && npm run build
```

Ran with `node_modules` already present (no `npm install` needed). Build completed
with **exit code 0** — 33 pages built, no errors. All 13 embedded screenshots were
picked up by Astro's image optimizer (`generating optimized images` step logged
13/13 PNG → WebP conversions, one of which — `editor-section-list-populated` — was a
cache hit from the spike embed used to verify the mechanism). The one pre-existing
`[WARN] [content] Entry docs → 404 was not found.` warning is unrelated to this task
(present before any change in this session) and does not affect the build's exit
status.

## Step 6 — Browser road-test

Recorded in `handoffs/validation-evidence.md`, including 4 screenshots under
`handoffs/screenshots/` and an md5-equality determinism check.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3, explicitly
  load-bearing per the task prompt's "Completeness contract" section) — ran an
  independent `rg` enumeration of every `assets/screenshots/*.png` reference actually
  embedded across my tracks (19 lines) rather than trusting the prompt's seed table,
  then reconciled each of the 13 distinct shots row-by-row against the live manifest's
  `consumedBy` entries. This surfaced that the reconciliation was a no-op (see
  Deviations) — a conclusion only trustworthy because it followed the audit shape,
  not because the manifest was assumed correct.
- **`handoff-runtime-read`** (weight 5) — re-read `ds-9.5-3`'s
  `generator-result-1.md` and the **live** `core-concepts/handles-and-blade.mdx` /
  `getting-started/your-first-section.mdx` files at runtime before embedding, to
  confirm the exact current shape of the `<Tabs syncKey="theme-lang">` structure
  those pages carry, and placed both frontend-render embeds after the `</Tabs>`
  closing tag rather than guessing its location from the task prompt's excerpt. Also
  re-read `ds-9.5-4`'s `generator-result-2.md` (the latest iteration) to confirm
  `editor-inactive-fields-panel` and `premium-global-sections-list` were captured as
  non-empty, real PNGs (not the deferred placeholders `generator-result-1.md` alone
  might have implied) before wiring them.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4) —
  the render road-test in Step 6 was driven via `agent-browser` directly on the main
  conversation thread against the built-and-served docs site, not via a Playwright
  spec.
- **`test-failures-never-out-of-scope`** (weight 5) — the docs-build was run to
  completion and confirmed exit 0 before considering the task done; the build was
  re-run a second time with output redirected to a log file specifically to capture
  and assert the exit code, rather than trusting the tail of streamed output alone.
- **`spec-assumption-verification`** — verified the relative-path depth for the image
  embed mechanism against a real build (spike embed + build) rather than assuming
  the `../../../assets/screenshots/<id>.png` form from the prompt's own example was
  correct without confirmation; also verified every `consumedBy` route in my tracks
  resolves to a page that actually exists on disk before wiring, rather than trusting
  the manifest's routes at face value.
