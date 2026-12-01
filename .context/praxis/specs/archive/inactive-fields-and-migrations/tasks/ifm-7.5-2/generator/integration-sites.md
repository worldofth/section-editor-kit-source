# Integration sites — ifm-7.5-2

Files your fix touches, the reuse question, the parity-fixture mount topology, and the test suite organisation.

## Files in scope

**Must read first (the canonical descent shape on the data side):**
- `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — `assemblePostType()` (line 121), `resolveField()` (line 160), `resolveHandles()`. The shape of the resolved post-type config you walk.
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — the runner contract (unchanged). Read in full to confirm no algorithmic changes needed.

**Must touch:**
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (2016 lines) — refactor the three section-scope branches in `handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll` to use the recursive descent.

**New file (only if Option A — shared helper):**
- A new file under `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/` — naming is your choice. Candidates: `SectionDescent.php`, `SectionWalker.php`, `MigrationDescent.php`. Pick something that reads cleanly as a verb-phrase with `Runner`. The class is namespace `WCEPro\Migrations\`, autoloaded by Composer.

**Test corpus (must touch):**
- Either extend `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` with new methods, OR add a new file like `RestEndpointsDescentTest.php` under the same directory. Both are valid; pick based on whether your new tests stand alone or extend a coherent existing class.

## The reuse question for `findAffectedPagesByHandle`

Lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) suggests:

> Reuse, do not duplicate: if the existing usage-index walker (`findAffectedPagesByHandle`) already encodes this descent, lift its shape into a shared helper.

`findAffectedPagesByHandle` lives at `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php:430`. Read its body in full. The briefing in `predecessor-output.md` concludes it does NOT encode descent (it queries the `wp_wce_section_usage` SQL table by handle; per-post `_wce_data` walking is not its job). **Verify this at runtime by reading the method's body** — if the briefing is wrong, your conclusions and rationale change. Lesson `handoff-runtime-read` (weight 5).

If the briefing is correct (most likely): document in your handoff that the reuse question was investigated, the existing walker does not have the descent shape to share, and the new helper is genuinely new code on the PHP side. The lesson's reuse hint was investigated and dismissed with rationale — that satisfies the discipline, not silences it.

If the briefing is wrong (the method DOES walk `_wce_data` somehow): pivot to extracting the shared helper from it. Update your Approach Decision accordingly.

## ConfigLoader migrations-key propagation

The post-type level is already covered (ifm-3-2 deviation):

```php
// ConfigLoader.php line 141-143
if (isset($postTypeConfig['migrations']) && is_array($postTypeConfig['migrations'])) {
    $result['migrations'] = $postTypeConfig['migrations'];
}
```

The section level is unverified. Sections come through `resolveField()` → `resolveHandles()`. `resolveHandles()` reads each entry: if it's a string, looks up the full section config from disk and substitutes; if it's an inline object, passes through. The lookup loads the YAML section config which has its `migrations:` block, so propagation should be automatic — but verify with `rg -F "'migrations'"` against ConfigLoader.php and confirm no path strips it.

Verifiable shape of the assertion: load `main.yaml` through `ConfigLoader::getResolvedPostTypeConfig('main')`, walk the resolved tree to find the `header-5` section config (under `page_tabs → content_tab → content → sections`), assert its `migrations` key is present with the two rules. If absent, fix `resolveHandles()` or `resolveField()` to preserve `migrations` from the loaded section.

The fix (if needed) is a single-line addition similar to the `assemblePostType` propagation. Document as a Deviation if it lands; it's an in-scope precondition fix, not a scope expansion.

## Parity-fixture mount topology (ifm-5-2 lesson)

The shared parity-cases.json fixture lives at TWO paths:

1. `tests/fixtures/migrations/parity-cases.json` (repo-root) — read by Vitest (TS side).
2. `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — read by PHPUnit (PHP side).

