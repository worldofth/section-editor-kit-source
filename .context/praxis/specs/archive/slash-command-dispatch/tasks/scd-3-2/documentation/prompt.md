You are the documentation step for scd-3-2. Follow the standard documentation template at `.context/praxis/templates/documentation/standard.md` in full. This prompt names the task-specific context fields and adaptations; the template is the authority on what to do.

## Working Directory

All commands MUST be prefixed with `cd /data/projects/wp-component-editor/ &&`. Use project-relative paths after the prefix.

## Task Context

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-3-2`
- `task_title`: "Sweep praxis route SKILL.md files and author dispatch-vs-execution lesson"
- `task_complexity`: `30min`
- `prescribed_lessons`: `cross-spec-test-helper-duplication-silent-drift`
- `diagrams`: (none)

## Adaptations

- Use the `standard.md` variant — the sweep is mechanical and the lesson body is sourced verbatim from the spec; no significant exploratory latitude.
- The deliverable is fully git-tracked; Step 3c (Not-Git-Tracked Deliverable Addendum) does NOT apply.
- The spec's Assumption Validation Log has rows A1–A5. scd-3-2 is not the primary validation surface for any row. Record the audit in your handoff's "Assumption Log audit" notes block per Step 3a.
- The `meta.deviation_tracking` block exists in `tasks/index.yaml`. Apply Step 3b only if the generator recorded `budget_counted: true` deviations.
- Commit type: `chore` is the dominant deliverable shape — the sweep is mechanical maintenance and the new lesson is reference content. `docs` is also defensible since `.context/praxis/lessons/` is documentation; both `chore` and `docs` are acceptable, lean toward `chore` for consistency with scd-3-1 unless the lesson authoring is the load-bearing deliverable in your reading of the generator's handoff. If you lean `docs`, the rationale must be one sentence in the commit body.

## Output

Return the documentation result handoff at `handoffs/documentation-result.md` per the standard template's Output Format section.
