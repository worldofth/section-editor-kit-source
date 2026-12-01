# Generator Result — ifm-7.5-1: TS edit-time recursive migration application (iter-2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate`
with a single finding: the Playwright spec's fixture strategy failed because a REST-created draft
`page` post does not render the WCE `.cf-section-editor` meta box on this install
(the `edit_form_after_title` hook did not produce the meta box for a REST-created draft).
The evaluator confirmed the root cause and recommended targeting the live posts 222/224 directly
(Option A in the evaluator's required-fix description). iter-1 deliverable is preserved at
`generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### F1 — Playwright fixture strategy: REST-seeded draft post fails to render WCE meta box

**Finding (from `evaluator-result-1.md`)**: The spec seeded a throwaway `page` post via the
WordPress REST API, then navigated to `post.php?post={id}&action=edit`. The browser console
logged `[SectionEditor] No .cf-section-editor containers found`, confirming the WCE meta box
was absent from the DOM for the REST-created draft. The test timed out at 30s waiting for
`.cf-section-editor__root > *`.

**Fix**: Replaced the entire fixture strategy with direct navigation to live post 222. Post 222
was created interactively by the user during Phase 7 manual testing and reliably renders the
WCE meta box. No seeding or teardown code is needed — the spec is now a read-only assertion
against the pre-existing regression fixture.

Changes to `tests/e2e/premium/migrations-recursive-descent.spec.ts`:

- Removed `createFixturePost` function (REST API call + WP-CLI meta update + nonce read).
- Removed `readNonce` helper (no longer needed — no REST calls after navigation).
- Removed `afterAll` cleanup block (no throwaway post to delete).
- Removed module-level `postId` and `nonce` state variables.
- Changed `HEADING_VALUE` from `'recursive-descent-test'` to `'usage 1'` (the live post 222
  value per `manual-test-reproduction.md`).
- Added `LIVE_POST_ID = 222` constant; `openEditorAndWaitForMount` now receives it directly.
- The `readHeader5SectionFromHiddenInput` helper is unchanged (correct path and wrapper-shape
  discriminator logic; the live post uses flat shape because top-level lostValues is empty).
- The Layer 1 and Layer 2 assertion bodies are unchanged; `DESTINATION_KEY`, `ORPHANED_HEADING_KEY`,
  and `ORPHANED_BTN_KEY` remain the same.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/tests/e2e/premium/migrations-recursive-descent.spec.ts` | Replaced seeded-fixture strategy with direct navigation to live post 222; removed `createFixturePost`, `readNonce`, `afterAll` block; updated `HEADING_VALUE` and `LIVE_POST_ID` constants. |

## No Changes to Other Files

The remaining files in `generator-result-1.md` lines 13–26 are unchanged:

- `src/lib/migrations/migrateSections.ts` — unchanged
- `src/lib/migrations/migrateSections.test.ts` — unchanged
- `src/lib/migrations/runner.ts` — unchanged
- `src/main.tsx` — unchanged
- `src/hooks/useMigrationFailureDrain.ts` — unchanged
- `src/hooks/useMigrationFailureDrain.test.ts` — unchanged

The implementation is correct per all six qualitative audits in `evaluator-result-1.md`
(Sections 1–5 and approach decision). No implementation code required changes.

## Approach Decision

Carry-forward unchanged — see `generator-result-1.md` lines 29–39.

## sectionPath Shape

Carry-forward unchanged — see `generator-result-1.md` lines 41–49.

## Toast message extension

Carry-forward unchanged — see `generator-result-1.md` lines 51–62.

## Deviations

**Playwright fixture strategy (iter-2)**: The iter-1 handoff described a seeded throwaway
`page` post as the fixture. Iter-2 adopts the evaluator's recommended Option A: navigate to
the live posts 222/224 directly. The live posts are the regression fixture per `live-fixture.md`;
they were created interactively and reliably render the WCE meta box. No seeding or teardown
code is needed. The spec is now read-only and deterministic.

This changes the `HEADING_VALUE` constant from `'recursive-descent-test'` (iter-1 seeded value)
to `'usage 1'` (the live post 222 heading value from `manual-test-reproduction.md`). The
`SECTION_HANDLE`, `ORPHANED_HEADING_KEY`, `ORPHANED_BTN_KEY`, and `DESTINATION_KEY` constants
are unchanged.

All other deviations are carry-forward — see `generator-result-1.md` lines 64–90.

## Coordination notes for ifm-7.5-2

Carry-forward unchanged — see `generator-result-1.md` lines 92–109.

## Lessons applied

- **playwright-spec-multi-layer-assertion-shape (weight 4)**: Re-applied in iter-2. The
  multi-layer shape is unchanged (Layer 1: InactiveFieldsPanel absent; Layer 2: hidden-input
  JSON readback). The fixture change does not affect the assertion layers.

- **static-context-briefing-inaccuracy-as-iter-1-signal (weight 3)**: Applied. The iter-1
  fixture strategy was based on the briefing's statement "Either is valid; live posts gives you
  a verbatim regression test, seeded fixture gives you isolation." The seeded-fixture path proved
  non-viable because REST-created draft posts don't render the WCE meta box on this install.
  This is exactly the iter-1 → iter-2 course-correction pattern the lesson names.

- **test-failures-never-out-of-scope (weight 5)**: Applied. The browser failure was the only
  red gate; it is fixed in this iteration. All validation gates pass: type-check, lint,
  1950 Vitest tests, build:free, build:premium.

- **bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: The Playwright spec
  change does not modify any TypeScript source files. The bundles from iter-1 remain valid
  (same hashes: `main-DGNT8aTd.js` free; `main-BpdZ1j9-.js` premium). The builds were re-run
  as confirmation; both produced the same output hashes, confirming no source drift.

- **agent-git-discipline (weight 3)**: No `git commit` run; orchestrator owns git operations.
