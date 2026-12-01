You are the documentation step for scd-3-1. Follow the standard documentation template at `.context/praxis/templates/documentation/standard.md` in full. This prompt names the task-specific context fields and a few adaptations; the template is the authority on what to do.

## Working Directory

All commands MUST be prefixed with `cd /data/projects/wp-component-editor/ &&`. Use project-relative paths after the prefix.

## Task Context

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-3-1`
- `task_title`: "Sweep praxis docs for stale slash-command references"
- `task_complexity`: `30min`
- `prescribed_lessons`: `cross-spec-test-helper-duplication-silent-drift`, `three-layered-portability-discipline`
- `diagrams`: `.frameworks/praxis/diagrams/orchestrator-control-flow.md`

The `diagrams` entry is in scope for the task itself (the file was edited as part of the sweep). For Step 4 (Evaluate Diagrams), the diagram was edited as part of the deliverable — confirm the post-rewrite caption still reads correctly and the diagram's flow is unchanged. No `/mermaid-diagram update-status` call is needed unless the rewrite revealed structural drift between the caption and the diagram body.

## Adaptations

- Use the `standard.md` variant — the sweep is mechanical with a fixed grep target; no exploratory latitude.
- The deliverable is fully git-tracked; Step 3c (Not-Git-Tracked Deliverable Addendum) does NOT apply.
- The spec's Assumption Validation Log has rows A1–A5. None of them are scd-3-1's primary validation target — A1/A3/A5 are Phase 1 behavioural-test validations and A4 is Phase 2. The sweep does not advance any assumption row's status directly. Record the audit in your handoff's "Assumption Log audit" notes block per Step 3a.
- The `meta.deviation_tracking` block exists in `tasks/index.yaml`. Apply Step 3b only if the generator recorded `budget_counted: true` deviations.
- Commit type: `chore` (mechanical markdown sweep with no production code, no tests, no new features, no fixes). The deliverable is in-place documentation maintenance.

## Output

Return the documentation result handoff at `handoffs/documentation-result.md` per the standard template's Output Format section.
