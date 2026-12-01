# Documentation: disc-7-review

Use `.context/praxis/templates/documentation/review.md` end-to-end. The task is a phase review; the documentation step is the single writer of the review task's status and the progress session.

## Task-specific notes

- `task_id`: `disc-7-review`
- `task_title`: "Phase 7 review"
- `task_complexity`: 1hr
- `review_type`: `phase-review`
- `phase_number`: 7
- `spec_path`: `.context/praxis/specs/discovery-framework`

## Inputs

- `review_handoff`: `tasks/disc-7-review/handoffs/review-result.md`
- `human_decision_handoff`: `tasks/disc-7-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: `tasks/disc-7-review/handoffs/review-fix-result.md` (present only if REQUEST_CHANGES was chosen)

## Lessons-applied capture

Phase 7's load-bearing lessons (whether prescribed or applied implicitly):

- `acceptance-criteria` — applied in disc-7-1 (the SKILL.md's eleven-element contract enumerated in the Acceptance Reasoning section, the evaluator's two-pass audit running against it).
- `three-layered-portability-discipline` — applied in disc-7-1 (prompt directive naming `wp-component-editor`-class identifiers as forbidden, static context file `predecessor-output.md` quoting init File 4 verbatim, evaluator confirmatory grep at Phase Po). Phase 7 is the third independent application across discovery-framework — if the discipline held cleanly across all three (Phase 1 framework scaffold, Phase 6 corpus skills, Phase 7 synthesis route), this is candidate evidence for weight 3 → 4 promotion.
- `cross-source-schema-parity` — applied implicitly in disc-7-1 (Element 1 pins against init File 4 with the canonical-source pin sentence; static context file quotes File 4 verbatim). The lesson is at weight 4 after Phase 6. Phase 7 evidence may support weight 5 promotion (third independent canonical-source axis successfully aligned across diverse skill shapes).

If review-fix applied any of these as part of remediation, include them in `lessons_applied`.

## Phase boundary

This is the last task in Phase 7. When this task passes:

- Set `current_phase` to 8 (advancing past Phase 7)
- Compute `next_task` per the priority order — the next pending task is disc-8-1 (orchestrator authoring)

If this task fails (BLOCK or unresolved REQUEST_CHANGES after three iterations):
- Leave `current_phase` at 7
- Set `next_task` per the retry-candidates rule

## Commit message format

For APPROVE outcomes (no review-fix ran):

```
[disc-7-review]: chore - Mark Phase 7 review passed (clean), record session-NNN

Phase 7 authored synthesise-foundation — the convergent route that reads
all four category syntheses for a subject and produces the distilled
brand foundation document under explicit human acceptance, preserving
previously approved phrasing across regenerations. The skill mirrors the
Phase 6 sibling eight-H2 element shape with three substitutions (Pre-init
extended to Insufficient-syntheses Refusal, Synthesis Flow replaces the
Retrospective/Operation Flow, Per-Section Drafting Notes replaces Per-
Category/Per-Operation notes); Element 1 pins against init File 4 of 9 as
the canonical brand-foundation schema. Routes.md Status paragraph rewritten
to mark only the discovery orchestrator as remaining target-only. Review
verdict APPROVE — regeneration-preservation discipline holds with all
three rules stated explicitly; cross-source schema parity holds against
init File 4; provenance-link walkability and downstream-consumability
are stated; insufficient-syntheses refusal Branch B is present alongside
Branch A. Phase 7 hands off cleanly to Phase 8 (orchestrator + end-to-end
validation).

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES with successful remediation (review-fix wave landed and verified):

```
[disc-7-review]: chore - Mark Phase 7 review passed, record session-NNN

Close out the disc-7-review task now that the review-fix wave has landed.
Update the task index to status=passed with the applied lessons, advance
current_phase to 8 and next_task to disc-8-1, and register a session-NNN
progress entry covering the review verdict, human decisions, and
remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For BLOCK outcomes:

```
[disc-7-review]: chore - Mark Phase 7 review failed (blocked), record session-NNN
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

## Boundaries

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands — the orchestrator handles all commits after the documentation step returns. Everything you need is already captured in the prior handoff artefacts.
