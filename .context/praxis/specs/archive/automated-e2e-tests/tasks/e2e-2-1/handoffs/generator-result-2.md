# Generator Result — e2e-2-1 (iteration 2): Auth setup specs + project topology + storageState wiring

## What was implemented

Single surgical fix: the `baseURL` in the two setup projects (`setup-free` and `setup-premium`) in `playwright.config.ts` was updated to include the `/wp` subpath. This corrects the root cause identified by the evaluator: `RequestUtils` hardcodes `wp-login.php` relative to `baseURL`, so the login POST was targeting `/wp-login.php` (404) instead of `/wp/wp-login.php` (200) on the Bedrock WordPress installations.

The four primary projects (`kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`) retain the root `baseURL` — they navigate to user-facing pages, not the wp-admin login form.

All other structure from iteration 1 is unchanged: setup specs, storageState wiring, dependencies arrays, testMatch regexes, comment removals, project count (6).

## Files changed

- `/data/projects/wp-component-editor/playwright.config.ts` — Edited. Changed `setup-free` `baseURL` from `https://free.wp-component-editor.dev.tom-hopkins.com` to `https://free.wp-component-editor.dev.tom-hopkins.com/wp`. Changed `setup-premium` `baseURL` from `https://wp-component-editor.dev.tom-hopkins.com` to `https://wp-component-editor.dev.tom-hopkins.com/wp`. No other files touched.

## Deviations

The iteration 1 deviations (re: `storageStatePath` vs `storageState` API parameter) are unchanged and still documented in generator-result-1.md. No new deviations this iteration.

## Lessons applied

**cross-source-schema-parity**: The setup project `baseURL` values for `setup-free` and `setup-premium` now reflect the actual `wp-login.php` root from `commands.json` (`wordpress.free.login-url` and `wordpress.premium.login-url` both end in `/wp/wp-login.php`, confirming `/wp` is the correct subpath). The primary project URLs remain at the site root — different base paths for different purposes, kept in the one authoritative source (`playwright.config.ts`).

The `STORAGE_STATE` constants and path parity across all three files (setup specs + config) are unchanged from iteration 1 — no drift introduced.

## Verification done

- **4.1 Config parse + project list** — `npx playwright test --list` → 2 tests (the two setup specs; primary project dirs are empty with `.gitkeep`). Config parses without error. `rg -c "name: '" playwright.config.ts` → 6. Six projects confirmed: `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`.
- **4.2 testMatch regex (setup-free)** — `npx playwright test --list --project setup-free` → 1 test matched (`setup-free.setup.ts`). Regex valid.
- **4.2 testMatch regex (setup-premium)** — `npx playwright test --list --project setup-premium` → 1 test matched (`setup-premium.setup.ts`). Regex valid.
- **4.3 storageState path parity (free)** — `rg -F "playwright/.auth/free.json"` → 1× in `setup-free.setup.ts` (as `STORAGE_STATE` constant), 2× in `playwright.config.ts` (kitchen-sink-free, spot-check-free). Byte-for-byte agreement confirmed.
- **4.3 storageState path parity (premium)** — Same structure: 1× in `setup-premium.setup.ts`, 2× in `playwright.config.ts`. Byte-for-byte agreement confirmed.
- **4.4 setup-free project name** — `rg -F "setup-free" playwright.config.ts` → 4 matches: `name: 'setup-free'`, `testMatch: /setup-free\.setup\.ts$/`, `dependencies: ['setup-free']` (kitchen-sink), `dependencies: ['setup-free']` (spot-check). Exceeds minimum of 3.
- **4.4 setup-premium project name** — Same structure, 4 matches.
