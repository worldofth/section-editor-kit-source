# Full-Spec Review — frameworks-and-routes

**Review Date**: 2026-04-23  
**Reviewer**: opus full-spec reviewer  
**Recommendation**: APPROVE

---

## Executive Summary

All nine implementation phases of `frameworks-and-routes` passed their individual phase reviews with no Critical or High findings across the entire arc. The spec's central architectural claim — that natural-language routing through CLAUDE.md → frameworks/README.md → frameworks/praxis/routes.md → route file resolves reliably — is structurally validated and in-use. The three-tree boundary (`.claude/` host / `frameworks/praxis/` portable framework / `context/praxis/` project state) holds cleanly; the path-rewrite residual sweep returns exactly one documented hit plus three documented PCRE-snippet preserves, all carved out correctly. The Assumption Validation Log reflects the evidence Phases 1–9 generated: A1 Partially validated, A2 Partially validated, A3 deliberately Pending post-spec, A4 Validated, A5 Validated, A6/A7/A8 Confirmed.

**Closure readiness**: The spec is ready to move from `context/praxis/specs/active.yaml` to `context/praxis/specs/completed.yaml`. No blockers remain.

---

## Code Findings Summary

**Critical**: 0  
**High**: 0  
**Medium**: 0  
**Low**: 2

### Low Findings

**L1 — Deviation-tracking bookkeeping inconsistency in `tasks/index.yaml`**

The top-level `deviation_tracking` block has `current_count: 0` and `tasks_with_deviations: []`, but `far-2-1` has four entries in its `deviations` array and `session-003.md` is registered as `type: deviation`. Session-017 (far-7-1 post-hoc fix) is also `type: deviation`. These deviations are adaptation-class (path-rewrite adjustments, fix-all-errors extensions), not scope deviations, and were validated by Phase 2 review. The per-task deviations arrays carry the real record; the top-level counter is unused. **Disposition**: Accepted as-is at closure.

**L2 — Phase 1 review M1 "file-count contract mismatch" in `project-plan.md`**

Phase 1's review flagged a 25 vs 27 vs 46 vs 48 count mismatch in the plan-text summary, though the implementation built 48 files correctly. This is pure drafting-layer drift without implementation impact. **Disposition**: Accepted as-is at closure.

---

## Validation Results

### Path-rewrite residual sweep (authoritative)

```
rg --pcre2 '\.claude/(lessons|templates|config|references|specs(?!/archive)|diagrams/praxis|diagrams/architecture|diagrams/preview|scripts|context/research|skills)' frameworks/praxis/ context/praxis/
```

**Hits (all documented intentional preserves)**:
- `frameworks/praxis/templates/generator/content-copy-with-path-rewrites.md` — PCRE illustrative snippet
- `frameworks/praxis/templates/generator/skill-implementation.md:33` — Phase-1 documented preserve
- `frameworks/praxis/templates/evaluator/prompt.md` — PCRE illustrative snippet
- `frameworks/praxis/templates/evaluator/content-copy-audit.md` — PCRE illustrative snippet

**Result**: PASS

### Parity diffs

**Lessons** (`diff -qr .claude/lessons/ context/praxis/lessons/`):
- Two files differ by path-rewrite only (Phase 9)
- index.yaml properly backported
- **Result**: PASS

**Templates** (`diff -qr .claude/templates/ frameworks/praxis/templates/`):
- No new divergence post Phase 9
- **Result**: PASS

### Task index coherence

**Status**: 19 passed, 2 pending (far-review-full, far-final), 0 failed  
**Result**: PASS

### Route file inventory

14 directories present: compact-lessons, create-next-task, create-plan, create-spec, create-tasks, generate-diagram, init, manage-progress, manage-tasks, mermaid-diagram, pause, review-progress, review-spec, work-next.  
**Result**: PASS

---

## What's Good

- **Nine clean phase reviews**: zero Critical or High findings across 21 tasks.
- **Routing chain proven in use**: this review itself traversed the chain without error.
- **Three-tree boundary discipline**: project-bleed templates, browser-testing scenarios, project-specific scripts all correctly placed; zero leakage.
- **Assumption Validation Log truthfulness**: every row's status matches referenced phase evidence.
- **Sweep-table auditability**: Phase 1 (48 rows), Phase 2 (18 rows + appendix), Phase 6 (58 rows), Phase 9 (17+1 rows) — all consumable and verified.
- **Evaluator-first pipeline effectiveness**: caught scope violations in Phases 5 and 8 exactly as designed.
- **Post-spec deferral discipline**: R1–R4 recommendations consciously deferred in Phase 9 per user direction; the session-020 "Scope Carve-out" section records the decision.

---

## Lessons and Recommendations

### Lesson Status

