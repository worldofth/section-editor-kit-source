# Generator — ds-9.5-6: Screenshot wiring (dev track + reference + premium)

You are a generator wiring the captured screenshots into the dev-track, reference, and
premium pages that consume them, with explanatory prose, and reconciling the manifest's
`consumedBy` index to reality — including a known stale-route fix.

Your tracks: `defining-sections/*`, `reference/*`, `schema-evolution/*`, and the premium
admin shots' pages within those tracks.

Working directory: `/data/projects/wp-component-editor/`.

## Completeness contract (load-bearing)

The manifest `consumedBy` list is a **two-way index** (lesson `enumerate-then-reconcile-
for-completeness-contracts`, weight 3): every in-scope shot is embedded on each of its
`consumedBy` pages, every page embeds exactly its assigned shots, and after wiring
`consumedBy` reflects reality. Enumerate the shots independently from the manifest and
reconcile each to a disposition in your handoff (`shot-id | page(s) wired | consumedBy
action`). Do not seed the list from this prompt alone — read the manifest.

The in-scope shots at authoring time:

| shot id | page(s) in your tracks |
| --- | --- |
| editor-nesting-children | defining-sections/field-types, reference/field-types-catalogue |
| editor-nesting-tabs | defining-sections/field-types, reference/field-types-catalogue |
| editor-nesting-repeater | defining-sections/field-types, reference/field-types-catalogue |
| field-ux-post-object | reference/field-types-catalogue (see stale-route reconciliation) |
| field-ux-wysiwyg | reference/field-types-catalogue (see stale-route reconciliation) |
| field-ux-select | reference/field-types-catalogue (see stale-route reconciliation) |
| config-editor-section-list | defining-sections/config-editor |
| config-editor-field-tabs-content-options | defining-sections/config-editor |
| premium-mass-migration-admin | schema-evolution/mass-migration |
| premium-global-sections-list | defining-sections/global-sections-authoring (ONLY — core-concepts/global-sections is ds-9.5-5's) |
| premium-section-usage-list | defining-sections/config-editor (consumedBy currently []; see the pinned home below) |
| frontend-render-premium-cta | defining-sections/render-pipeline (ONLY — handles-and-blade is ds-9.5-5's) |

Verify against the live manifest; the manifest wins and you reconcile.

## Known reconciliation — stale field-ux routes

The `field-ux-post-object`, `field-ux-wysiwyg`, and `field-ux-select` shots list
`consumedBy` routes `reference/field-types/post-object`, `.../wysiwyg`, `.../select`.
**Those per-type reference pages do not exist** — the only reference field-types page is
`reference/field-types-catalogue.mdx`. Reconcile each stale route onto
`reference/field-types-catalogue` (embed the three field-ux shots there with prose) and
update their `consumedBy` entries accordingly, dropping the nonexistent per-type routes.
Confirm the nonexistent routes against the live page tree before editing (they are not in
`docs-site/src/content/docs/reference/`).

## premium-section-usage-list — currently unconsumed (pinned home)

Its `consumedBy` is `[]`. Wire it into **`defining-sections/config-editor.mdx`** and set
its `consumedBy` to `defining-sections/config-editor`. That page is the narrative home for
the Section Usage admin surface — it already describes "Section Usage <Premium/> — a
rebuild-index button and a ranked table" among the Config Editor admin surfaces, so the
ranked-table screenshot belongs there (config-editor is already the consumedBy home for
`config-editor-section-list` and `config-editor-field-tabs-content-options`). Do NOT wire
it into `reference/rest-endpoints.mdx` — that page carries only the `GET
/usage/sections-ranked` endpoint as a table row, which is not a place for an admin
screenshot. Embed with product-tier-label-only prose (what the image shows + that it is a
premium feature).

## Step 1 — Read the ground truth (runtime-read list)

No static context is staged. Read live:

- `docs-site/src/assets/screenshots/manifest.yaml` — authoritative shot list, paths,
  descriptions, consumedBy. This task **depends on ds-9.5-5** (explicit edge in
  `tasks/index.yaml`), so ds-9.5-5 has already run; read the live post-9.5-5 manifest.
- Every in-scope page (the pages named in the table above), plus
  `reference/field-types-catalogue.mdx` and `defining-sections/field-types.mdx`.
- `.context/praxis/specs/docs-site/tasks/ds-9.5-4/handoffs/generator-result-*.md` —
  confirm `premium-global-sections-list` exists and `premium-section-usage-list` is now
  populated (not blank) before wiring them. If a needed shot is missing, STOP and flag.

## Step 2 — Verify the image-embed mechanism

Follow ds-9.5-5's established embed pattern if it has run (read a page it wired to mirror
the mechanism), else establish and verify it against a green build (Astro optimises
`src/assets/` images; a relative path from the MDX page reaches
`src/assets/screenshots/<id>.png` — verify the depth against the build, do not assume).
Derive `alt` text and prose from the manifest `description`; keep premium prose
product-tier-label-only.

## Step 3 — Embed with explanatory prose

For each (shot, page) pair in your tracks, place the image where it illustrates the
surrounding text, introduce it with a sentence or two of context in the page's voice,
and give it meaningful `alt` text. Embed a shot on each of its in-track consumedBy pages.
Restrict premium shots' prose to what the image shows + that it is a premium feature
(no build/flag/gating mechanics).

## Step 4 — Reconcile consumedBy

Update the manifest `consumedBy` entries for pages in your tracks to reflect what is
wired, including: the field-ux stale-route reconciliation (Step "Known reconciliation"),
`premium-section-usage-list`'s new consumedBy, and any other in-track correction. Touch
ONLY entries for pages in your tracks (defining-sections/*, reference/*,
schema-evolution/*, and the premium admin pages within them) — ds-9.5-5 owns editing/
getting-started/core-concepts entries.

## Step 5 — docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if `node_modules` is absent.) The build must
be green — a wrong path or broken embed fails here. Per `test-failures-never-out-of-
scope`, fix any breakage; never hand a red build forward.

## Step 6 — Render road-test (record evidence; agent-browser on the MAIN thread)

The `browser` gate is a recorded agent-browser render road-test the evaluator VERIFIES
(a dispatched subagent auto-denies agent-browser). Serve the built docs (`cd docs-site &&
npm run preview`) and drive `agent-browser` on the main thread:

1. `agent-browser set media reduced-motion` first.
2. Open at least one page per track that now embeds an image (e.g.
   `/reference/field-types-catalogue/`, `/defining-sections/config-editor/`,
   `/schema-evolution/mass-migration/`). Confirm each embedded `<img>` renders
   (naturalWidth > 0 / not a 404 placeholder). Capture each to `handoffs/screenshots/`
   (ABSOLUTE path).
3. Record a determinism `md5sum` equality for one capture.

Record per-page image-load results in `handoffs/validation-evidence.md`, citing
screenshots by absolute path. Never fabricate evidence; fix any 404 embed.

## Boundaries

- Wire ONLY shots into pages in your tracks (defining-sections/*, reference/*,
  schema-evolution/*, premium admin pages within them). Do NOT embed into editing/*,
  getting-started/*, or core-concepts/* — those are ds-9.5-5's. Do NOT change consumedBy
  entries for those tracks.
- `premium-global-sections-list` → global-sections-authoring ONLY (core-concepts is
  ds-9.5-5's); `frontend-render-premium-cta` → render-pipeline ONLY (handles-and-blade is
  ds-9.5-5's).
- Do NOT edit shot PNGs or re-capture. Do NOT spawn sub-agents. Do NOT run
  `git add`/`git commit`.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`, including the shot→page
reconcile table. Record the stale field-ux consumedBy reconciliation and the
premium-section-usage-list consumedBy assignment as deviations (`pre_approved: true`,
`budget_counted: false` — finding-corrects-assumption / sanctioned reconciliation).
Write the render evidence to `handoffs/validation-evidence.md`. After the work, write a
process reflection to `handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
