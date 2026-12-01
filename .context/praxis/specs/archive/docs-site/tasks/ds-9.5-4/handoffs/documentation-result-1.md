# Documentation Result — ds-9.5-4

## What Was Recorded

ds-9.5-4 is a two-iteration generator+evaluator+documentation cycle that closed a capture-completion task. The generator (iter-1) brought up both docker showcase stacks and captured all 6 outstanding assets (2 previously-deferred shots + 1 previously-empty shot + 3 WP_DEBUG_DISPLAY re-shoots), updating the manifest header to "0 deferred, 23/23 records have captured non-empty PNGs". 

The evaluator (iter-1) returned `iterate` with a single documentation-completeness finding: five of six shots lacked verbatim `agent-browser screenshot <absolute-path>` command transcripts in the evidence file (the full transcript was recorded for only one shot). The generator (iter-2) corrected this by editing validation-evidence.md to add the missing command blocks (sourced from the session's actual history, not re-run) and converting all 6 on-disk restatements to absolute-path form. The evaluator (iter-2) confirmed the fix and returned `pass`.

This documentation step records:

1. **Iteration history**: session-028.md in `progress/` documents the two-iteration cycle
2. **Coordination note closures**: Two notes that ds-4-2 left open (the manifest deferrals for `editor-inactive-fields-panel` and `premium-global-sections-list`, and the empty-data gap for `premium-section-usage-list`) are now closed, with closure lines emitted in session-028.md
3. **Deviation tracking**: Five deviations from the generator's work are recorded in session-028.md with proper classification (all approved as capture-technique or fixture-isolation work)
4. **Task state update**: tasks/index.yaml marked ds-9.5-4 as passed with a two-iteration deviation entry; progress/index.yaml registered session-028.md

## Files Written

- `.context/praxis/specs/docs-site/progress/session-028.md` — progress session documenting the iteration history, coordination note closures, deviations, and lessons applied
- Two coordination note closures emitted in session-028.md (lines 48-58)
- Updated `.context/praxis/specs/docs-site/progress/index.yaml` (incremented total_sessions to 28, added session-028 entry)
- Updated `.context/praxis/specs/docs-site/tasks/index.yaml` (marked ds-9.5-4 status: passed, next_task: ds-9.5-5, added two-iteration deviation entry)

## Git State

**Branch**: main  
**Status before documentation**: Git working tree matches the end-of-generator state (6 PNGs + manifest.yaml modified/new; no site/ or docker/ drift from generator-result-1.md)  
**Changes this step**: Only task-folder files (progress/session-028.md, progress/index.yaml, tasks/index.yaml). No docs-site or plugin source touched.

## Coordination Notes Closed

Two open coordination notes carried forward from ds-4-2 and ds-9-1 are now closed:

1. **Manifest deferrals (editor-inactive-fields-panel + premium-global-sections-list)**: Both shots now captured; manifest header updated to 0 deferred
2. **Usage-list empty-data gap (premium-section-usage-list)**: Re-captured with 3 ranked rows; REST endpoint confirmed populated

Both closures ground in generator-result-1.md's detailed capture narrative and validation-evidence.md's verbatim transcripts (completed in iteration-2).

## AVL Audit

No AVL rows are scoped to close in ds-9.5-4 (Assumptions A1, A2, A3, A4, A5 verified or deferred in earlier phases). Spec.md AVL section confirmed present; no edits made.

## Lessons Applied

Recorded in session-028.md:
- `live-user-reproductions-belong-to-agent-browser-not-playwright` (all 6 captures via agent-browser)
- `capture-evidence-verified-not-re-run-for-asset-gates` (iteration-2 filled transcripts without re-capture)
- `fixture-isolation-for-round-trip-tests` (all seeds reverted per generator-result-1.md)
- `docker-runner-env-var-propagation-is-three-layers` (shell export before make up)
- `spec-assumption-verification` (read AdminPages.php before assuming DB-only approach)
- `test-failures-never-out-of-scope` (ran docs-site build after manifest edit)

## Summary

The two-iteration cycle completed successfully. The core deliverable (6 PNGs + manifest update) passed all mechanical and visual checks and remains unchanged from iteration 1. The evaluator's documentation-completeness finding was addressed in iteration 2 by adding missing transcripts without re-runs. This documentation session records the full iteration history, closes two carry-forward coordination notes, and marks ds-9.5-4 as passed in the progress ledger.
