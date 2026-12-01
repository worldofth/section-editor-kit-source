```yaml
session_file: .context/praxis/specs/inactive-fields-and-migrations/progress/session-035.md
session_number: 35
commit_message: |
  [ifm-7.6-2]: test - Pin section-level field migration via React reconcile (top-of-page, no tabs)

  Implemented a Playwright e2e spec covering the top-of-page section case (no tabs wrapper)
  for the middle-left cell of the migration coverage matrix. The spec seeds a section instance
  with an orphan key `old_title`, verifies `reconcileFields` moves it to `lostValues`, then
  asserts `migrateFieldsLevel` fires the section's migration rule (`old_title → title_text`)
  and moves the value into the declared field. Both UI (Layer 1) and hidden-input JSON (Layer 2)
  assertions are unconditional. Created new fixture section `migrations-top-of-page-test.yaml`
  and added its handle to existing `wce_e2e_test` post type. No production code changes.

  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded: []

diagram_updates: null

audit_summary: null
```
