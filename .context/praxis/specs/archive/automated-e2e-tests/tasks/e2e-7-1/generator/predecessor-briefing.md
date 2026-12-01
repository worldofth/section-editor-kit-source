# Predecessor Briefing — Phase 1 through Phase 6

This file synthesises what e2e-7-1's predecessors actually built and the deviations they recorded along the way. Read it before authoring the kitchen-sink spec; the briefing replaces the plan's static line-number assumptions with current-reality references.

The deviation quotes below are reproduced verbatim from the predecessor handoffs because lossy paraphrase is worse than no summary for load-bearing decisions.

---

## Overview of Predecessor Outputs

| Task | Phase | Status | Key deliverable |
|------|-------|--------|-----------------|
| e2e-1-1 | 1 | passed | `@playwright/test` installed; `tests/e2e/{free,premium,shared,fixtures,auth,mu-plugin}/`; base `playwright.config.ts`; `vite.config.ts` exclude for `.claude/parallel-worktrees/**` and `tests/e2e/**` |
| e2e-1-2 | 1 | passed | `wpce/theme_directory` filter added to `wp-component-editor.php`; threaded through `ConfigLoader` and `ConfigFileManager` constructors at lines 24,30 |
| e2e-2-1 | 2 | passed (3 retries, 4 deviations) | `tests/e2e/auth/setup-{free,premium}.setup.ts`; six projects in `playwright.config.ts`; per-environment storageState writers |
| e2e-3-1 | 3 | passed | Test-only mu-plugin at `tests/e2e/mu-plugin/wce-e2e-fixtures.php`, env-gated on `getenv('WCE_E2E_FIXTURES') === '1'` |
| e2e-3-2 | 3 | passed (1 deviation) | `tests/e2e/fixtures/.wce.yml` + starter sections + post-types + `_test-data-dump.blade.php` partial |
| e2e-3-3 | 3 | passed (1 retry, 1 deviation) | `tests/e2e/shared/global-{setup,teardown}.ts`; mu-plugin uses env-var-primary / dirname-fallback path resolution |
| e2e-4-1 | 4 | passed | `.frameworks/praxis/routes/run-e2e/SKILL.md` |
| e2e-5-1 | 5 | passed (1 deviation) | `tests/e2e/shared/triage-summariser.ts` (pwtrace wrapper); known-failing trace fixture |
| e2e-5-2 | 5 | passed | `run-e2e/SKILL.md` extended with Process section, Worked Examples, scope-change-vs-regression heuristic |
| e2e-6-1 | 6 | passed (7 retries, 9 pre-approved scope expansions) | Six spot-check specs (free + premium); production-code fixes routed through filter; site config fixes |

---

## Final State of Key Artefacts (verified at task-creation time)

### `playwright.config.ts`

The current shape is the authoritative project-topology contract. Six projects, two baseURL conventions:

| Project | testDir | baseURL | storageState |
|---------|---------|---------|--------------|
| `setup-free` | `tests/e2e/auth` | `https://free.wp-component-editor.dev.tom-hopkins.com/wp/` | (writes) |
| `setup-premium` | `tests/e2e/auth` | `https://wp-component-editor.dev.tom-hopkins.com/wp/` | (writes) |
| `kitchen-sink-free` | `tests/e2e/free` | `https://free.wp-component-editor.dev.tom-hopkins.com` (NO `/wp/`) | `playwright/.auth/free.json` |
| `kitchen-sink-premium` | `tests/e2e/premium` | `https://wp-component-editor.dev.tom-hopkins.com` (NO `/wp/`) | `playwright/.auth/premium.json` |
| `spot-check-free` | `tests/e2e/free` | `https://free.wp-component-editor.dev.tom-hopkins.com/wp/` (WITH `/wp/`) | `playwright/.auth/free.json` |
| `spot-check-premium` | `tests/e2e/premium` | `https://wp-component-editor.dev.tom-hopkins.com/wp/` (WITH `/wp/`) | `playwright/.auth/premium.json` |

Top-level `use:` block sets `trace: 'retain-on-failure'` so the triage-summariser has trace.zip input on failure (added in e2e-6-1 iter-2).

`globalSetup: './tests/e2e/shared/global-setup.ts'` and `globalTeardown: './tests/e2e/shared/global-teardown.ts'` are wired before the projects array.

