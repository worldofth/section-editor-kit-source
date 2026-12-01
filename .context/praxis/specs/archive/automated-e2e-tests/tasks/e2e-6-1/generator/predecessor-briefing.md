# Predecessor Briefing — e2e-6-1

This file quotes the canonical surface from completed predecessor tasks that e2e-6-1 consumes. Read it BEFORE drafting any spot-check spec; then re-read the live files at the cited paths to confirm this briefing is still in sync. If the briefing diverges from the live files, the live files win — this document is a snapshot at task-creation time.

## Cross-Source Schema Parity Identifiers

These identifiers MUST appear byte-for-byte across every consumer that names them. Drift = silent failure (project-skip, stale storageState, fixture-not-found, mu-plugin filter pointing at the wrong tree).

| Identifier | Where it appears |
|---|---|
| `setup-free` | `playwright.config.ts:12` (project name), `:14` (testMatch regex), `:30,47` (dependencies in `kitchen-sink-free` and `spot-check-free`) |
| `setup-premium` | `playwright.config.ts:20` (project name), `:22` (testMatch regex), `:38,55` (dependencies in `kitchen-sink-premium` and `spot-check-premium`) |
| `spot-check-free` | `playwright.config.ts:46` (project name); referenced by name in `.frameworks/praxis/routes/run-e2e/SKILL.md` |
| `spot-check-premium` | `playwright.config.ts:54` (project name); referenced by name in `.frameworks/praxis/routes/run-e2e/SKILL.md` |
| `playwright/.auth/free.json` | `tests/e2e/auth/setup-free.setup.ts` (`STORAGE_STATE` const), `playwright.config.ts:33,51` (`storageState`) |
| `playwright/.auth/premium.json` | `tests/e2e/auth/setup-premium.setup.ts` (`STORAGE_STATE` const), `playwright.config.ts:42,60` (`storageState`) |
| `kitchen-sink-free` (section handle) | `tests/e2e/fixtures/sections/kitchen-sink-free.yaml:2` (handle field), `tests/e2e/fixtures/post-types/wce_e2e_test.yaml:6` (sections list); spot-check spec assertions consume this |
| `kitchen-sink-premium` (section handle) | `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml:2`, `tests/e2e/fixtures/post-types/wce_e2e_test.yaml:7` |
| `wce_e2e_test` (post-type slug) | `tests/e2e/mu-plugin/wce-e2e-fixtures.php:17` (`register_post_type` call), `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` (filename + intended slug); REST endpoint at `/wp-json/wp/v2/wce_e2e_test` |
| `wpce/theme_directory` (filter hook) | `site/web/app/plugins/wp-component-editor/wp-component-editor.php:24,30` (apply), `tests/e2e/mu-plugin/wce-e2e-fixtures.php:24` (override) |

A drift in any one row produces silent failure. Run `rg -F` for each identifier and verify the count matches the topology above before declaring done.

## Predecessor Surface Summary

### e2e-1-1 — Playwright infrastructure scaffold (passed)

**Produced:**
- `tests/e2e/{free,premium,shared,fixtures,auth,mu-plugin}/` directory tree (all six exist now and are populated by later phases).
- `package.json` devDependencies: `@playwright/test@^1.59.1`, `@wordpress/e2e-test-utils-playwright@^1.45.0`, `pwtrace@^0.3.0` (lockfile pinned via `npm install --legacy-peer-deps`).
- Vitest exclude in `vite.config.ts:124` adds `.claude/parallel-worktrees/**`.
- `playwright.config.ts` skeleton with `testIgnore: ['**/node_modules/**', '**/dist/**', '.claude/parallel-worktrees/**']`.
- `.gitignore` appended `playwright/.auth/` and `tests/e2e/test-results/`.

