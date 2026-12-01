# Code Review: undo-redo - Phase 7: Integration Testing and Polish

## Summary

Phase 7 is the final phase of the undo-redo spec, serving as the integration testing and polish layer atop the six preceding phases. Three tasks were completed: ur-7-1 created a comprehensive cross-field integration test suite (514 lines, 12 tests), ur-7-2 performed browser validation in the dev harness (no code changes), and ur-7-3 audited four edge case areas and added two targeted tests (89 additional lines). The phase's code changes are entirely test code, with no production logic modifications, making the risk profile very low. All 1190 tests pass, type-check is clean, and lint reports no errors.

This review also serves as the final spec review gate, as ur-7-3 carries `requires_human_review: true` with reason "Final phase completion: full spec review before marking undo-redo as complete."

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/integration/UndoRedo.integration.test.tsx` | +601 new file (14 tests) | PASS |
| `.claude/specs/undo-redo/progress/session-022.md` | +34 progress session | PASS |
| `.claude/specs/undo-redo/progress/session-023.md` | +38 progress session | PASS |
| `.claude/specs/undo-redo/progress/session-024.md` | +41 progress session | PASS |
| `.claude/specs/undo-redo/progress/index.json` | metadata updates | PASS |
| `.claude/specs/undo-redo/tasks/index.json` | status updates (3 tasks -> passed) | PASS |
| `.claude/specs/undo-redo/tasks/ur-7-1.md` | status -> passed | PASS |
| `.claude/specs/undo-redo/tasks/ur-7-2.md` | status -> passed | PASS |
| `.claude/specs/undo-redo/tasks/ur-7-3.md` | status -> passed | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: `goToEntry` not exercised in integration tests.** The integration test suite covers undo, redo, coalescing, branch discard, ring buffer limits, UUID preservation, and setSections history clear, but does not exercise the `goToEntry` API through the full provider stack. The `goToEntry` method aggregates multiple patches for multi-step jumps and is the mechanism behind the History Panel's click-to-navigate feature. While `goToEntry` has thorough unit tests in `historyManager.test.ts` (5 tests covering all boundary cases and both navigation directions), there is no integration test confirming that `goToEntry` correctly applies aggregate patches through `_applyPatchesInternal` to produce the expected editor state when multiple entries must be traversed. The unit tests validate that the correct patches are collected, but they don't verify that those patches actually produce the correct state when applied to real section data through the full context chain.

This is a moderate gap because the history panel's navigation is one of the user-facing features and the aggregate patch application is a code path distinct from single-step undo/redo. An integration test like "push 3 entries, goToEntry(0), verify state matches after first entry" would close this gap.

### Low

**L1: Duplicate test infrastructure between `HistoryContext.test.tsx` and `UndoRedo.integration.test.tsx`.** Both files define nearly identical helper structures: `mockHeroSection`, `mockButtonSection`, `mockConfig`, `createWrapper`, and `useTestHooks`. The integration test file extends the hero section config with `alignment` (select) and `cta` (link) fields, but otherwise the structure is duplicated. This is tolerable for now since both files are test-only and the duplication is stable (config shapes don't change often), but if additional integration test files are created in `src/integration/` for future specs (e.g., live preview dirty-tracking), extracting a shared test harness for the Config/EditorState/History provider stack would reduce maintenance burden.

**L2: Minor inconsistency in coalesce-window timing.** The integration tests use `vi.advanceTimersByTime(600)` to break coalescing, while the Phase 5 unit tests in `HistoryContext.test.tsx` also use 600ms. The historyManager unit tests use a mix of 600 and 501. The coalesce window is 500ms, so any value above 500 works, but the inconsistency makes it slightly harder to scan tests for timing assumptions. Standardizing on 600ms (the most common value) or extracting a constant like `PAST_COALESCE_WINDOW = 600` would improve clarity. This is cosmetic and not actionable.

**L3: Test file module header references 7 scenarios but contains 9.** The JSDoc block at the top of `UndoRedo.integration.test.tsx` lists 9 numbered scenarios, but the first two describe blocks ("text coalescing" at scenario 1 and "setSections clears history" at scenario 8, "ring buffer limit" at scenario 9) were added across two separate commits (ur-7-1 and ur-7-3). The numbering in the header is correct in the final state, but the description says "7 scenario groups" in session-022.md while the final file has 9. This is only a documentation discrepancy in the progress session; the actual test file is internally consistent.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean, no errors |
| Lint | PASS | Clean, no warnings |
| Tests | PASS | 1190/1190 passing across 81 test files |
| Build | N/A | Not run (validation config does not include build for this phase) |

## What's Good

The integration test suite is well-structured and exercises the critical behavioral contracts of the undo/redo system end-to-end. By composing the real `ConfigProvider`, `EditorStateProvider`, and `HistoryProvider` rather than mocking any of them, the tests validate the actual wiring between these three layers, catching issues that isolated unit tests would miss.

The test scenarios are well-chosen and cover the most important user-facing behaviors. Text coalescing (scenario 1) confirms that rapid typing produces a single undo step, which is the behavior most visible to users. Compound field sub-field independence (scenario 4) validates the core architectural decision of this entire spec: that storing compound values as real objects instead of JSON strings enables sub-field-level undo. The section operations tests (scenario 5) include a dedicated assertion that section operations never coalesce even within the 500ms window, which is an important invariant.

The UUID preservation test (scenario 7, added in ur-7-3) is particularly valuable because it exercises the deepest patch replay path where Immer must reconstruct an entire array element from recorded patches. This test catches a class of bug that would be invisible in unit tests operating on mock patch objects.

The edge case audit in ur-7-3 demonstrated good engineering judgment by choosing verification over defensive code additions. All four edge case areas (setSections clearing, functional setState pattern, memory characteristics, functional patterns throughout) were already correct, and adding redundant guards would have introduced unnecessary complexity. Adding targeted tests to confirm the existing behavior was the right approach.

The browser testing session (ur-7-2) methodically validated all three interaction modes (keyboard shortcuts, toolbar buttons, history panel) and confirmed that coalescing works correctly in a real browser environment with real timing.

The `src/integration/` directory establishes a clean home for cross-cutting tests that span multiple contexts, distinguishing them from component-level and unit tests. This pattern will serve the project well for future specs like live preview.

## Spec Completion Summary

With Phase 7 complete, the full undo-redo spec is done. Across 8 phases (including Phase 2.5 which was added as a review finding) and 23 tasks, the spec delivered: a data model refactor converting compound fields from JSON-string storage to real objects, Immer `produceWithPatches` integration for automatic patch capture, a history manager with coalescing (500ms window), ring buffer (configurable limit), branch discard, and dirty-section watermark API, undo/redo UI with toolbar buttons and keyboard shortcuts (Ctrl+Z / Ctrl+Shift+Z / Cmd variants), a browsable history dropdown panel, and comprehensive test coverage (1190 tests total, up from 1084 at the start of the spec).

The spec had 3 deviations across 23 tasks, well within the expected 2-4 per 10 tasks threshold. 24 progress sessions documented the journey. The implementation followed all spec requirements and acceptance criteria.

## Recommendations

The only medium-severity item (M1: missing `goToEntry` integration test) is worth adding before closing the spec. It would be a single test case of roughly 25 lines that pushes 3 entries with sufficient time gaps, calls `goToEntry(0)`, and verifies the editor state matches what it was after the first entry. This would confirm the aggregate-patch-application path works through the full provider stack, not just in unit tests with mock patches.

The low-severity items are informational and do not require action.

## Recommendation: APPROVE

Phase 7 is a clean testing-and-polish phase with no production code changes and excellent test coverage. The integration test suite exercises all the critical behavioral contracts specified in the acceptance criteria. The medium-severity gap in `goToEntry` coverage is real but mitigated by thorough unit testing and browser validation. The spec as a whole has been well-executed with consistent quality across all 8 phases, clean validation results, and no outstanding issues. The codebase is in a healthy state to mark the undo-redo spec as complete and move it to the Completed Specs section of CLAUDE.md.