All prescribed lessons were applied and evidenced:
- `fix-all-errors` (Phases 1, 6, 9)
- `sweep-table-in-handoff` (Phases 1, 6, 9) — weight bumped 2→3 in Phase 9
- `handoff-runtime-read` (Phases 2, 4, 8, 9)
- `acceptance-criteria` (Phases 3, 4, 5, 7)
- `out-of-scope-validation` (Phases 5, 8)

**No new lessons urgent for closure.** Candidates (`handoff-claim-fidelity`, `slash-syntax-prose-vs-path-reference`, `assumption-validation-log-update-during-review`) deferred to post-spec compact-lessons or the follow-on `praxis-template-catalogue-polish` spec.

### Template Catalogue Disposition

**Phase 8 R1–R4 deferred to follow-on spec**:
- **R1**: Formalise evaluator-first framing in `composition-diagram.md`
- **R2**: Add Phase 1 replacement section to `evaluator/prompt.md`
- **R3**: Add static-context-file guidance to `generator/general.md`
- **R4**: Add iteration-1 fallback guidance to `generator/general.md`

**Rationale**: R1–R4 are template-catalogue evolution recommendations, not acceptance-criteria blockers. Landing them inline would disturb the just-stabilised framework tree. R1 intersects with a second-framework-portability question that is genuinely post-spec. All recommendations are documented in phase-8-review.md for future reference.

**Recommended follow-on scope**: Keep it small (1–2 phases); land R1–R4 plus Phase-9-era observations (`handoff/sweep-table.md` variant, manifest+rubric catalogue pattern, Phase 6 M2 lesson). Title: `praxis-template-catalogue-polish`.

---

## Closure Verdict

**Status**: APPROVE  
**Task Status**: passed  
**Next Task**: far-final

**Rationale for APPROVE**:
1. All nine implementation phases passed with zero Critical/High findings.
2. The Assumption Validation Log is accurate and complete.
3. Path-rewrite sweep returns only documented intentional preserves.
4. Three-tree architectural split holds perfectly.
5. Routing chain resolves and is in active use.
6. No stale findings remain — every Medium from the nine phase reviews has a named disposition.
7. The two Low findings are minor bookkeeping artefacts with no implementation impact.
8. Phase 8 R1–R4 recommendations are appropriately deferred to a follow-on spec.

The spec is coherent and ready for closure. The `far-final` task can proceed to move the spec from active to completed.

---

## Cross-Phase Patterns

- **Sweep-table evolution**: shape adapted from Phase 1 (5 cols) → Phase 9 (classification/decision/reason); each appropriate to scope.
- **Evaluator adaptation**: consistent trajectory from three-phase to six-phase to four-phase; Phase 9 T4 forward-port resolved the `--pcre2` friction.
- **Handoff-runtime-read discipline**: held across Phases 2, 4, 8, 9 with zero authoring-time vs execution-time drift.
- **Generator reflection patterns**: parallel batching of initial reads as the stable efficient pattern.
- **Evaluator reflection patterns**: two-pass acceptance audit as the consistent value-adding pattern.

---

## Systemic Friction Points (Resolved or Deferred)

1. **`rg` PCRE look-ahead** (flagged 4 times): **Resolved** in Phase 9 T4 by forward-porting PCRE paragraph into `evaluator/prompt.md`.
2. **"Edit-before-Read after cp" friction** (flagged 2 times): **Deferred** as part of R1–R4 post-spec work.
3. **Pipeline-order inversion for evaluator-first**: **Signal captured** (Phase 8 M1); R1 deferral includes composition-diagram update.

---

## Spec Acceptance Criteria — Final Audit

| Criterion | Status |
|---|---|
| All framework content under `frameworks/praxis/` with rewrites | PASS |
| All context content under `context/praxis/` with rewrites | PASS |
| init route runs against empty context and refuses against populated | PASS |
| `frameworks/README.md` exists and teaches protocol | PASS |
| `frameworks/praxis/routes.md` exists with 13 routes grouped + init | PASS |
| `.claude/CLAUDE.md` rewritten as pointer | PASS |
| Natural-language routing exercises end-to-end | PASS (structurally validated; A1 correctly marked Partially validated) |
| Nothing in `.claude/` deleted | PASS |

**All eight acceptance criteria pass.**

---

## Commit Summary

This closure commit stages:
- Progress session file: `progress/session-022.md`
- Updated progress index: `progress/index.yaml` (total_sessions: 22, last_session: 22)
- Updated task index: `tasks/index.yaml` (far-review-full status: passed; current_phase: 999; next_task: far-final)
- This review report: `reviews/full-spec-review.md`
- Process reflection: `tasks/far-review-full/handoffs/process-reflection-documentation.md`
- Handoff artifact: `tasks/far-review-full/handoffs/documentation-result-1.md`

**Clean APPROVE — no remediation applied. The spec is ready for `far-final` closure.**
