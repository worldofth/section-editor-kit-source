# ESLint directive removal verification

**What we learned**: Before removing an `eslint-disable` comment that appears unused, verify by removing it and running lint. "Unused directive" warnings can be false positives due to timing between lint passes — a directive may appear unused in one pass but suppress a real error in another.

**Origin story**: During cev2-6-2 iteration 2, the generator removed an `eslint-disable-next-line react-hooks/exhaustive-deps` comment from `usePreview.ts` that ESLint reported as an "unused directive". This caused a regression in iteration 3 when the underlying rule fired. The fix-and-revert cycle cost one full iteration.

**When it applies**:
- Removing any `eslint-disable` or `eslint-disable-next-line` comment
- Cleaning up lint suppressions during refactoring
- When ESLint reports "Unused eslint-disable directive" warnings

**Counter-examples**:
- Adding new eslint-disable comments (those should be justified, not verified for removal)
- Comments that suppress rules you've confirmed are no longer triggered by the code on that line

**Validation**: Proven in cev2-6-2 (config-editor-v2 Phase 6). The false positive pattern is inherent to how ESLint processes directives across multiple rule passes.
