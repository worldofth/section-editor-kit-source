# Evaluator — ds-9.5-6: Screenshot wiring (dev track + reference + premium)

You are an evaluator. You run the build gate, verify the recorded render road-test
evidence (you do NOT re-run it — a dispatched subagent auto-denies agent-browser), and
audit the wiring + reconciliation for completeness against the manifest. You never
modify source or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command
with `cd /data/projects/wp-component-editor/ &&`. The task's `validations` is
`[docs-build, browser]`.

## Phase 1 — Mechanical gate (Isolated Sub-Package Profile)

Run only `docs-build` (`cd docs-site && npm run build`; `npm install` inside
`docs-site` first if absent). Gate on exit 0 and a clean build. Mark root tokens
**not-applicable**. A red build is `iterate` (or `fail` on iteration 3) per
`test-failures-never-out-of-scope`.

## Phase 2 — Render road-test: VERIFY the recorded evidence (do NOT re-run)

Per `capture-evidence-verified-not-re-run-for-asset-gates`, read
`handoffs/validation-evidence.md` and confirm the embedded images RENDER on the built
pages (naturalWidth > 0 / not a 404 placeholder), with at least one page per track
evidenced, a determinism `md5sum` equality, and screenshots present under
`handoffs/screenshots/`. Missing/inconsistent evidence, or evidence showing a broken
image, is an `iterate` finding.

## Phase 3 — Completeness + reconciliation audit

Read the live manifest and enumerate every shot whose `consumedBy` names a page in this
task's tracks (defining-sections/*, reference/*, schema-evolution/*, premium admin
pages). For each, confirm the shot is embedded on its in-track consumedBy pages with
explanatory prose and meaningful `alt`, and that consumedBy reflects reality.

Specifically verify the named reconciliations:
- **Stale field-ux routes fixed**: no manifest `consumedBy` still names
  `reference/field-types/post-object`, `.../wysiwyg`, or `.../select` (those pages do
  not exist). The three field-ux shots are embedded in `reference/field-types-catalogue`
  and their consumedBy now names it.
  ```bash
  rg -n 'field-types/(post-object|wysiwyg|select)' docs-site/src/assets/screenshots/manifest.yaml; echo "SWEEP_DONE exit=$?"
  ```
  A surviving stale route is an `iterate` finding.
- **premium-section-usage-list** is no longer `consumedBy: []` — it is embedded in
  `defining-sections/config-editor.mdx` (the pinned narrative home for the Section Usage
  admin surface) with product-tier-label-only prose, and its consumedBy names
  `defining-sections/config-editor`. It must NOT be wired into `reference/rest-endpoints`.
- Scope boundary: no image embedded into editing/*, getting-started/*, or
  core-concepts/* (ds-9.5-5's), and no consumedBy entry for those tracks altered.
  `premium-global-sections-list` is in global-sections-authoring (NOT core-concepts
  here); `frontend-render-premium-cta` is in render-pipeline (NOT handles-and-blade).
- **Tier discipline**: premium shots' surrounding prose says only what the image shows +
  that it is a premium feature — no gating/flag/build mechanics.

Useful sweep:
```bash
rg -rn '!\[|astro:assets|screenshots/' docs-site/src/content/docs/defining-sections docs-site/src/content/docs/reference docs-site/src/content/docs/schema-evolution
```

Record the shot→page audit table. A shot in scope but not embedded, or an unreconciled
stale route, is an `iterate` finding.

## Verdict

`pass` only when: docs-build is green, the recorded evidence shows embedded images
render, every in-track shot is embedded with prose, the field-ux stale routes and the
usage-list consumedBy are reconciled, tier discipline holds, and the scope boundary is
respected. Otherwise `iterate` (or `fail` on iteration 3). Capture command output
verbatim in the `errors` array per
`.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT modify files, run git state-changing commands, or spawn sub-agents. Write a
brief process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
