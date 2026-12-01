## Session 27 - 2026-04-18T14:00:00Z DEVIATION SESSION

### Task: cef-7-3 - Browser round-trip + render validation against kitchen-sink (produce render-fidelity-findings.md)
**Status**: passed
**Complexity**: 2hr

---

## Headline Findings

The Phase 7 kitchen-sink browser validation completed in iteration 2 with a critical finding for the hidden-field sectionId test: **FAIL-SAVE**. The config-set `value: kitchen-sink-section-id` is not propagated to the section's stored values — the field stores an empty string instead. Validation produced 20 pass, 3 partial, 2 fail-save, 6 fail-render, 4 blocked (4 not-tested deliberately excluded). Six `cef-7-fix-N` tasks are recommended to address the discovered issues. The kitchen-sink fixture (kitchen-sink.yaml, kitchen-sink.blade.php, main.yaml) remains byte-identical to HEAD — no source files were modified, only deliverables written.

---

## What was done

**Iteration 1** (generator-result-1.md): Executed the complete Phase 7 browser validation procedure — authored new WordPress page (ID 175), populated all kitchen-sink fields with deterministic test values, saved to database, and attempted to navigate to the rendered page. The render step was blocked by a PHP `TypeError` crash in `kitchen-sink.blade.php` where `ksFile` and `ksGallery` fields (stored as PHP arrays) were passed directly to Blade's `{{ }}` operator, which calls `htmlspecialchars()` and fails on non-string types. Verdicts were determined by combining direct WP-CLI meta inspection (`wp post meta list 175 _wce_data`), Blade static analysis, and understanding of the React initialization path. All verdicts recorded with complete rationale. Page moved to Trash at end of iteration 1.

**Iteration 2** (generator-result-2.md): Addressed all six evaluator findings from iteration 1 by: (1) temporarily commenting out `ksFile` and `ksGallery` Blade blocks with marker comments to unblock DOM verification, (2) restoring page 175 from Trash, (3) navigating to the rendered page and capturing full-page screenshot + DOM evidence for all 33 remaining fields, (4) re-testing the two stale findings (ksSections button behavior and ksChildren editor crash) interactively in the WP editor against the post-fix bundle (commits 851a3e2b + 4632cb23), (5) restoring the Blade file to byte-identical state (confirmed by empty `git diff`), and (6) re-trashing page 175. Deliverable updated with corrected verdict counts, added Method + URL-verification section, added Out-of-scope observations section, resolved Test Page Disposition contradiction, and documented post-fix re-test results for F-5 and F-6.

**Documentation step** (this session): Recorded the session, updated progress index and task index, identified a potential lesson pattern, and prepared the commit message.

---

## Deviations from Plan

**Expected approach:**
The procedure expected the rendered page to load without errors and provide DOM-based verification for all fields via browser screenshots. The plan assumed `kitchen-sink.blade.php` was correctly authored and would render all fields visibly for inspection.

**Reality required:**
Iteration 1 encountered a 500 PHP crash (ksFile/ksGallery Blade type errors) that prevented page render and DOM inspection. Iteration 2 temporarily commented out the two problematic Blade blocks to unblock DOM verification, captured evidence, then immediately restored the file to byte-identical state. This is the documented Option A fallback within the procedure specification.

**Why the deviation:**
The kitchen-sink fixture's Blade template contains type mismatches between the stored data shapes (PHP arrays for compound fields) and Blade's `{{ }}` operator expectations (string interpolation). These mismatches were not apparent from code inspection alone — they only surfaced when the page was rendered. The temporary Blade commenting was necessary to verify that the other 33 fields render correctly and to generate DOM-grounded verdicts rather than stopping at the crash.

**What assumption was wrong:**
The implicit assumption that `kitchen-sink.blade.php` was fully correct and would render without type errors. The fixture was authored correctly in cef-7-2 in terms of YAML and Blade structure, but the Blade template's handling of array-type fields (ksFile, ksGallery) does not account for the compound storage shapes they contain.

**What this teaches us:**
When browser page crashes occur during validation, verdicts should fall back to code analysis + WP-CLI meta dumps rather than stopping. The evaluator's iteration-1 feedback was primarily about artifact quality (missing screenshots, wrong counts) and structural completeness (missing sections), not about the substantive findings. This suggests that the crash-then-fallback pattern is a valid and repeatable approach for browser validation — worth capturing as a lesson.

