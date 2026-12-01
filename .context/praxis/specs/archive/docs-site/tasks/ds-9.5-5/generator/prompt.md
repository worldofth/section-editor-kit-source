# Generator — ds-9.5-5: Screenshot wiring (editor track + getting-started + core-concepts)

You are a generator wiring the captured screenshots into the pages that consume them.
The content phases (ds-5-1 / ds-7-1) authored prose-only pages and deferred image
wiring; ds-4-2 and ds-9.5-4 captured the shots. Your job: embed each screenshot into
its `consumedBy` page(s) in your tracks, with surrounding prose that explains what the
image shows, and reconcile the manifest's `consumedBy` index to what you actually wired.

Your tracks: `editing/*`, `getting-started/*`, `core-concepts/*`.

Working directory: `/data/projects/wp-component-editor/`.

## Completeness contract (load-bearing)

The screenshot manifest's `consumedBy` list is a **two-way index** (lesson
`enumerate-then-reconcile-for-completeness-contracts`, weight 3):

- Every shot whose `consumedBy` names a page in your tracks MUST be embedded on that
  page.
- Every page you touch must embed exactly the shots the manifest assigns to it — no
  more, no fewer.
- After wiring, `consumedBy` must reflect reality. If a shot's `consumedBy` names a page
  route that does not exist, or you determine the right page differs, reconcile the
  entry (correct the route) rather than leaving a stale pointer. Enumerate the shots
  independently from the manifest and reconcile each to a disposition in your handoff
  (`shot-id | page(s) wired | consumedBy action`).

Do not seed the wiring list from this prompt alone — read the manifest and let it drive
the set. The shots in your tracks at authoring time are:

| shot id | page(s) in your tracks |
| --- | --- |
| editor-empty-state | getting-started/your-first-section |
| editor-add-section-picker | getting-started/your-first-section, editing/composing-pages |
| editor-section-list-populated | editing/composing-pages, core-concepts/sections-and-fields |
| editor-section-expanded-fields | editing/composing-pages, editing/editing-values |
| editor-drag-handle-reorder | editing/composing-pages |
| editor-duplicate-remove-confirm | editing/composing-pages |
| editor-inactive-fields-panel | editing/lost-values, core-concepts/lost-values |
| editor-source-json-view | editing/history-and-clipboard |
| editor-undo-redo-toolbar | editing/history-and-clipboard |
| editor-live-preview-split-pane | editing/live-preview |
| frontend-render-free-hero | core-concepts/sections-and-fields, core-concepts/handles-and-blade |
| frontend-render-premium-cta | core-concepts/handles-and-blade (ONLY — render-pipeline is ds-9.5-6's) |
| premium-global-sections-list | core-concepts/global-sections (ONLY — global-sections-authoring is ds-9.5-6's) |

Verify this table against the live manifest; if the manifest disagrees, the manifest
wins and you reconcile.

## Step 1 — Read the ground truth (runtime-read list)

No static context is staged. Read live:

- `docs-site/src/assets/screenshots/manifest.yaml` — the authoritative shot list, paths,
  descriptions, and `consumedBy`.
- Every in-scope page you will embed into (the pages named in the table above).
- `.context/praxis/specs/docs-site/tasks/ds-9.5-4/handoffs/generator-result-*.md` —
  confirm the shots ds-9.5-4 produced (`editor-inactive-fields-panel`,
  `premium-global-sections-list`, populated `premium-section-usage-list`) actually exist
  on disk before wiring them. If a shot your tracks need is still missing, STOP and
  flag it — do not embed a missing image.
- `.context/praxis/specs/docs-site/tasks/ds-9.5-3/handoffs/generator-result-*.md` —
  ds-9.5-3 converted `handles-and-blade.mdx` and `your-first-section.mdx` to synced
  `<Tabs>`. Read the LIVE pages (handoff-runtime-read) so your embeds land around the
  new structure, not the pre-tabs shape, and you do not disturb the tab components.

## Step 2 — Verify the image-embed mechanism

No docs page embeds an image yet, so establish the pattern and verify it builds. Astro
optimises images under `src/assets/`; from an MDX page under
`src/content/docs/<track>/<page>.mdx` a screenshot at
`src/assets/screenshots/<id>.png` is reached by a relative path. Confirm the exact
relative depth and the working embed form against a green build — either a Markdown
image (`![alt](../../../assets/screenshots/<id>.png)`) or an imported `<Image>` from
`astro:assets`. Do NOT trust memory for the depth; verify with the build. Use the
manifest `description` (which says what the image shows) to write the `alt` text and to
inform the surrounding prose, and keep premium shots' prose product-tier-label-only.

## Step 3 — Embed with explanatory prose

For each (shot, page) pair in your tracks:

- Place the image at the point in the page where it illustrates the surrounding text.
- Write a sentence or two of prose introducing what the image shows and why it matters
  at that point in the page — the image supports the prose, it does not replace it.
  Match the page's existing voice (flowing prose; see the docs' communication style).
- Give each image meaningful `alt` text derived from the manifest description.
- Where a shot appears on two of your pages (e.g. `editor-section-list-populated` on
  both `editing/composing-pages` and `core-concepts/sections-and-fields`), embed it on
  both, with prose appropriate to each page's context.
- For `frontend-render-premium-cta`, embed ONLY into `core-concepts/handles-and-blade`
  (render-pipeline is ds-9.5-6's page). For `premium-global-sections-list`, embed ONLY
  into `core-concepts/global-sections` (global-sections-authoring is ds-9.5-6's).

## Step 4 — Reconcile consumedBy

Update the manifest `consumedBy` entries to reflect what is now wired in your tracks. If
a `consumedBy` route in your tracks does not resolve to a real page (a stale/renamed
route), correct it to the real page and record the reconciliation. Touch ONLY entries
for pages in your tracks (editing/*, getting-started/*, core-concepts/*) — ds-9.5-6 owns
the dev/reference/premium track entries and runs after you.

## Step 5 — docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if `node_modules` is absent.) The build
must be green — a wrong image path or a broken embed fails here. Per
`test-failures-never-out-of-scope`, fix any breakage; never hand a red build forward.

## Step 6 — Render road-test (record evidence; agent-browser on the MAIN thread)

The `browser` gate is a recorded agent-browser render road-test the evaluator VERIFIES
(it does not re-run — a dispatched subagent auto-denies agent-browser). Serve the built
docs (`cd docs-site && npm run preview`) and drive `agent-browser` on the main thread:

1. `agent-browser set media reduced-motion` first (determinism).
2. Open at least one page per track that now embeds an image (e.g.
   `/editing/composing-pages/`, `/getting-started/your-first-section/`,
   `/core-concepts/sections-and-fields/`). Confirm each embedded `<img>` actually
   renders (naturalWidth > 0 / not a broken image), not a 404 placeholder. Capture a
   screenshot of each to `handoffs/screenshots/` (ABSOLUTE path).
3. Record a determinism `md5sum` equality for one capture.

Record per-page image-load results (which shots, render OK) in
`handoffs/validation-evidence.md`, citing screenshots by absolute path. Never fabricate
evidence; if a page cannot be served or an image 404s, log it and fix the embed.

## Boundaries

- Wire ONLY shots into pages in your tracks (editing/*, getting-started/*,
  core-concepts/*). Do NOT embed into defining-sections/*, reference/*, or
  schema-evolution/* — those are ds-9.5-6's.
- Do NOT edit shot PNGs or re-capture (ds-9.5-4 owns capture). Do NOT change consumedBy
  entries for pages outside your tracks.
- Preserve ds-9.5-3's `<Tabs>` structure on handles-and-blade / your-first-section.
- Do NOT spawn sub-agents. Do NOT run `git add`/`git commit`.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`, including the shot→page
reconcile table and the verified embed mechanism. Record any consumedBy reconciliation
as a deviation (`pre_approved: true`, `budget_counted: false` — finding-corrects-
assumption). Write the render evidence to `handoffs/validation-evidence.md`. After the
work, write a process reflection to `handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
