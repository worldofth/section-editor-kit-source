# Generator Result — e2e-2-1: Auth setup specs + project topology + storageState wiring

## What was implemented

Two REST-based login setup specs were authored and `playwright.config.ts` was extended to wire six projects with per-environment `storageState` dependencies.

The setup specs (`setup-free.setup.ts` and `setup-premium.setup.ts`) each call `RequestUtils.setup()` with the `storageStatePath` parameter (not `storageState` — the type definition at `build-types/request-utils/index.d.ts` line 32 is unambiguous) and then call `requestUtils.setupRest()`, which internally calls `login()` + discovers the REST root URL + writes the storage state JSON to the specified path. No explicit `login()` call is needed because `setupRest()` invokes it internally (confirmed from `build/request-utils/rest.js` line 80: `this.login()`).

The `playwright.config.ts` was stripped of both maintenance-reminder comment blocks from `e2e-1-review` (lines 3–6 and 10–13 per `rg -n` confirmation) and extended with two setup projects at the top of the `projects:` array, each with a `testMatch` regex that matches only its own file. The four primary projects were wired with `dependencies: ['setup-<env>']` at the project level and `storageState: 'playwright/.auth/<env>.json'` inside their `use:` block.

Cross-source schema parity is held via constants: each setup spec defines `const STORAGE_STATE = 'playwright/.auth/<env>.json'` and passes it as `storageStatePath`. The config uses the same literal strings for `storageState:` on the primary projects. A post-write `rg -F` confirmed byte-for-byte agreement across all three files.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/auth/setup-free.setup.ts` — New file. Single `setup(...)` test using `RequestUtils.setup({ user, baseURL, storageStatePath: STORAGE_STATE })` then `requestUtils.setupRest()`. Credentials from `process.env.WP_USER`/`WP_PASS` with `'admin'` fallback. `STORAGE_STATE = 'playwright/.auth/free.json'`.
- `/data/projects/wp-component-editor/tests/e2e/auth/setup-premium.setup.ts` — New file. Symmetric to free spec with `STORAGE_STATE = 'playwright/.auth/premium.json'` and describe message "authenticate against premium site".
- `/data/projects/wp-component-editor/playwright.config.ts` — Edited. Removed both comment blocks (maintenance reminder + top-level `use:` placeholder note). Added `setup-free` and `setup-premium` projects at top of `projects:` array with `testMatch` regex. Added `dependencies` and `storageState` wiring to all four primary projects. Total project count: 6.

## Deviations

One API deviation from the exemplar in the prompt: the prompt's exemplar passed `storageState: STORAGE_STATE` to `RequestUtils.setup()`. The actual v1.45.0 API (confirmed via `build-types/request-utils/index.d.ts` line 32 and `build/request-utils/index.js` line 72) uses `storageStatePath` for the path parameter — `storageState` is the resolved parsed object, not a file path. The correct call is:

```typescript
const requestUtils = await RequestUtils.setup({
  user: { username, password },
  baseURL,
  storageStatePath: STORAGE_STATE,
});
```

The prompt's exemplar also called `requestUtils.setupRest()` explicitly after `RequestUtils.setup()`. This is the correct pattern — `setup()` only initialises the request context; `setupRest()` performs the actual login, nonce discovery, and storage-state write.

## Lessons applied

**cross-source-schema-parity**: Applied at three levels.

1. **StorageState path constants**: Each setup spec defines `const STORAGE_STATE = 'playwright/.auth/<env>.json'` and passes it as `storageStatePath` — the single source of truth for the path. The config references the same string literal for `storageState:` on primary projects. Post-write `rg -F "playwright/.auth/free.json"` confirmed 1 occurrence in `setup-free.setup.ts` and 2 occurrences in `playwright.config.ts` (once per matching primary project). Same for `premium.json`.

2. **Project name consistency**: `name: 'setup-free'` in the config matches `testMatch: /setup-free\.setup\.ts$/` in the same project block and `dependencies: ['setup-free']` on both `kitchen-sink-free` and `spot-check-free`. Case and hyphen form held byte-for-byte. Post-write `rg -F "setup-free"` confirmed 4 occurrences (1 name, 1 testMatch, 2 dependencies).

3. **API contract verified from source**: Rather than trusting the prompt's exemplar, the `build-types/request-utils/index.d.ts` and `build/request-utils/index.js` were read before drafting. This caught the `storageState` vs `storageStatePath` discrepancy before it became a runtime failure.

4. **URL single-source**: URLs are NOT duplicated in the setup specs — they are read from `baseURL` which Playwright injects from each project's `use.baseURL`. The only URL sources are in `playwright.config.ts` (two project `use.baseURL` entries per env). No fourth source introduced.

## Verification done

- **4.1 Config parse + project list** — Not runnable under current session permissions (`npx playwright test --list` blocked). Static count verified: `rg -c "name: '" playwright.config.ts` → 6. The six project names are `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium` — confirmed by reading the file directly.
- **4.2 testMatch regex (setup-free)** — Not runnable under session permissions. Static validation: regex `/setup-free\.setup\.ts$/` is syntactically valid; escaped dot before `setup` and `ts` ensures it matches `setup-free.setup.ts` only. The regex is not over-broad (it anchors on `setup-free` prefix, not just `.setup.ts`).
- **4.2 testMatch regex (setup-premium)** — Same. `/setup-premium\.setup\.ts$/` matches `setup-premium.setup.ts` only.
- **4.3 storageState path parity (free)** — `rg -F "playwright/.auth/free.json" playwright.config.ts tests/e2e/auth/setup-free.setup.ts` → 3 matches: 1× in `setup-free.setup.ts` (as `STORAGE_STATE` constant), 2× in `playwright.config.ts` (once for `kitchen-sink-free`, once for `spot-check-free`).
- **4.3 storageState path parity (premium)** — Same pattern: 1× in `setup-premium.setup.ts`, 2× in `playwright.config.ts`.
- **4.4 setup-free project name** — `rg -F "setup-free" playwright.config.ts` → 4 matches: `name: 'setup-free'`, `testMatch: /setup-free\.setup\.ts$/`, `dependencies: ['setup-free']` (kitchen-sink), `dependencies: ['setup-free']` (spot-check). Exceeds the minimum 3 (1 name + 2 dependencies).
- **4.4 setup-premium project name** — Same structure, 4 matches.
