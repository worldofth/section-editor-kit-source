# ifm-7.6-1 — Top-level post-type field migration: mass-migration REST coverage

You are a generator implementing a Playwright + PHPUnit coverage extension for the mass-migration REST surface. This task is net-additive test work — Phase 7.5 already shipped the runners and the REST handlers (ifm-6-1, ifm-7.5-2). Your job is to pin Layer 1 + Layer 2 assertions on the **top-level post-type field migration** cell of the coverage matrix. Production code changes are out of scope unless your assertions surface a runtime bug; in that case fix the bug AND keep the assertion.

Read the context files in this order before writing anything:

1. `generator/predecessor-output.md` — current REST surface (routes, auth, response shapes) and runner contract
2. `generator/coverage-target.md` — what cell of the matrix this task closes and the assertion shape
3. `generator/integration-sites.md` — files you will touch (spec, fixture, PHPUnit)

Then read the live state of the files named in those briefings before authoring any test. Line numbers in the briefings reflect task-creation-time state; verify by structural marker (function name, route registration, fixture-key name) per the `handoff-runtime-read` lesson (weight 5).

## What this task closes

The post-closure conversation after `ifm-final` surfaced an asymmetric coverage gap: the **top-level post-type field migration via mass-migration REST** is reachable in production but has no end-to-end test asserting it. The free-tier React reconcile already pins this cell via `tests/e2e/free/migrations-per-page.spec.ts` (the `oldHandle → newHandle` rule in `wce_e2e_test.yaml`). The premium-tier mass-migration REST handler has the symmetric capability via the `content-type=<handle>` scope query parameter, but no spec exercises it. ifm-7.6-1 closes that gap.

## Concrete deliverables

1. A Playwright spec (extension or new file under `tests/e2e/premium/`) that:
   - Seeds a `wce_e2e_test` post with `_wce_data` containing `oldHandle: "migrate-me"` (and the existing top-level migration rule `{from: ifm_migrate_ok, to: newHandle}` in `wce_e2e_test.yaml` — the fixture already declares it). See `generator/coverage-target.md` for the exact data shape and rule wording. If the existing top-level rule keys (`ifm_migrate_ok`, `ifm_migrate_fail`) collide with what you need, declare a new rule keyed for this task rather than mutating the existing rules — mutating them would break `tests/e2e/free/migrations-per-page.spec.ts`.
   - Calls `GET /wce/v1/migrations/preview?content-type=wce_e2e_test` with `X-WP-Nonce` and asserts the returned `pending_changes[]` contains an entry naming the seeded post + the rule + the source value (Layer 1).
   - Calls `POST /wce/v1/migrations/apply` against that single pending change and verifies the response envelope (Layer 1).
   - Reads `_wce_data` post meta via WP-CLI after apply and asserts the source key is gone from the persisted structure and the destination key carries the migrated value (Layer 2). Note: ifm-6-1 deviation #3 documented that current `apply` handlers may be `preview_only: true` — re-read the predecessor briefing and the current handler at runtime to confirm the live write semantics. If the live handler writes to post meta, Layer 2 asserts the on-disk state; if it is still dry-run only, Layer 2 asserts the response envelope's `transformed.values` shape instead and surfaces this as a finding for the phase reviewer.
   - Cleans up the seeded post in `afterEach` (spot-check flavour — no shared state, no serial mode).

2. **Optional but recommended**: extend `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` with one PHPUnit test method that exercises the content-type scope's preview enumeration end-to-end against a fixture post. The existing test class already covers section-scope preview; the content-type-scope test method is the symmetric extension. Name it `test_preview_content_type_scope_enumerates_top_level_field_migration` or similar. The PHPUnit test pins the REST contract at the unit level; the Playwright spec pins the integration. Both layers catch different failure modes (PHPUnit catches handler-level regressions, Playwright catches docker/bundle/auth-pipeline regressions). If a PHPUnit class for the content-type branch already exists, prefer extending the existing one over creating a new file.

## Predecessor output

ifm-6-1 shipped the REST routes (`GET /wce/v1/migrations/preview?content-type=<handle>`, `POST /wce/v1/migrations/apply`, `POST /wce/v1/migrations/apply-all`) at `wce/v1` namespace. Auth: `manage_options` + REST nonce. Response shape: `{ pending_changes: PendingChange[], failures: MigrationFailure[] }`. `PendingChange` shape includes `pathFrom`, `pathTo?`, `currentValue`, `postId`, `postTitle`, `editUrl`, `proposedShape`.

