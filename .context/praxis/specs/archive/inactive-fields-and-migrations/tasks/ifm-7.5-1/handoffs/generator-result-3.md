# Generator Result — ifm-7.5-1: TS edit-time recursive migration application (iter-3)

## Iteration Context

This is iter-3 after the iter-2 evaluator (`evaluator-result-2.md`) returned verdict `iterate`
with a single finding: the Playwright spec navigated to live post 222 (`page` post type), but
the E2E fixture isolation mechanism (`WCE_E2E_FIXTURES=1` + `wpce/theme_directory` filter)
redirects `ConfigLoader` to the E2E fixtures directory, which does not contain a `main.yaml`
or `page.yaml` config. `MetaBox::render()` ran but output the no-config empty state — the
`.cf-section-editor` div was never emitted — and `waitForSelector('.cf-section-editor__root > *')`
timed out.

The evaluator's root-cause analysis was precise: this is not a live-post-vs-draft distinction
(iter-1's diagnosis); it is a `page` post type vs `wce_e2e_test` post type distinction. The
`wce_e2e_test` post type IS registered by the E2E mu-plugin and its config IS present in
`tests/e2e/fixtures/post-types/`. Navigating to a `wce_e2e_test` post resolves correctly
under fixture isolation.

The implementation code (migrateSections.ts, runner.ts, main.tsx,
useMigrationFailureDrain.ts, all unit tests) is correct and unchanged from iter-1/iter-2.
The only change in this iteration is the Playwright fixture strategy.

## What Was Fixed

### F1 — Playwright fixture strategy: `page` post type invisible under E2E fixture isolation

**Finding (from `evaluator-result-2.md`)**: The E2E globalSetup's `WCE_E2E_FIXTURES=1`
redirects the `wpce/theme_directory` filter to `tests/e2e/fixtures/`. `ConfigLoader` looks
for `post-types/page.yaml` or `post-types/main.yaml` — neither exists in the fixtures
directory. `MetaBox::render()` falls to the `if ($config === null)` branch and emits the
no-config empty state. No `.cf-section-editor` div is emitted.

The evaluator recommended Option B: use a `wce_e2e_test` post type (whose config IS present
in `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`), seed the post with a tabs-wrapped
`_wce_data` payload, and exercise the recursive descent via the fixture post-type config.

**Fix — three-part change:**

1. **New fixture section YAML** (`tests/e2e/fixtures/sections/migrations-test-section.yaml`):
   A dedicated fixture section with fields `header` (text, destination) and `body` (textarea),
   and a migrations block:
   ```yaml
   migrations:
     - from: heading
       to: header
     - from: old_body
       delete: true
   ```
   The old field names (`heading`, `old_body`) do not appear in `fields:`, so they will be
   orphaned to `lostValues` by `reconcileValues` and consumed by `migrateFieldsLevel`.

2. **Updated `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`**: Added a `test_tabs` tabs
   field (alongside the existing `content` sections field and `newHandle` text field) with
   the structure:
   ```yaml
   - handle: test_tabs
     type: tabs
     fields:
       - handle: test_content_tab
         type: tab
         fields:
           - handle: test_sections
             type: sections
             sections:
               - migrations-test-section
   ```
   This mirrors the `tabs → tab → sections → section` nesting of the live `main.yaml`
   (specifically: `page_tabs → content_tab → content → header-5`). The existing `content`
   sections field and top-level migrations are unchanged, so existing tests that seed
   flat `{ content: [...] }` or `{ ifm_migrate_ok: ... }` continue to work.

3. **Rewritten Playwright spec** (`tests/e2e/premium/migrations-recursive-descent.spec.ts`):
   - Replaced the live-post strategy with a seeded throwaway `wce_e2e_test` post.
   - `beforeAll` creates the post via REST + WP-CLI and seeds `_wce_data` with the
     tabs-wrapped payload:
     ```json
     {
       "test_tabs": {
         "__kind": "tabs",
         "test_content_tab": {
           "test_sections": [{
             "id": "rd-fixture-id-001",
             "handle": "migrations-test-section",
             "templatePath": "blocks.migrations-test-section",
             "values": { "heading": "recursive-test-value", "old_body": "should-be-deleted" },
             "order": 0
           }]
         }
       }
     }
     ```
   - The section's `values` use OLD handles (`heading`, `old_body`) that no longer exist in
     `migrations-test-section.yaml`'s `fields:`. On editor load, `reconcileValues` orphans
     them to `section.lostValues`; `migrateFieldsLevel` then applies the migration rules.
   - Layer 1 asserts: clicks "Test Content Tab" tab, expands the section card, asserts
     InactiveFieldsPanel is NOT visible.
   - Layer 2 asserts: reads hidden-input JSON, drills to `test_tabs.test_content_tab.test_sections[0]`,
     asserts `values.header = 'recursive-test-value'` and `lostValues` has no `heading` or
     `old_body` keys.
   - `afterAll` deletes the throwaway post via REST.
   - Uses `DOCKER_CLI_CONTAINER_PREMIUM` from `../shared/docker-config` (same pattern as
     `migrations-per-page.spec.ts`).

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `tests/e2e/fixtures/sections/migrations-test-section.yaml` | New file. Fixture section with `header`/`body` fields and `migrations:` block (`heading → header`, `old_body → delete`). |
| `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` | Added `test_tabs` tabs field wrapping `test_content_tab.test_sections` that references `migrations-test-section`. Existing fields unchanged. |
| `tests/e2e/premium/migrations-recursive-descent.spec.ts` | Rewritten fixture strategy: seeded `wce_e2e_test` post via REST + WP-CLI instead of live-post navigation. Updated constants, helpers, Layer 1/Layer 2 assertions to match new fixture shape. Added `beforeAll`/`afterAll` for post lifecycle. |

## No Changes to Implementation Files

The following files are unchanged from iter-1/iter-2:

- `src/lib/migrations/migrateSections.ts` — unchanged
- `src/lib/migrations/migrateSections.test.ts` — unchanged
- `src/lib/migrations/runner.ts` — unchanged
- `src/main.tsx` — unchanged
- `src/hooks/useMigrationFailureDrain.ts` — unchanged
- `src/hooks/useMigrationFailureDrain.test.ts` — unchanged

The implementation is correct per all six qualitative audits in `evaluator-result-1.md`
and confirmed again in `evaluator-result-2.md`.

## Approach Decision

Carry-forward unchanged — see `generator-result-1.md` lines 29–33. Option B (sibling
recursive walker) chosen to preserve the "reconcile-then-migrate as external wrapper"
architectural boundary.

## sectionPath Shape

Carry-forward unchanged — see `generator-result-1.md` lines 35–39.
`[sectionHandle, sectionId]` shape: `['migrations-test-section', 'rd-fixture-id-001']`.

## Toast message extension

Carry-forward unchanged — see `generator-result-1.md` lines 41–55.
`formatFailure` extended with section context; `useMigrationFailureDrain.test.ts` updated.

## Deviations

**Playwright fixture strategy (iter-3)**: Iter-1 seeded a throwaway `page` post. Iter-2
navigated to live post 222. Both failed because the `wpce/theme_directory` filter redirects
to `tests/e2e/fixtures/` under E2E fixture isolation, and neither `page.yaml` nor `main.yaml`
exists in that directory.

Iter-3 adopts the evaluator's recommended Option B: use post type `wce_e2e_test` which IS
registered by the E2E mu-plugin and whose config IS present. `wce_e2e_test.yaml` was extended
with a `test_tabs` field (the `tabs → tab → sections → section` nesting shape needed to
exercise recursive descent), and a new fixture section `migrations-test-section.yaml` was
added. The spec now seeds a throwaway post with the exact pre-migration payload and tears it
down in `afterAll`.

The fixture section uses different field names (`header`/`body`/`heading`/`old_body`) from the
live `header-5` fixture (`header`/`primary_button_text`/`heading`/`primary_button_text`). This
is intentional: the spec should not depend on the live section YAML's continued state, and a
dedicated fixture section is self-contained.

**wce_e2e_test.yaml additive extension**: Rather than wrapping the existing `content`
sections field in a `test_tabs` field (which would break existing tests seeding flat
`{ content: [...] }` payloads), a new `test_tabs` field was added alongside the existing
fields. The `inactive-fields.spec.ts`, `migrations-per-page.spec.ts`, and kitchen-sink specs
all use the flat `content` or top-level key shapes and are unaffected.

All other deviations are carry-forward — see `generator-result-1.md` lines 58–65.

## Validation Gate Results

All five mechanical gates pass:

```
type-check: ✓ (tsc -b --noEmit, 0 errors)
lint:       ✓ (eslint ., 0 errors)
test:       ✓ (123 test files, 1950 tests, all passed)
build:free: ✓ (main-DGNT8aTd.js produced)
build:premium: ✓ (main-BpdZ1j9-.js produced)
```

## Coordination notes for ifm-7.5-2

Carry-forward unchanged — see `generator-result-1.md` lines 67–75.

## Lessons applied

- **playwright-spec-multi-layer-assertion-shape (weight 4)**: Re-applied in iter-3.
  Multi-layer shape unchanged (Layer 1: tab click + section card expand + InactiveFieldsPanel
  absent; Layer 2: hidden-input JSON readback for section values/lostValues).

- **static-context-briefing-inaccuracy-as-iter-1-signal (weight 3)**: Applied. Both iter-1
  and iter-2 fixture strategies were based on briefing descriptions that were viable in
  isolation but conflicted with the E2E fixture isolation constraint. The iter-2 evaluator's
  trace-level root-cause analysis identified the exact mechanism. Iter-3 applies the corrected
  strategy.

- **test-failures-never-out-of-scope (weight 5)**: Applied. The browser failure was the only
  red gate; it is fixed in this iteration. All validation gates pass: type-check, lint,
  1950 Vitest tests, build:free, build:premium.

- **bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: The Playwright spec
  and fixture YAML changes do not modify any TypeScript source files. Both bundles were
  rebuilt as confirmation; both produced the same output hashes as iter-2 (main-DGNT8aTd.js
  free; main-BpdZ1j9-.js premium), confirming no source drift.

- **agent-git-discipline (weight 3)**: No `git commit` run; orchestrator owns git operations.

- **fixture-isolation-for-round-trip-tests (weight 5)**: The seeded post is a throwaway;
  `afterAll` deletes it via REST. The `wce_e2e_test.yaml` extension is additive (no committed
  fixture modified in a round-trip fashion). The live posts 222/224 and `header-5.yaml` are
  NOT touched.
