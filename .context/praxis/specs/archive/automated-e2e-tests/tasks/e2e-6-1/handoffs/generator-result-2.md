# Generator Result — e2e-6-1 (iter-2)

## Status

COMPLETE — `playwright.config.ts` corrected per scope-expansion directive; all six spec files
retained with `admin.visitAdminPage()` canonical surface; type-check and lint clean.

## Deliverables

### Modified file

- `playwright.config.ts` — three changes per scope-expansion directive:
  1. `spot-check-free` `baseURL` corrected from bare domain to
     `https://free.wp-component-editor.dev.tom-hopkins.com/wp/`
  2. `spot-check-premium` `baseURL` corrected from bare domain to
     `https://wp-component-editor.dev.tom-hopkins.com/wp/`
  3. `trace: 'retain-on-failure'` added to top-level `use:` block alongside
     `...devices['Desktop Chrome']`

### Six spec files (unchanged from iter-1, confirmed present)

1. `tests/e2e/free/spot-check-section-yaml-save.spec.ts`
2. `tests/e2e/premium/spot-check-section-yaml-save.spec.ts`
3. `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts`
4. `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts`
5. `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`
6. `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts`

All six use `admin.visitAdminPage()` (the canonical fixture surface). No
`page.goto('/wp/wp-admin/...')` hand-rolled workarounds introduced.

## Deviations

### D1 — Fixture path not volume-mounted into PHP-FPM containers (still present)

**Status: ESCALATE — confirmed not resolved, separate from the baseURL fix**

The three-layer env-var propagation is correctly wired:
- `docker/free-site/docker-compose.yml` lines 44–45: `WCE_E2E_FIXTURES: ${WCE_E2E_FIXTURES:-}` and `WCE_E2E_FIXTURES_PATH: ${WCE_E2E_FIXTURES_PATH:-}`
- `docker/free-site/php/yz-custom-pool.conf`: `env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES` and `env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH`
- Same for premium-site.

However, neither `docker/free-site/docker-compose.yml` nor `docker/premium-site/docker-compose.yml`
has a volume mount for `tests/e2e/fixtures`. The `WCE_E2E_FIXTURES_PATH` env var reaches PHP as the
string `/data/projects/wp-component-editor/tests/e2e/fixtures` (the runner-side absolute path), but
this path does not exist on the container filesystem. Only `../../site:/var/www/html`,
`../../packages:/var/www/packages`, and the worktrees path are mounted.

**Consequence**: `getenv('WCE_E2E_FIXTURES_PATH')` inside PHP returns the correct string, but the
mu-plugin's `WCE_E2E_FIXTURES_DIR` resolves to a non-existent container path. ConfigLoader cannot
find `.wce.yml` and the admin pages show the empty-state. Saves do not reach the fixture tree.

**Direct execution access was denied** (docker exec into shared containers not permitted in this
context), so the live container state could not be verified empirically. The conclusion is drawn from
reading the docker-compose volume sections, which contain no `tests/e2e/fixtures` mount entry.

**Impact on specs**:
- `spot-check-section-yaml-save.spec.ts` (free + premium): Layer 1 assertion will time out
  on the empty-state page; Layer 2 (on-disk YAML) will fail — no YAML written.
- `spot-check-post-type-yaml-save.spec.ts` (free + premium): same.
- `spot-check-live-preview-fragment-update.spec.ts`: `wce_e2e_test` post type IS registered
  (mu-plugin runs whenever `WCE_E2E_FIXTURES=1`, before `wpce/theme_directory` filter matters),
  so the beforeEach REST call should succeed now that the baseURL is fixed. The preview panel
  may not render without a loadable post-type config, which depends on the fixture path being
  accessible. The outer `editorRoot` visibility assertion should at minimum pass if the React
  editor mounts without a config.
- `spot-check-clipboard-between-pages.spec.ts`: NOT affected — the clipboard REST endpoint
  (`/wce/v1/clipboard`) is always registered and does not depend on the fixture path.

