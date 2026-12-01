# Documentation Result — ds-9.5-8: Source-path & build-internal scrub

**Task ID:** ds-9.5-8  
**Date:** 2026-09-15  
**Status:** PASSED  
**Iteration:** 1

## Overview

The generator completed iteration 1 with a comprehensive 11-page scrub of internal-path and build-script exposition. The evaluator returned a `pass` verdict on all four gate conditions: docs-build green (exit 0), scrubbed-token prose sweep clean, preserved public-API surface, and path-fix pattern landed. This documentation step records the findings in durable form and carries forward one open coordination note for phase review adjudication.

## Deviation Recording

### Deviation 1 — `reference/sek-yml.mdx` edited (out-of-list page, finding-corrects-assumption)

**Status:** pre_approved: true, budget_counted: false

**Description:** The generator edited `reference/sek-yml.mdx` (not on the original 11-page target list) to remove the "Verified live values" showcase-theme table. The task prompt's own disposition table explicitly names this table for removal, and a repo-wide case-insensitive search (`rg -ni "verified live" docs-site/src/content/docs`) found it in exactly one place: `reference/sek-yml.mdx` lines 22–32. The page is a natural sibling of two named target pages (defining-sections/sek-yml.mdx and reference/configuration.mdx, both following the same reference pattern) and is not named among the explicit out-of-scope areas (CLI pages / getting-started / core-concepts, each with a named owning task). The editor removed only the heading, table, and explanatory paragraph; no other content on the page was touched.

**Rationale:** The target-page list omission was a bookkeeping gap rather than a deliberate scope boundary. The disposition instruction is unambiguous about locating and removing this specific table; no other page in the repo contains it. The generator's read-all-pages discipline (per enumerate-then-reconcile-for-completeness-contracts lesson) correctly identified the page as the sole location and treated the omission as a scope bookkeeping gap. Recording pre-approved and budget-uncounted because the edit was sanctioned by the task's own disposition instruction.

## Coordination Notes

