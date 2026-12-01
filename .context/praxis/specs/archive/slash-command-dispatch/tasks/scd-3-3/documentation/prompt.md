You are the documentation step for scd-3-3. Follow the standard documentation template at `.context/praxis/templates/documentation/standard.md` in full.

## Working Directory

All commands MUST be prefixed with `cd /data/projects/wp-component-editor/ &&`.

## Task Context

- `spec_path`: `.context/praxis/specs/slash-command-dispatch`
- `task_id`: `scd-3-3`
- `task_title`: "Sweep discovery refusal-message examples"
- `task_complexity`: `15min`
- `prescribed_lessons`: `cross-spec-test-helper-duplication-silent-drift`
- `diagrams`: (none)

## Adaptations

- Use the `standard.md` variant — mechanical sweep with grep-confirmable correctness.
- The deliverable is fully git-tracked; Step 3c does NOT apply.
- The spec's Assumption Validation Log has rows A1–A5. scd-3-3 is the canonical surface for A3 (args-relay-verbatim for discovery's multi-positional routes) — after the sweep lands, the namespaced examples should still display the verbatim arg shapes (e.g., `{subject-id} {category}` survives unchanged). If the generator's handoff confirms arg shapes survived, this is grounds to advance A3 from `Pending` to `Confirmed` with `Phase 3 / scd-3-3` as the validating phase. Apply Step 3a accordingly.
- The `meta.deviation_tracking` block exists. Apply Step 3b only if the generator recorded `budget_counted: true` deviations.
- Commit type: `chore` — mechanical sweep, consistent with scd-3-1 and scd-3-2's commit type.

## Output

Return the documentation result handoff at `handoffs/documentation-result.md`.