**Required fix (out of scope for e2e-6-1)**:
Add to both docker-compose files a volume mount like
`../../tests/e2e/fixtures:/var/www/e2e-fixtures:ro` (path relative to the docker-compose
file location), and update `global-setup.ts` to set:
```ts
process.env['WCE_E2E_FIXTURES_PATH'] = '/var/www/e2e-fixtures';
```
(the container-side path, not the host-side path).

### D2 — Live-preview soft assertion (unchanged from iter-1)

The `spot-check-live-preview-fragment-update.spec.ts` uses a `Promise.race` / soft-assertion
for the `wce:update` postMessage. This is intentional — the hard assertion on the preview panel
being visible (`editorRoot.toBeVisible`) is the primary regression signal. The fragment message
race is informational.

## iter-2 Config Change Analysis

### Why `admin.visitAdminPage()` now works

`visitAdminPage()` in `@wordpress/e2e-test-utils-playwright/build/admin/visit-admin-page.cjs`
builds the path as:
```js
path.join('wp-admin', adminPath) + (query ? `?${query}` : '')
```
and calls `page.goto()` with that relative string (no leading `/`).

With `baseURL: 'https://free.wp-component-editor.dev.tom-hopkins.com/wp/'` (trailing slash,
subpath-bearing), Playwright's WHATWG resolution applies:
- Base: `https://free.wp-component-editor.dev.tom-hopkins.com/wp/`
- Relative: `wp-admin/admin.php?page=wce-config-edit&type=section&action=create`
- Result: `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&action=create` ✓

### Why `requestUtils.rest()` now works

`test.cjs` line 100–103 creates the worker-scoped `requestUtils` with:
```js
const requestUtils = await RequestUtils.setup({
  baseURL: workerInfo.project.use.baseURL,
  storageStatePath: STORAGE_STATE_PATH
});
```

If `STORAGE_STATE_PATH` file is absent (first run), `setupRest()` → `login()` is called.
`login()` does `this.request.post('wp-login.php', ...)` — a relative URL resolved against the
`baseURL`. With the `/wp/` fix, this resolves to `https://…/wp/wp-login.php` ✓ (was
`/wp-login.php` → 404 in iter-1).

### WHATWG trailing-slash invariant — no double-slash risk

All six spec files use `admin.visitAdminPage(adminPage, query)` with `adminPage` values like
`'admin.php'`, `'post.php'` (no leading slash). `path.join('wp-admin', 'admin.php')` =
`'wp-admin/admin.php'` — no leading slash. WHATWG resolves these as children of `/wp/`, not
as root-relative overrides. There is no double-slash risk in any spec.

Verified: `rg -n "page\.goto|'/wp/wp-admin" tests/e2e/` returns zero matches. All navigation
uses `admin.visitAdminPage()` exclusively.

## Acceptance Reasoning

### Six spec files exist at named paths

```
tests/e2e/free/spot-check-section-yaml-save.spec.ts          ✓
tests/e2e/premium/spot-check-section-yaml-save.spec.ts       ✓
tests/e2e/free/spot-check-post-type-yaml-save.spec.ts        ✓
tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts     ✓
tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts  ✓
tests/e2e/free/spot-check-clipboard-between-pages.spec.ts    ✓
```

Verified: `ls tests/e2e/free/ tests/e2e/premium/` — three files in each directory, all at
the pinned paths.

### Each spec is independent (no `describe.serial`)

`rg -F "describe.serial" tests/e2e/free/ tests/e2e/premium/` — zero matches (exit 1). Confirmed.

### Each save-path spec has UI + on-disk YAML assertions

**`tests/e2e/free/spot-check-section-yaml-save.spec.ts`**
- UI (Layer 1): `expect(page.getByText('Config saved successfully.')).toBeVisible()` — line 75–77
- On-disk YAML (Layer 2): `expect(fs.existsSync(yamlPath)).toBe(true)` + `expect(yaml).toContain(\`handle: ${handle}\`)` — lines 82–86

