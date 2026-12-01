# Integration Sites — ifm-7.5-e2e-1

File paths the spec touches and the contracts it depends on. Read each entry's current state before writing — do not assume contents from these summaries.

## New files the spec adds

```
tests/e2e/premium/migrations-recursive-descent.spec.ts   (new — the spec itself)
tests/e2e/fixtures/post-types/migrations-descent-test.yaml   (new — tabs-wrapped post-type fixture)
tests/e2e/fixtures/sections/migrations-descent-section.yaml  (new — section with rename + delete migrations)
tests/e2e/fixtures/views/blocks/migrations-descent-section.blade.php   (optional — only if a fragment-render assertion needs it; otherwise skip)
```

The spec belongs under `tests/e2e/premium/` because mass-migration is premium-only. The Playwright `playwright.config.ts` premium project maps that directory to the premium docker site.

## Files the spec reads (existing patterns to mirror)

```
tests/e2e/premium/mass-migration-admin.spec.ts   ← reuse selectSectionHandle helper, readNonce, readRestRoot, the WP-CLI seeding pattern
tests/e2e/premium/kitchen-sink.spec.ts           ← reuse the fixture-isolation conventions, afterAll cleanup shape, docker-config import
tests/e2e/shared/docker-config.ts                ← exports DOCKER_CLI_CONTAINER_PREMIUM constant
tests/e2e/fixtures/post-types/wce_e2e_test.yaml   ← reference shape (do NOT use as round-trip target)
tests/e2e/fixtures/post-types/post.yaml           ← reference shape
tests/e2e/fixtures/sections/mass-migration-test.yaml   ← reference for the single-rename pattern
```

Re-use the existing `selectSectionHandle` helper from `mass-migration-admin.spec.ts` either by:
- (a) importing it from the existing spec (the simplest path; the function is module-scoped, so this requires extracting it to a shared module first — see decision below); OR
- (b) copying it into the new spec with a `// duplicated from mass-migration-admin.spec.ts` comment.

Choice: **(b) inline-copy with a crosslink comment**. (a) would require moving the helper to `tests/e2e/shared/` and rewiring both specs, which is a larger refactor than this task warrants. The helper is ~70 lines and not expected to drift; a comment crosslink is sufficient. Note this in the generator-result handoff.

## Existing fixture files NOT to modify

```
site/web/app/themes/sage/resources/views/blocks/header-5.yaml   ← DO-NOT-REVERT marker (per live-fixture.md)
site/web/app/themes/sage/config/post-types/main.yaml             ← DO-NOT-REVERT marker
tests/e2e/fixtures/post-types/wce_e2e_test.yaml                  ← kitchen-sink anchor; mutation breaks Chain 1/2/3/4
tests/e2e/fixtures/post-types/post.yaml                          ← mass-migration-admin Test 2 anchor; mutation breaks that suite
tests/e2e/fixtures/sections/mass-migration-test.yaml             ← mass-migration-admin Test 2 anchor; mutation breaks that suite
tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml     ← kitchen-sink chain anchors
```

## Code surfaces under test

### TS edit-time (ifm-7.5-1 / Test A)

```
src/main.tsx                       ~ lines 27–230 — initSectionEditors, the pre-mount migration pipeline
src/lib/migrations/migrateSections.ts:43   — migrateFieldsLevel signature
src/lib/migrations/runner.ts:169   — migrateAfterReconcile signature
src/components/HiddenInput.tsx     — wrapper-shape serialiser (lines 162–198 carry the discriminator)
src/contexts/EditorStateContext.tsx ~ lines 50–90 — lostValues persistence (relevant for the wrapper-shape branch)
```

