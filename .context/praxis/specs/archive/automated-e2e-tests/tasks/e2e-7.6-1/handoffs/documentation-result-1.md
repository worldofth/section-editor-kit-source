---
session_file: .context/praxis/specs/automated-e2e-tests/progress/session-027.md
session_number: 27
commit_message: |
  [e2e-7.6-1]: chore - Add bundle-rebuild precondition + clear --output sweep

  Closed C4 from the Phase 7.5 review by inserting a Preconditions section into
  playwright-deliberate-regression-audit.md documenting the untracked JS bundle
  artifact and adding a conditional Step 2.5 rebuild step between surgical Edit
  and kitchen-sink dispatch. For TypeScript-layer regressions, the bundle must be
  rebuilt via `npm run build:free && npm run build:premium` before dispatch;
  PHP-layer regressions skip the step.

  Swept and fixed all 8 occurrences of the orphan `--output test-results-{name}`
  anti-pattern across three template files: 1 in playwright-deliberate-regression-audit.md,
  4 in evaluator/prompt.md (high-priority executable), 3 in composition-diagram.md.
  Changed path shape from sibling `test-results-X` to subdirectory `test-results/X`
  while preserving equals-vs-space form. Verification grep confirms zero orphan-pattern
  matches across both .context/praxis/templates/ and .frameworks/praxis/.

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