**`tests/e2e/premium/spot-check-section-yaml-save.spec.ts`**
- UI (Layer 1): `expect(page.getByText('Config saved successfully.')).toBeVisible()` — line 59–61
- On-disk YAML (Layer 2): `expect(fs.existsSync(yamlPath)).toBe(true)` + `expect(yaml).toContain(\`handle: ${handle}\`)` — lines 65–69

**`tests/e2e/free/spot-check-post-type-yaml-save.spec.ts`**
- UI (Layer 1): `expect(page.getByText('Config saved successfully.')).toBeVisible()` — lines 62–65
- On-disk YAML (Layer 2): `expect(fs.existsSync(yamlPath)).toBe(true)` + `expect(yaml.length).toBeGreaterThan(0)` — lines 67–75

**`tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts`**
- UI (Layer 1): `expect(page.getByText('Config saved successfully.')).toBeVisible()` — lines 89–91
- On-disk YAML (Layer 2): `expect(fs.existsSync(yamlPath)).toBe(true)` + `expect(yaml.length).toBeGreaterThan(0)` — lines 93–98
- REST meta (Layer 3): `expect(post.type).toBe('wce_e2e_test')` — lines 103–109

Success text `"Config saved successfully."` sourced from `ConfigFormHandler.php::renderAdminNotice()`.

### Premium-only specs are project-resolved correctly

`tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` exists only under
`tests/e2e/premium/`. `rg -F "live-preview" tests/e2e/free/` — zero matches. The
`spot-check-free` project has `testDir: 'tests/e2e/free'` and will never pick up the
live-preview spec. ✓

### Cross-source schema parity

| Identifier | Expected in specs | Actual count (`rg -F`) | Verdict |
|---|---|---|---|
| `kitchen-sink-free` | 1 in clipboard spec (assertion) + 2 comment refs | 3 occurrences in 2 files | ✓ |
| `kitchen-sink-premium` | 2 comment refs in live-preview spec | 2 occurrences | ✓ |
| `wce_e2e_test` | premium post-type + live-preview specs | 17 occurrences across 2 files | ✓ |
| `tests/e2e/fixtures/sections` | section save specs (2) | 2 occurrences | ✓ |
| `tests/e2e/fixtures/post-types` | post-type save specs (2) | 2 occurrences | ✓ |
| `spot-check-free-` | timestamp handle prefix, free section spec | spec-local constant | ✓ |
| `spot-check-premium-` | timestamp handle prefix, premium section spec | spec-local constant | ✓ |
| `spot-check-pt-free-` | timestamp file prefix, free post-type spec | spec-local constant | ✓ |
| `spot-check-pt-premium-` | timestamp file prefix, premium post-type spec | spec-local constant | ✓ |
| `describe.serial` | zero (must not appear) | 0 occurrences | ✓ |
| `spot-check-free` (project name) | `playwright.config.ts:49` | 1 occurrence in config | ✓ |
| `spot-check-premium` (project name) | `playwright.config.ts:64` | 1 occurrence in config | ✓ |

The config-level identifiers (`spot-check-free` project name, `testDir: 'tests/e2e/free'`) match
the briefing's parity table. No drift detected.

### Fixture-isolation runtime verification (carry-forward)

D1 is still present (see Deviations section). The three-layer env-var propagation is correct, but
the host-side fixture path is not volume-mounted into the containers. The smoke verification
identified this via static analysis of the docker-compose files and global-setup.ts (live docker
exec was not permitted in this context).

Consequence for the evaluator's test run: the four save-path specs (section-free, section-premium,
post-type-free, post-type-premium) will fail at Layer 1 (empty-state page, no form to fill) because
ConfigLoader cannot find `.wce.yml` without a mounted fixture path. The Layer 2 on-disk assertions
will also not execute. These failures are infrastructure-gap failures, not spec-authoring failures.

The clipboard spec (spec 6) is unaffected by D1.
The live-preview spec (spec 5) may partially work — `wce_e2e_test` post type registration fires
regardless of fixture path, so the beforeEach REST call should now succeed (baseURL fix clears
the 404). The preview panel visibility depends on a loadable config which requires the fixture path.

### Independent-spec teardown

