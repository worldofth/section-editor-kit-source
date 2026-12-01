## Session 39 - 2026-03-13T12:00:00Z

### Task: sf-12-4 - Fix PreviewPanel full-page reload to send values record
**Status**: passed
**Complexity**: 30min

### What was done

The PreviewPanel full-page reload was sending an extracted sections array (`{ sections: sectionData }`) to the PHP `PreviewController::handleTemplateRedirect()`, but the controller's full-mode path expects the complete values record so that `SectionRenderer::setOverride()` can provide all data -- including tabs, settings, `bg_color`, and other non-section fields -- to the Blade templates. This task aligned the two sides.

On the frontend in `src/components/PreviewPanel.tsx`, the `extractSections` import and `PreviewSectionData` type import were removed. The `sectionsRef` that tracked the derived sections array was replaced with a `valuesRef` that tracks the full `values` object from `useEditorState()`. The fetch body was changed from `JSON.stringify({ sections: sectionData })` to `JSON.stringify({ values: valuesRef.current })`, eliminating the intermediate mapping that built `PreviewSectionData[]` objects with `id`, `templatePath`, `handle`, and `values` properties. The net effect is 15 fewer lines of code in the component.

On the PHP side in `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`, the full-mode validation was simplified. Previously it had a compound condition `!is_array($valuesRecord) && !array_key_exists('sections', $data)` with a fallback that also accepted a `sections` key. This was tightened to simply check `!is_array($valuesRecord)`, making the `values` key strictly required for full-mode previews. The conditional wrapper around `renderFullPage()` was also removed since the validation now guarantees `$valuesRecord` is always a valid array at that point.

Tests were updated on both sides. In `src/components/PreviewPanel.test.tsx`, the expected fetch body assertion was changed from the sections array format to `{ values: { content: mockSections } }`. In `site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php`, the test method was renamed from `test_authorised_user_with_missing_values_and_sections_returns_400` to `test_authorised_user_with_missing_values_returns_400`, and the error message assertion was updated from `'values record or sections'` to `'values record required'`.

### Decisions Made

Sending the entire values record rather than extracting only sections is the correct approach because the PHP side needs access to all top-level fields (not just sections) when rendering templates. With tabs-at-root configurations, non-section fields like `bg_color` are siblings to section fields inside compound values, and the full record preserves this structure for `SectionRenderer::setOverride()`.

Removing the `sections` key fallback in the PHP controller was a deliberate tightening. The fallback was a remnant from before the values-record architecture was established, and keeping it would mask frontend bugs where the old format was accidentally sent.

### Validations
- Type-check: PASS
- Tests: PASS (1398 tests, 87 files)

### Learnings

The PreviewPanel had been carrying forward the old sections-centric extraction pattern even though the rest of the preview system had moved to values-record semantics. This is part of a broader Phase 12 effort to fix preview assumptions about data living at the top level of the values record -- the same class of bug as the dirty tracking and section discovery issues addressed by sibling tasks sf-12-1 through sf-12-3.

### Next action

Tasks sf-12-1, sf-12-2, and sf-12-3 address the remaining nested-path preview issues (affectedPaths, section discovery, and triggersPreviewRefresh). Once all four foundational tasks complete, sf-12-5 addresses the loading pulse that never stops, and sf-12-6 provides browser-level validation of the full preview pipeline with tabs.

---
