# Integration Sites — ifm-7.7-2

This file captures the file locations, the cross-source parity discipline, the live-reproduction browser-gate workflow, and the bundle-rebuild precondition. Read it alongside `predecessor-output.md` and `architectural-question.md`.

## Files to read first

The exact set depends on the chosen outcome. Read all of these at the start of the diagnostic phase; narrow during fix implementation.

- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — content-type branch of `handleMigrationsPreview` (around line 1373), `extractValuesAndLostValues`, `collectPreviewEntriesForPost`, `resolveScopeResources`, post-enumeration via `get_posts`
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — PHP runner, `getNestedAtPath`, `getAtPathFromLostValues`, dual-strategy lookup
- `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — content-type → post-type binding, `getConfigForPostType`, `getConfigForSection`
- `src/lib/migrations/runner.ts` — TS runner, the parity target
- `src/lib/sectionsDataLayer.ts` — `reconcileFields`, where lostValues are computed
- `src/main.tsx` — where `migrateAfterReconcile` is invoked for fields-based content-types
- `site/web/app/themes/sage/config/post-types/main.yaml` — the live working-tree fixture (DO NOT REVERT)
- `tests/fixtures/migrations/parity-cases.json` — fixture-driven cross-runner parity tests

## Working directory

All commands prefix with `cd /data/projects/wp-component-editor/ &&`. Use project-relative paths.

## Cross-source schema parity discipline (lesson weight 5)

If the chosen outcome touches both TS and PHP runners, the change MUST be byte-symmetric:

- Same algorithm shape, same field names, same skip conditions, same dual-strategy fallback ordering
- The shared fixture file `tests/fixtures/migrations/parity-cases.json` must include a new case exercising the tabs-nested content-type-scope shape; both Vitest (`src/lib/migrations/runner.test.ts`) and PHPUnit (`RunnerTest::test_fixture_case_parity`) must assert byte-identical output

The fixture's authoring convention (per the `cross-source-schema-parity` lesson):

- Author against the STRICTEST comparator — PHP's `assertSame` is order-sensitive; TS's `toEqual` is order-insensitive. The fixture's `expected` shape must use the exact insertion-order produced by both runners.
- Pin the new case AFTER drafting the fix; do not author the fixture against an unproven implementation.
- Run BOTH suites against the new case to confirm parity before declaring done.

If the chosen outcome touches only one source (e.g., Outcome A or Outcome C is PHP-only), no parity fixture is needed — but document why in the handoff so the reviewer understands the asymmetry is intentional.

## Live-user-reproductions discipline (lesson weight 4)

The user's manual repro lives in the working tree:

- `site/web/app/themes/sage/config/post-types/main.yaml` carries the handle rename + content-type migration rule
- Live posts of `post_type=main` (or whatever outer post-type carries the `main` content-type) exist on the premium docker site

Per the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4), the browser-gate for this task is **agent-browser** against the live premium docker site. NOT Playwright.

The Playwright spec for tabs-nested content-type migrations is OUT OF SCOPE for this task. If a regression spec is needed (likely yes, for future regression net coverage), carve it out to a downstream task — do NOT author a Playwright spec inside this task.

### Agent-browser browser-gate workflow

1. **Start the premium docker site**:

   ```bash
   cd /data/projects/wp-component-editor/ && make up SITE=premium
   cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
   ```

2. **Login flow** (read credentials from `.context/praxis/config/commands.json` under `wordpress.premium.credentials`):

   ```bash
   agent-browser open https://wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php
   agent-browser snapshot -i
   # Use @ref selectors from the snapshot to fill username/password and submit
   ```

3. **Navigate to the Mass Migration admin page**:

   ```bash
   agent-browser navigate https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=<mass-migration-slug>
   ```

   Verify the slug at runtime by reading `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php`. The slug at task-creation time is likely `wcp-mass-migration` or similar.

4. **Switch to the content-type scope tab**, enter handle `main`, click Preview. Capture a screenshot to `handoffs/screenshots/`:

   ```bash
   mkdir -p .context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.7-2/handoffs/screenshots/
   agent-browser screenshot .context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.7-2/handoffs/screenshots/checkpoint-01-content-type-preview.png
   ```

5. **Acceptance signal**: the page lists at least one pending change with `from: page_tabs.settings_tab.bg_color` for at least one affected post. Before the fix, the page shows "no migrations" (the bug). After the fix, the page lists pending changes.

6. **Cleanup**: close the agent-browser session via `agent-browser close` to avoid stale sessions on subsequent runs.

### Why agent-browser instead of Playwright

The user's repro is committed in the working tree (uncommitted `main.yaml` diff). Playwright fixture authoring against a tabs-nested content-type migration rule is non-trivial (per ifm-7.5-1's 3-iteration burn on Playwright fixture mechanics); agent-browser bypasses that and runs against the real live site. The Playwright regression spec can be authored later in a carve-out task once the implementation is validated.

## Bundle-rebuild precondition (lesson weight 5)

If the fix touches any `.ts` / `.tsx` file under `src/`, rebuild the bundle before browser validation:

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
cd /data/projects/wp-component-editor/ && npm run build:free
```

The plugin's browser surface executes compiled JS from `dist/assets/`, NOT TypeScript source. A surgical TS edit is semantically inert in the browser until the bundle is rebuilt.

For PHP-only changes (Outcomes A and C if scoped to RestController.php only), no rebuild is needed — PHP-FPM reads `.php` at request time.

## Validations array (recap from index)

`[type-check, lint, test, php-test, browser, build]` — all six gates must pass.

- `type-check`, `lint`, `test` — Vitest + TypeScript; needed if any TS file changes
- `php-test` — PHPUnit premium suite; needed for any RestController.php or Runner.php change
- `browser` — agent-browser against the live premium docker site (NOT Playwright per the lesson)
- `build` — bundle rebuild precondition

Docker preflight before php-test:

```bash
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both are idempotent; run unconditionally.

## Lessons prescribed (from index)

The task's `lessons` array carries:

- `cross-source-schema-parity` (weight 5)
- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5)
- `wp-cross-plugin-hook-contract` (weight 3)
- `host-vs-container-path-discipline` (weight 3)
- `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)

Read each lesson detail file (`.context/praxis/lessons/<id>.md`) before drafting the fix. They are load-bearing.

## Test-failures-never-out-of-scope (weight 5)

The user has stated this rule repeatedly. Any failed mechanical check, EVEN baseline-failing, is fail-eligible. Fix it within the task's scope or escalate as a blocker; never pass a task whose validation gates are red.
