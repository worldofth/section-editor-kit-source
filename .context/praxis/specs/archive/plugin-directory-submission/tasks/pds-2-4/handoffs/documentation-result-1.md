# Documentation Result: pds-2-4

## Summary

Task pds-2-4 documentation completed. Generator reported two deviations (message generalisation, return-value extension); both pre-approved or runtime-necessary. Evaluator confirmed pass (iteration 1); no findings. Session 11 recorded, progress index and tasks index updated, deviations populated, next_task advanced to pds-2-5, coordination notes swept and new note emitted for handler integration in pds-2-5.

## Session Output

```yaml
session_file: .context/praxis/specs/plugin-directory-submission/progress/session-011.md
session_number: 11
commit_message: |
  [pds-2-4]: refactor - Parameterise DemoImporter with descriptors and add the starter demo

  Introduced immutable SEK\DemoDescriptor (showcase and starter factories) to encapsulate 
  the differences between the showcase and starter demos. Demo entities are now scoped by 
  marker value ('1' showcase, 'starter' starter), so each demo's data is isolated and 
  removal can never affect the other's entities or a user's page. The starter descriptor 
  references a bundled ConfigLoader instance; the showcase uses the existing injected loader. 
  remapFields() and expandLeafValue() remain byte-identical; the single _sek_data write is 
  unchanged per the canonical persistence pattern.
  
  The descriptor is additive plumbing for the starter install flow; the showcase maintains 
  full back-compat and all existing tests pass without modification. Returns now include a 
  pages key for removed demo page IDs (empty for showcase, populated for starter).

  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: implementation_approach
    description: "Page-insert failure message generalised to 'failed to create the <title> demo page' rather than showcase-specific text. Flows from parameterised descriptor creator; no test depends on the old message. (pre_approved: false, budget_counted: false)"
  - type: implementation_approach
    description: "remove() return gains a `pages` key (array of deleted page IDs; empty for showcase, populated for starter). Satisfies prompt requirement 'return ... the deleted page ids'; additive, no breaking effect. (pre_approved: true, budget_counted: false)"

assumption_log_audit:
  spec: plugin-directory-submission
  rows_reviewed: [A1, A2, A3, A4, A5, A6, A7]
  rows_updated: []
  disposition: "All rows A1–A7 remain Pending. This task's deliverable is the descriptor plumbing for the starter install flow; evidence for all seven assumptions accumulates in pds-2-5's end-to-end browser test (confirmation dialog, theme writes, page renders, removal reverses) and in Phase 5's Plugin Check gate. pds-2-4 adds no evidence for any row. A4 has partial evidence from pds-2-1 (PHPUnit classic-mode render); browser-side validation deferred to pds-2-5."

coordination_notes:
  open_notes_emitted: 1
  note_self_grep: "rg -n 'COORDINATION-NOTE \\(open\\)' .context/praxis/specs/plugin-directory-submission/progress/session-011.md returns 1 match (line 59)"
  newly_emitted:
    - "[pds-2-4 → pds-2-5] Install handler integration — The handler imports with DemoDescriptor::starter() after StarterInstaller::install() completes, passes pageId(DemoDescriptor::starter()) to StarterInstaller::recordPageId() (display-only, no role in removal), and removes with remove(DemoDescriptor::starter()). The starter demo page is owned by the importer; removal cleans all starter-marked entities. The existing showcase demo panel must NOT offer 'Import demo' while a starter install exists (starter took the demo page slot). The showcase calls remain argument-free and default to DemoDescriptor::showcase(). (deferred: handler wiring belongs to pds-2-5's install-flow browser pass and bootstrap integration.)"
  closed_notes: []
  notes_carried_from_earlier: 0
```

## Assumption Validation Log Audit Details

The plugin-directory-submission spec carries an Assumption Validation Log with seven rows (A1–A7), all at Pending status at session start.

**Rows considered:** A1–A7 (all).

**Rows updated:** None. This task produces no validating evidence for any row.

**Per-row disposition:**

