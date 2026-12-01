# Documentation: disc-5-1

Use `.context/praxis/templates/documentation/standard.md` end-to-end. The task is a standard-pipeline replication of a validated pattern; the documentation agent should switch to `documentation/deviation.md` autonomously only if the generator's handoff reports a substantive deviation (e.g., it could not mirror discovery-identity's Element 4 verbatim and had to depart).

## Task-specific notes

- `task_id`: `disc-5-1`
- `task_title`: "Author discovery-positioning SKILL.md"
- `task_complexity`: 1hr
- `prescribed_lessons`: `[acceptance-criteria, two-pass-acceptance-audit, three-layered-portability-discipline]`
- `diagrams`: `[]` — no diagrams to evaluate
- `spec_path`: `.context/praxis/specs/discovery-framework`

The deliverable is a single new file at `.frameworks/discovery/routes/discovery-positioning/SKILL.md`. Confirm the file is present in `git status` before recording the session.

## Lessons-applied capture

The generator's handoff should report on:

- `acceptance-criteria` — the Acceptance Reasoning section in the generator handoff that enumerates the contract
- `two-pass-acceptance-audit` — applied by the evaluator; the generator's contribution is producing a handoff substantive enough for the audit to verify
- `three-layered-portability-discipline` — the layer-1 directive in the prompt, the canonical-content via `predecessor-output.md` and `category-context.md`, and the evaluator's Phase Po confirmatory grep

If the generator-result names `cross-source-schema-parity` as influencing implementation, include it in `lessons_applied` even though it was not in the prescribed list — it is the load-bearing discipline for this task.

## Commit message format

```
[disc-5-1]: feat - Author discovery-positioning SKILL.md

Replicate the discovery-identity session-skill pattern for the
positioning category, mirroring Element 4's appendix schema verbatim
from the canonical sibling and substituting positioning-specific
frameworks (dunford-positioning, three-word-brief, jobs-to-be-done)
and facilitator notes drawn from each framework's definition file.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

## Phase boundary

This task is mid-phase. The next pending task in Phase 5 is disc-5-2 (discovery-audience). Do not advance `current_phase` (already at 5).