ifm-7.5-2 shipped `WCEPro\Migrations\SectionDescent` and rewrote the three handlers (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`) for the section-scope branch only. The content-type branch is the simpler shape — it does NOT need descent because content-type fields are flat at the top level of `_wce_data['values']` (NOT inside a section instance). Re-read `RestController::handleMigrationsPreview` at runtime to confirm the content-type branch's current behaviour before writing assertions.

ifm-3-1 shipped the TS-side runner `migrateAfterReconcile`; the PHP-side runner `WCEPro\Migrations\Runner::migrateAfterReconcile` mirrors its semantics byte-identically (pinned by `tests/fixtures/migrations/parity-cases.json`).

Read the current state of these files before making changes — do not assume original contents:

- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — re-locate `handleMigrationsPreview`, find the `content-type` scope branch, confirm whether it currently writes through to post meta on apply or returns `preview_only: true`
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — confirm class shape, find the existing content-type assertions if any
- `tests/e2e/premium/mass-migration-admin.spec.ts` — confirm the spec structure, helper functions (`selectSectionHandle`, `parseHiddenInputWrapper`), and the existing test pattern
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — confirm the top-level field declarations and existing migrations rules
- `tests/e2e/fixtures/sections/migrations-descent-section.yaml` — adjacent reference; do NOT reuse this fixture for this task (it's the descent-test fixture for ifm-7.5-e2e-1)

## What you must NOT do

- **Do NOT mutate `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` in a way that breaks `tests/e2e/free/migrations-per-page.spec.ts`.** The existing top-level rules (`ifm_migrate_ok → newHandle`, `ifm_migrate_fail → nonexistent_path`) are load-bearing for that spec. Add new rules; do not modify or remove existing ones.
- **Do NOT enumerate "places top-level fields can live" or path-find-then-loop.** The content-type scope branch is flat — the migration runner handles the values dict directly. There is no descent needed at this level. If you find yourself writing a walker for top-level fields, stop and re-read the runner.
- **Do NOT use a committed shipped fixture as the test post seed.** Spot-check flavour: create a throwaway post per test, clean up in `afterEach`. See `tests/e2e/free/migrations-per-page.spec.ts` for the canonical seed-and-cleanup pattern.
- **Do NOT write a Playwright spec that depends on the docker site's live state.** The spec must dispatch cleanly against a fresh docker stack. If the spec needs a fixture post-type or fixture section, declare it in `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (the existing pattern from ifm-7.5-e2e-1's `wce_descent_test`).

## Validations

The task's `validations` array is `[type-check, lint, test, browser, php-test, build]`. The evaluator runs all six:

- `type-check`: the spec is TypeScript; helper-function additions must type-check
- `lint`: ESLint applies to the spec
- `test`: Vitest unit tests must stay green; the parity-cases.json fixture is consumed by Vitest, so any edit to the fixture is observed here too
- `browser`: Playwright dispatch against the spec; bundle-rebuild precondition (`npm run build:premium`) is non-negotiable per the `bundle-rebuild-precondition-for-typescript-regressions` lesson (weight 5)
- `php-test`: PHPUnit suite (free + premium) — runs unconditionally even if you don't add a PHPUnit test method, to confirm no regression from any fixture/yaml edits
- `build`: both bundles must succeed; lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) requires `build:premium` runs before Playwright dispatch

## Lessons applied

Three lessons are prescribed (from `tasks/index.yaml` for this task):

- `playwright-spec-multi-layer-assertion-shape` (weight 4) — Layer 1 (REST response or UI) AND Layer 2 (post-meta readback) BOTH unconditional; not Layer 1 only. Each layer catches a distinct failure mode. Wrapper-shape discriminator from `tests/e2e/premium/migrations-recursive-descent.spec.ts:55-75` is the canonical Layer 2 helper.
- `wp-cross-plugin-hook-contract` (weight 3) — the REST handlers cross the free → premium boundary (premium plugin reads free `WCE\ConfigLoader`); verify the contract is intact before adding assertions that depend on it. Single `use WCE\` import in `RestController.php` is the canonical shape per ifm-6-1.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — `npm run build:premium` MUST run between any `.tsx` / `.ts` source edit and any Playwright dispatch. The spec under test is itself TypeScript but the spec doesn't ship in the bundle; however if you discover and fix a runtime bug, the bundle rebuild is binding. Run it as a precondition to the browser validation gate regardless.

## Write a process reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, CLI discovery loops, repeated search attempts. Do not describe what you implemented — that belongs in the handoff result.

## Output format

When you finish, return a summary following the generator result handoff format (`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — concise description of the test additions, including which existing spec/fixture/PHPUnit class was extended
2. **Files changed** — list of file paths with brief descriptions
3. **Deviations** — whether any departure from the plan occurred (e.g., the live `apply` handler turned out to be dry-run only and Layer 2 had to assert response envelope instead of post meta)
4. **Lessons applied** — for each of the three prescribed lessons, how it influenced your decisions
