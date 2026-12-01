## Session 5 - 2026-08-17T17:00:00Z

### Task: ffr-1-review - Phase 1 review — Astro playground foundation go/no-go gate
**Status**: passed
**Complexity**: 1hr

### What was done

Phase 1 review and remediation closed out. The review step examined all four Phase 1 implementation tasks (`ffr-1-1`, `ffr-1-2`, `ffr-1-3`, `ffr-1-4`) against the spec's core assumption that Astro's static output plus clean routes can preserve the visual gate's guarantees with acceptable rework to the nav, floor, and motion scripts. The reviewer conducted independent end-to-end validation: fresh `npm run design:build` plus `astro preview` plus live agent-browser gate-script runs, confirming byte-identical determinism (`md5 = 19daed96b31056bf1a933463ea338439`), token-layer integrity at first paint (`--sek-color-primary`), and all four motion risk surfaces (served-root retargeting, stylesheet matching, `?direct` removal, determinism-rule preservation). The go/no-go verdict was **GO**. The human reviewed the findings and chose **REQUEST_CHANGES: fix all**, affirming the go/no-go but requiring every code finding to be remediated before Phase 2 begins. The review-fix step applied all remediation, and this documentation session records the settled state.

### Review findings and remediation

The review report identified three code findings: one Medium (M1), two Low (L1, L2).

**M1 (Medium)**: Assumption Validation Log row A1 in `spec.md` still read `Pending` after the GO verdict. The aggregate ffr-1-1..1-4 evidence plus the reviewer's independent reproduction constitute the authoritative closure moment for A1. Remediation fixed: `spec.md` Assumption Validation Log row A1 `Current Status` → `Confirmed`; `Validated When` → "Phase 1 (ffr-1-review, 2026-08-17)"; `Outcome` → detailed closure evidence (byte-identical determinism cross-session, live floor run, live motion determinism-escape `longestDurationMs: 1000`, all four motion risk surfaces). A single clean row edit, scoped and verified via `git diff -- spec.md`.

**L1 (Low)**: Non-canonical inline coordination marker in `scripts/generate-playground-nav.mjs:8`. The marker used `COORDINATION-NOTE (open, ffr-1-2):` form, which does not match a source-tree `rg 'COORDINATION-NOTE \(open\)'` sweep. Remediation fixed: normalized to canonical greppable form `COORDINATION-NOTE (open): [ffr-1-2] …`, preserving the deferred-to-Phase-7 routing text.

**L2 (Low)**: Unstyled generated `dist/index.html` nav shell. The shell's original `<link>` to a static stylesheet cannot work under Astro's build-then-serve model; stylesheets are compiled to hashed `_astro/` bundles with no stable path. Remediation fixed: took the human-decision-approved **explicit-ownership deferral path**, not a committed-static-stylesheet approach. Assigned ownership to Phase 7 (`ffr-7-1`), which already re-scaffolds this exact file. Recorded durably as a canonical, greppable `COORDINATION-NOTE (open): [ffr-7-1] …` marker in the generator's header, co-located with the L1 marker so a future source-tree sweep by Phase 7 finds both coordination notes.

### Human decisions

**Decision 1 (Code Findings + Astro Go/No-Go)**: Verdict **REQUEST_CHANGES — fix all**. The Astro go/no-go verdict is affirmed as **GO**; request means all findings (Low included) are to be fixed before Phase 2 begins. All three findings routed to the review-fix step; all successfully applied.

**Decision 2 (Lessons)**: Approve both Section 2 recommendations. (1) New lesson `migration-deleted-fixture-implicit-ordering-edge` (category: process, weight: 2) — created as `.context/praxis/lessons/migration-deleted-fixture-implicit-ordering-edge.md` with full detail file per the template. Captures the pattern that a migration deleting a fixture a sibling's committed test reads creates an implicit ordering edge among siblings sharing a full-suite gate; evidence from ffr-1-1's deletion of `playground/website/home/variant-a.html` which reddened `design-motion.test.ts` (ffr-1-4's file), blocking ffr-1-2's full-suite validations despite DAG-parallel eligibility. (2) Approve optional enrichment to `section-callsites-must-mirror-reconciliations-recursive-descent` (w5, no weight change) — appended a one-clause note to the lesson's summary field that the recursive-descent discipline generalizes to any config-/structure-driven tree consumer (e.g., ffr-1-2's filesystem-tree nav scanner recursing the built `dist/` tree), not only React/PHP section-instance descents.

**Decision 3 (Template Catalogue)**: Approve both Section 3 recommendations. (1) Rec 1: Codify the recurring 4/4 customisation cluster (empty `context[]`; runtime-read list; predecessor-output section; `documentation/deviation.md`; widened validations) as a named generator profile. Created new file `.context/praxis/templates/generator/canonical-file-rework-against-predecessor.md` (sibling-file approach chosen over in-general.md block for clarity and to support a clean composition-diagram subsection). (2) Rec 2: Added named optional evaluator step `## Bespoke runtime-integration check` to `.context/praxis/templates/evaluator/prompt.md`, documenting a live-command reproduction gate distinct from phase 2's `browser` flow, with a documented Read-verify fallback for when the live environment is unavailable. Composition diagram `.context/praxis/templates/composition-diagram.md` updated: new template file added with subsection and reference entries; evaluator section updated documenting the new step.

