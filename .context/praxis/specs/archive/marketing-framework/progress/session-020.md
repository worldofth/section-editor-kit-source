# Session 020 — mf-5-review: Phase 5 review documentation

**Task**: mf-5-review  
**Type**: review  
**Status**: passed  
**Date**: 2026-07-22  

## Summary

Phase 5 review closed with REQUEST_CHANGES after the review-fix step landed M1 (a log route overclaim on the orchestrator's suggestion/dispatch behaviour). The remediation verified clean: the log route's Philosophy and Boundaries prose were softened to match the orchestrator's actual cadence-status display mechanics, the coordination note from mf-5-1 was closed, and two template recommendations (T1 on search-tool discipline, T2 on cross-SKILL behavioural-claim bounding) were applied. All three byte-level producer-consumer seams reconcile cleanly. The phase boundary advances to Phase 6.

## Review Findings

The phase produced one Medium finding and zero Critical or High findings.

**M1 (Medium)** — Log route overclaims the orchestrator's suggestion behaviour. The log route's Philosophy and Boundaries prose (log/SKILL.md:172, :196) asserted that "the orchestrator's lazy-walk surfaces this route as its top suggestion whenever the cadence status computes the weekly log tier as due or overdue," but the shipped orchestrator (marketing/SKILL.md) does not implement this: its lazy-walk priority list (lines 124–129) contains no log step and its dispatch shapes (135–137) carry no `/marketing log`. The orchestrator only computes and displays the weekly log tier's standing in Element 3; Element 3's catch-up framing is review-specific, not log-append-specific.

**Resolution**: Review-fix direction (a) was selected by the human — soften the log route's claim to match the orchestrator's actual behaviour (computed and displayed in cadence-status, not suggested as top priority or dispatched on acceptance). The already-reviewed Phase 4 orchestrator was not modified. Direction (b) — extending the orchestrator's lazy-walk — was presented and explicitly not chosen by the human.

## Human Decisions

From the human-decision handoff (2026-07-22):

**Decision 1: Code Findings** — REQUEST_CHANGES [M1], direction (a): Soften the log route's overclaim at lines 172 and 196 to match the orchestrator's computed-and-displayed behaviour in Element 3, without asserting a top-suggestion or dispatch relationship. Coordination note (mf-5-1): flip to `(closed: phase-5-review)` when the fix lands.

**Decision 2: Lessons** — No lesson recommendations; both prescribed lessons confirmed effective as presented (`cross-source-schema-parity` weight 5, `conversational-vs-autonomous` weight 4).

**Decision 3: Template Catalogue** — T1 and T2 approved. Apply inline in review-fix:
- T1: Add leading-dash `rg -F` callout (`--`/`-e` workaround) to evaluator/review Search-Tool Discipline.
- T2: Add cross-SKILL behavioural-claim bounding note to generator/skill-implementation.md (verify claimed surface against sibling's actual implementation, not adjacent read surface).

## Remediation Applied

**Code fixes:**

The review-fix step landing M1 (single-wave remediation on the Phase 5 fix surface):

- **log/SKILL.md:172** and **:196** — Softened both describers to match orchestrator's actual behaviour. Removed the overclaim "surfaces this route as its top suggestion whenever the cadence status computes the weekly log tier as due or overdue"; revised to state the orchestrator computes and surfaces the weekly log tier's standing in Element 3's cadence-status block, the log route is not user-initiated-only (its conversational boundary), and the route pairs log appends with facts from prior logs. Removed the inaccurate cross-reference to Element 3's shame-free catch-up framing (which is review-specific). Kept the boundary intact: "not user-initiated-only" remains. Orchestrator (`marketing/SKILL.md`) was not modified per the human's explicit direction.

**Seam scope:** The suggestion-surface drift description appears only in the log route. The review route's describer (review/SKILL.md:228) asserts the orchestrator surfaces overdue *reviews* — accurate against the orchestrator's lazy-walk step 1 and `/marketing review` dispatch shape — so no change was needed on the review side.

**Coordination note closure:** `progress/session-017.md:46` flipped from `(open)` to `(closed: phase-5-review)` with a disposition paragraph. Mirror flip: `tasks/mf-5-1/handoffs/documentation-result-1.md:27` also updated to reflect closed status, so future sweeps will not re-surface.

**Template catalogue:**

- **T1** — Search-Tool Discipline: Added leading-dash `rg -F` callout to `.context/praxis/templates/evaluator/prompt-markdown-only.md` and (new subsection) to `.context/praxis/templates/review/phase-review.md`. Names the `--`/`-e` workaround for patterns beginning with `- ` (list-item grammar like `- key: text` or Decisions lines).

- **T2** — Cross-SKILL behavioural-claim bounding: Added guidance to `.context/praxis/templates/generator/skill-implementation.md` (How to Work section, before "Read existing files for conventions"). Distinguishes sibling route's read / compute-and-display / suggest / dispatch surfaces; directs verification against the claimed surface, not adjacent surfaces; states relationships at true strength; names M1 as the origin pattern.

**Validation of fixes:**

All gate-count, refusal-inventory, debt-ledger, portability, and coordination-note sweeps re-passed post-fix. No escalation triggered (no Phase 4 SKILL, init, or Data-Models changes required). Review-fix confirmed no re-review was necessary; the fix was a contained prose reconciliation with all dependent surfaces re-verified.

## Human-Decision Outcomes

- **M1**: Fixed (direction a).
- **Coordination note**: Closed.
- **Lessons**: No changes; both prescribed lessons confirmed effective.
- **Templates**: T1 and T2 approved and applied.
- **AVL**: No AVL row moved (expected outcome — A4 and A5 accumulate evidence for Phase 8 closure).

## Deferrals

None. M1 was the sole code finding. Review-fix landed all planned remediation in a single wave.

## Follow-On Tasks

None. The phase completed cleanly with no follow-on sub-phases or downstream task creations.

## Lessons Applied

No lessons were applied by review-fix (Decision 2 recommended no changes). The prescribed lessons (`cross-source-schema-parity` weight 5, `conversational-vs-autonomous` weight 4) remain at their current weight and scope, confirmed effective again this phase.

## Validation

The review's independent verification surface (grep-and-reconcile appendices) was re-run post-fix:

- Gate-count: log 0 live gates (2 negation-prose hits) ✓, review exactly 3 ✓
- Refusal-inventory: log 4 closing sentences ✓, review 5+ closing sentences ✓
- Debt-ledger sweep: 0 prohibited vocabulary hits ✓
- Portability: 0 project-specific references ✓
- Coordination-note sweep: Both mf-5-1 markers now `(closed: phase-5-review)`; no open-note tokens emitted ✓
- Seam-by-seam verdicts: Seam 1 (log→orchestrator headings) clean | Seam 2 (review→log completed: mechanism) clean | Seam 3 (review→new-cycle Decisions grammar) clean — reasoned, not exercised (consumer ships Phase 6)

## Phase 5 Boundary Specifics

**Three seam verdicts (producer-consumer, quoted verbatim from review report):**
- Seam 1: clean (log writes `## YYYY-MM-DD` headings; orchestrator reads latest via date-scan)
- Seam 2: clean (review's `completed:` frontmatter gates log's closed-month guard; one mechanism, identical description both sides)
- Seam 3: clean (quarterly Decisions grammar byte-identical to init File 12; Phase 6's `new-cycle` will consume)

**A4 and A5 evidence (non-binding, Phase 8 closure):**
- **A4 (commit-per-interaction)**: Both Phase 5 routes now realize this pattern structurally — log commits one narrow per-exchange, review commits one per invocation, each staging only its own file. Authoring-side evidence of tight scope; acceptance evidence arrives Phase 8/first-cycle.
- **A5 (pull-based awareness)**: Phase 5 completes the pull-based loop's third layer (orchestrator detects overdue, log appends, review closes). Gap-recovery design (three-line facts summary, no debt ledger) is byte-aligned with orchestrator's catch-up semantics. Accumulating evidence; closure Phase 8 (scenario b exercises review recovery under two-month gap).

**Coordination Notes:**
One coordination-note carried forward from mf-5-1, now closed:
- `[mf-5-1] .frameworks/marketing/routes/marketing/SKILL.md Dispatch-on-acceptance table — missing /marketing log dispatch shape` — Routed to review-fix as M1, resolved, `(closed: phase-5-review)`.

## Phase Status

**Phase 5 review: PASSED**

The phase produced no Critical or High findings. M1 was identified as a mandatory coordination-note escalation (open note may not pass review), remediated by softening the log route's cross-SKILL claim, and verified clean. All three byte-level seams reconcile. Template recommendations T1 and T2 applied. Current phase advances to 6; next task is mf-6-1.