**Critical for kitchen-sink authoring**: the `kitchen-sink-*` projects use **bare-domain baseURL with NO `/wp/` suffix**. This is a deliberate split from the spot-check-* projects (which DO use `/wp/`). The reason is empirical and load-bearing:

> The spot-check projects' `/wp/` suffix was applied in e2e-6-1 iter-2 after iter-1 revealed `admin.visitAdminPage()` and `requestUtils.rest()` hitting 404s on bare-domain. The kitchen-sink-* projects retain the bare-domain shape because the kitchen-sink scenario was authored against the bare-domain assumption in e2e-2-1's original config and the spec's project-topology test. **Do NOT change the kitchen-sink-* baseURL unless you also re-test against the documented assumption.** The pragmatic implication: the kitchen-sink spec must use `admin.visitAdminPage('admin.php', 'page=...')` (which delegates URL construction to the package's helpers) rather than hand-rolled `page.goto()` calls — the package internally handles the WP install path correctly given the storageState's `wordpress_logged_in_*` cookie.

### `tests/e2e/shared/global-setup.ts` and `global-teardown.ts`

`globalSetup` does the following in order:
1. Verifies Docker accessibility via `execSync('make isAccessible SITE=free')` and `SITE=premium`
2. Copy-mounts `tests/e2e/mu-plugin/wce-e2e-fixtures.php` → `site/web/app/mu-plugins/wce-e2e-fixtures.php` (idempotent overwrite)
3. Sets `process.env.WCE_E2E_FIXTURES = '1'`
4. Sets `process.env.WCE_E2E_FIXTURES_PATH` to the absolute host path of `tests/e2e/fixtures/`
5. Wrapped in try/catch with rollback-unlink on error (iter-2)

`globalTeardown` unconditionally unlinks the mu-plugin (swallowing ENOENT) and deletes both env vars in a `finally` block.

ESM `__dirname` discipline: globalSetup uses `const __filename = fileURLToPath(import.meta.url); const __dirname = path.dirname(__filename);` (NOT the CommonJS `__dirname` global) because `package.json` declares `"type": "module"`.

### `tests/e2e/mu-plugin/wce-e2e-fixtures.php`

Gates on `getenv('WCE_E2E_FIXTURES') !== '1'` (line 9).

`WCE_E2E_FIXTURES_DIR` constant defined at line 14 with env-var-primary / dirname-fallback resolution:

```php
define('WCE_E2E_FIXTURES_DIR',
    $wce_env_path !== false && $wce_env_path !== ''
        ? $wce_env_path
        : dirname(__FILE__) . '/../fixtures');
```

The `wpce/theme_directory` filter override is applied at line 36 to point at `WCE_E2E_FIXTURES_DIR`.

The mu-plugin registers the `wce_e2e_test` post type with `'public' => false, 'show_in_rest' => true` and adds `WCE_E2E_FIXTURES_DIR . '/views'` to Acorn's `FileViewFinder` via `addLocation()` on `wp_loaded`.

### `tests/e2e/fixtures/`

```
tests/e2e/fixtures/
  .wce.yml              (sections: sections, postTypes: post-types)
  sections/
    kitchen-sink-free.yaml      (handle: kitchen-sink-free, fields: heading + body_text + button_label)
    kitchen-sink-premium.yaml   (handle: kitchen-sink-premium, fields: heading + body_text + cta_link)
  post-types/
    wce_e2e_test.yaml           (preview: true; fields[content].type: sections; sections: [kitchen-sink-free, kitchen-sink-premium])
  views/
    blocks/
      _test-data-dump.blade.php (renders <div class="test-data-dump" data-test-data="{{ json_encode($data) }}"></div>)
```

The kitchen-sink-free section has fields (heading: text, body_text: textarea, button_label: text). The kitchen-sink-premium section has fields (heading: text, body_text: textarea, cta_link: link — premium-only field type).

Phase 7 deliverables include `tests/e2e/fixtures/views/blocks/kitchen-sink-free.blade.php` and `tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php` — both `@include`-ing or extending `_test-data-dump.blade.php` so the rendered HTML carries assertion-friendly `data-test-data` JSON.

### `wce_e2e_test.yaml` `preview: true` semantics

`preview: true` enables the live-preview panel for posts of this type when `__FEATURE_LIVE_PREVIEW__` is true (premium build). Phase 6 review-fix M1 added this. Free build omits the preview panel because the compile-time flag is false.

### Phase 6 production-code fixes that affect Phase 7

