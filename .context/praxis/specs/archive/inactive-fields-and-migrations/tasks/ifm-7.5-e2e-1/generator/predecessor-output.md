# Predecessor Output — ifm-7.5-e2e-1

This task carves the Playwright regression spec out of ifm-7.5-1. Both ifm-7.5-1 (TS edit-time descent) and ifm-7.5-2 (PHP mass-migration descent) have landed. This spec is the end-to-end browser-gate that closes the regression net across both surfaces.

Read the current state of every file you touch — the slices below are the surface as of 2026-05-19. Do not assume contents from these slices alone.

## ifm-7.5-1 — TS edit-time descent (passed, with carve-out deviation)

ifm-7.5-1's load-bearing deviation, quoted verbatim from `tasks/ifm-7.5-1/handoffs/documentation-result-1.md`:

> **Playwright spec carved out of scope mid-task** — moved to ifm-7.5-e2e-1 after 3 iterations of fixture-mechanics failure with implementation code green every time. Browser-gate replaced with agent-browser against live premium docker site.
>
> Process correction by user (2026-05-18): forcing Playwright spec authoring when the validation target was already a live site reproduction (posts 222/224 with DO-NOT-REVERT markers) was the wrong tool. agent-browser is the correct first-pass validation; Playwright spec can be authored separately once fixture-setup is solved.

This task IS that separate authoring. The fixture-setup discipline is the entire point — the iter-3 fixture-scope error must not recur.

### iter-3 failure mode (must not recur)

The iter-3 evaluator classified the failure as a **new** taxonomy entry not yet in `templates/evaluator/playwright-failure-taxonomy.md`:

> Signature: `"context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.`
>
> Root-cause class: Spec authoring error — `@wordpress/e2e-test-utils-playwright` per-test fixtures (`page`, `request`, `admin`) were injected into `beforeAll`/`afterAll` hooks. Per-test fixtures are not in scope of `beforeAll`/`afterAll`. Use `test.use({ ... })` or `request.newContext({ baseURL: '...' })` inside the hook body.

Direct mitigation in this task: setup that needs to run once before the suite uses `execSync` against `docker exec` for WP-CLI / SQL operations, OR runs inside each test's body. Never inject `page` / `admin` / `request` into `beforeAll`/`afterAll`.

### Public surface the spec asserts against (TS side)

**`src/main.tsx` lines ~177–196** — the pre-mount migration pipeline. Top-level migrations run first (PostTypeConfig.migrations), then `migrateFieldsLevel` walks the reconciled tree to apply each section instance's own migrations.

```ts
// Top-level migrations (PostTypeConfig.migrations) — pre-existing (ifm-3-2)
const { values: topLevelMigratedValues, lostValues: topLevelMigratedLostValues } =
  migrateAfterReconcile(initialValues, mergedLostValues, config.fields, migrations)

// Section-level migrations at every depth (ifm-7.5-1)
const { values: migratedValues, lostValues: migratedLostValues } =
  migrateFieldsLevel(
    topLevelMigratedValues,
    topLevelMigratedLostValues,
    config.fields,
    enrichedSectionLists,
  )
```

The pre-mount-synchronous contract is load-bearing: `<App>` receives post-migration `(values, lostValues)`. The spec must observe the post-migration shape on the first frame — no `waitForTimeout` polling, no asserting on pre-migration state and then post-migration state. The first observable assertion targets the migrated field value.

**`src/lib/migrations/migrateSections.ts`** — `migrateFieldsLevel(values, lostValues, configFields, sectionLists)` is the walker. Discriminator-driven descent: `sections` / `children` → iterate section instances; `tabs` → recurse into each tab's fields. Section instances at any depth are processed; the section config's own `migrations` array is what fires.

**`src/lib/migrations/runner.ts:169` — `migrateAfterReconcile(values, lostValues, configFields, migrations, sectionPath = [])`** — runner contract. The optional `sectionPath` parameter (added by ifm-7.5-1) threads section context into failure messages for the post-mount toast drain. The spec exercises the happy path (no failures); section-context messages are unit-tested in `useMigrationFailureDrain.test.ts` and don't need browser coverage here.

### What hits disk vs what's in-memory only

Critical for the Layer 2 readback shape:

- The TS section-level migration runs **in-memory at edit-time** (pre-mount). The migrated values do NOT round-trip to disk unless the user saves. The Layer 1 + Layer 2 assertion for Test A reads the **hidden-input `_wce_data` value rendered by `HiddenInput.tsx`**, which serialises the in-memory React state. Reading on-disk post meta would show pre-migration shape.
- The Layer 2 readback MUST apply the wrapper-shape discriminator (per `playwright-spec-multi-layer-assertion-shape` lesson). The discriminator is copied verbatim from `HiddenInput.tsx` lines 162–198. See the lesson detail file for the predicate.