Both are byte-identical at commit time. The repo-root `tests/` is NOT bind-mounted into the docker container; the PHPUnit suite reads from the in-plugin path. This is the ifm-5-2 deviation; lesson `host-vs-container-path-discipline` (weight 3).

**For this task**: parity-cases.json is the RUNNER contract fixture; it should NOT be extended for your walker tests. Walker tests live in their own PHPUnit `@dataProvider` arrays or test-class fixtures inline. The boundary is:

- Parity-cases.json: pins the runner's input→output mapping byte-for-byte across TS/PHP.
- Walker tests: pin the descent shape — given a config tree and a `_wce_data` tree, does the walker find the right section instances at the right depths and invoke the runner against them?

If your walker test needs a fixture file (e.g., a complex nested-shape `_wce_data` JSON), place it under the plugin's `tests/fixtures/` directory (mirror the parity-cases.json placement) and read with `__DIR__`-relative paths. Verify at authoring time with `docker exec <container> ls -la <path>` if you're unsure about the mount.

## PHPUnit suite organisation

The plugin uses Brain Monkey + WordPress test framework. Existing structure:

- `tests/Migrations/RunnerTest.php` — runner parity tests (15 fixture cases × N assertions).
- `tests/Migrations/RestEndpointsTest.php` — REST endpoint tests (13 methods covering preview/apply/apply-all + write strategy + scale).
- `tests/Migrations/RestEndpointsScaleTest.php` — scale-baseline (100 posts, <60s).
- `tests/bootstrap.php` — autoloader + WP test harness wiring.

For your new tests:

- If they fit `RestEndpointsTest.php` (preview/apply/apply-all related, integration-flavoured), extend it. The class is already ~700 lines; another 200 for descent coverage is fine.
- If they stand alone (e.g., a SectionDescent helper class with its own unit tests), create `tests/Migrations/SectionDescentTest.php`.
- Either way, follow the existing `remove_all_actions('rest_api_init')` setUp pattern from `RestEndpointsTest.php` (ifm-6-1 deviation).

## The premium suite default-test discipline (lesson weight 2)

Lesson `premium-suite-default-test` (weight 2): the project's `make test` MUST run BOTH the free and premium PHPUnit suites unconditionally. If `make test` only ran the free suite, premium-side test failures would silently slip through (ifm-5-2 deviation regressed three sessions before being caught).

Verify before relying: `make test` should print pass/fail counts for both suites. Recent precedent in the codebase confirms this is already wired correctly. If it's not, that's a separate findings (the test gate is hiding regressions); flag and proceed.

## Build invariant for the React island consumer

`build:premium` is in this task's validations because the React island (`src/admin/mass-migration/MassMigrationPage.tsx`) consumes the PendingChange response shape. If your walker changes the response shape (it shouldn't — the schema is fixed from ifm-6-1 / ifm-7-2), the client's TypeScript would catch the mismatch via type-check during the build. If the build passes, the consumer is still consuming the same shape — that's the gate.

A `build:premium` failure pointing at MassMigrationPage.tsx or the PendingChange types would indicate the response shape has shifted; treat as a finding and revert the shape-affecting part of the change.

## Lessons embedded in this task

Per the task's `lessons` array in the global tasks index:

- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — architectural anchor.
- `cross-source-schema-parity` (weight 5) — runner-contract parity preserved; walker is asymmetric per the boundary.
- `wp-cross-plugin-hook-contract` (weight 3) — premium plugin reading free-plugin types via PSR-4 autoload; no hook contract change.
- `host-vs-container-path-discipline` (weight 3) — fixture file placement and authoring-time container-path verification.

The architecture lesson `pre-pinned-server-side-resolution-for-cross-boundary-fields` (weight 2) was the framing for ifm-7-2's PendingChange extension; not directly applicable here (no new cross-boundary fields), but worth keeping in view — your walker continues to pre-pin sectionId / templatePath / proposedValues on the server side at depth.
