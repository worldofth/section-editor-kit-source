```yaml
session_file: .context/praxis/specs/field-type-coverage-audit/progress/session-014.md
session_number: 14

commit_message: |
  [ftc-7-1]: fix - Remove length-gate from usePostSearch + useUserSearch
  
  Opening a post-object, user, or link relational-field dropdown without
  typing now triggers a fetch and shows a loading state followed by a
  result list, matching the behaviour of useTermSearch and useMenuList.
  The fix removes the `search.trim().length > 0` clause from both hooks'
  TanStack Query `enabled` configuration while preserving the prop-driven
  `enabled` flag so callers can still explicitly disable the query.
  
  Two existing unit tests in each of usePostSearch.test.ts and
  useUserSearch.test.ts that previously asserted the buggy gate
  (`not.toHaveBeenCalled` when search is empty / whitespace) have been
  inverted to assert the post-fix behaviour. A new test per file pins the
  loading-state exposure during the in-flight empty-search fetch. The
  existing `enabled: false` test is preserved unchanged.
  
  SearchCombobox needed no edit: its existing `showDropdown` OR-chain at
  line 130 includes `loading` as one of the trigger conditions, and lines
  191–195 already render the Loader2 spinner when loading is true.
  Agent-browser verification on the premium docker site confirmed the
  loading-then-results flow for all three target field types
  (post-object, user, link via internal page-search).
  
  Closes Acceptance Criterion #8 (agent-browser half); the Phase 9
  spot-check (ftc-9-1) authors the synthetic Playwright regression-net.
  
  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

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

assumption_log_audit_notes: |
  A1 (SearchCombobox loading state): Updated from Pending to Confirmed.
  Generator handoff provided code-read evidence that SearchCombobox.tsx:130
  includes `loading` in the showDropdown OR-chain, and lines 191–195 render
  the Loader2 spinner. Agent-browser scenarios confirmed the loading state
  appears on dropdown open across post-object, user, and link fields. No
  SearchCombobox edit was needed.
  
  A2 (usePostSearch/useUserSearch caller sweep): Updated from Pending to
  Confirmed. Generator handoff enumerated three production callers
  (PostObjectField, UserField, LinkField); none pass `enabled: false` dependent
  on the length-gate. The hook fix preserves the prop-driven `enabled` flag,
  so callers are safe. Assumption held; no restrictions on future explicit-disable
  callers.
  
  Both rows updated in spec.md via Edit tool. git diff confirmation shows both
  rows transitioned from "Pending" to "Confirmed" with concrete validation methods
  and outcomes recorded.

index_updates:
  current_phase: 7  # no change; ftc-7-1 is in phase 7
  next_task: ftc-7-review  # updated from ftc-7-1; ftc-7-review's sole dependency (ftc-7-1) is now passed
  total_sessions: 14  # incremented from 13
  last_session: 14  # incremented from 13

session_content:
  summary: "ftc-7-1 removed the search.trim().length > 0 length-gate from usePostSearch and useUserSearch, enabling empty-search fetches when relational-field dropdowns are opened without typing. Four existing tests were inverted to assert the post-fix behaviour; two new loading-state tests were added. All validation checks passed (type-check, lint, test, build, browser). Agent-browser verified the fix works for post-object, user, and link fields on the premium Docker site."
  files_modified: 4  # src/hooks/usePostSearch.ts, usePostSearch.test.ts, useUserSearch.ts, useUserSearch.test.ts
  deviations_in_scope: 1  # main.yaml section-list addition (pre-approved, budget_counted: false)
  lessons_applied: 4  # bundle-rebuild-precondition-for-typescript-regressions, mock-referential-stability, discovery-first-scope-expansion-vs-phase-boundary-deferral, live-user-reproductions-belong-to-agent-browser-not-playwright
```
