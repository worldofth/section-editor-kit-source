# Human Decision: srf-4-review — Phase 4 (free Strings reshape)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Read the Phase 4 review report (`handoffs/review-result.md`, i.e. `reviews/phase-4-review.md`), present its three sections as three sequential decision gates, and record the human's answers into the human-decision handoff. Complete all three before the orchestrator proceeds. This adapts `.context/praxis/templates/review/human-decision.md`; keep the three-gate structure intact.

---

## Decision 1: Code Findings

Present the review's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the `## Phase 4-Specific Analyses` appendix — the Rename-Ledger Completeness Table (108 rows reconciled, keys globally unique across the merged map, the A4 certification), the aggregate completeness-sweep result (repo-wide zero, exit 1), and the `.pot` msgid-set-integrity result (free msgid set unchanged vs the srf-2-2 baseline — locations/order legitimately churned and were committed — plus pro byte-identical, with the 2 `_n()` plural pairs intact) — so the human sees the artefact-verification outcome alongside the code findings. As the largest reshape and the pattern the pro reshape mirrors, also surface whether the reviewer judged the final shape clean enough for a Phase-5 author to copy.

### Options

- **APPROVE** — no code issues need fixing; skip review-fix and continue to documentation to record the clean pass. Appropriate when no static registry method remains, the aggregate sweep is zero, the 108-row ledger reconciles with convention-compliant keys that are globally unique across the merged map, the closures (incl. both `_n()` plurals) keep their gettext calls + translators comments inline, nothing memoizes, and the free `.pot` msgid set is unchanged (pro byte-identical).
- **REQUEST_CHANGES** — issues need fixing now; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless the human scopes specific IDs.
- **BLOCK** — critical issues must be resolved before continuing; the offending task is marked `status: failed` and documentation records the blocked state. For this phase a genuine block would be something like a surviving old-form call site that fatals at runtime, a cross-group duplicate key silently overwriting an entry (making a literal unreachable), a memoized `entries()` (poisons the pattern Phase 5 copies), a broken `_n()` plural closure, or a free `.pot` whose regenerated msgid set no longer matches the baseline (an accidental literal mangle/drop corrupting the extraction-integrity guard before Phase 5).

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings, e.g. "REQUEST_CHANGES: fix H1, M2"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations:

- [list each recommendation, or "None"]

Phase 4 prescribed lessons across its three tasks: `refactors-replace`, `handoff-runtime-read`, `enumerate-then-reconcile-for-completeness-contracts`, `sweep-table-in-handoff`, and `test-failures-never-out-of-scope`. The review's `### Prescribed vs Applied Analysis` should confirm each was applied (handoff-runtime-read especially — srf-4-2/4-3 re-read predecessor handoffs for the current `Strings.php` state; sweep-table-in-handoff — each generator embedded a per-method sweep table). If the review recommends a new lesson or an amendment (e.g. a "sequential-single-file-reshape: successors re-read the predecessor handoff, not the plan" discipline worth codifying, or a weight change), present it here. For each recommendation reply Approve / Modify (specify) / Skip. If there are none, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations:

- [list each recommendation, or "None"]

The load-bearing candidate here is the one srf-3-review deferred: srf-4-1/4-2/4-3 all adapted `generator/refactor.md` for a **registry reshape** — role-based rename with a ledger, closures for the parameterized/plural minority, and a green-throughout vertical slice across a single sequentially-edited file. srf-3-review noted that if Phase 4 re-authored the same customisations, that would be the 2+-task evidence to promote a `refactor.md` sub-variant. It did. If the review judges it worth codifying (so Phase 5's pro reshape and future registry conversions cite it), present the proposed sub-variant. The evaluator's `.pot` byte-identity phase for an i18n reshape, and the per-method-scoped completeness sweep for a multi-slice migration, are further candidates. For each, reply Approve / Modify (specify) / Skip. If there are none, respond: `No template recommendations — proceeding.`

---

## After all three decisions

Record the verdicts in the human-decision handoff and route:

- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix runs (BLOCK also marks the offending task failed via documentation).
- **Decision 1 APPROVE** → skip review-fix, go straight to documentation to record the clean pass.
- **Decision 2 / Decision 3 Approve/Modify** entries → review-fix applies the lesson-index and template-catalogue edits inline.

Pass this human-decision handoff to the review-fix step at dispatch so it honours the recorded scope rather than re-asking.