These three production-code changes were applied during e2e-6-1's scope expansions and are now baseline:

1. **`site/web/app/plugins/wp-component-editor/includes/AdminPages.php`** — lines 553 and 577 route `get_template_directory()` calls through the `wpce/theme_directory` filter. Required so the form handler writes to `WCE_E2E_FIXTURES_DIR` in test environment instead of the real theme dir. Phase 7 specs that exercise the save path on either free or premium will hit this filter.

2. **`site/config/environments/development.php`** — line 13 sets `Config::define('WP_DEBUG_DISPLAY', false)` and line 19 sets `ini_set('display_errors', '0')`. Required because the free site's `twentytwentyfive` block theme triggers `wp_normalize_path(null)` deprecation during admin-page bootstrap; with display layers off, Playwright's `getPageError()` cannot detect the deprecation in HTML. `WP_DEBUG_LOG` remains true (debug.log still captures deprecations).

3. **Free site permalink_structure** — set to `/%postname%/` via `wp option update permalink_structure '/%postname%/' && wp rewrite flush` on the free Docker site (one-shot WP-CLI; persists on volume). Required so `/wp-json/wce/v1/clipboard` and any other REST endpoint routes correctly. Premium site already has `/%postname%/`.

### `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts` — nonce-extraction pattern

The clipboard spot-check sources `wpApiSettings.nonce` from `page=wce-config-edit&type=section&action=create` (the Create New Section page), NOT from the Sections list page (`page=wce-config`). Reason: the list page does NOT enqueue `wp-api-fetch`, so `window.wpApiSettings` is undefined there. The edit page enqueues the React editor with the wp-api-fetch dependency, so the nonce is reachable via `page.evaluate(() => window.wpApiSettings?.nonce)`.

Phase 7 chains that issue REST calls (Chain 5 globals; Chain 6 clipboard; Chain 4 publish+render readback) MUST source nonces from an edit page, not a list page. A fresh nonce is issued per page load — re-read after navigation.

### `page.request` vs `requestUtils.rest`

The spot-check clipboard spec uses `page.request` (NOT `requestUtils.rest`) for REST calls. Reason: `page.request` shares the BrowserContext cookie jar with the page itself, so the storageState's `wordpress_logged_in_*` cookie travels with the request and satisfies nonce auth. `requestUtils` has its own `APIRequestContext` with a separate cookie jar that does NOT share storageState's auth cookies.

For Phase 7 chains that issue REST calls during the same test as a UI navigation, prefer `page.request` over `requestUtils.rest`. Use `requestUtils` only for setup-phase authentication or for tests that don't have an active page.

### Page Object Model (POM) decision in Phase 6

Phase 6 did NOT extract Page Object Models. The six spot-check specs each kept their UI interaction logic inline (`admin.visitAdminPage()` + direct locators + assertions inline). No `tests/e2e/shared/pages/` directory was created.

The plan for e2e-7-1 calls for POM extraction (`ConfigEditorPage.ts`, `PostEditorPage.ts` under `tests/e2e/shared/pages/`) "so the kitchen-sink spec stays readable and the spot-check suite can reuse them". The generator has latitude here — the decision must be recorded as a deviation in the generator-result handoff regardless of which choice is made:

- **Extract** if the kitchen-sink scenario's repetition makes inline logic unreadable. The trade-off: a new abstraction layer to maintain, with no Phase 6 precedent.
- **Inline** if Phase 6's no-extraction precedent is the right baseline and the kitchen-sink can stay readable with helpers scoped to the spec file. The trade-off: more verbose specs; harder to re-use in future scenario authoring.

Either choice is defensible. The deviation entry must name which was chosen and why.

---

## Verbatim Deviations from Predecessor Handoffs

These are quoted verbatim because the spec.md problem-statement-and-solution thread depends on the exact wording of each deviation for downstream reviewer audit.

### From e2e-2-1 (4 deviations)

> "API parameter name was storageStatePath (not storageState) per v1.45.0 contract"

> "Trailing slash on /wp/ baseURL needed for WHATWG URL resolution"

> "WP_BASE_URL env var must be set before imports in setup spec — module-level constant in @wordpress/e2e-test-utils-playwright"

> "Per-site Docker env overrides required to enable concurrent free+premium operation (shared site/.env blocker)" (orchestrator-level)

### From e2e-3-2 (1 deviation)