The DOM selector chain at runtime:
- Container: `.cf-section-editor` (one per registered metabox; the spec interacts with the single seeded post's container)
- Hidden input (Layer 2 readback target): `.cf-section-editor input[type="hidden"]`
- Section card (for clicking-to-expand): the section card render uses dnd-kit sortable; Playwright should use `getByRole('button', { name: <section-handle> })` or a `data-slot` attribute. Inspect at authoring time — the section-card selectors have evolved across phases.
- `InactiveFieldsPanel` absence assertion: `data-slot="inactive-fields-panel"` (per ifm-2-1 deviation 3 — `data-slot` is the deterministic locator) OR `[aria-controls=<accordion-id>]` for the accordion trigger. Use whichever the production code emits; read `src/components/InactiveFieldsPanel.tsx` at authoring time.

### PHP mass-migration (ifm-7.5-2 / Test B)

```
site/web/app/plugins/wp-component-editor-pro/includes/RestController.php   — handleMigrationsPreview, handleMigrationsApply, handleMigrationsApplyAll
site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php   — the walker (collectSectionInstances, writeSectionInstanceAtPath)
site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php:430   — findAffectedPagesByHandle (the usage-index lookup; explains why the spec must seed a usage-index row)
```

REST endpoints exercised by Test B (relative to `wcpMassMigration.restRoot`):
- `GET migrations/preview?section=<handle>` — returns `{ pending_changes: [...], failures: [...] }`. Asserting Layer 2 here is the load-bearing PHP-descent check.
- `GET usage/sections-ranked` — populates the `SectionHandleSelect` dropdown (the spec hits this implicitly via `selectSectionHandle`).

The admin page URL: `admin.php?page=wce-mass-migration`. React island mount selector: the page's container has a Preview Migrations button (`page.getByRole('button', { name: 'Preview Migrations' })`).

## WCE_E2E_FIXTURES env-var contract

Set by the Playwright lifecycle scripts (`tests/e2e/shared/global-setup.ts`). When `1`, the premium Bootstrap.php applies the `wpce/theme_directory` filter, redirecting `ConfigLoader` to `tests/e2e/fixtures/`. All section/post-type lookups during the dispatch resolve against the fixtures dir, NOT the theme.

Consequence for this spec:
- Post-type config lookup for `migrations-descent-test` resolves to `tests/e2e/fixtures/post-types/migrations-descent-test.yaml`.
- Section config lookup for `migrations-descent-section` resolves to `tests/e2e/fixtures/sections/migrations-descent-section.yaml`.
- The seeded post MUST use `post_type=migrations-descent-test` so the WordPress `register_post_type()` registration (handled by the e2e-fixtures mu-plugin at `site/web/app/mu-plugins/wce-e2e-fixtures.php`) routes the metabox to the right config.

If `wce-e2e-fixtures.php` does NOT register `migrations-descent-test` as a post type, the spec's Layer 1 will fail at the admin.visitAdminPage step. Inspect the mu-plugin at authoring time — it has a register-post-type list. If `migrations-descent-test` is not in the list, either extend the mu-plugin (out-of-scope unless the brief authorises) OR use an existing already-registered post type (`wce_e2e_test`) and extend `post-types/wce_e2e_test.yaml` instead. **Prefer the latter** — adding a `tabs` field to `wce_e2e_test.yaml` is a small, localised change.

**Revised fixture decision** (overrides the new-fixture suggestion above): rather than adding a new post-type that may not be registered by the mu-plugin, **extend `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`** with a `tabs`-wrapped sections branch alongside its existing top-level `sections` field. The existing `sections: [kitchen-sink-free, kitchen-sink-premium]` branch is kitchen-sink's anchor; adding a sibling `tabs` field that holds the descent-test section does NOT mutate the kitchen-sink branch. Kitchen-sink ignores fields it doesn't reference, so the test stays additive.

**OR** — if extending the kitchen-sink post-type fixture risks side effects on existing tests, **add a new fixture file `migrations-descent-test.yaml` AND extend the mu-plugin's register-post-type list in the same commit**. Both options have tradeoffs; pin the choice in the generator-result handoff with rationale.

## Commands the spec dispatches (from commands.json)

- `type-check`: `npm run type-check`
- `lint`: `npm run lint`
- `test`: `npm run test --` (the spec includes itself in the suite; this passes a unit-test sanity if any spec-side helpers are imported by Vitest, otherwise it's a pre-check)
- `build`: `npm run build:premium` (mass-migration is premium-only; the spec asserts against the premium bundle)
- `browser`: `npx playwright test --project=premium tests/e2e/premium/migrations-recursive-descent.spec.ts` (the actual dispatch; full project flag is decided by the evaluator template)

## Cross-source-schema-parity identifiers

The spec contains these spelling-sensitive identifiers that must match the predecessor mu-plugin / fixture / production code:

- The seeded post type name (whichever decision above pins — `wce_e2e_test` extended, or `migrations-descent-test` new). Appears in:
  - The spec's `wp post create --post_type=<name>` and `wp post delete <id>` calls.
  - The mu-plugin's `register_post_type()` call OR (if extended) added entry.
  - The post-type fixture filename.
- The test section's handle (e.g., `migrations-descent-section`). Appears in:
  - The spec's `selectSectionHandle(page, '<handle>')` call.
  - The spec's usage-index `INSERT` (`section_identifier` column).
  - The section fixture's `handle:` key.
  - The post-type fixture's `sections:` array reference (inside the tabs descent).
- The migration source/destination keys (e.g., `old_heading` → `header`). Appears in:
  - The section fixture's `migrations:` block.
  - The section fixture's `fields:` (the destination field must exist; the source field must NOT).
  - The seeded post's `_wce_data` payload (the source key must be present pre-migration).
  - The spec's Layer 1 assertion (the destination field's rendered value).
  - The spec's Layer 2 assertion (the hidden-input `values.<destination>` key, the `lostValues` absence-of-`<source>`-key).

Run `rg -F` for each identifier at authoring time and confirm the count matches the topology — exactly per `lessons/cross-source-schema-parity`.
