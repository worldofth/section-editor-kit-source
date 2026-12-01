# Generator Result — e2e-2-1 (iteration 4): Auth setup specs + project topology + storageState wiring

## What was implemented

One targeted fix in iteration 4, applied to both setup spec files:

**`process.env.WP_BASE_URL` set before imports** in both `setup-free.setup.ts` and `setup-premium.setup.ts`. The `@wordpress/e2e-test-utils-playwright` package reads `WP_BASE_URL` as a module-level constant from `process.env` at `require()` time (in `build/config.js`). The `setupRest()` function calls `getAPIRootURL(this.request)` which does `request.head(config_1.WP_BASE_URL)` — an absolute URL that bypasses the Playwright request context's `baseURL` entirely. Without setting `WP_BASE_URL`, every call to `setupRest()` attempted `HEAD http://localhost:8889/` (the package's default), resulting in ECONNREFUSED.

The fix uses OPTION A (as directed): set `process.env.WP_BASE_URL` as the FIRST statement in each setup spec, before any imports. In CJS-compiled TypeScript (how Playwright runs tests), `import` statements compile to `require()` calls that execute in source order — placing the env var assignment before the imports guarantees the package's module-level constant reads the correct value when the module is first loaded.

- `setup-free.setup.ts`: `process.env.WP_BASE_URL = 'https://free.wp-component-editor.dev.tom-hopkins.com'`
- `setup-premium.setup.ts`: `process.env.WP_BASE_URL = 'https://wp-component-editor.dev.tom-hopkins.com'`

Both values are the site root (no `/wp/` path, no trailing slash) — this is correct for REST discovery, which sends a HEAD to the WordPress homepage to find the `Link: <.../wp-json/>; rel="https://api.w.org/"` header. The setup project `baseURL` values in `playwright.config.ts` retain the `/wp/` trailing slash needed for `login()`'s relative-path resolution.

All other structure from iterations 1–3 is unchanged. Cross-source schema parity (storage state paths, project names, dependency wiring) confirmed intact.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/auth/setup-free.setup.ts` — Edited. Added `process.env.WP_BASE_URL = 'https://free.wp-component-editor.dev.tom-hopkins.com';` as the first five-line block (including comment) before imports.
- `/data/projects/wp-component-editor/tests/e2e/auth/setup-premium.setup.ts` — Edited. Same pattern, with `'https://wp-component-editor.dev.tom-hopkins.com'`.

No changes to `playwright.config.ts`, `.gitignore`, or any other file.

## Deviations

The module-level env var interception pattern (setting `process.env.WP_BASE_URL` before imports) is a deviation from the clean API-only approach, but it is the documented OPTION A directed by the task instructions. Root cause is that `@wordpress/e2e-test-utils-playwright@1.45.0`'s `setupRest()` uses a module-level constant for the discovery URL rather than the instance's `this.baseURL`. This was confirmed by reading `build/config.js` (line 4: `const { WP_BASE_URL = 'http://localhost:8889', } = process.env;`) and `build/request-utils/rest.js` (line 61: `const response = await request.head(config_1.WP_BASE_URL)`).

Additional finding: `WP_PASSWORD` defaults to `'password'` (not `'admin'`) in `config.js`. Our setup specs bypass the package's `WP_ADMIN_USER` defaults by explicitly passing `user: { username, password }` — this is correct. The `WP_USER`/`WP_PASS` env var pattern with `'admin'`/`'admin'` fallbacks matches `commands.json` credentials.

## Lessons applied

**cross-source-schema-parity**: The `STORAGE_STATE` constant in each setup spec continues to agree byte-for-byte with the `storageState:` fields in `playwright.config.ts` — unchanged from iteration 1. The `WP_BASE_URL` values set in the setup specs are cross-referenced against the primary project `baseURL` values in `playwright.config.ts` (which are authoritative): both match exactly (`free.wp-component-editor.dev.tom-hopkins.com` for free, `wp-component-editor.dev.tom-hopkins.com` for premium). No new cross-source drift introduced.

**env-var-timing**: Module-level constants in Node.js packages are read at first `require()` time. When a package's behavior depends on `process.env` values that become constants, the env var must be set before the module is first loaded. In CJS (which Playwright uses), source-order matters — the `process.env` assignment before the `import` statement compiles to a `process.env` assignment before the `require()` call.

## Verification done

- **4.1 Config parse + project list** — `npx playwright test --list` → 2 tests (setup specs; primary dirs still `.gitkeep`). `rg -c "name: '" playwright.config.ts` → 6. All six projects present: `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`. No config errors.
- **4.2 testMatch regex (setup-free)** — `npx playwright test --list --project setup-free` → 1 test matched (`setup-free.setup.ts`, line 12). Regex valid.
- **4.2 testMatch regex (setup-premium)** — `npx playwright test --list --project setup-premium` → 1 test matched (`setup-premium.setup.ts`, line 12). Regex valid.
- **4.3 storageState path parity (free)** — `playwright/.auth/free.json` appears 1× in `setup-free.setup.ts` (as `STORAGE_STATE` constant), 2× in `playwright.config.ts` (kitchen-sink-free, spot-check-free). Byte-for-byte agreement confirmed.
- **4.3 storageState path parity (premium)** — `playwright/.auth/premium.json` appears 1× in `setup-premium.setup.ts`, 2× in `playwright.config.ts`. Byte-for-byte agreement confirmed.
- **4.4 setup-free project name** — appears 4× in `playwright.config.ts`: `name: 'setup-free'`, `testMatch: /setup-free\.setup\.ts$/`, `dependencies: ['setup-free']` ×2 (kitchen-sink-free, spot-check-free). Exceeds minimum of 3.
- **4.4 setup-premium project name** — same structure, 4 matches. Exceeds minimum of 3.
