session_file: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/progress/session-024.md
session_number: 24
commit_message: |
  [pds-4.5-1]: fix - Config editor save preserves every top-level key it has no field for

  The editor posts { $sekWrapper, values, lostValues } when reconcile leaves
  a top-level orphan, and ConfigTransformer::editorToConfig() had no unwrap,
  so it wrote fields: [] and dropped label, handle and every field. Both
  transformer directions were also whitelists, so an unknown top-level key
  never reached the editor and was never written back, even from a flat
  payload.

  editorToConfig() now unwraps once at the boundary (the $sekWrapper === true
  sentinel is the only discriminator), writes every lostValues key back
  verbatim, and lets a key present in values or already transformed win over
  a same-named orphan. configToEditor() passes untransformed top-level keys
  through, and editorToConfig() writes back unconsumed values keys, so the
  flat path preserves them too. Removing an entry from Inactive Fields before
  saving still deletes the key. The section editor gains an Image field
  because image is schema-valid and used as the picker thumbnail. The
  phpcs annotation reason in ConfigFormHandler is rewritten to be true.

  Tests: 12 new PHPUnit cases (free 817 tests) and 3 new Vitest cases (2247
  tests), with a reversion proof that all 12 PHP cases fail on the pre-fix
  code. Live save check on the free site: STATE-IDENTICAL. Observed flake,
  not a regression: mass-migration-admin.spec.ts:194 failed once in the
  evaluator's first premium Playwright run and passed on rerun.

  Closes coordination note [pds-4-review -> pds-4.5-1]; opens
  [pds-4.5-1 -> pds-4.5-review] for field-level unknown keys.

  Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
docs_site_commit_message: |
  [pds-4.5-1]: docs - Document Inactive Fields preservation and the section Image field

  config-editor.mdx adds image to the section editor's field list and
  states that a top-level key with no field loads under Inactive Fields,
  is written back unchanged on save, and is deleted from the file if
  removed from Inactive Fields before saving.

  Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null  # pds-4.5-review is still pending
deviations_recorded: []
diagram_updates: null
next_task: pds-4.5-review
observed_flake: "mass-migration-admin.spec.ts:194 'loads preview for a live section scope' failed in the evaluator's first spot-check-premium run, passed on rerun (33 passed) and in the generator's run; recorded in session-024.md for the phase review."
coordination_notes:
  closed: "[pds-4-review → pds-4.5-1] flipped to (closed: pds-4.5-1) at session-023.md:107 (the only copy), body verbatim, resolution clause appended; sweep rg -F returns that one line."
  opened: "COORDINATION-NOTE (open): [pds-4.5-1 → pds-4.5-review] field-level unknown keys — ConfigTransformer::buildFieldValues()/transformFieldEntryToConfig() are whitelists, so a field-level unknown key (e.g. x_note) is dropped on round trip; sibling of the top-level defect, out of this task's scope (deferred: the review decides whether it needs a task)."
  review_addressed_no_token: "Inactive Fields copy reads oddly for a deliberately kept hand-written key; UX observation, no action."
  self_grep: "rg -c '^COORDINATION-NOTE \\(open\\):' progress/session-024.md returns 1 (expected 1); session-023.md open count is now 15 (was 16)."
assumption_log_audit: "Audited plugin-directory-submission/spec.md's own AVL; this task closes no rows and changes none."
files_written:
  - progress/session-024.md
  - progress/index.yaml (total_sessions 24, last_session 24, entry 24)
  - progress/session-023.md (note flipped)
  - tasks/index.yaml (pds-4.5-1 passed, next_task pds-4.5-review)
  - tasks/pds-4.5-1/handoffs/process-reflection-documentation.md
  - tasks/pds-4.5-1/handoffs/documentation-result-1.md
no_git_commands_run: true