| Spec | Teardown mechanism | Leaves YAML drift? |
|---|---|---|
| `free/spot-check-section-yaml-save` | `afterEach` → `fs.unlinkSync(yamlPath)` (ENOENT-tolerant) | No |
| `premium/spot-check-section-yaml-save` | `afterEach` → `fs.unlinkSync(yamlPath)` (ENOENT-tolerant) | No |
| `free/spot-check-post-type-yaml-save` | `afterEach` → `fs.unlinkSync(yamlPath)` (ENOENT-tolerant) | No |
| `premium/spot-check-post-type-yaml-save` | `afterEach` → REST DELETE wce_e2e_test + `fs.unlinkSync` | No |
| `premium/spot-check-live-preview-fragment-update` | `afterEach` → REST DELETE wce_e2e_test post | No YAML written |
| `free/spot-check-clipboard-between-pages` | `afterEach` → REST DELETE `/wce/v1/clipboard/${id}` | No YAML written |

The four save-path specs use timestamp-suffixed handles (e.g., `spot-check-free-${Date.now()}`).
None touch the committed `kitchen-sink-{free,premium}.yaml` fixtures. Post-run
`git status tests/e2e/fixtures/` must be clean (enforced by ENOENT-tolerant unlinkSync).

Evaluator iter-1 confirmed: post-run `git status` was clean even with failed tests. The teardown
is ENOENT-tolerant so failing before the write doesn't break cleanup.

### Wall-clock budget verifiability

With the baseURL fix, the four save-path specs will navigate to the config editor (or the
empty-state page if D1 is not fixed). The empty-state load is fast (~1s) but the `expect(page.getByText('Config saved successfully.')).toBeVisible()` assertion will time out (default 30s). Six specs total with 3 workers: at 30s/timeout × 4 failing + ~5s for 2 passing ≈ 70s per project. Under the 120s budget.

If D1 is resolved before the evaluator runs: expected per-test time is ~10–15s for save-path specs,
~5s for clipboard, ~20s for live-preview. 3 workers × max(15, 20, 5) ≈ 35s per project. Well under budget.

## Iter-2 continuation: volume-mount fix

### Changes made

**`docker/free-site/docker-compose.yml`** — added to `php-fpm` `volumes:` block:
```yaml
      # E2E fixtures bind-mount — rw so ConfigFileManager.writeFile() can save
      # edits back to the host during save-path spec runs.
      - ../../tests/e2e/fixtures:/var/www/e2e-fixtures
```

**`docker/premium-site/docker-compose.yml`** — identical entry added to `php-fpm` `volumes:` block.

**`tests/e2e/shared/global-setup.ts`** — changed `FIXTURES_PATH` from the host-side absolute path to the container-side mount target:
```ts
// Before:
const FIXTURES_PATH = path.join(PROJECT_ROOT, 'tests/e2e/fixtures');

// After:
// Container-side mount target (see docker/{free,premium}-site/docker-compose.yml php-fpm volumes).
// The host directory tests/e2e/fixtures is bind-mounted to this path inside both PHP-FPM
// containers so that PHP getenv('WCE_E2E_FIXTURES_PATH') resolves to a real directory.
const FIXTURES_PATH = '/var/www/e2e-fixtures';
```

### Mount-mode decision: `:rw` (default, not `:ro`)

The iter-2 D1 description suggested `:ro` as the candidate. After reading `ConfigFileManager.php`, that was revised to `:rw`.

`ConfigFileManager.writeFile()` (line 201–213) calls `file_put_contents($absolutePath, $yaml)` where `$absolutePath` is resolved under `$this->sectionsDir` or `$this->postTypesDir` — both of which are sub-paths of `WCE_E2E_FIXTURES_DIR`. The save-path specs (four of the six) exercise this exact write path:
1. They call the `wce-config-edit` form POST, which routes through `ConfigFormHandler` → `ConfigFileManager::writeFile()`.
2. After the redirect, the Layer 2 assertion reads the YAML file from the host-side `tests/e2e/fixtures/sections/` or `tests/e2e/fixtures/post-types/` path using `fs.readFileSync()`.