**Note on peer-dependency gap (carry-forward):** `@types/node@^24.10.1` in this project conflicts with `@wordpress/e2e-test-utils-playwright`'s peer of `^20.17.10`. `npm install --legacy-peer-deps` was used at install time. The all-known-gaps preflight (`npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'`) may surface this — it is descriptive, not blocking, for tasks that don't run `npm install`.

### e2e-1-2 — `wpce/theme_directory` filter (passed)

**Produced:** Two lines wrapped in `site/web/app/plugins/wp-component-editor/wp-component-editor.php`:
- Line 24: `\WCE\ConfigLoader` constructor argument is `apply_filters('wpce/theme_directory', get_template_directory())`.
- Line 30: `\WCE\ConfigFileManager` constructor argument is the same call.

**Public-API surface for e2e-6-1:** the `wpce/theme_directory` filter is the override point the test mu-plugin uses to redirect ConfigLoader's `.wce.yml` discovery to the test fixture tree. Default (no callback) = `get_template_directory()` = `site/web/app/themes/sage/`. With the test mu-plugin loaded, the filter returns the fixture root, so `ConfigLoader` reads `tests/e2e/fixtures/.wce.yml`.

### e2e-2-1 — Auth setup specs + project topology (passed; iter-3)

**Produced:**
- `tests/e2e/auth/setup-free.setup.ts` (REST-based login via `RequestUtils.setupRest({ user, baseURL, storageStatePath })`).
- `tests/e2e/auth/setup-premium.setup.ts` (symmetric).
- `playwright.config.ts` extended with two setup projects + four primary projects with `dependencies:` chains.

**Public-API surface for e2e-6-1:** spot-checks under `tests/e2e/free/` and `tests/e2e/premium/` consume the `storageState` per-project transparently — no per-test login. The setup specs ran once, wrote `playwright/.auth/free.json` (7 cookies on `free.wp-component-editor.dev.tom-hopkins.com`, valid nonce) and `playwright/.auth/premium.json` (8 cookies on `wp-component-editor.dev.tom-hopkins.com`, valid nonce). Spot-checks may use `requestUtils` from `@wordpress/e2e-test-utils-playwright`'s test fixture for direct REST teardown.

**Deviations to be aware of (DO NOT undo or re-apply):**
- API parameter is `storageStatePath` (not `storageState`) per v1.45.0 build-types. The setup specs use the correct name; spot-checks do not call `setupRest()` themselves but should not regress this.
- `baseURL` in setup projects ends with `/wp/` (trailing slash + WordPress subpath) per WHATWG URL resolution. The primary `kitchen-sink-*` and `spot-check-*` projects use the BARE site root (no subpath, no trailing slash) because they access pretty-permalink admin paths through the bare-domain prefix.
- `WP_BASE_URL` env var must be set BEFORE imports in setup specs (CJS source-order invariant). Spot-checks do NOT need this — they don't import the package's module-level config-aware functions; they consume `admin` and `requestUtils` from the test fixture.

### e2e-3-1 — Test-only mu-plugin (passed)

**Produced:** `tests/e2e/mu-plugin/wce-e2e-fixtures.php`:

```php
<?php
/*
Plugin Name:  WCE E2E Fixtures
*/

if (getenv('WCE_E2E_FIXTURES') !== '1') {
    return;
}

$wce_env_path = getenv('WCE_E2E_FIXTURES_PATH');
define('WCE_E2E_FIXTURES_DIR', $wce_env_path !== false && $wce_env_path !== '' ? $wce_env_path : dirname(__FILE__) . '/../fixtures');

add_action('init', function () {
    register_post_type('wce_e2e_test', [
        'label'        => 'E2E Test Post',
        'public'       => false,
        'show_in_rest' => true,
    ]);
});

add_filter('wpce/theme_directory', function () {
    return WCE_E2E_FIXTURES_DIR;
});

