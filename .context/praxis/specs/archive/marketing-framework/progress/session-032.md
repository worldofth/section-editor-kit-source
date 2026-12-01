# Session 032 — mf-8-review: Phase 8 review documentation

**Task**: mf-8-review (Phase 8: Behavioural validation review)  
**Timestamp**: 2026-07-23T00:00:00Z  
**Status**: passed  
**Type**: review

## Summary

Phase 8 review documentation step closed out the phase-review pipeline: the reviewer recommended APPROVE with no required fixes (zero Critical/High/Medium findings; one non-blocking Low on AVL row A6's citation granularity, already dispositioned by the evaluator). The human-decision gate applied a REQUEST_CHANGES override scoped to L1 only (refine A6's Scenario (a) citation to name explicit observations #2 and #6), which review-fix applied identically to both `spec.md` and the mirrored row in `validation-evidence.md`. The review documentation step now records the full three-phase arc (review → human-decision → review-fix → documentation) and advances the task boundary to the next pending task, mf-review-full (phase 999), the full-spec review.

## Review Verdict and Findings

The review independently reconciled generator → evaluator → reviewer records across all five behavioural scenarios and confirmed every high-value quote byte-for-byte against its source. All five scenarios reached PASS; the verdict reconciliation across layers showed zero divergence (Appendix A.5). No Critical, High, or Medium findings were present.

**Low (L) findings:**
- **L1 — AVL row A6's Scenario (a) grounding clause cited no explicit observation number.** As landed in spec.md, A6's Validation Method grounded its Scenario (a) half in concrete facts but, unlike its Scenario (e) half (which cited "observation #3"), did not name a numbered observation. The evaluator surfaced this as its single Low; the documentation step folded the facts into the landed text, recording it for audit-trail completeness. The claim was concrete and traceable (not boilerplate), and Scenario (a) had no single checklist row mapping to "cycle-subtree granularity," so the absent number reflected the evidence shape rather than a citation gap. Recorded for the human-decision gate for visibility.

**Two informational Low recommendations (not findings; routed to governance/mf-review-full):**
- Recommendation 1: add an `ls`→`eza` mtime-inspection note to generator/documentation templates (low priority; self-recovered friction).
- Recommendation 2: reconcile the `out-of-scope-validation` weight drift (index weight 5, detail weight 4; belongs to governance pass or mf-review-full).

## Human Decisions

The reviewer recommended APPROVE (no required fixes); the human exercised override authority on Decision 1 (code findings) and ratified Decisions 2–3 (lessons and template dispositions).

**Decision 1 — Code: REQUEST_CHANGES (scope: L1 only)**

The human directed "code: fix L1" — route only L1 into review-fix; skip the two informational Low recommendations (governance/template dispositions, not Phase 8 findings). The L1 fix directive: refine A6's Scenario (a) grounding to cite explicit numbered observation(s) — Scenario (a) observations #2 (cadence arithmetic resolving under `cycles/2026/reviews/…`) and #6 (completeness model reading `cycles/2026/sessions/…`). Apply the same numbered-observation grounding to the mirrored A6 row in `validation-evidence.md` (schema-parity). Do not change A6's status (stays Confirmed) or substantive claim.

**Decision 2 — Lessons: APPROVE (no action)**

Ratify the reviewer's lesson recommendation: no new lessons, no weight adjustments applied this phase. The informational lessons-governance note (out-of-scope-validation index-vs-detail weight drift) deferred to a governance pass or mf-review-full. Review-fix applied no lesson edits.

**Decision 3 — Templates: APPROVE (no action)**

Ratify the reviewer's template recommendations as governance items, not applied in this phase's review-fix: Recommendation 1 (add `ls`→`eza` mtime note and "Read spec.md before first Edit" note to templates) and Recommendation 2 (reconcile lessons weight drift) recorded for governance pass. Review-fix applied no template edits.

## Remediation Applied (Review-Fix)

Review-fix applied exactly one code fix per the human-decision routing.

**L1 — AVL row A6's Scenario (a) citation granularity (citation-granularity refinement only):**

The fix pointed the Scenario (a) clause at the specific observation rows that demonstrate cycle-scoped resolution:
- Before: "Scenario (a) — plan artefacts, logs, calendar, and reviews all resolved cleanly under `cycles/2026/` while the registry and corpora stayed cycle-agnostic; …"
- After: "Scenario (a) observations #2 and #6 — plan artefacts, logs, calendar, and reviews all resolved cleanly under `cycles/2026/`, with the cadence arithmetic resolving under `cycles/2026/reviews/…` (observation #2) and the completeness model reading `cycles/2026/sessions/…` (observation #6), while the registry and corpora stayed cycle-agnostic; …"

A6 status remained **Confirmed** (unchanged); substantive claim unchanged; Scenario (e) observation #3 half unchanged. Applied identically to both surfaces:
- `.context/praxis/specs/marketing-framework/spec.md` — A6 row (line 60), Validation Method column
- `.context/praxis/specs/marketing-framework/tasks/mf-8-1/generator/validation-evidence.md` — A6 row (line 365), "Assumption Validation Log — proposed transitions" table (mirrored)

Verification: `rg -n "A6.*observations #2 and #6"` returns both rows (spec.md:60, validation-evidence.md:365). Observation #2 and #6 citation line numbers verified against source. No other AVL row, SKILL file, or `.frameworks/` file touched. Fix confined to citation granularity on one already-Confirmed row; no verdict change, no scenario evidence change, no scenario re-recording needed.

## Assumption Validation Log Audit

All seven AVL rows (A1–A7) audited and disposed:

**Grounded rows (advanced this phase or reinforced):**
- **A1 (Confirmed, reinforced Phase 8):** scenario (d) obs #1 (live glob isolation) + scenario (a) obs #6 (completeness display) — both verified verbatim by evaluator and reviewer.
- **A5 (Pending→Confirmed):** scenario (a) obs #2 — live period-string arithmetic (2026-04-30 + grace 7 = 2026-05-07 < 2026-05-20 → 13 days overdue); cites specific scenario+observation; substantive rationale verified.
- **A6 (Pending→Confirmed, L1 citation-granularity fix applied):** scenario (a) (cycle-subtree resolution, registry/corpora cycle-agnostic) + scenario (e) obs #3 (quarterly decisions feed pre-seed); grounded and concrete; Scenario (a) observations #2 and #6 now explicitly cited per L1 fix.
- **A7 (Pending→Confirmed, scope-noted):** scenario (a) Branch 1 hard-gate refusal + scenario (c) Brand-purpose gate + scenario (d) Audience gate for hard-gate half; soft-gate half structural via Consumes only; honestly scope-noted (soft-gate path not driven to full degrade-gracefully run).

**Non-advancing rows (explicit no-close dispositions; not silent stale):**
- **A2 (Confirmed, unchanged):** no transition this phase; explicit disposition recorded (Phase 8 tests runtime, not workshop-count sizing).
- **A3 (Pending, unchanged):** no transition this phase; explicit disposition recorded (scenario d stopped before corpus loop).
- **A4 (Pending, unchanged):** no transition this phase; explicit disposition recorded (no commits driven).

All four advanced rows carry specific scenario+observation citations verified byte-for-byte against source (Appendix A.1 in the phase-review report); the three non-closing rows carry honest "no evidence this phase" dispositions rather than fabricated Confirmations, exemplifying `out-of-scope-validation` discipline in preventive mode. No row landed ungrounded; no counterexample requirement (no row is Refined/Invalidated); no fixture residue.

## Behavioural-Evidence Reconciliation Verdict

The review's Appendix A independent reconciliation confirmed all five sub-audits PASS:
- **A.1 Quote-source verbatim:** every high-value anchor quote verified byte-for-byte at its cited line; gate polarity correct both directions (gated routes carried gate sentence where phases crossed; non-gated routes carried none; no fabrication either way).
- **A.2 Content-surface artefact:** fixture-derived excerpts internally consistent with recorded fixture setup (live stat not possible post-cleanup by design).
- **A.3 Re-entry sort:** per-instance glob `channel-plan--email-v*.md` correctly isolated the email instance, excluded `--linkedin`, stopped at routing (no auto-dispatch).
- **A.4 Recording-vs-execution drift:** zero drift on longest recorded response (no acknowledge-gate invented, no auto-dispatch inserted, four-element contract honoured).
- **A.5 Cross-layer count parity:** generator, evaluator, and reviewer verdicts all agree PASS on all five scenarios.

## Phase-8-Specific Assessments

**Criterion 10 acceptance (all five behavioural scenarios PASS with verbatim reconciliation):** MET. All five scenarios PASS; recordings verified verbatim against source; cross-layer reconciliation complete with zero divergence.

**Behavioural corroboration of criteria 3–8:** criteria 3, 4, 6, 7 directly corroborated by scenarios (a), (d), (c), (e); criterion 5 partially corroborated by scenario (b) stopped at Phase 1→2 gate; all remain structurally closed from earlier phases.

**Cleanup and fixture hygiene:** both throwaway fixture roots (`.context/marketing/`, `.context/discovery/subjects/mf8-fixture/`) absent; git status clean; zero `mf8-fixture` residue anywhere in `.frameworks/` or `.context/marketing/`.

**Cross-spec inheritance note (non-binding):** mf-review-full inherits this phase's closure. Criterion 10 is MET; no criterion left UNMET by Phase 8, so no blocker propagates into the full-spec review. The A1/A5/A6/A7 grounded verdicts confirmed here are the rows the closure audit will read.

## Lessons

**Prescribed lessons (mf-8-1):** conversational-skill-validation-discipline (weight 4), out-of-scope-validation (weight 5 in index / 4 in detail).

**Applied in practice:** both prescribed lessons applied as intended; no new lessons recommended by the review. The three universals (test-failures-never-out-of-scope, agent-git-discipline, handoff-runtime-read) were appropriately applied as context rather than new codifications.

**Lessons-governance note (informational, outside Phase 8 edit boundary):** lessons/index.yaml records out-of-scope-validation at weight 5 while lessons/out-of-scope-validation.md records weight 4 — an index-vs-detail drift flagged at task-creation, confirmed still present at review time. Not adjudicated this phase; recommend reconciliation in a governance pass or at mf-review-full.

## Templates

**Task design assessment:** mf-8-1's template catalogue usage well-matched the task. Generator adapted generator/general.md (Conversational-vs-Autonomous Validation section); evaluator used evaluator/prompt-markdown-only.md with Phase Behavioural-S added; documentation used documentation/deviation.md with AVL write promoted to Step 3a. validations: [] correct for a behavioural/markdown deliverable (verified against config/commands.json). One template pattern observation: the AVL-write single-writer routing (generator proposes → evaluator audits → documentation lands) ran cleanly on first live use — an established shape for future Phase-8-shaped behavioural-validation tasks.

**Recommendations (governance items, not Phase 8 findings):** two low-priority recommendations noted for governance pass or mf-review-full (ls/eza mtime note; lessons weight reconciliation); not routed to review-fix (outside Phase 8 boundary).

## Status and Boundary Advancement

**mf-8-review status:** passed (per orchestrator task_status_intent).
**Phase boundary:** current_phase stays 8 (Phase 8 review is the last task in Phase 8); next_task advances to mf-review-full (phase 999, the next pending task whose dependencies are now satisfied — mf-8-review is the last of eight phase reviews).
**Lessons appended to task:** none (the review recommended no new lessons, and review-fix applied no new lessons).

This is the last phase review before full-spec closure. The clean behavioural-evidence reconciliation and grounded AVL closure are exactly what mf-review-full needs to inherit.
