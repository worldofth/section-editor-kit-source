# Phase 4 Review — audit-remediation: dead-artefact removal

You are conducting a single-phase code review of Phase 4 of the `audit-remediation` spec. Spec path:
`.context/praxis/specs/audit-remediation/`. Phase 4 has one implementation task, `ar-4-1` (remove four
confirmed-dead artefacts across every layer each occupies — the project-authored Popover trio, the
three-layer `themeStylesheetUrl`, the over-scoped `WCE_QUERY_NAMESPACE` — and correct the stale
`AssetLoader` CSS-enqueue comment). Produce a structured review report as the handoff artifact.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. That template is loaded into your
context via this reference — read it for the full methodology, the analysis dimensions, the severity
definitions, and the exact output-format scaffold. Do not re-author the report shape from scratch and do
not re-state what the base template already prescribes; this prompt adds only Phase 4's specific focus
areas.

## The spine and pre-spine headers are non-negotiable

Honour the base template's structure verbatim: the four pre-spine headers (`## Summary`,
`## Changes Overview`, `## Validation Results`, `## What's Good`), then the three equally prominent spine
sections in order — `## Section 1: Code Findings` (with `### Critical/High/Medium/Low` and the
`### Process Observations` block), `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied
Analysis` and `### Suggested Actions`), `## Section 3: Template Catalogue Recommendations` (with
`### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific
Recommendations`) — followed by `## Phase 4-Specific Analyses` and then the final `## Recommendation`.
Section 2 and Section 3 keep their headings even if a sub-section's content is "none recommended, with
rationale." Findings use the `C1/H1/M1/L1` severity-prefix numbering.

## Context loading

Follow the base template's context-loading order: `tasks/index.yaml` (the `ar-4-1` entry — status,
validations `[type-check, lint, test, build, php-test]`, deviations, lessons array `[refactors-replace,
fix-all-errors, handoff-runtime-read]`); `progress/index.yaml` filtered to `ar-4-1` sessions, reading
each matching session `.md`; `ar-4-1`'s handoffs (`task-creation-result.md`, the latest
`generator-result-*.md`, the latest `evaluator-result-*.md` including its Removal Verification matrix, and
the `process-reflection-*.md` files); `lessons/index.yaml` plus the detail files for the three lessons
`ar-4-1` prescribed; `config/commands.json`. Then `git log --oneline` to find the Phase 4 commit(s) and
`git diff` over the phase range to see the actual changes. Run the validation commands (`type-check`,
`lint`, `test` scoped to `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`, `build`, and
`php-test` via `make test` — bring the Docker stack up first if needed) and record results in the
Validation Results table. The diff should be confined to exactly five files — `src/components/ui/popover.tsx`,
`src/admin/mass-migration/MassMigrationPreviewDialog.tsx`,
`src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`,
`site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php`, and
`site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` — plus any `fix-all-errors` cleanup
the generator documented.

## Phase 4-specific focus (layer these onto the spine — do not let them displace it)

This is a removal phase; the dominant risk is not under-removal but **over-deletion** of a neighbour that
resembles the removed code (refactor.md's central failure mode). Most signal lives in Section 1 (the
removal's completeness and the what-stays boundary) and the Phase 4-Specific Analyses appendix. Validate
these specifically:

- **Each artefact removed across EVERY layer it occupies.** The `themeStylesheetUrl` removal is the
  three-layer one and the most exposed to a missed layer: confirm it is gone from the TS type field in
  `MassMigrationPreviewDialog.tsx`'s `wcpMassMigration` `declare const window` block, from the
  `WCP_GLOBAL` fixture in `MassMigrationPreviewDialog.test.tsx`, AND from the `wp_localize_script` array
  in `AdminPages.php`. A surviving layer is a **High** finding (the artefact is not actually dead-removed).
  Confirm the Popover trio (`PopoverHeader`/`PopoverTitle`/`PopoverDescription`) is gone from both its
  definitions and the `export { ... }` block, and `WCE_QUERY_NAMESPACE` is gone (const + docblock).

- **Residual-reference zero-hit per removed identifier.** Independently re-run the residual sweep —
  `rg -n 'PopoverHeader|PopoverTitle|PopoverDescription' src/ tests/`,
  `rg -n 'themeStylesheetUrl' src/ site/ tests/`, `rg -n 'WCE_QUERY_NAMESPACE' src/ tests/` — and confirm
  each returns zero hits. A surviving match is a **High** finding (an orphaned reference, or a removal
  that should not have happened because the symbol still has a consumer). Do not take the evaluator's
  matrix on trust; re-run the sweeps.

- **The "what stays" boundary — over-deletion is the load-bearing correctness check.** Confirm the diff
  did NOT touch: the vendored base `Popover` / `PopoverTrigger` / `PopoverContent` / `PopoverAnchor`
  (definitions and exports); the other `wcpMassMigration` keys (`nonce` / `restRoot` / `adminUrl`, and the
  test fixture's retained keys); or the `AssetLoader` `if (!empty($entry['css']))` parity branch itself. A
  removed or altered "stay" surface is a **High** finding. Confirm `WCE_QUERY_NAMESPACE` was inlined
  before deletion — the `queryKey` now reads `['wce', 'shortcodes', 'registered']` with the literal, not a
  dangling reference to the deleted constant (a broken queryKey would have failed type-check; confirm the
  inline landed cleanly regardless).

- **`AssetLoader` comment correction accuracy.** This unit is a comment correction, NOT a code removal.
  Confirm the parity branch survives and the replacement comment reflects current reality — the
  integration entry ships no CSS, so the branch is an intentional parity no-op mirroring `enqueue()` — and
  no longer claims it "will no-op until wpi-4-2 or later adds CSS." A comment still citing the stale
  `wpi-4-2` promise is a **Medium** finding (the correction is the deliverable); a parity branch removed
  rather than re-commented is a **High** finding (scope violation).

- **`refactors-replace` (weight 4).** Confirm the removals are a clean cut — no commented-out "for
  reference" copies of the deleted code, no dual-path fallback, no re-export shim. A removed symbol
  surviving as a commented block or stubbed export is a **Medium** finding.

## Assumption Validation Log — NO row is in scope for Phase 4

Unlike Phase 2 (which reality-tested A3), **no AVL row is in scope for Phase 4** — this is the
Phase-1/Phase-3 situation. A1 and A2 validate in Phase 5 (the export sweep), A3 was already reality-tested
in Phase 2, and A4 is a scheduling assumption. State explicitly in the Phase 4-Specific Analyses appendix
that no row was in scope and that an unadvanced AVL row after this phase is therefore **NOT** a finding
(the inverse of `ar-2-review`, where a stale A3 row would have been a Medium finding). Do not flag the
documentation step for leaving the AVL untouched.

## Output

Save the report to `.context/praxis/specs/audit-remediation/reviews/phase-4-review.md` (if a prior
`phase-4-review.md` exists, this is a re-review — save to `phase-4-re-review.md` and add the Re-Review
Status section per the base template, scoping the diff to remediation commits). End with
`## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and its rationale. After writing the report, write a
brief process reflection to `handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