### Remediation applied

**Code changes** (executed by review-fix step):

1. `.context/praxis/specs/frontend-flow-restructure/spec.md` — M1 closure: one-row AVL edit, A1 `Current Status` → `Confirmed`, `Validated When` and `Outcome` cells populated with detailed closure evidence.
2. `scripts/generate-playground-nav.mjs:8` — L1 fix: two-marker normalization (ffr-1-2 explicit marker + new ffr-7-1 deferral marker) to canonical greppable form `COORDINATION-NOTE (open): […]`.

**Meta/Config changes** (executed by review-fix step):

1. `.context/praxis/lessons/index.yaml` — incremented `total_lessons` 72 → 73; appended new lesson entry for `migration-deleted-fixture-implicit-ordering-edge` (id, timestamp, category, weight 2, summary).
2. `.context/praxis/lessons/migration-deleted-fixture-implicit-ordering-edge.md` — created new detail file per `templates/lesson-detail.md` structure.
3. `.context/praxis/lessons/index.yaml` — appended note to `section-callsites-must-mirror-reconciliations-recursive-descent` summary field (w5, no weight change).
4. `.context/praxis/templates/generator/canonical-file-rework-against-predecessor.md` — created new template file codifying Rec 1.
5. `.context/praxis/templates/evaluator/prompt.md` — added `## Bespoke runtime-integration check` step between Phase 2 and Phase 3 (Rec 2).
6. `.context/praxis/templates/composition-diagram.md` — updated three sections (new template subsection for canonical-file-rework; new template reference entry; updated evaluator subsection + reference documenting the new step).

### Validation

All validations run by review-fix step passed cleanly. The only executable-tree change was comment-only (COORDINATION-NOTE lines in `generate-playground-nav.mjs`'s header; no logic change). Full test suite re-ran and confirmed stable.

| Check | Result | Notes |
|-------|--------|-------|
| Type-check | PASS (exit 0) | `npm run type-check` |
| Lint | PASS (exit 0) | `npm run lint` |
| Tests (full) | PASS — 2123/2123 | No regression from remediation |
| Build (plugin) | PASS (exit 0) | `npm run build` |
| Build (Astro) | PASS (exit 0) | `npm run design:build` |

### Go/No-Go Outcome

**VERDICT: GO — Phase 1 passed, Phase 2 may proceed.** Astro's static output plus clean routes preserve the visual gate's guarantees with acceptable rework to the nav, floor, and motion scripts. Byte-identical determinism proven cross-session. Token layer at first paint confirmed. Live floor and motion runs passed. All four motion risk surfaces verified and solved. No stop-and-rethink signal. A1 closed to Confirmed based on aggregate evidence.

### Coordination notes and deferrals

**Open coordination note (re-carried to Phase 7)**: `.frameworks/frontend/routes/init/SKILL.md` — The DRIFT-GUARD inline infra mirrors (five files) require co-update with any corresponding real file. Phase 7 (`ffr-7-1`) owns the mirror rework and will re-scaffold the altitude structure plus Astro playground project (documented in `ffr-7-1` task). Both Phase 1 coordination note registrations (ffr-1-1 infra migration; ffr-1-2 nav rework) correctly deferred and neither falsely closed.

**Open coordination note (L2 deferral to Phase 7)**: `scripts/generate-playground-nav.mjs:1` — Unstyled generated nav shell (`dist/index.html`) deliberately deferred to `ffr-7-1` (init route rework), which already re-mirrors and re-scaffolds this exact file. Avoiding redundant second mirror cycle by collocating the styled-shell decision there. Marker is canonical, greppable `COORDINATION-NOTE (open): [ffr-7-1] …` format per source-sweep discipline.

### Lessons applied

No lessons were directly applied to the documentation step itself; the review and review-fix steps applied the lessons listed below to their work:

- `migration-deleted-fixture-implicit-ordering-edge` — NEW, created during review-fix. Captures the pattern surfaced during Phase 1 discovery: ffr-1-1's fixture deletion created an implicit ordering edge among siblings sharing the full-suite gate, despite the DAG showing them parallel-eligible.
- `section-callsites-must-mirror-reconciliations-recursive-descent` (w5) — ENRICHED during review-fix. Summary note added generalizing the discipline to any tree consumer (not only section descents).

### Next action

Phase 1 is complete. Phase 2 (`ffr-2-1`: Author composition-model reference) may begin immediately. All findings resolved; no residual work; no re-review recommended (remediation was mechanical: AVL cell close, two comment-only markers, metadata/lesson edits, two prompt-template additions).

---
