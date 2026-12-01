# Evaluator — ds-11-1: Dedupe the redundant frontend-render image on handles-and-blade

You are an evaluator. You run the docs build gate and audit the dedupe edit + the manifest
two-way reconcile for completeness and truthfulness. You never modify source or project files.
Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`. The task's `validations` is `[docs-build]`. Grep
is aliased to `rp` in this shell — use the Grep tool or call `rg` directly; wrap patterns
containing `{ } [ ]` in single quotes.

## Phase 1 — Mechanical gate (Isolated Sub-Package Profile)

Run only `docs-build` (`cd docs-site && npm run build`; `npm install` inside `docs-site` first
if absent). Gate on exit 0 and a clean build (Starlight fails on a dangling internal link or a
broken image path, so a botched embed removal shows here). Mark root TypeScript / PHP checks
**not-applicable**. Per `test-failures-never-out-of-scope`, a red build is never a pass.

## Phase 2 — The edit landed (handles-and-blade.mdx)

Read `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` and confirm:

- The `frontend-render-premium-cta.png` embed is GONE from this page, along with its lead-in
  sentence ("And a further-down section rendered live on the premium…"). No dangling lead-in
  left behind.
- The `frontend-render-free-hero.png` embed REMAINS.
- The surrounding prose now makes the identical-output point in WORDS — it states that a
  plain-PHP theme and a Sage/Blade theme produce the same frontend output from the same
  `$data`/`$sekAttr` pair, so a single rendered example suffices (the difference is the
  template code, not the render). A page that simply deleted the second image without
  reworking the prose to carry the point is an `iterate` finding.

## Phase 3 — Manifest two-way reconcile (enumerate-then-reconcile)

Read the generator handoff's reconcile evidence, then independently re-run the
inventory-independent enumeration and confirm the two-way index closes:

```bash
rg -n 'frontend-render-premium-cta|frontend-render-free-hero' docs-site/src/content/docs/
rg -n -A12 'id: frontend-render-premium-cta' docs-site/src/assets/screenshots/manifest.yaml
rg -n -A12 'id: frontend-render-free-hero' docs-site/src/assets/screenshots/manifest.yaml
```

Confirm:

- `frontend-render-premium-cta` is now embedded by exactly ONE page (`render-pipeline.mdx`),
  and its manifest `consumedBy` is exactly `[defining-sections/render-pipeline]` — the
  `core-concepts/handles-and-blade` entry was removed. An embed count that disagrees with
  `consumedBy` (orphaned record, or a stale `handles-and-blade` entry left in `consumedBy`) is
  an `iterate` finding.
- `frontend-render-free-hero` is still embedded by exactly TWO pages
  (`sections-and-fields.mdx` + `handles-and-blade.mdx`) and its `consumedBy` still lists both.
- The PNG `docs-site/src/assets/screenshots/frontend-render-premium-cta.png` still EXISTS on
  disk (`ls -l` it; non-zero) — it must NOT have been deleted (it survives because
  render-pipeline still consumes it).

## Phase 4 — No collateral edits

Confirm the diff touched only `handles-and-blade.mdx` and `manifest.yaml` (no other page
prose, no PNG deletions, no source edits). A stray edit outside those two files is an
`iterate` finding.

## Verdict

`pass` only when: docs-build is green; the premium-cta embed + lead-in are gone and the
free-hero embed remains; the prose carries the identical-output point in words; the manifest
is a clean two-way index (premium-cta consumed by render-pipeline only, matching `consumedBy`;
free-hero unchanged); the PNG still exists on disk; and no collateral files changed. Otherwise
`iterate` (`fail` on iteration 3). Capture command output verbatim in the `errors` array per
`.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT modify files, run git state-changing commands, or spawn sub-agents. Write a brief
process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
