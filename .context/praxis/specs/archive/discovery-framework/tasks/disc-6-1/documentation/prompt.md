# Documentation: disc-6-1

Use `.context/praxis/templates/documentation/deviation.md` end-to-end. Deviation variant is appropriate because the task authors a first-of-kind skill in the discovery framework with design latitude (signal-aggregation specifics, human-approval gate shape, tension-holding prose, three-phase vs four-phase shape decision) — the generator may depart from the planned approach in non-trivial ways that warrant recording.

## Task-specific notes

- `task_id`: `disc-6-1`
- `task_title`: "Author category-retrospective SKILL.md (evolution loop)"
- `task_complexity`: 4hr (actual authoring time may be shorter — estimate reflects the first-of-kind design load)
- `prescribed_lessons`: `[acceptance-criteria, two-pass-acceptance-audit, conversational-vs-autonomous]`
- `diagrams`: `[]`
- `spec_path`: `.context/praxis/specs/discovery-framework`

The deliverable is a single new file at `.frameworks/discovery/routes/category-retrospective/SKILL.md`.

## Lessons-applied capture

If the generator-result names any of the following as influencing implementation, include them in `lessons_applied`:

- `cross-source-schema-parity` — almost certainly applied (hyphenated-key alignment against discovery-identity Element 4 and init Files 2/3). Weight is now 3; Phase 6 usage is candidate evidence for weight 4 promotion.
- `cross-category-schema-parity-via-predecessor-read` — applied if the generator runtime-read the Phase 5 siblings or init's File 3 template.
- `conversational-vs-autonomous` — applied (human-approval gate documented as load-bearing).
- `acceptance-criteria` and `two-pass-acceptance-audit` — applied (Acceptance Reasoning enumeration in the handoff).
- `three-layered-portability-discipline` — applied (prompt directive + static context + evaluator grep).

## Commit message format

```
[disc-6-1]: feat - Author category-retrospective SKILL.md

Author the first Phase 6 evolution-loop skill. The route reads all
session artefacts in one category for one subject, aggregates
per-question usage signal and tension candidates across sessions,
runs a dialogic review with the user over proposed corpus mutations
under an explicit human-approval gate, and writes or updates the
category synthesis document holding tensions explicitly rather than
resolving them. Three-phase structure (analysis → dialogic review →
execution) mirrors praxis compact-lessons' human-approval discipline;
accumulated-state read pattern mirrors praxis pause; Element 4
appendix-schema reads align with the four session-skill canonical
siblings and init's File 2 session template.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

## Phase boundary

Mid-phase. Next pending task is disc-6-2 (review-questions SKILL.md authoring). Do not advance `current_phase`.