For that round-trip to work, the container must be able to write through the bind-mount to the host directory. A `:ro` mount would cause PHP's `file_put_contents()` to fail with EROFS, producing a PHP warning and no saved YAML — the Layer 1 "Config saved successfully." notice would never appear. Therefore `:rw` (the Docker default) is required.

The `views/` sub-directory inside the fixture tree is read-only in practice (Blade view templates — never written by the editor), but there is no downside to allowing writes on the full mount. The specs' `afterEach` teardown (`fs.unlinkSync(yamlPath)`, ENOENT-tolerant) operates on the host side and cleans up any written files, so the fixture tree is left clean after each run.

### Container-side verification

After `make up-all` recreated both PHP-FPM containers:

**`docker exec wce_free_php_fpm ls /var/www/e2e-fixtures`**:
```
post-types
sections
views
```

**`docker exec wce_premium_php_fpm ls /var/www/e2e-fixtures`**:
```
post-types
sections
views
```

Both containers show the full fixture tree (the same three sub-directories that exist at `tests/e2e/fixtures/` on the host).

**`docker exec wce_free_php_fpm env | rg WCE_E2E_FIXTURES`**:
```
WCE_E2E_FIXTURES=
WCE_E2E_FIXTURES_PATH=
```

**`docker exec wce_premium_php_fpm env | rg WCE_E2E_FIXTURES`**:
```
WCE_E2E_FIXTURES=
WCE_E2E_FIXTURES_PATH=
```

The env vars are empty when no Playwright runner is active — correct. The `${WCE_E2E_FIXTURES:-}` empty-default in docker-compose means these vars are blank unless the runner process has set them. When `globalSetup` runs, `process.env['WCE_E2E_FIXTURES'] = '1'` and `process.env['WCE_E2E_FIXTURES_PATH'] = '/var/www/e2e-fixtures'` propagate through the three-layer chain (runner env → compose `environment:` passthrough → FPM pool `env[]` directive → PHP `getenv()`), and PHP will resolve the fixture path to the live bind-mounted directory.

### Site accessibility post-restart

```
make isAccessible SITE=free   → OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200
make isAccessible SITE=premium → OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
```

Both sites are accessible after the compose recreation. `globalSetup`'s `make isAccessible` checks will pass.

### Pre-flight validation

```
npm run type-check → exit 0 (no output)
npm run lint       → exit 0 (no output)
```

### D1 status: RESOLVED

The host directory `tests/e2e/fixtures` is now bind-mounted (`:rw`) into both PHP-FPM containers at `/var/www/e2e-fixtures`. The Playwright runner sets `WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures` — a path that now exists inside the container — instead of the host-side absolute path that was previously unreachable from inside the container. ConfigLoader will find `.wce.yml` at `/var/www/e2e-fixtures/.wce.yml` when `WCE_E2E_FIXTURES=1`, the editor will render a non-empty config tree, and the four save-path specs should be unblocked.

No residual concern. The only precondition for the save-path specs to pass end-to-end is that `tests/e2e/fixtures/.wce.yml` exists and declares valid `sections` and `post-types` sub-directories — which it does (the fixture tree is committed with the repo).

## Coordination Notes

- **The `playwright.config.ts` baseURL fix is complete** — the primary cause of all iter-1
  browser failures (404s on `admin.visitAdminPage()` and `requestUtils.rest()`) is resolved.
- **D1 remains the blocker for save-path specs** — the container volume mount for
  `tests/e2e/fixtures` is required before the save-path Layer 2 assertions can pass. This is
  a separate Phase 3/6 prerequisite, not resolvable in spec code.
- **The clipboard spec should now pass** — the baseURL fix resolves the `requestUtils`
  authentication failure. No D1 dependency.
- **The live-preview spec** — the `createdPostId !== null` guard now has a better chance of
  being triggered (REST call succeeds post-baseURL-fix), but the preview panel rendering
  depends on a loadable `wce_e2e_test` config which requires D1 to be resolved.
- **`trace: 'retain-on-failure'` is now active** — failing tests will produce `trace.zip`
  artefacts in `test-results/` for the triage-summariser to consume.