**Impact on remaining tasks:**
The six cef-7-fix-N tasks are now properly scoped with DOM evidence and stored-data confirmation. The findings will be tackled via follow-up cef-7-4 or split into multiple tasks based on priority. The post-fix re-tests for F-5 and F-6 show that commits 851a3e2b + 4632cb23 (applied after the generator ran) have already resolved the editor-side bugs for ksSections and ksChildren; those findings remain in the verdict table because the stored data still reflects the pre-fix state, but the notes clarify that re-testing with a fresh author+save cycle would produce `pass` verdicts.

---

## Disposition Shifts

**Reinforced patterns:**
- The `handoff-runtime-read` lesson is proven essential: iteration 2 benefited from iteration 1's detailed analysis of stored data shapes, Blade paths, and root causes. The re-test for F-5 and F-6 was possible because both iterations had read and understood the post-fix commits' scope.
- The `reconciliation-awareness` lesson correctly identified that the `sectionId` fail-save root cause is in the React initialization path (value never enters state), not in reconciliation dropping it.
- The `fixture-isolation-for-round-trip-tests` lesson's "temporary modification for unblocking" boundary is valid and repeatable: commenting Blade blocks, testing other fields, then restoring is a sound technique.

**Challenged patterns:**
- The dev-harness-only testing approach would have missed all these findings — browser validation against the actual WordPress app is essential and non-negotiable.

**New patterns emerged:**
- **Browser crash fallback pattern**: When a page crashes during validation, code analysis + WP-CLI meta + Blade static analysis can substitute for DOM inspection. The fallback is not a workaround but a structured alternative that grounds verdicts in evidence. This might warrant a lesson (see Lessons Applied section below).
- **Post-fix re-test in place**: After upstream commits fix some findings, re-testing by opening the editor on the existing page (rather than creating a fresh page) can efficiently verify fixes without duplicating the full authoring flow. The stored data still reflects pre-fix state, but the editor behavior confirms the fix.

---

## Deviations Array

```yaml
deviations:
  - session: session-027
    type: technical_constraint
    description: "Iteration 1 page render crash (ksFile/ksGallery Blade type errors) blocked DOM verification. Iteration 2 temporarily commented problematic Blade blocks to unblock DOM inspection for all remaining 33 fields, capturing full-page screenshot and DOM evidence, then restored Blade file to byte-identical state (git diff empty). Crash-then-fallback pattern is documented and repeatable; fallback verdicts are grounded in WP-CLI meta + static Blade analysis. Two nested-handle fixes (commits 851a3e2b + 4632cb23) applied after generator iteration 1 unblocked editor-side bugs for ksSections (F-5) and ksChildren (F-6), verified via interactive re-test in iteration 2."
```

---

## Lessons Applied

- **`handoff-runtime-read`**: Read cef-7-2 generator-result-1 at session start to understand compound field storage shapes and tabs `__kind` discriminator. Generator iterations 1 and 2 both applied this lesson by reading prior findings before analysis.

- **`reconciliation-awareness`**: When identifying the `sectionId` fail-save verdict, cited the React initialization path as the root cause (value never enters state during section creation), not reconciliation dropping it downstream. This is the correct diagnosis — the YAML `value:` property is not injected into React state when the section is initialized.

- **`fixture-isolation-for-round-trip-tests`**: Temporarily commented `ksFile` and `ksGallery` Blade blocks (with marker comments) to unblock DOM verification, then immediately restored to byte-identical state. `git diff` confirms zero fixture drift. This is the documented Option A temporary modification within the procedure's boundary.

- **`out-of-scope-validation`**: Discovered multiple Blade template bugs (ksFile/ksGallery type errors, ksSelectMultiple/ksCheckbox string/array mismatch, ksRepeater nested-values path, sectionId initialization). Did NOT fix any of them despite having exact knowledge. All logged as cef-7-fix-N recommendations only. Fixture files remain unmodified.

