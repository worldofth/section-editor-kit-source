# Documentation — ifm-1-4: ConfigTransformer migrations + ConfigLoader conflict validation

You are the documentation step for ifm-1-4. Follow `.context/praxis/templates/documentation/standard.md` for the full procedure. This task-specific prompt names parameters and task-specific notes.

## Context the orchestrator hands you

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-1-4`
- `task_title`: "ConfigTransformer migrations round-trip + ConfigLoader conflict validation (PHP)"
- `task_complexity`: 1hr
- `prescribed_lessons`: `[]`
- `diagrams`: `[]`

## Task-specific notes

1. **Assumption Validation Log audit (Step 3a)**: Spec assumption A6 — "TS/PHP runner parity reduces to three contracts: rule shape, path resolution, transform effect" — is partly relevant here. This task implements one side of the rule-shape contract (PHP transformer round-trips the same shape the TS-side schema mandates). A6 isn't fully validated until Phase 5's parity layer lands, but this task is the PHP-side foundation. If the generator's handoff describes the rule-shape round-trip cleanly, log under "Assumption Log audit": A6 is touched but not yet Confirmed; status stays `Pending`, with a note that ifm-1-4 added the PHP-side rule-shape round-trip.

2. **Acceptance criterion AC-10**: "Conflict validation fires" — two conflicting migration rules in the same config produce a `ConfigLoader` validation error at load time; the config is rejected with a clear message. This task closes AC-10 at the data-layer level. Surface in the session prose that AC-10 is now met (subject to Phase 1 review confirming the test substance).

3. **Make-test premium-suite gate**: `make test` runs BOTH the free-plugin suite and the premium-plugin suite (lesson `premium-suite-default-test`, weight 2). The new tests live in the free-plugin suite. The session should confirm both suites went green — surface the test counts if the evaluator's handoff captured them.

## Commit message

```
[ifm-1-4]: feat - Add migrations round-trip + conflict validation (PHP)

Adds PHP-side support for the migrations YAML schema introduced in ifm-1-1.
ConfigTransformer gains a transformMigrationsToConfig method mirroring the
existing transformValidationToConfig (lines 297-327), wired into the per-
config dispatch in editorToConfig and the parallel editor-side direction
inside transformFieldsToEditor. Editor entries carry an ephemeral _id UUID
for React repeater tracking, stripped on save.

ConfigLoader gains a load-time conflict-validation step: two migration
rules in the same config with identical non-empty `to` paths are rejected
with a clear error naming the config handle and the colliding path. Closes
AC-10 at the data-layer level.

PHPUnit coverage: six round-trip cases (move, delete, mixed, dotted-path,
empty-omitted, absent) in ConfigTransformerTest.php plus three conflict
cases in ConfigLoaderTest.php (conflict raises, non-conflicting load
cleanly, delete-on-delete-with-same-from is not a conflict).

Records session-NNN in the spec progress index.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

If the task failed, switch to `[ifm-1-4]: chore - Mark failed: <one-line failure summary>`.

## Standard procedure

Follow `.context/praxis/templates/documentation/standard.md` end-to-end: write session, update progress index, update tasks index, run assumption-log audit (note A6 touched but not yet Confirmed), skip Step 3b unless the generator reported deviations, skip Step 4 (no diagrams), craft the commit message, write the documentation-result handoff, write the process reflection. Hard constraint: do NOT run any state-changing git command.
