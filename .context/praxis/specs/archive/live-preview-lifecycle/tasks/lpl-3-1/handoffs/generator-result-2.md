# Generator Result — lpl-3-1 (iteration 2): id-keyed dirty tracking in usePreview.ts

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate`.
Every mechanical check and every browser checkpoint passed except live drag-reorder: swapping two
sections' positions in the sidebar caused `__sekLog` to gain 2 destroy + 2 init hook calls where the
criterion requires zero. The evaluator root-caused this fully outside `preview.ts` (this task's
iter-1 surface): `src/hooks/usePreview.ts`'s dirty-tracking is array-index-based
(`getDirtySectionsSince` + `walkSectionArrays` + `dirtySectionIndices`), so a reorder-only change —
which shifts array position without changing content — resent both swapped sections' full (unchanged)
`values`, and `preview.ts` correctly treated the incoming fragments as genuine updates requiring the
full destroy+init lifecycle. `preview.ts`'s own reorder-only code path was directly unit-tested and
passing; the defect was entirely upstream, in a file iter-1 was expressly forbidden from touching.

The human reviewed the evaluator's disposition recommendation and issued the iteration-2 surface
amendment (prompt.md, "Iteration-2 surface amendment" section, approved 2026-07-16): `usePreview.ts`
and `usePreview.test.ts` are now editable for exactly one behavioural change — dirty-tracking must be
keyed by section id (compare each section's values against the previous values held for that same
id), not by array index. `types.ts` stays zero-diff; the `sek:update` postMessage SHAPE is unchanged.
Iter-1's deliverable (`preview.ts`, `preview.test.ts`,
`MassMigrationPreviewDialog.test.tsx`) is preserved unmodified — see "No Changes to Other Files"
below.

## What Was Fixed

### The reorder-triggers-lifecycle finding (evaluator-result-1.md, "Errors" + "Feedback" sections)

Root cause: `sendUpdate()` in `usePreview.ts` selected which sections to include in the outgoing
`sek:update` message by looking up `dirtySectionIndices` — numeric positions reported by
`getDirtySectionsSince(watermark)`, itself sourced from `HistoryManager`'s `affectedPaths` strings
(`src/lib/historyManager.ts:156-206`). `moveSection`'s mutation callback
(`src/contexts/EditorStateContext.tsx:246-255`) records `affectedPaths` for both the `fromIndex` and
`toIndex` positions on every reorder — regardless of whether the content at those positions actually
changed. A pure reorder therefore always flagged both endpoints "dirty" by position, and the old code
resent both sections' full `values` even though neither section's content had changed.

Fix (`src/hooks/usePreview.ts`): replaced the index-based selection with an id-keyed baseline.
`previousValuesByIdRef` (`useRef<Map<string, unknown>>`) holds, per section id, the `values` this
hook most recently attributed to that id. It is:

- **Seeded** at the very first `sek:status ready` message (before any edit — `usePreview.ts:255-261`),
  from a fresh `extractSections(values)` walk, so the first genuine edit's fragment update reports
  only the section(s) that actually changed, not the full initial set.
- **Reseeded** immediately when a full reload is triggered (`usePreview.ts:159-169`) — `reload()`
  POSTs the current in-memory `values` (confirmed via `PreviewPanel.tsx:75-86`), so the
  freshly-reloaded iframe reflects exactly that snapshot; reseeding here prevents the *next* fragment
  update from diffing against a stale pre-reload baseline and needlessly re-including sections the
  reload already picked up.
- **Compared and rebuilt** on every non-reload `sendUpdate` pass (`usePreview.ts:178-192`): for each
  section in a fresh `extractSections(values)` walk, a section is included in the outgoing
  `sections` array only if it has no baseline yet (brand-new id) or its `values` differ from the
  baseline via `sectionValuesEqual` (`usePreview.ts:72-75`) — a cheap `===` fast path (immer
  guarantees a stable `values` reference for any section untouched by an edit; confirmed by reading
  `sectionsDataLayer.ts`'s `updateFieldRecipe`/`moveSectionRecipe`/`removeSectionRecipe`, all
  immer-`produce`-based with no in-place mutation) falling back to a `JSON.stringify` content
  comparison for cases where the reference differs but content is identical. The baseline is then
  rebuilt from the full current section set (`previousValuesByIdRef.current = new Map(allSections.map(...))`)
  so the next comparison is always against the latest known state.

This makes reorder-only batches (both endpoints flagged dirty by position, zero content change)
produce a `sek:update` message with the new `allSectionIds` order and an empty `sections` array —
`preview.ts`'s already-correct, already-tested reorder-only path (no destroy/init/post-load) is what
then runs, closing the evaluator's finding without touching `preview.ts` at all.

`walkSectionArrays` import was replaced with `extractSections` (`src/lib/valuesRecord.ts:64-70`, a
pre-existing helper that wraps the same walk into a flat `Section[]`) — this removes the
offset-tracking bookkeeping the old per-field-index scheme needed and is a drop-in for the topology
walk (`allSectionIds` construction is unaffected).

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/src/hooks/usePreview.ts` | Id-keyed dirty-tracking fix: new `sectionValuesEqual` module-level helper, new `previousValuesByIdRef`, baseline seeded on initial ready and reseeded on full-reload trigger, `sendUpdate`'s single-pass block rewritten to diff by id instead of by array index. `walkSectionArrays` import replaced with `extractSections`. `Section` type import dropped (no longer referenced directly; `extractSections`'s inferred return type covers it). Effect dependency array for the status-message listener gained `values` (now referenced in that effect's initial-ready branch). |
| `/data/projects/wp-component-editor/src/hooks/usePreview.test.ts` | Seven existing tests that asserted exact `sections:` payload content were updated to construct genuinely different (or, for one new test, genuinely *unchanged*) `values` objects for the "dirty" section(s), since the old mocking pattern (`mockSections = [...mockSections]`, same object references, relying purely on the mocked `getDirtySectionsSince` return value) no longer produces a non-empty `sections` array under id-keyed tracking. New `describe('id-keyed dirty tracking (reorder vs content change)')` block adds three tests per the amendment's named acceptance points: reorder-only (swap two sections, same references, both endpoints flagged dirty by the mock → `sections: []`, new `allSectionIds` order), mixed reorder+edit (swap + one section's `values` genuinely changed → only that section is sent, with the new order), and unchanged single-section update (dirty map flags an index but the section's `values` is a freshly-constructed, content-identical object → excluded, exercising the `JSON.stringify` fallback rather than the `===` fast path). |

## Files Unchanged (No Changes to Other Files)

- `/data/projects/wp-component-editor/src/preview/preview.ts` — unchanged since iter-1
  (`generator-result-1.md` "Files changed" section, first bullet). Verified via `git diff --stat` and
  the acceptance-gate self-checks below (all sweep results are byte-identical to iter-1's).
- `/data/projects/wp-component-editor/src/preview/preview.test.ts` — unchanged since iter-1
  (`generator-result-1.md`, second bullet).
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`
  — unchanged since iter-1 (`generator-result-1.md`, third bullet).
- `/data/projects/wp-component-editor/src/preview/types.ts` — zero-diff, as required by both iter-1's
  and iter-2's boundaries. Confirmed via `git diff --stat -- src/preview/types.ts` (empty).
- `/data/projects/wp-component-editor/src/components/PreviewPanel.tsx` — zero-diff, as required.
  Confirmed via `git diff --stat -- src/components/PreviewPanel.tsx` (empty). (Read-only during this
  iteration to confirm `reload()`'s POST-current-values semantics, cited above — no edit made.)
- No PHP/Blade/theme file was touched in either iteration.

## Deviations

None from the amendment's authorized surface (`usePreview.ts` + `usePreview.test.ts`, one behavioural
change). Two implementation choices worth naming explicitly, neither a departure from the pinned
requirement:

1. **Equality check shape** — the amendment's text ("compare each section's values against the
   previous values held for that same id") doesn't literally mandate reference vs. content equality.
   I implemented `sectionValuesEqual` as a `===` fast path with a `JSON.stringify`-based content-equality
   fallback, rather than pure reference equality. Reference equality alone is sufficient for the real
   production data flow (immer's structural-sharing guarantee, confirmed by reading
   `sectionsDataLayer.ts`), but making the fix depend silently on that invariant forever holding
   (with no test able to catch a future regression to it, since `usePreview.test.ts` mocks are
   hand-constructed and don't go through immer) felt like the wrong contract to ship. The fallback is
   a few lines, adds no dependency (no deep-equal library exists in this repo, confirmed by search),
   and mirrors the JSON-parse/stringify deep-clone pattern the data layer itself already uses for
   `duplicateSectionRecipe` (`sectionsDataLayer.ts:943`) — i.e., section `values` are already treated
   elsewhere in this codebase as JSON-safe data.
2. **Reload-reseed addition** — the brief's one authorized change is the id-keyed comparison itself;
   reseeding the baseline at the full-reload trigger point isn't literally named in the amendment
   text. I judged it in-scope rather than a separate change: without it, a full reload leaves
   `previousValuesByIdRef` stale, and the *next* fragment update (unrelated to the reload) would
   spuriously re-include every section whose `values` object reference happened to differ from its
   pre-reload snapshot even though the reload already rendered the current content — a correctness
   gap introduced BY this fix, not a pre-existing one, so fixing it is part of shipping the one
   authorized change correctly rather than a scope expansion.

## Acceptance-gate self-checks (re-run for iteration 2)

1. **Old-model removal sweeps** (unchanged from iter-1, `preview.ts` untouched):
   - `rg -Fn 'outerHTML' src/preview/; echo "SWEEP_DONE exit=$?"` → 0 hits, `SWEEP_DONE exit=1`.
   - `rg -Fn 'firstElementChild' src/preview/preview.ts; echo "SWEEP_DONE exit=$?"` → 0 hits,
     `SWEEP_DONE exit=1`.
2. **Untracked-sweep removal** (unchanged): `rg -n 'querySelectorAll\(.\[data-section-id\].\)' src/preview/preview.ts; echo "SWEEP_DONE exit=$?"`
   → 0 hits, `SWEEP_DONE exit=1`.
3. **Hook-site audit** (unchanged): `rg -n 'sekInit|sekDestroy|sek:init|sek:destroy|post-load' src/preview/preview.ts`
   → all five identifiers present, same sites as iter-1.
4. **Contract stability** (unchanged): `rg -Fn 'include_envelope' src/ site/ tests/; echo "SWEEP_DONE exit=$?"`
   → 0 hits, `SWEEP_DONE exit=1`. `rg -n 'sek-preview-error' src/` → same consumer sites as iter-1
   (production gate in `MassMigrationPreviewDialog.tsx` + the test file's fixtures), unchanged.
5. **Targeted validation** (all green):
   - `npm run type-check` → clean, zero errors.
   - `npm run lint` → clean, zero errors/warnings.
   - `npm run test -- src/preview/preview.test.ts src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx src/hooks/usePreview.test.ts`
     → 101/101 passed (53 `preview.test.ts` + 9 `MassMigrationPreviewDialog.test.tsx` + 39
     `usePreview.test.ts`, the latter up from 36 in iter-1's baseline: 3 net-new tests, 7 rewritten
     in place).
   - The full Vitest suite, both builds, `make test`, the browser phase (including the reorder
     re-check), and the Playwright re-run were intentionally NOT run here — evaluator scope.
6. **Surface containment**: `git status --porcelain` shows exactly:
   - `M src/preview/preview.ts` (from iter-1, unmodified this iteration)
   - `M src/preview/preview.test.ts` (from iter-1, unmodified this iteration)
   - `M src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` (from iter-1, unmodified this
     iteration)
   - `M src/hooks/usePreview.ts` (new this iteration)
   - `M src/hooks/usePreview.test.ts` (new this iteration)
   - plus task bookkeeping under
     `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/`.
   No PHP, Blade, theme, `types.ts`, or `PreviewPanel.tsx` entry — confirmed via
   `git diff --stat -- src/preview/types.ts src/components/PreviewPanel.tsx` (both empty). This is
   exactly the five-file surface the amendment names.

## Lessons Applied

- **`refactors-replace`** (weight 4) — carried forward unchanged from iter-1
  (`generator-result-1.md` lines 194-198: the `outerHTML`/`firstElementChild`/untracked-sweep
  removal in `preview.ts`). Newly relevant this iteration in a smaller way: the old
  `dirtySectionIndices`/offset-tracking block in `usePreview.ts` was deleted outright, not kept
  alongside the id-keyed comparison behind a flag — there is exactly one selection mechanism in the
  rewritten `sendUpdate`, not two.
- **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5) — carried forward
  unchanged from iter-1 (`generator-result-1.md` lines 199-205). Reconfirmed this iteration:
  `extractSections`/`walkSectionArrays` still drive the topology walk at the same
  `walkSectionArrays`-granularity boundary; the id-keyed baseline adds no deeper addressing — it
  keys off `section.id`, a property that already exists at that same granularity.
- **`handoff-runtime-read`** (weight 5) — the load-bearing artefact for THIS iteration was
  `evaluator-result-1.md` (read in full per the orchestrator's dispatch instructions before any
  implementation work), not `lpl-2-1`/`lpl-2-2`'s handoffs — those governed the Phase 2 fragment
  payload/anchor contract, which this iteration's fix does not touch (it operates entirely upstream
  of `preview.ts`, inside the values-diffing layer). I did not re-read the lpl-2-1/lpl-2-2 handoffs
  this iteration; they were not load-bearing for a fix confined to `usePreview.ts`'s dirty-tracking.
  What WAS runtime-read this iteration, in the same spirit (verify against the live source rather
  than re-deriving from the brief): `src/lib/historyManager.ts` (to confirm `getDirtySectionsSince`
  is genuinely index/path-based with no content-diffing), `src/contexts/EditorStateContext.tsx`
  (`moveSection`'s `affectedPaths` construction), `src/lib/sectionsDataLayer.ts` (to confirm immer's
  reference-stability guarantee for untouched sections), and `src/components/PreviewPanel.tsx`
  (`reload()`'s POST-current-values semantics, which the reload-reseed deviation above depends on).
- **`string-rename-breaks-value-asserting-e2e-specs`** (weight 3) — this iteration changes no
  user-facing string values. The `sek:update` postMessage's field names and shape are unchanged (per
  the amendment's explicit "SHAPE is unchanged" pin); only the CONTENTS of the `sections` array
  (which sections appear, not any string literal within them) differ from what iter-1 shipped.
  Naming this explicitly per the lesson's requirement rather than silently asserting "no strings
  changed."
- **`playwright-concurrent-dispatch-shared-docker-race`** (weight 2) — informational only, carried
  forward from iter-1 (`generator-result-1.md` lines 223-226): no Playwright was dispatched by this
  iteration either. The evaluator's re-run of the live drag-reorder browser checkpoint (and the
  spot-check-live-preview-fragment-update Playwright spec, if re-dispatched) should run sequentially
  against the shared Docker containers, not concurrently.