## ifm-7.5-2 — PHP mass-migration descent (passed)

ifm-7.5-2 introduced `WCEPro\Migrations\SectionDescent` (the shared walker). All three mass-migration handlers (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`) now use it.

### Public surface the spec asserts against (PHP side)

REST endpoints (premium-only, prefixed `/wp-json/wce/v1/`):

```
GET  /wce/v1/migrations/preview?section=<handle>   → { pending_changes: [...], failures: [...] }
POST /wce/v1/migrations/apply                       → { applied: true, ... } per ifm-6-3 contract
POST /wce/v1/migrations/apply-all                   → { applied_count: N, failures: [...] }
```

PendingChange schema (from `RestController.php` `buildPendingChange`, ifm-7-2 extension):

```ts
{
  postId: number,
  handle: string,            // section handle
  path: string,              // dotted path to the field within the post's _wce_data
  pathFrom?: string,         // source key for move rules
  pathTo?: string,           // destination key for move rules (omitted on delete)
  oldValue: unknown,
  newValue: unknown | null,  // null on delete
  sectionId: string,         // '' for content-type scope
  templatePath: string,      // '' for content-type scope
  proposedValues: object,    // post-migration field values for that section instance
  ruleType: 'rename' | 'delete',
}
```

The `path` field is the load-bearing one for THIS spec — for a section nested under `page_tabs.content_tab.content[0]`, the `path` should reflect that depth, not just `heading` at the top level. This is the assertion that confirms PHP descent reached the nested section instance.

### How `findAffectedPagesByHandle` interacts with seeded posts

The mass-migration preview handler calls `GlobalSectionsRepository::findAffectedPagesByHandle($handle)` which queries the `wp_wce_section_usage` table for posts using that section. **Posts created via WP-CLI bypass `save_post` and are NOT auto-indexed** (ifm-7-1 deviation, iter-3 — see `tasks/ifm-7-1/handoffs/documentation-result-1.md`).

The spec's Test B (mass migration) MUST seed a usage-index row alongside the test post:

```bash
docker exec wce_premium_php_cli wp eval "global \$wpdb; \$wpdb->insert(
  \$wpdb->prefix . 'wce_section_usage',
  ['post_id' => <postId>, 'section_identifier' => '<handle>', 'is_global' => 0,
   'path' => '<dotted-path>', 'updated_at' => gmdate('Y-m-d H:i:s')],
  ['%d', '%s', '%d', '%s', '%s']
);"
```

This is the same pattern `tests/e2e/premium/mass-migration-admin.spec.ts` uses for its preview-seed setup (Test 2). Re-use that shape.

### Fixture isolation via WCE_E2E_FIXTURES

The premium Bootstrap.php applies the `wpce/theme_directory` filter when `WCE_E2E_FIXTURES=1` is set (ifm-6-review M4 fix). That filter redirects `ConfigLoader` to `tests/e2e/fixtures/` instead of the theme's `resources/views/blocks/`. The Playwright dispatch already sets this env var (see `playwright.config.ts` and the dispatch lifecycle scripts).

Practical consequence: the section / post-type fixtures the spec depends on must live under `tests/e2e/fixtures/`, not under the theme. Existing committed fixtures: `tests/e2e/fixtures/sections/` and `tests/e2e/fixtures/post-types/`. The spec adds two new committed fixtures (see Decision 3 in the prompt).

## ifm-7.5-3 — Mass Migration handle dropdown (passed)

The Mass Migration admin page replaced the free-text handle input with a `SectionHandleSelect` Radix dropdown that reads `/wce/v1/usage/sections-ranked` and filters `is_global === 0`. The Playwright helper `selectSectionHandle(page, label)` in `tests/e2e/premium/mass-migration-admin.spec.ts` handles all four terminal states (loading, populated, empty, error). REUSE THIS HELPER — copy it into a `tests/e2e/shared/` module if it makes sense, or inline-import from the spec.

Key contract: `label === handle` for non-global sections (the dropdown shows the section's `section_identifier` as the label, which IS the handle string). For the seeded test section, pass the seeded section's handle string.

## Live regression anchor — DO NOT MUTATE

Posts 222 and 224 on the premium docker site carry `header-5` sections nested under `page_tabs.content_tab.content[0]`. They are the manual-test regression anchor for Phase 7.5. The user has DO-NOT-REVERT markers on `site/web/app/themes/sage/resources/views/blocks/header-5.yaml`.

**The Playwright spec must NOT navigate to, modify, or save through posts 222/224 or any other post that touches `header-5.yaml`.** All test posts are seeded throwaways. The spec's fixtures live entirely under `tests/e2e/fixtures/`. See `live-fixture.md` for the full DO-NOT-REVERT contract.
