# Documentation: disc-6-review

Use `.context/praxis/templates/documentation/review.md` end-to-end. The task is a phase review; the documentation step is the single writer of the review task's status and the progress session.

## Task-specific notes

- `task_id`: `disc-6-review`
- `task_title`: "Phase 6 review"
- `task_complexity`: 1hr
- `review_type`: `phase-review`
- `phase_number`: 6
- `spec_path`: `.context/praxis/specs/discovery-framework`

## Inputs

- `review_handoff`: `tasks/disc-6-review/handoffs/review-result.md`
- `human_decision_handoff`: `tasks/disc-6-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: `tasks/disc-6-review/handoffs/review-fix-result.md` (present only if REQUEST_CHANGES was chosen)

## Lessons-applied capture

Phase 6's load-bearing lessons (whether prescribed or applied implicitly):

- `acceptance-criteria` and `two-pass-acceptance-audit` — applied across both standard tasks (disc-6-1, disc-6-2)
- `conversational-vs-autonomous` — applied in both skills (human-approval gates as load-bearing, no sub-agent spawning)
- `three-layered-portability-discipline` — applied across both tasks (prompt directive + static context + evaluator confirmatory grep)
- `cross-source-schema-parity` — applied implicitly across both tasks; retrospective pins against discovery-identity Element 4 + init Files 2/3; review-questions pins against init Files 6/7/8. The canonical-source pin sentences in each skill are the code evidence. If Phase 6 landed clean parity, this is the evidence for weight 3 → 4 promotion (generalises beyond sibling-replication).
- `cross-category-schema-parity-via-predecessor-read` — applied if disc-6-2 runtime-read disc-6-1's category-retrospective SKILL.md for write-scope convention and gate placement.

If review-fix applied any of these as part of remediation, include them in `lessons_applied`.

## Phase boundary

This is the last task in Phase 6. When this task passes:

- Set `current_phase` to 7 (advancing past Phase 6)
- Compute `next_task` per the priority order — the next pending task is disc-7-1 (synthesise-foundation SKILL.md authoring)

If this task fails (BLOCK or unresolved REQUEST_CHANGES after three iterations):
- Leave `current_phase` at 6
- Set `next_task` per the retry-candidates rule

## Commit message format

For APPROVE outcomes (no review-fix ran):

```
[disc-6-review]: chore - Mark Phase 6 review passed (clean), record session-NNN

Phase 6 authored two evolution-loop skills — category-retrospective
(reads session artefacts in one category for one subject, aggregates
signal across them, mutates the shared corpus under human approval,
writes the category synthesis holding tensions) and review-questions
(three deliberate operations — add/update/retire/merge — each with
four phases and per-operation human-approval gates, shared-corpus
scope with no subject). Review verdict APPROVE — cross-source schema
parity holds across both skills against their canonical sources
(Element 4 + init Files 2/3 for retrospective; init Files 6/7/8 for
review-questions); human-approval gates are correctly placed; write-
scope discipline is honoured (shared-corpus-only for review-questions,
three-path-scope for retrospective); tension-holding prose discipline
honoured in retrospective's Element 3.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES outcomes with successful remediation:

```
[disc-6-review]: chore - Mark Phase 6 review passed, record session-NNN

Close out the disc-6-review task now that the review-fix wave has
landed. Update the task index to status=passed with applied lessons,
advance current_phase to 7 and next_task to disc-7-1, and register a
session-NNN progress entry covering the review verdict, human
decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For BLOCK outcomes:

```
[disc-6-review]: chore - Mark Phase 6 review failed (blocked), record session-NNN
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

## Diagrams

`diagrams: []` — no diagrams associated with Phase 6. Skip Step 5 of `documentation/review.md`.
