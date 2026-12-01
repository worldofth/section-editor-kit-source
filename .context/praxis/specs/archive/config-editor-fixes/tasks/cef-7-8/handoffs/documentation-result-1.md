# Documentation Result — cef-7-8

## Metadata

- **session_file**: `progress/session-033.md`
- **session_number**: 33
- **task_id**: cef-7-8
- **task_title**: Fix live-preview XHR sending empty sections[] on initial add-section / add-child

## Task Status

- **task_status_intent_received**: `{ status: passed, failure_count: 0, reason: "" }`
- **task_status_change**: pending → passed

## Commit Message

```
[cef-7-8]: fix - Live-preview XHR empty sections[] on initial add-section / add-child

The addSection callback in EditorStateContext computed affectedPaths incorrectly for nested section paths like ['content', 0, 'ksSections']. Two interrelated failures combined: (1) naive bracket access to nextValues['content'][0] returned a Section object, not section.values, so the ksSections navigation returned undefined and arrayLen became 0; (2) even with correct index, walkSectionArrays in usePreview does not recurse into Section[] arrays, so the dirty-map key 'ksSections.-1' was never matched.

The fix navigates through section.values indirection when encountering Section objects at numeric indices, and switches to buildAffectedPath([...path, newIndex]) for consistent root-level granularity. All four add-section call sites now correctly mark the parent root-level section dirty. This closes render-fidelity finding RF-7 from the post-cef-7-7 manual pass.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

## Phase Completion

- **phase_completed**: null (cef-7-9 still pending — both Phase 7 late-Arc-A tasks must pass before cef-7-review)

## Handoff Quality

- Generator diagnosis is concrete and cites file:line evidence.
- Call-site sweep is complete (4 production call sites identified, all covered by fixed implementation).
- Test coverage: 1 new regression test added.
- All validation commands pass (type-check, lint, test, build).
- Browser scenarios validate all three flows (add-section, add-child, field-edit regression guard).
- No deviations. Fix is limited to scope. No workarounds.
