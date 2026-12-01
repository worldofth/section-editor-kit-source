## Session 18 - 2026-03-10T00:00:00Z

### Task: lp-5-6 - Implement section topology management (add, remove, reorder) in live preview
**Status**: passed
**Complexity**: 4hr

### What was done

The live preview previously only supported updating field values within existing sections. When the user added, removed, or reordered sections in the editor, the preview iframe had no mechanism to reflect those structural changes. This session implemented full section topology management so that add, remove, and reorder operations are applied to the preview DOM in real time.

On the data pipeline side, `PreviewUpdateMessage` in `src/preview/types.ts` gained an `allSectionIds: string[]` field that carries the canonical ordered list of all section IDs. The `usePreview` hook in `src/hooks/usePreview.ts` populates this field by mapping `sections.map(s => s.id)` into each outgoing message.

On the Blade template side, `wce-sections.blade.php` now wraps all section divs in a `<div data-wce-sections>` container element. This container is always rendered even when there are zero sections, which gives the preview JS a stable insertion point for newly added sections. The condition in `content-page.blade.php` was changed from `!empty($_wce_preview_sections)` to `isset($_wce_preview_sections)` so that an empty preview array (all sections deleted) still renders the sections partial rather than falling through to `the_content()`.

The core topology logic lives in `src/preview/preview.ts` and runs in three steps after each fragment fetch completes. Step 1 removes stale sections: any DOM element with a `data-section-id` that does not appear in `allSectionIds` gets removed. Step 2 inserts or updates fragments: existing sections get their `outerHTML` replaced as before, while new sections are inserted at the correct position by scanning forward through `allSectionIds` to find the next existing sibling as a reference node, falling back to `appendChild` if no later sibling exists yet. Step 3 reorders: if the DOM order does not match `allSectionIds` after insertion, sections are re-appended in the correct order using `container.appendChild(el)` which moves them without cloning.

### Decisions Made

The three-step approach (remove, insert/update, reorder) was chosen over a simpler "clear and rebuild" strategy because it preserves any transient DOM state such as CSS transitions or scroll position within individual sections. Performing removal first ensures that new-section insertion logic does not have to account for soon-to-be-removed elements when computing sibling positions.

Using `isset()` instead of `!empty()` in `content-page.blade.php` is important because when the user removes all sections, the preview controller sends an empty array. With `!empty()`, an empty array would cause the template to fall through to `the_content()` and the `data-wce-sections` container would disappear, making subsequent section additions impossible until a full-page reload.

### Validations
- Type-check: PASS
- Tests: PASS (85 files, 1265 tests)
- PHP tests: PASS (146 tests, 377 assertions)
- Browser: skipped (will run post-merge)

### Learnings

The `data-wce-sections` wrapper is now a stable anchor for all topology operations and will also serve as the container for scroll-to-section targeting in Phase 6 task `lp-6-1`. The `allSectionIds` field on the message payload provides a single source of truth for what sections should exist in the preview, making the preview JS fully declarative: given the current DOM and the desired section list, it converges the DOM to match.

### Next action

Task `lp-5-7` (fix navigation prevention in preview iframe) and `lp-6-1` (scroll-to-section) are now unblocked. Once `lp-5-7` completes, all Phase 5 tasks will be finished.

---