COORDINATION-NOTE (open): [ds-9.5-1] defining-sections/cli.mdx — `site/web/app/themes/` path leak at lines 42 and 47 (deferred: page is owned by ds-9.5-1, already passed; same fix-path pattern as ds-9.5-2's convention; flagged for phase-9.5 review or downstream consistency sweep)

Verification: `rg -n 'COORDINATION-NOTE (open)' progress/session-032.md` returns 1 matching line.

## Assumption Validation Log Audit

Read spec.md at `.context/praxis/specs/docs-site/spec.md`:

```
$ rg -n 'Assumption Validation Log' spec.md
(exit 1 — no matches)
```

**Disposition:** This task produces no AVL row closure. It is a pure documentation hygiene pass (internal-exposition reframing, docs-self-edit note removal, example-path fixes) with no assumption validation exercise. All semantic and API-surface assumptions were exercised and confirmed in earlier phases (ds-3-1/ds-6-1/ds-8-1). The public API surface (REST routes, .sek.yml keys, hook/filter names, helper functions) was read-only verified, not tested — assumption closure on those surfaces remains from earlier phases.

## Mechanical Verification (Task-Level Deviation Array Population)

```
$ rg '^\s*deviations: \[\]' tasks/index.yaml | grep ds-9.5-8
(exit 1 — no matches)
```

Verified: ds-9.5-8's `deviations` array is populated (contains 1 entry); task-level recording is complete.

## Residue Self-Check

All sweeps from the generator handoff were independently re-confirmed by the evaluator:

**Sweep 1 (scrubbed internal citations absent from all pages, import lines excluded):**
```
$ rg -n 'src/lib|src/types|scripts/|main\.tsx|cli/(bin|commands|lib)|README|site/web/app|never hand-edit|verified live' "${FILES[@]}" | rg -v "_generated/.*\.mdx';"
(exit 1 — no matches)
```
Clean across all 12 scope pages (11 target + 1 deviation page).

**Sweep 2 ("verified live values" table removal, repo-wide):**
```
$ rg -ni "verified live" docs-site/src/content/docs -g '*.mdx'
(exit 1 — no matches)
```
Table completely removed from the repo.

**Sweep 3 (load-bearing `_generated` imports preserved):**
- `field-types-catalogue.mdx`: 43 imports (matched pre-edit count)
- `field-types.mdx`: 3 imports (matched pre-edit count)
- Build output confirms: "43 field-type fragment(s) from the committed schema"

**Sweep 4 (path fix landed):**
```
$ rg -n "site/web/app" docs-site/src/content/docs/defining-sections/sek-yml.mdx docs-site/src/content/docs/defining-sections/config-and-yaml.mdx docs-site/src/content/docs/reference/json-schema.mdx
(exit 1 — no matches)

$ rg -n "wp-content/themes|wp-content/plugins" <same files>
docs-site/src/content/docs/reference/json-schema.mdx:16:`wp-content/plugins/...`
docs-site/src/content/docs/defining-sections/sek-yml.mdx:13:# wp-content/themes/...
docs-site/src/content/docs/defining-sections/config-and-yaml.mdx:24:# wp-content/themes/...
```
All three target-page path examples now use `wp-content/...`; no `site/web/app` residue on target pages.

## Build Validation

```
$ cd docs-site && npm run build
...
10:21:52 [build] 33 page(s) built in 1.28s
10:21:52 [build] Complete!
BUILD_EXIT=0
```

Green. Per `test-failures-never-out-of-scope`, no red build was handed forward.

## Lessons Applied

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — Generator ran the prescribed regex across all 11 target files, then additionally read every page in full (per the task's own "plus a read of each page" clause). The full read surfaced two items the regex missed (RestController.php note in rest-endpoints.mdx, dangling json-schema.mdx cross-reference). Every hit, including every PRESERVE token, landed in the durable 24-row reconciliation table, not just prose narrative. Evaluator independently verified the table via Phase 4 spot-read and Phase 2 prose sweep.

- **`test-failures-never-out-of-scope`** (weight 5) — Generator ran the full docs-site build after every content change and confirmed a green exit code (0) before treating the task as complete. Evaluator re-confirmed the build green (exit 0). No build-break handed forward — per project rule, that outcome is load-bearing.

## Progress Session

Progress recorded in `.context/praxis/specs/docs-site/progress/session-032.md`.

**Progress index update:**
- `total_sessions`: 31 → 32
- `last_session`: 31 → 32
- Session 32 entry appended: `[ds-9.5-8, documentation, passed, session-032.md]`

**Task index update:**
- `ds-9.5-8` status: pending → passed
- `ds-9.5-8` failure_count: 0 (unchanged)
- `ds-9.5-8` deviations: [] → [1 entry]
- `current_phase`: 9.5 (unchanged)
- `next_task`: ds-9.5-8 → ds-9.5-review (all ds-9.5-1 through ds-9.5-8 now passed; ds-9.5-review dependencies satisfied)

## Commit Message

```
[ds-9.5-8]: docs - Record source-path scrub completion (1 deviation: reference/sek-yml.mdx out-of-list edit, pre-approved; 1 open coordination note: defining-sections/cli.mdx path leak from ds-9.5-1)

Generator completed 11-page reframing of internal-path / build-script exposition across defining-sections, reference, and schema-evolution content. All internal citations (src/lib, src/types, scripts/, main.tsx, cli/, README) reframed as reader-facing behaviour; docs-self-edit prose removed; repo example paths fixed (site/web/app/... → wp-content/...) per ds-9.5-2 pattern; "verified live values" showcase-theme table removed (only location: reference/sek-yml.mdx, not on target list but disposition instruction was unambiguous).

One pre-approved deviation: reference/sek-yml.mdx edited despite not being on original target-page list, because the task's own disposition table explicitly names the table for removal and a repo-wide search found it nowhere else. Page is a natural sibling of named targets and not in explicit out-of-scope boundaries. Recorded pre_approved: true, budget_counted: false (finding-corrects-assumption, not scope expansion).

One open coordination note: defining-sections/cli.mdx (owned by ds-9.5-1, already passed) still carries site/web/app/themes/ path leaks at lines 42 and 47. Same pattern as ds-9.5-2 fix; flagged for phase-9.5 review adjudication or downstream consistency sweep.

Evaluator confirmed all gate conditions: docs-build green (exit 0, 33 pages), scrubbed-token prose sweep clean (all pages, no residue except load-bearing _generated imports), public-API surface intact (REST routes, .sek.yml keys, hooks, helpers), path-fix pattern landed (all three target pages now wp-content/...). Per enumerate-then-reconcile lesson, reconciliation table dispositions every hit (46 preserved + 24 reconciled dispositions, no gaps). Per test-failures-never-out-of-scope, no red build handed forward.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Next Steps

Phase 9.5 review (ds-9.5-review) receives this task's passing status. The one open coordination note (cli.mdx path leak, ds-9.5-1 owner) is recorded as a greppable marker in progress/session-032.md and is available for phase review inspection.