add_action('wp_loaded', function () {
    if (!function_exists('app')) {
        return;
    }
    app('view.finder')->addLocation(WCE_E2E_FIXTURES_DIR . '/views');
});
```

**Public-API surface for e2e-6-1:**
- Post-type slug `wce_e2e_test` (`'public' => false, 'show_in_rest' => true`) — REST endpoint `/wp-json/wp/v2/wce_e2e_test` is available when env var is set.
- Filter `wpce/theme_directory` overridden to `WCE_E2E_FIXTURES_DIR` — ConfigLoader reads the fixture tree, not `site/web/app/themes/sage/`.
- View finder gets `WCE_E2E_FIXTURES_DIR . '/views'` injected on `wp_loaded` (so Blade `@include('blocks._test-data-dump')` resolves to the fixture partial).
- The mu-plugin file lives PERMANENTLY at `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (committed). The runtime copy at `site/web/app/mu-plugins/wce-e2e-fixtures.php` is EPHEMERAL — `globalSetup` creates it; `globalTeardown` removes it. The `tests-never-commit` invariant means `git status site/web/app/mu-plugins/` MUST be empty after every run.

### e2e-3-2 — Fixture tree (passed; iter-1 with one deviation)

**Produced:**
- `tests/e2e/fixtures/.wce.yml` with `sections: sections` and `postTypes: post-types`.
- `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` (handle `kitchen-sink-free`, three fields: `heading` text, `body_text` textarea, `button_label` text).
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` (handle `kitchen-sink-premium`, three fields: `heading` text, `body_text` textarea, `cta_link` link — the link field exercises premium-capable field types).
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` (one `sections`-type field listing both starter section handles).
- `tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php` rendering `<div class="test-data-dump" data-test-data="{{ json_encode($data) }}"></div>`.

**Deviation worth knowing (pre-approved at handoff):** `.wce.yml`'s `sections:` value is `sections` (a directory name relative to the theme directory), NOT `views/blocks`. ConfigLoader resolves it as `tests/e2e/fixtures/sections/`. This is where the YAML configs live. The `views/blocks/` directory is registered separately as a Blade view location via `addLocation()` in the mu-plugin. **Do NOT** read or assert against `tests/e2e/fixtures/views/blocks/<handle>.yaml` — that path holds Blade templates only. On-disk YAML assertions in spot-checks must read from `tests/e2e/fixtures/sections/<handle>.yaml`.

### e2e-3-3 — globalSetup/globalTeardown lifecycle (passed; iter-2 after S7 carry-forward fix)

**Produced:**
- `tests/e2e/shared/global-setup.ts` (Playwright `globalSetup`): verifies Docker site accessibility, copy-mounts `tests/e2e/mu-plugin/wce-e2e-fixtures.php` to `site/web/app/mu-plugins/wce-e2e-fixtures.php`, sets `process.env.WCE_E2E_FIXTURES = '1'` and `process.env.WCE_E2E_FIXTURES_PATH = <absolute-path-to-tests/e2e/fixtures>`.
- `tests/e2e/shared/global-teardown.ts` (Playwright `globalTeardown`): unconditionally `fs.unlinkSync` on the mounted runtime mu-plugin (swallows ENOENT); `try/finally` clears both env vars.
- `playwright.config.ts:8-9`: `globalSetup: './tests/e2e/shared/global-setup.ts'`, `globalTeardown: './tests/e2e/shared/global-teardown.ts'`.

**Carry-forward from iter-1 review (S7) — partially resolved:**
- The mu-plugin's `dirname(__FILE__) . '/../fixtures'` path resolution was incompatible at the mounted location (`site/web/app/mu-plugins/`), where it would resolve to `site/web/app/fixtures` (does not exist). The fix added `getenv('WCE_E2E_FIXTURES_PATH')` as primary with the `dirname(__FILE__)` fallback for local debugging without `globalSetup`.
- **Open prerequisite for Phase 6/7 — ESCALATE if not resolved before authoring spot-check assertions:** the `WCE_E2E_FIXTURES_PATH` env var is set on the Playwright runner's `process.env`, but the mu-plugin runs inside the Docker PHP-FPM container. The env var must propagate three layers: runner `process.env` → docker-compose `environment:` block → PHP-FPM pool conf `env[]` directive. If any layer is missing, the mu-plugin's `getenv()` call returns `false`, the `dirname(__FILE__)` fallback resolves to the wrong path inside the container, ConfigLoader cannot find `.wce.yml`, and saves never reach the fixture tree.
- **Reality-check before authoring**: the generator MUST verify env-var propagation works end-to-end before authoring on-disk YAML assertions. See the generator prompt's Carry-forward Reality Check section for the verification protocol.

