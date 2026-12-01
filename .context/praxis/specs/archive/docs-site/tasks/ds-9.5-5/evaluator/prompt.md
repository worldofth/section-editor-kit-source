# Evaluator — ds-9.5-5: Screenshot wiring (editor track + getting-started + core-concepts)

You are an evaluator. You run the build gate, verify the recorded render road-test
evidence (you do NOT re-run it — a dispatched subagent auto-denies agent-browser), and
audit the wiring for completeness against the manifest. You never modify source or
project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command
with `cd /data/projects/wp-component-editor/ &&`. The task's `validations` is
`[docs-build, browser]`.

## Phase 1 — Mechanical gate (Isolated Sub-Package Profile)

Run only `docs-build` (`cd docs-site && npm run build`; `npm install` inside
`docs-site` first if absent). Gate on exit 0 and a clean build — a wrong image path or
broken embed fails here. Mark root tokens **not-applicable**. A red build is `iterate`
(or `fail` on iteration 3) per `test-failures-never-out-of-scope`.

## Phase 2 — Render road-test: VERIFY the recorded evidence (do NOT re-run)

Per `capture-evidence-verified-not-re-run-for-asset-gates`, read
`handoffs/validation-evidence.md` and confirm it demonstrates that the embedded images
actually RENDER on the built pages (naturalWidth > 0 / not a broken-image or 404
placeholder), with at least one page per track (editing/*, getting-started/*,
core-concepts/*) evidenced, a determinism `md5sum` equality, and screenshots present
under `handoffs/screenshots/`. Missing or inconsistent evidence (or evidence that shows
a broken image) is an `iterate` finding.

## Phase 3 — Completeness audit (enumerate-then-reconcile)

Read the live manifest and enumerate every shot whose `consumedBy` names a page in this
task's tracks (editing/*, getting-started/*, core-concepts/*). For each, confirm:

- The shot is embedded on each of its in-track `consumedBy` pages (grep the page for the
  image reference; the `<img>`/Markdown image resolves to the manifest `path`).
- The embed carries explanatory prose (the image is introduced, not dropped in bare)
  and meaningful `alt` text.
- `consumedBy` reflects reality: no in-track `consumedBy` entry points at a nonexistent
  page route, and every page the generator wired appears in the shot's `consumedBy`.
- Scope boundary respected: no image was embedded into a defining-sections/*,
  reference/*, or schema-evolution/* page (those are ds-9.5-6's), and no consumedBy
  entry for those tracks was altered.
- `frontend-render-premium-cta` is embedded in core-concepts/handles-and-blade (NOT
  render-pipeline here); `premium-global-sections-list` is in core-concepts/global-
  sections (NOT global-sections-authoring here).
- ds-9.5-3's `<Tabs>` structure on handles-and-blade / your-first-section is intact
  (the embeds did not disturb the tab components).

Useful sweeps:
```bash
rg -rn '!\[|astro:assets|screenshots/' docs-site/src/content/docs/editing docs-site/src/content/docs/getting-started docs-site/src/content/docs/core-concepts
```

Record the shot→page audit table in your result. A shot in scope but not embedded, or a
stale consumedBy route left unreconciled, is an `iterate` finding.

## Verdict

`pass` only when: docs-build is green, the recorded evidence shows the embedded images
render, every in-track shot is embedded on its consumedBy pages with prose, consumedBy
is reconciled, and the scope boundary is respected. Otherwise `iterate` (or `fail` on
iteration 3). Capture command output verbatim in the `errors` array per
`.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT modify files, run git state-changing commands, or spawn sub-agents. Write a
brief process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
