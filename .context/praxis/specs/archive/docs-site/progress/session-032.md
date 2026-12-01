# Session 32 — ds-9.5-8: Source-path & build-internal scrub

**Task:** ds-9.5-8: Source-path & build-internal scrub

**Date:** 2026-09-15

**Status:** passed

**Type:** documentation

**Generator & Evaluator:** Both completed. Generator delivered 11 target-page edits; Evaluator returned `pass` verdict on iteration 1.

## Deviations from Plan

### Deviation 1 — `reference/sek-yml.mdx` edited (out-of-list scope correction)

The generator edited `reference/sek-yml.mdx` (not on the original 11-page target list) to remove the "Verified live values" showcase-theme table. The task prompt's own disposition table explicitly names this table for removal (`"Verified live values" showcase-theme table — remove`), and a repo-wide case-insensitive search (`rg -ni "verified live" docs-site/src/content/docs`) found it in exactly one place: `reference/sek-yml.mdx` lines 22–32.

**Classification:** Finding-corrects-assumption; `pre_approved: true`, `budget_counted: false`.

**Rationale:** The target-page list omission was a bookkeeping gap, not a deliberate exclusion. The page is a natural sibling of two named target pages (`defining-sections/sek-yml.mdx`, the narrative counterpart it cross-links to; and `reference/configuration.mdx`, the same "exhaustive reference" pattern), and it is not named among the explicit out-of-scope areas (CLI pages / getting-started / core-concepts, each with a named owning task). Given the disposition instruction is unambiguous about locating and removing this specific table, and no other page in the docs site contains it, the generator's treatment was correct: removed only the "## Verified live values" heading, its table, and its explanatory paragraph. No other content on that page was touched. This is recorded as a deviation for audit-trail completeness; the edit was pre-approved by the disposition instruction itself.

## Disposition Shifts

No patterns challenged or reinforced. The core discipline (enumerate-then-reconcile-for-completeness-contracts) held throughout: the generator ran the prescribed regex across all 11 target files, then additionally read every page in full per the task's own "plus a read of each page" clause. This full-read discipline surfaced two items the regex missed (the `RestController.php` provenance note in rest-endpoints.mdx and the dangling cross-reference in json-schema.mdx), and both got corrected with explicit table rows rather than silent fixes. The 24-row durable reconciliation table in the generator handoff is auditable structurally.

## Coordination Notes

COORDINATION-NOTE (closed: ds-9.5-review): [ds-9.5-1] defining-sections/cli.mdx — `site/web/app/themes/` path leak at lines 42 and 47 (resolved: layout-agnostic reframe applied by review-fix; path token eliminated, residue = 0, verified truthful against cli/lib/config.js)

## Assumption Validation Log

Read `spec.md` at `.context/praxis/specs/docs-site/spec.md` to confirm AVL presence:

```
$ rg -n 'Assumption Validation Log' spec.md
```

No Assumption Validation Log section found in spec.md. Per template guidance, this phase's evidence closes no assumption rows. Recorded as explicit disposition: this scrub task produces only a reframing of internal exposition (src/scripts/main.tsx/cli/README citations → behaviour descriptions, docs-self-edit notes removed, repo example paths fixed). It does not exercise any assumptions about the docs site's semantics, correctness, or user-facing API surface — all such assumptions were exercised and confirmed or refined in earlier phases (ds-3-1/ds-6-1/ds-8-1 phases). This task is pure hygiene and documentation audit, not assumption validation. The public API surface (REST routes, .sek.yml keys, hook/filter names, helper functions) was read-only verified, not tested — assumption closure around those surfaces remains from earlier phases.

## Lessons Applied

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — The generator applied this exactly as prescribed: ran the given regex across all 11 target files, then additionally read every page in full rather than trusting the regex as exhaustive. The full read surfaced two items the regex missed (the `RestController.php` provenance sentence in `rest-endpoints.mdx` and the dangling cross-reference in `json-schema.mdx`). Every hit landed in the durable 24-row reconciliation table, not just prose narrative. The completeness claim is auditable structurally. Evaluator independently verified the table via Phase 4 spot-read and Phase 2 prose sweep.

- **`test-failures-never-out-of-scope`** (weight 5) — The generator ran the full `docs-site` build after every content change and confirmed a green exit code (0) before treating the task as complete. The evaluator re-confirmed the build green. Zero build-break was handed forward — per project rule, that outcome is load-bearing, not incidental.

## Residue Self-Check (Mechanical Verification)

All sweeps from the generator handoff were independently re-confirmed by the evaluator:

**Sweep 1 (scrubbed internal citations absent, import lines excluded):** `rg exit 1` (no matches) across all 11 target + 1 deviation page.

**Sweep 2 ("verified live values" table removal repo-wide):** `rg -ni "verified live"` returned exit 1 (zero matches anywhere in docs tree).

**Sweep 3 (load-bearing `_generated` imports survive):** Both counts (43 + 3) match pre-edit counts; build emits "43 field-type fragment(s)" confirming render integrity.

**Task-level deviation array population:** One deviation entry (Deviation 1) appended to tasks/index.yaml ds-9.5-8 task entry. Verified via `rg '^\s*deviations: \[\]'` excludes ds-9.5-8.

**Coordination note grep:** `rg -n 'COORDINATION-NOTE \(open\)' session-032.md` returns one matching line (the cli.mdx carry-forward).

## Diagrams

None — skipped per task prompt.

## Docs-Build Validation

```
$ cd docs-site && npm run build
...
10:21:52 [build] 33 page(s) built in 1.28s
10:21:52 [build] Complete!
BUILD_EXIT=0
```

Green. Per `test-failures-never-out-of-scope`, no red build was handed forward.

## Reflection

The documentation step is a pure recording pass: the generator completed a tightly-scoped regex+prose sweep, the evaluator confirmed it met all gate conditions, and the documentation step records the disposition in durable form for audit-trail integrity. The one deviation (out-of-list page edit) surfaces cleanly as a finding-corrects-assumption situation: the disposition instruction was unambiguous about the target table, the table existed nowhere else, and the page lies outside the named out-of-scope boundaries. Recording it with `pre_approved: true` and `budget_counted: false` preserves the audit trail without inflating the deviation budget. The open coordination note (cli.mdx path leak) is a faithful carry-forward of the generator's own flagged observation, with a clear owner (ds-9.5-1, already passed) and a path to resolution (phase-9.5 review or downstream task). No friction; purely mechanical recording.