**ESM `__dirname` pattern note:** under `"type": "module"` (this project), bare `__dirname` is undefined. The pattern is:

```ts
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
```

This applies if any spot-check helper module needs `__dirname` (e.g., resolving fixture paths from a shared helper). Inline test-body code can usually use literal paths relative to the project root.

### e2e-4-1 — `run-e2e` SKILL.md (passed)

**Produced:** `.frameworks/praxis/routes/run-e2e/SKILL.md` — full route documentation including the dispatch matrix, the seven-section triage report shape, the cleanup contract, and (later, via e2e-5-2) the scope-change-vs-regression heuristic with three worked examples.

**Public-API surface for e2e-6-1:** the spec-acceptance criterion ("the praxis route can be invoked from any task or phase boundary and produces a fix-actionable report on failure") relies on the route's documented dispatch contract. Spot-check authoring does not invoke the route, but Phase 6's review will assess whether the spot-checks are compatible with the route's expectations (project names match, exit codes propagate, trace.zip artefacts are written to `test-results/`).

**Trace directory note:** the SKILL.md references `tests/e2e/test-results/` in the Cleanup Contract section, but Playwright's actual default `outputDir` (since `playwright.config.ts` does not set one) is the project-root `test-results/` directory. This drift was flagged at e2e-5-2 review as a pre-existing finding and is out of scope for e2e-6-1. The `.gitignore` covers both paths.

### e2e-5-1 — Triage summariser TypeScript module (passed)

**Produced:**
- `tests/e2e/shared/triage-summariser.ts` — `summarise(tracePath: string): Promise<TriageReport>` and `TriageReport` interface.
- `tests/e2e/shared/triage-summariser.test.ts` — Vitest tests against the committed fixture.
- `tests/e2e/shared/fixtures/sample-failure.zip` — deterministic failing-trace fixture.

**Public-API surface for e2e-6-1:** spot-check authoring does NOT consume `triage-summariser` directly — that module is invoked by the `run-e2e` route on failure. But the seven-section schema is the contract spot-check failures must produce traces compatible with. As long as spot-checks use Playwright's standard tracing (which `playwright.config.ts` enables by default at the global level when needed), traces will be parseable.

### e2e-5-2 — Triage summariser wired into run-e2e (passed)

**Produced:** Process section + Worked Examples sub-section appended to `.frameworks/praxis/routes/run-e2e/SKILL.md`.

**Public-API surface for e2e-6-1:** none directly — this is route documentation. But Phase 6's review will use the worked examples to sanity-check that any deliberate-regression-style failure surfaced during spot-check authoring would be classifiable by the heuristic.

## Summary: What e2e-6-1 Reads at Runtime

When the generator runs, it should:

1. Read THIS briefing first (one read; covers the cross-source-schema-parity surface).
2. Re-read the live files at the cited paths to confirm the briefing is in sync.
3. Read the project plan's Phase 6 section (`.context/praxis/specs/automated-e2e-tests/project-plan.md` lines 236–276) for the named initial spot-check set and validation chain.
4. Read the spec's Acceptance Criteria section (`spec.md` lines 240–258) for the under-2-minutes-per-environment budget and the `tests-never-commit` invariant.
5. Read each prescribed lesson detail file: `data-layer-context-flow.md`, `fixture-isolation-for-round-trip-tests.md`, `wp-apifetch-parse-false-rejects.md`.
6. Read `.context/praxis/templates/generator/playwright-spec.md` for the four-invariant discipline (the prompt embeds it but the source is authoritative).