| ID | Assumption | Current Status | Evidence This Session | Validated When (unchanged) |
|---|---|---|---|---|
| A1 | Writing config/templates into active theme via WP_Filesystem is directory-acceptable | Pending | None; task is descriptor plumbing, not theme-write mechanism. | Phase 5 browser test (pds-2-5) |
| A2 | Custom page template is safe default render invocation | Pending | None; task is descriptor plumbing, not render verification. | Phase 5 browser test (pds-2-5) |
| A3 | Guarded page.php edit passes human review | Pending | None; task is descriptor plumbing, not review gate. | Phase 6 human review |
| A4 | Two self-contained sections convincing without configured theme | Pending | Partial evidence recorded pds-2-1 (PHPUnit classic-mode render). No new evidence this session. | Phase 2 (pds-2-1) partial; Phase 5 browser test (pds-2-5) |
| A5 | Marketing + docs sites live before submission | Pending | None; domains not yet bought. | Phase 6 (pds-6-1) pre-submission checklist |
| A6 | PCP warnings resolvable via justified phpcs:ignore | Pending | None; task's code adds no PCP findings; compliance scope is Phase 1 and Phase 5. | Phase 5 (pds-5-2) Plugin Check gate |
| A7 | Un-minified source satisfies guideline #4 | Pending | None; task is descriptor plumbing, not release pipeline. | Phase 3 / Phase 5 |

**Rationale for "no updates":** pds-2-4 parameterises DemoImporter with a descriptor. The descriptor design is internal plumbing; it does not exercise any assumption's validation method. All assumptions require either browser-side evidence (A1, A2, A3, A4 browser-side, A5), compliance validation (A6), or release pipeline evidence (A7). Those are deferred to their designated phases.

## Task Status Update

| Field | Change |
|---|---|
| status | pending → passed |
| failure_count | 0 (unchanged) |
| last_failure_reason | (cleared) |
| next_task (top-level) | pds-2-4 → pds-2-5 |

## Progress Index Update

- total_sessions: 10 → 11
- last_session: 10 → 11
- New session entry: `number: 11, task_id: pds-2-4, type: deviation, status: passed, lessons_applied: [section-callsites-must-mirror-reconciliations-recursive-descent, mirror-canonical-persistence-write-not-post-coupled-saver, handoff-runtime-read]`

## Deviation Tracking Update (meta)

- current_count: 1 (unchanged; no budget_counted: true deviations in pds-2-4)
- sanctioned_count: 6 → 7 (one pre_approved: true deviation added: D2)
- tasks_with_deviations: unchanged (no budget-counted deviations, so pds-2-4 not added)

## Verification Steps Completed

1. ✓ Progress session written and grounded in git status/diff.
2. ✓ Generator and evaluator handoffs read and deviations extracted.
3. ✓ AVL audit completed; all rows reviewed; disposition documented.
4. ✓ Coordination note sweep completed; new note emitted and self-grep verified.
5. ✓ Task-level deviations array populated with D1 and D2.
6. ✓ Meta-level deviation tracking updated (sanctioned_count incremented).
7. ✓ Task status updated; next_task computed and changed.
8. ✓ Mechanical check: `rg '^\s*deviations: \[\]' tasks/index.yaml | grep pds-2-4` returns empty (task-level deviations populated, not empty).
9. ✓ Commit message drafted (type: refactor; rationale: additive descriptor plumbing, showcase back-compat, byte-identical remapFields).

## Commit Message Type Rationale

**Type: `refactor`**

The descriptor is additive plumbing that parameterises the existing DemoImporter. The showcase behaviour is byte-identical (all constants moved to descriptor but functionality unchanged; existing tests pass unmodified; back-compat preserved). The remapFields() method is left byte-identical, no second walker, no new render path. The single _sek_data write is unchanged.

The starter descriptor is new public API (DemoDescriptor::starter()), but it is not consumed by pds-2-5 at the method-call level — pds-2-5's handler integration calls methods on the importer (import/remove/pageId, all pre-existing), passing a descriptor parameter. The descriptor is internal to the importer's parameterisation.

This is a refactor: the internals are restructured for extensibility, the external interface defaults to the existing showcase, and new API is internal. No feature flag, no output change, no user-facing change.

---

**Generated by:** Documentation step for task pds-2-4  
**Timestamp:** 2026-10-05T09:07:00Z
