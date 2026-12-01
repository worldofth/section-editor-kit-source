# Process Reflection — Generator cef-7-8

## What went well

**Static analysis was sufficient.** The bug was fully diagnosed through code reading without needing browser reproduction. The three hypotheses in the finding pointed exactly at the right area (state-slice gap). Once I traced the full path from `addSection` → `onMutationRef` → `historyManager.push` → `getDirtySectionsSince` → `walkSectionArrays` → `sendUpdate`, the exact failure mode was clear.

**The fix was narrow and principled.** Two lines of the old logic were replaced with a correct navigation (mirroring the existing `getFieldValue` pattern) plus `buildAffectedPath([...path, newIndex])` (matching the pattern already used by `removeSection`, `duplicateSection`, and `moveSection`). No new abstractions, no delayed workarounds.

**The regression test is structurally precise.** The test directly asserts `affectedPaths = ['content.0']` for a nested sections-in-section path, which would have failed with the old code (producing `['ksSections.-1']`). This gives the evaluator a deterministic automated check beyond browser testing.

## What was tricky

**The two-failure interaction was non-obvious at first.** I initially traced why `sectionData = []` even when `dirtyMap.size > 0`, which required understanding both (A) that the navigation produced a wrong key (`'ksSections'`) and (B) that `walkSectionArrays` only visits root-level section arrays and plain-object compounds, never recursing into Section[] arrays. Either failure alone would have produced the same symptom, but they are distinct problems that both needed to be addressed by the fix.

**The tabs path `['page_tabs', 'content_tab', 'content']` was a red herring initially.** An existing test covers `addSection` with a nested path, but that path goes through a TabsValue (plain object keys), not through a Section array (numeric index). The TabsValue navigation doesn't have the `section.values` indirection problem. The bug only manifests when path contains a numeric segment.

**`walkSectionArrays` key space.** The preview dispatcher assumes that dirty-map keys match field handles that `walkSectionArrays` calls `visitor` with. This assumption is documented only implicitly in `usePreview.ts`. The comment on `buildAffectedPath` says "The dirty map keys produced by buildAffectedPath are always the top-level field handle for non-section paths" but doesn't explain that for section paths the relevant key is the PARENT sections field handle (e.g., `'content'`), not the nested field handle (e.g., `'ksSections'`). The fix comment now explains this.

## Process observations

The browser step was skipped (browser is not accessible in this environment). The diagnosis was grounded entirely in code tracing, validated by:
1. Constructing a concrete trace of the broken path (`path = ['content', 0, 'ksSections']` → navigation returns undefined → `newIndex = -1` → `affectedPaths = ['ksSections.-1']` → dirtyMap key not found → `sectionData = []`)
2. Confirming the fix path produces the correct result (`buildAffectedPath(['content', 0, 'ksSections', 0]) = 'content.0'` → dirtyMap `{ 'content' => Set([0]) }` → `walkSectionArrays` finds kitchen-sink at index 0 → sends full section)
3. A new deterministic unit test that would have caught this bug before it reached browser testing

The evaluator should perform the browser verification step (DevTools procedure from finding.md) to close the loop.