> ".wce.yml sections key value is 'sections' (not 'views/blocks'). The value must be the directory path where ConfigLoader discovers section YAML configs; Blade view locations are registered separately via addLocation."

### From e2e-3-3 (1 deviation, plus iter-1→iter-2 carry-forward fix)

Iteration 1 finding (resolved in iter-2):

> "Generator iteration 2 modified tests/e2e/mu-plugin/wce-e2e-fixtures.php (authored by e2e-3-1) to add getenv('WCE_E2E_FIXTURES_PATH') as primary with dirname(__FILE__) fallback, resolving path-parity incompatibility at mounted location."

ESM-shape deviations (resolved within iter-1):

> "ESM `__dirname` unavailability (discovered during lifecycle smoke test, fixed same iteration). The initial implementation used `path.resolve(__dirname, '../../..')` for path resolution, which is the CommonJS pattern. On first run, Playwright threw `ReferenceError: __dirname is not defined in ES module scope` because `package.json` declares `\"type\": \"module\"`."

> "`FullConfig` parameter removed from globalSetup signature. The task prompt's example signature included `FullConfig` as the parameter type. The ESLint `@typescript-eslint/no-unused-vars` rule flagged `_config: FullConfig` as an unused variable."

### From e2e-5-1 (1 deviation)

> "Used `unzip -p` via execFileAsync for trace.zip extraction instead of the prompt-suggested `adm-zip` parsing. `adm-zip` was a transitive-only dependency (pulled in by pwtrace) with no TypeScript types and not declared as a project dependency; `unzip -p` is self-contained and consistent with the subprocess discipline (execFile, args as array, no shell)."

### From e2e-6-1 (9 pre-approved scope expansions — quoted verbatim because they map directly onto Phase 7's predecessor environment)

> "Scope expanded at iter-1→iter-2 boundary to include playwright.config.ts fixes the e2e-2-1 predecessor left incomplete: (1) add `/wp/` suffix to spot-check-free and spot-check-premium project baseURLs so admin.visitAdminPage() and requestUtils.rest() resolve correctly; (2) add `trace: 'retain-on-failure'` to top-level `use:` block so the triage-summariser (e2e-5-1/e2e-5-2) has trace.zip input on failure."

> "Scope expanded a second time within iter-2 to include the host fixtures volume-mount fix that e2e-3-3's carry-forward S7 left half-done: (1) add `tests/e2e/fixtures:/var/www/e2e-fixtures:ro` (or equivalent) volume entry to docker/free-site/docker-compose.yml and docker/premium-site/docker-compose.yml so the PHP-FPM containers can resolve the WCE_E2E_FIXTURES_PATH env var to a real directory; (2) update global-setup.ts (and/or the env vars exported to the runner) so the in-container path matches the volume mount target."

> "Scope expanded a third time at the iter-2→iter-3 boundary to fix env-var-at-PHP-FPM-startup propagation. The volume mount works, but Docker reads env vars at container startup (not request-time), so PHP-FPM's environment is empty when the runner sets process.env at globalSetup. Fix: globalSetup must restart the PHP-FPM services with the env vars set in the local shell so docker-compose propagates them; globalTeardown restarts again with them unset."

> "Scope expanded a fourth time at iter-4→iter-5 boundary to fix a production-code null-safety bug in the free WCE plugin... site/web/app/plugins/wp-component-editor/includes/AdminPages.php lines 553 + 577 (and any sibling sites) call get_template_directory() directly instead of routing through the wpce/theme_directory filter the plugin already exports."

> "Fifth scope expansion at iter-5→iter-6 boundary. The iter-5 AdminPages.php fix targeted the wrong call site... Fix: add `Config::define('WP_DEBUG_DISPLAY', false);` to site/config/environments/development.php so dev-only deprecation notices stay in debug.log... without polluting HTML."

> "Site-config fix applied at iter-7→iter-8 boundary: free WordPress Docker site had permalink_structure='' (plain permalinks) so /wp-json/wce/v1/clipboard returned the front-page HTML instead of routing to REST. Premium had /%postname%/ and worked correctly. Fix: `wp option update permalink_structure '/%postname%/' && wp rewrite flush` executed via docker exec on wce_free_php_fpm."

These nine scope expansions are the Phase 6 record of every predecessor gap surfaced at scale by spot-checks. **By Phase 7 they are all closed**, but the closure depends on:

