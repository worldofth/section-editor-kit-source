# Generator Result — e2e-2-1 (iteration 3): Auth setup specs + project topology + storageState wiring

## What was implemented

Two surgical fixes:

1. **Trailing slash on setup project baseURLs (playwright.config.ts)**: Added trailing slash to both `setup-free` and `setup-premium` baseURLs — `/wp` → `/wp/`. This is the root-cause fix: WHATWG URL resolution treats a base URL without a trailing slash as a file-style URL, so `new URL('wp-login.php', 'https://example.com/wp')` resolves to `https://example.com/wp-login.php` (strips `wp`, replaces it). With the trailing slash, `new URL('wp-login.php', 'https://example.com/wp/')` correctly resolves to `https://example.com/wp/wp-login.php`. Verified via Node: both setup-free and setup-premium now produce `/wp/wp-login.php`.

2. **Root-level test-results/ added to .gitignore**: Playwright's default `outputDir` is `test-results/` at the project root. The existing `.gitignore` only covered `tests/e2e/test-results/` (a different path). Added `test-results/` (root-level) to `.gitignore` between `playwright/.auth/` and `tests/e2e/test-results/` to maintain the tests-never-commit invariant.

The four primary project baseURLs (no `/wp` path) are untouched, as directed. All other structure from iterations 1–2 is unchanged.

## Files changed

- `/data/projects/wp-component-editor/playwright.config.ts` — Edited. Changed `setup-free` baseURL from `'https://free.wp-component-editor.dev.tom-hopkins.com/wp'` to `'https://free.wp-component-editor.dev.tom-hopkins.com/wp/'`. Changed `setup-premium` baseURL from `'https://wp-component-editor.dev.tom-hopkins.com/wp'` to `'https://wp-component-editor.dev.tom-hopkins.com/wp/'`.
- `/data/projects/wp-component-editor/.gitignore` — Edited. Added `test-results/` (root-level) entry between `playwright/.auth/` and `tests/e2e/test-results/`.

## Deviations

None beyond those documented in generator-result-1.md (the `storageStatePath` vs `storageState` API deviation). No new deviations this iteration.

## Lessons applied

**cross-source-schema-parity**: The `STORAGE_STATE` path constants in each setup spec continue to agree byte-for-byte with the `storageState:` fields in `playwright.config.ts` — unchanged from iteration 1. The baseURL change is isolated to the setup projects only; no cross-source drift introduced. Confirmed by re-running all four parity greps after editing.

**WHATWG URL trailing-slash invariant** (derived lesson): When a `baseURL` includes a subpath that should be treated as a directory (not a file segment), it must end with `/`. The evaluator's `node -e` probe pattern was adopted here to confirm the fix before declaring completion.

## Verification done

- **4.1 Config parse + project list** — `npx playwright test --list` → 2 tests (setup specs; primary dirs still `.gitkeep`). Config parses without error. `rg -c "name: '" playwright.config.ts` → 6. All six projects confirmed: `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`.
- **4.2 testMatch regex (setup-free)** — `npx playwright test --list --project setup-free` → 1 test matched (`setup-free.setup.ts`). Regex valid.
- **4.2 testMatch regex (setup-premium)** — `npx playwright test --list --project setup-premium` → 1 test matched (`setup-premium.setup.ts`). Regex valid.
- **4.3 storageState path parity (free)** — `playwright/.auth/free.json` appears 1× in `setup-free.setup.ts` (as `STORAGE_STATE` constant), 2× in `playwright.config.ts` (kitchen-sink-free, spot-check-free). Byte-for-byte agreement confirmed.
- **4.3 storageState path parity (premium)** — `playwright/.auth/premium.json` appears 1× in `setup-premium.setup.ts`, 2× in `playwright.config.ts`. Byte-for-byte agreement confirmed.
- **4.4 setup-free project name** — appears 4× in `playwright.config.ts`: `name: 'setup-free'`, `testMatch: /setup-free\.setup\.ts$/`, `dependencies: ['setup-free']` (kitchen-sink-free), `dependencies: ['setup-free']` (spot-check-free). Exceeds minimum of 3.
- **4.4 setup-premium project name** — same structure, 4 matches. Exceeds minimum of 3.
- **WHATWG URL resolution** — `node -e "console.log(new URL('wp-login.php', 'https://free.wp-component-editor.dev.tom-hopkins.com/wp/').toString())"` → `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php`. Same for premium. Both correctly resolve to `/wp/wp-login.php`.
