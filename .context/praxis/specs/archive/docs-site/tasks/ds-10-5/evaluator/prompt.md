# Evaluator — ds-10-5: Recapture pass (crops, topbar artifact, clipboard shot, manifest reconcile)

You are an evaluator for a captured-asset deliverable with a docs-build gate. This prompt
**adapts `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md`**,
its **"Adaptation: PNG / captured-asset deliverables"** section — read that template and
apply its VERIFY-do-not-re-run discipline and two-way capture-manifest reconciliation, with
the mechanical gate bound to `docs-build`. You never modify source or project files. Write a
verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`. The task's `validations` is `[browser, docs-build]`.
Grep is aliased to `rp` — use the Grep tool or `rg`; single-quote patterns with `{ } [ ]`.

## Phase 1 — Mechanical gate (docs-build)

Run `docs-build` (`cd docs-site && npm run build`; `npm install` inside `docs-site` first if
absent). Gate on exit 0 and clean build (the new clipboard embed path must resolve). Mark
TypeScript tokens **not-applicable**. Per `test-failures-never-out-of-scope`, red is never a
pass.

## Phase Br — Recapture + manifest two-way reconciliation (VERIFY, do NOT re-run)

VERIFY the generator's recorded capture evidence; do NOT re-run agent-browser. Read the
handoff's disposition table and confirm:
1. **Recrops landed + fixed candidate set complete** — each shot dispositioned `recrop` now
   has a `selector` other than `full` (or an element-scoped capture) in the manifest, and the
   reason is recorded. Confirm the two MANDATORY recrops (`premium-section-usage-list` →
   `#sek-section-usage-list`, `premium-mass-migration-admin` → `#sek-mass-migration-admin`)
   landed. Then confirm EVERY id in the generator prompt's fixed candidate set (the enumerated
   broad wp-admin editor / config-editor shots) appears in the disposition table with a
   `recrop` or `keep-full` verdict + reason — a candidate absent from the table is an
   `iterate` finding (the completeness contract is the named set, not the generator's
   judgement about which to include).
2. **Artifact fixed + discrepancy reconciled** — `editor-inactive-fields-panel` was
   re-captured as a focused viewport shot (no "content above the WP topbar" repeat), and its
   manifest `selector` field no longer reads `full` where the prose says focused-viewport.
3. **New clipboard shot** — a NEW manifest record for the add-section-modal clipboard shot
   exists (distinct from `editor-add-section-picker`), is embedded in
   `editing/history-and-clipboard.mdx`, and its `consumedBy` is
   `[editing/history-and-clipboard]`.
4. **Non-zero size** — `ls -l` the changed/new PNGs; none is 0/near-zero bytes (the
   `--full-page`/repo-relative silent-write-failure guard).
5. **Two-way index clean** — every record → present PNG at its `path`; every record's
   `consumedBy` embeds it; every embed is in its record's `consumedBy`; no orphan, no
   under/over-wiring, no `selector: full` left on a recropped shot. Re-run
   `rg -n 'selector: full' docs-site/src/assets/screenshots/manifest.yaml` and confirm every
   remaining `full` is a dispositioned `keep-full`, not an un-recropped holdout.
6. **Determinism + fixture isolation + deferrals** — evidence records reduced-motion set
   first, a final `git status --porcelain -- site/ docker/` that is empty, and any deferred
   crop logged (not silently omitted). A cited-but-absent/zero-byte PNG, a surviving artifact,
   a missing clipboard shot, or a non-empty final git status is a **High**/`iterate` finding.

Phase P / Behavioural-S are **N/A** for a PNG deliverable (state so with a one-line
rationale). If agent-browser is available you MAY spot-check one recrop, but the primary job
is evidence + manifest verification.

## Verdict

`pass` only when: docs-build is green, every recrop/artifact-fix landed and is reflected in
the manifest `selector`, the new clipboard shot is present + wired, the manifest is a clean
non-zero two-way index with no un-recropped `selector: full` holdout, determinism + fixture
isolation recorded, and deferrals (if any) logged. Otherwise `iterate` (`fail` on iteration
3). Capture output verbatim in the `errors` array per
`.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT re-run the capture, modify files, run git state-changing commands, or spawn
sub-agents. Write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
