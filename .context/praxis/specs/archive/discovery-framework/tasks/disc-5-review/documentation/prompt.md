# Documentation: disc-5-review

Use `.context/praxis/templates/documentation/review.md` end-to-end. The task is a phase review; the documentation step is the single writer of the review task's status and the progress session.

## Task-specific notes

- `task_id`: `disc-5-review`
- `task_title`: "Phase 5 review"
- `task_complexity`: 1hr
- `review_type`: `phase-review`
- `phase_number`: 5
- `spec_path`: `.context/praxis/specs/discovery-framework`

## Inputs

- `review_handoff`: `tasks/disc-5-review/handoffs/review-result.md`
- `human_decision_handoff`: `tasks/disc-5-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: `tasks/disc-5-review/handoffs/review-fix-result.md` (present only if REQUEST_CHANGES was chosen)

## Lessons-applied capture

Phase 5's load-bearing lessons (whether prescribed or applied implicitly):

- `acceptance-criteria` and `two-pass-acceptance-audit` — applied across the three sibling-replication tasks
- `three-layered-portability-discipline` — applied across the three sibling-replication tasks (prompt directive + canonical content via static context + evaluator confirmatory grep)
- `cross-source-schema-parity` — applied implicitly across the three sibling-replication tasks even though not formally prescribed; the canonical-source pin in each new Element 4 is the code evidence
- `cross-category-schema-parity-via-predecessor-read` — applied if disc-5-2 and disc-5-3 runtime-read their prior siblings as secondary canonical references

If review-fix applied any of these as part of remediation, include them in `lessons_applied`.

## Phase boundary

This is the last task in Phase 5. When this task passes:

- Set `current_phase` to 6 (advancing past Phase 5)
- Compute `next_task` per the priority order — the next pending task is disc-6-1 (category-retrospective SKILL.md authoring)

If this task fails (BLOCK or unresolved REQUEST_CHANGES after three iterations):
- Leave `current_phase` at 5
- Set `next_task` per the retry-candidates rule

## Commit message format

For APPROVE outcomes (no review-fix ran):

```
[disc-5-review]: chore - Mark Phase 5 review passed (clean), record session-NNN

Phase 5 authored three sibling category-session skills
(discovery-positioning, discovery-audience, discovery-messaging)
mirroring discovery-identity's canonical pattern, plus a routes.md
status update marking the four category skills authored. Review
verdict APPROVE — cross-source schema parity holds across all four
sibling files; no stale-identity-reference leaks in load-bearing
sections; IS-vs-SOUNDS-split discipline honoured in discovery-
messaging.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES outcomes with successful remediation:

```
[disc-5-review]: chore - Mark Phase 5 review passed, record session-NNN

Close out the disc-5-review task now that the review-fix wave has
landed. Update the task index to status=passed with applied lessons,
advance current_phase to 6 and next_task to disc-6-1, and register a
session-NNN progress entry covering the review verdict, human
decisions, and remediation scope.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For BLOCK outcomes:

```
[disc-5-review]: chore - Mark Phase 5 review failed (blocked), record session-NNN
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

## Diagrams

`diagrams: []` — no diagrams associated with Phase 5. Skip Step 5 of `documentation/review.md`.