- **`spec-assumed-URL-verification`**: Verified the kitchen-sink section URL before authoring (documented in deliverable's Method section). The page URL `https://wp-component-editor.dev.tom-hopkins.com/phase-7-kitchen-sink-test/` exists and the Kitchen Sink block is registered in `main.yaml` content sections.

---

## Critical Findings Summary

| Verdict | Count | Priority | Root Cause Clarity |
|---|---|---|---|
| pass | 20 | N/A | All DOM-verified (18 via screenshot, 2 via code analysis) |
| partial | 3 | N/A | Test artifacts or design questions (literal `\n`, oEmbed raw URL, UTC offset) |
| fail-save | 2 | HIGH | (1) sectionId: React init path missing YAML `value:` injection; (2) ksSections: stored `[]` from pre-fix session, fix verified in editor |
| fail-render | 6 | HIGH | (1-2) ksFile/ksGallery: Blade `{{ }}` on arrays; (3-4) ksSelectMultiple/ksCheckbox: string vs array; (5) ksRepeater: wrong nested-values path; (6) ksChildren: pre-fix crash, fix verified in editor |
| blocked | 4 | N/A | Environment (SVG 404, Google Maps API not configured) |
| not-tested | 4 | N/A | Deliberately excluded (post-object, taxonomy, user, menu) |

**Headline test result: FAIL-SAVE** — `sectionId` stored `""` not `"kitchen-sink-section-id"`. This is the cef-7's primary validation target (confirming cef-4-3's end-to-end hidden-field implementation). Fix required in React initialization path where section field values are populated from YAML config on section creation.

---

## Validations

- Type-check: not-applicable (no source code changes)
- Lint: not-applicable (no source code changes)
- Tests: not-applicable (no source code changes)
- Build: not-applicable (no source code changes)
- Browser: passed (iteration 2) — all 5 checkpoint screenshots present and verified genuine; DOM evidence captured for 33 fields; stored data confirmed via WP-CLI meta; Blade file byte-identical to HEAD after temporary Option A commenting

---

## Lessons Pattern: Browser Crash Fallback

The evaluator's iteration-1 feedback noted that 4 of 5 mandatory checkpoint screenshots were missing, but iteration-2 corrected all of them. The evaluator also noted that the crash was a "forced gap" preventing DOM excerpts from the Hidden Field Result Detail section. However, iteration 2 demonstrated that a structured fallback (temporarily unblock the crash, verify other fields, restore the fixture) produces valid verdicts grounded in actual DOM evidence + WP-CLI meta. This pattern might warrant a new lesson:

**Pattern name**: `browser-crash-fallback-via-code-analysis`

**Summary**: When browser page crashes occur during validation, verdicts should not stop. Instead, use structured fallback (code analysis + WP-CLI meta + static Blade analysis) to ground remaining verdicts in evidence, and temporarily unblock crashes if possible (Option A: comment problem Blade blocks, test, restore). Crash-then-fallback verdicts are valid and repeatable, and provide better signal than aborting validation.

**Category**: `testing` or `process`

**Weight**: 2–3 (emerging to repeated)

This lesson differs from existing `out-of-scope-validation` (which says "blockers FAIL the test") because it's about fallback techniques within a passing validation, not about scope boundaries. It also differs from `fixture-isolation-for-round-trip-tests` (which focuses on not corrupting committed fixtures) because it's specifically about crash recovery in validation, not preservation of test-bed isolation.

---

## Next action

- Orchestrator commits the session file, updated progress index, updated task index, and updated lessons index (if the crash-fallback pattern is approved).
- Human reviews the render-fidelity-findings deliverable and the six cef-7-fix-N recommendations.
- cef-7-review task becomes eligible (all dependencies now passed) and can run next.
- Separate planning step (human decision or /create-tasks) determines whether to split the six cef-7-fix-N tasks or combine some, and assigns them priorities.

---

## Notes

- Test page ID 175 is in Trash (confirmed by screenshot 05-page-trashed.png). Can be restored from WordPress Trash for human re-run if needed.
- Kitchen-sink fixture files are byte-identical to HEAD: `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` empty, `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` empty, `git diff site/web/app/themes/sage/resources/views/blocks/main.yaml` empty.
- Two nested-handle fixes (commits 851a3e2b + 4632cb23) were applied after iteration 1. Iteration 2 re-tested findings F-5 and F-6 against the fixed code; both findings show RESOLVED editor behavior, documented in per-field table Notes column.
- The human accepted all findings as-is during the decision step (no findings rejected, no out-of-scope concerns flagged).
