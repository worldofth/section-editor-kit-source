# Documentation: disc-6-2

Use `.context/praxis/templates/documentation/deviation.md` end-to-end. Deviation variant is appropriate because the task authors a skill with structural departures from the session-skill template's phase-gated-session shape (one-operation-per-invocation with four-phase-per-operation structure instead of a single four-phase session), which warrants deviation-style recording.

## Task-specific notes

- `task_id`: `disc-6-2`
- `task_title`: "Author review-questions SKILL.md (deliberate corpus work)"
- `task_complexity`: 2hr
- `prescribed_lessons`: `[acceptance-criteria, two-pass-acceptance-audit, conversational-vs-autonomous]`
- `diagrams`: `[]`
- `spec_path`: `.context/praxis/specs/discovery-framework`

The deliverable is a single new file at `.frameworks/discovery/routes/review-questions/SKILL.md`.

## Lessons-applied capture

If the generator-result names any of the following as influencing implementation, include them in `lessons_applied`:

- `cross-source-schema-parity` — almost certainly applied (mutation-schema alignment against init Files 6/7/8). Phase 6 usage is evidence for candidate weight 4 promotion.
- `cross-category-schema-parity-via-predecessor-read` — applied if the generator runtime-read disc-6-1's category-retrospective SKILL.md for write-scope convention and human-approval gate placement.
- `conversational-vs-autonomous` — applied (per-operation human-approval gates documented as load-bearing).
- `acceptance-criteria` and `two-pass-acceptance-audit` — applied (Acceptance Reasoning enumeration in the handoff).
- `three-layered-portability-discipline` — applied (prompt directive + static context + evaluator grep).

## Commit message format

```
[disc-6-2]: feat - Author review-questions SKILL.md

Author the second Phase 6 evolution-loop skill. The route supports
deliberate corpus work outside the session rhythm: add a new question,
update an existing question, or retire/merge questions, one operation
per invocation, each operation running four phases with explicit
human-approval gates before mutation lands. Shared-corpus scope — no
subject argument, writes under .context/discovery/questions/ and
.context/discovery/frameworks/ only. Mutation schemas pinned against
init's File 6 (questions-index), File 7 (question-detail), and File 8
(framework-detail) templates; every mutation records a history entry
with the "deliberate corpus work by user via review-questions"
provenance marker distinguishing it from category-retrospective's
session-derived mutations.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

## Phase boundary

Mid-phase. Next task is disc-6-review (the Phase 6 review task). Do not advance `current_phase`.