- Docker compose env-var forwarding (`WCE_E2E_FIXTURES`, `WCE_E2E_FIXTURES_PATH`)
- PHP-FPM pool conf env[] entries
- globalSetup PHP-FPM service restart (so env vars propagate at container startup)
- AdminPages.php filter routing
- WP_DEBUG_DISPLAY false in development.php
- Free-site permalink_structure `/%postname%/`

If any of these closure points has regressed since Phase 6 (e.g., a developer ran `make down` and `make up` without re-applying the permalink fix), Phase 7's first dispatch will surface the gap as a Layer 2 failure. **Run a smoke-test before declaring the kitchen-sink complete** — the carry-forward reality check from `generator/playwright-spec-multi-layer.md` is non-negotiable here.

---

## Public API Surface to Interact With

| Surface | Path | Identifier / shape |
|---------|------|---------------------|
| Setup specs | `tests/e2e/auth/setup-{free,premium}.setup.ts` | Write `playwright/.auth/{free,premium}.json` storageState |
| Storage state files | `playwright/.auth/{free,premium}.json` | Consumed by kitchen-sink-* projects via project `use.storageState` |
| globalSetup env-vars | (process env) | `WCE_E2E_FIXTURES = '1'`, `WCE_E2E_FIXTURES_PATH = <abs host path>` |
| Mu-plugin gate | `tests/e2e/mu-plugin/wce-e2e-fixtures.php` line 9 | `getenv('WCE_E2E_FIXTURES') === '1'` |
| Filter override | `tests/e2e/mu-plugin/wce-e2e-fixtures.php` line 36 | `apply_filters('wpce/theme_directory', ...)` returns `WCE_E2E_FIXTURES_DIR` |
| AdminPages.php filter routing | `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` lines 553, 577 | `apply_filters('wpce/theme_directory', get_template_directory())` |
| WCE config admin slugs | (URL) | `wce-config` (sections list), `wce-config-content-types` (content types list), `wce-config-edit` (edit page) |
| Edit-page query | `admin.php?page=wce-config-edit&type={section\|content-type}&action=create` | New section/post-type form; nonce-extraction site |
| `wpce/v1/clipboard` REST | `/wp-json/wce/v1/clipboard` | GET (list), POST (create), DELETE (one) — all require X-WP-Nonce header |
| `wp/v2/wce_e2e_test` REST | `/wp-json/wp/v2/wce_e2e_test` | Standard WP REST for the test post type |
| triage-summariser | `tests/e2e/shared/triage-summariser.ts` | `summarise(tracePath): Promise<TriageReport>` (consumed by run-e2e on failures, NOT directly by kitchen-sink) |
| Test fixture sections | `tests/e2e/fixtures/sections/` | `kitchen-sink-free.yaml`, `kitchen-sink-premium.yaml` |
| Test fixture post-type | `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` | `preview: true; fields[].type: sections; sections: [kitchen-sink-free, kitchen-sink-premium]` |
| Data-dump partial | `tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php` | Renders `<div class="test-data-dump" data-test-data="{{ json_encode($data) }}"></div>` |
| Live-preview wrapper class | (rendered DOM) | `.cf-section-editor--preview-active` (premium-only; gated on `__FEATURE_LIVE_PREVIEW__`) |
| postMessage emission | (preview iframe contentWindow) | `wce:update`, `wce:status`, `wce:scroll` (all `wce:*` prefix) |
| Success-notice text | (rendered after save) | `Config saved successfully.` (Layer 1 selector via `getByText`) |

---

## Read These Files at Runtime Before Editing

This list saturates the predecessor-output-runtime-read discipline in `lessons/handoff-runtime-read.md`. The line numbers above are accurate at task-creation time; if a successor task in Phase 7 modifies them, re-read the latest generator-result handoffs before authoring further changes.

- `playwright.config.ts` — six-project shape; `kitchen-sink-*` baseURL convention
- `tests/e2e/shared/global-setup.ts` and `global-teardown.ts` — env-var assignment shape
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — env-gate, filter, post-type registration, view location
- `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` — field shape per environment
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — preview gate; section list
- `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts` — nonce-extraction pattern; `page.request` shape
- `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` — postMessage interceptor pattern
- `tests/e2e/free/spot-check-section-yaml-save.spec.ts` — Layer 1 + Layer 2 shape; `afterEach` cleanup
- `.frameworks/praxis/routes/run-e2e/SKILL.md` — dispatch contract; cleanup contract; scope-change-vs-regression heuristic worked examples
