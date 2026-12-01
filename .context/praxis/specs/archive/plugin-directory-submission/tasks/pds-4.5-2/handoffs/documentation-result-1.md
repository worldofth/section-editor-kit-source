# Documentation Result: pds-4.5-2

session_file: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/progress/session-026.md
session_number: 26

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null   # pds-4.5-re-review still pending
next_task: pds-4.5-re-review

deviations_recorded:
  - type: scope_expansion
    description: "D1: shortcode `placeholder` and section-picker `sections` now carried in both directions (found by the schema guard). pre_approved: false, budget_counted: true. Evaluator accepted; pending maker confirmation at pds-4.5-re-review (maker approval NOT claimed)."

meta_deviation_tracking: current_count 3 -> 4; tasks_with_deviations + pds-4.5-2; sanctioned_count unchanged (11).
mechanical_check: `rg '^\s*deviations: \[\]'` does not list pds-4.5-2; per-deviation walk D1 -> task-level entry present (Y). Both index files parse with yaml.safe_load.

diagram_updates: null

assumption_log_audit: spec-under-review's own AVL (A1-A7) read; no row closes this task; no spec.md edit.

## Coordination notes
- Inbound sweep `rg -n -F '[pds-4.5-1 → pds-4.5-2]' progress/`: 6 hits (2 line-start tokens: session-024.md:53 and session-025.md:90; 4 narrative). Both tokens flipped to `(closed: pds-4.5-2)` with resolution clause, body verbatim. session-025 now has 15 open tokens (was 16).
- Emitted 4 open tokens in session-026.md, all `[pds-4.5-2 → pds-review-full]` (owner pending in tasks/index.yaml):
  1. field-level sub-object keys (`options`, validation rule, `showWhen`, `adornment`)
  2. form-handle-named and dotted field-level keys not kept
  3. children handle-reference sections dropped by client reconcile on mounted save (pre-existing)
  4. form-less field types mis-written by the flat fallback (pre-existing)
- Self-grep: `rg -c '^COORDINATION-NOTE \(open\):' session-026.md` = 4 == emitted.

## Commit messages (NOT committed; orchestrator commits)

### Monorepo
```
[pds-4.5-2]: fix - Config editor save preserves unknown keys inside a field's config

pds-4.5-review finding M1 (maker route b): ConfigTransformer was a key
whitelist in both directions at every field depth, so an unknown key in a
field config, or a schema-valid key the type's form has no input for, was
deleted on save. Field entries now deliver such keys in their own lostValues
on load, and transformFieldEntryToConfig() writes them back verbatim at every
nesting depth (repeater, tabs, tab, children inline section), with transformed
keys winning over same-named orphans and field-form handles, editor markers
and dotted keys excluded. The shortcode placeholder and the section-picker
sections are now carried both ways (D1, found by the schema guard; evaluator
accepted, pending maker confirmation at pds-4.5-re-review).

Adds 18 PHPUnit cases (incl. drift and schema guards, real-YAML round trip) and
3 Vitest cases. Live save check on the free site: STATE-IDENTICAL. Unknown keys
inside options, validation rules, showWhen and adornment remain unpreserved and
are carried to pds-review-full. Closes [pds-4.5-1 → pds-4.5-2].

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
```

### docs-site (separate nested repo; file: src/content/docs/defining-sections/config-editor.mdx)
```
[pds-4.5-2]: docs - Config editor keeps unknown keys inside a field's config

Document that a key inside a field's config with no form input is kept at
every nesting depth and shown in that field card's Inactive Fields panel,
with the exceptions: names that are field-form inputs, dotted keys, and
unknown keys inside options, validation rules, showWhen and adornment.

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
```

process_reflection: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-4.5-2/handoffs/process-reflection-documentation.md
