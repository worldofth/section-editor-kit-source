# Generator Result — e2e-3-3 (iteration 2): globalSetup / globalTeardown lifecycle wiring

## What was implemented (iteration 2 delta)

This iteration applies the three carry-forward fixes from evaluator-result-1.md — one Critical (S7), one Medium (Q2), and one Low (Q4). No new files were created; the changes are targeted edits to three existing files.

**S7 Critical fix — `tests/e2e/mu-plugin/wce-e2e-fixtures.php`:** The `dirname(__FILE__)` path-only line (old line 13) was replaced with an env-var-primary / dirname-fallback pattern:

```php
$wce_env_path = getenv('WCE_E2E_FIXTURES_PATH');
define('WCE_E2E_FIXTURES_DIR', $wce_env_path !== false && $wce_env_path !== '' ? $wce_env_path : dirname(__FILE__) . '/../fixtures');
```

This completes the env-var bridge that `global-setup.ts` already wired: when the PHP process receives `WCE_E2E_FIXTURES_PATH` (set by the Playwright runner, forwarded by the PHP-FPM pool conf), `WCE_E2E_FIXTURES_DIR` resolves to the correct absolute fixtures path at the mounted location. The `dirname` fallback still works at the source location, so the file is correct in both contexts. The `!== ''` guard defends against the env var being set to an empty string, which `getenv()` returns as `''` (not `false`), meaning the truthiness check alone would still pick an empty path over the fallback.

**Q2 Medium fix — `tests/e2e/shared/global-setup.ts`:** The `fs.copyFileSync` call and the subsequent `process.env` assignments were wrapped in a `try/catch` block. The `catch` arm calls `fs.unlinkSync(MU_PLUGIN_TARGET)` (swallowing any secondary error from the unlink) and then re-throws the original error. This ensures that if `copyFileSync` succeeds but anything after it throws, the mu-plugin is removed before globalSetup propagates the error. Since Playwright does not trigger `globalTeardown` when `globalSetup` throws, this rollback is the only path to cleanup in the error case. In practice the post-copy env-var assignments cannot throw, so the edge case is theoretical, but the structural guarantee is now in place for future additions.

**Q4 Low fix — `vite.config.ts`:** Added `'tests/e2e/**'` to the `test.exclude` array (single-line change). Previously safe because the `include` pattern (`**/*.{test,spec}.{ts,tsx}`) did not match the Playwright setup files. The explicit exclude provides belt-and-suspenders protection for any future `*.test.ts` or `*.spec.ts` file added under `tests/e2e/`.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Replaced single-line `dirname(__FILE__)` define with two-line env-var-primary / dirname-fallback pattern. This is an e2e-3-1 artefact modified as part of e2e-3-3 (carry-forward from e2e-3-1's evaluator, endorsed by e2e-3-3's evaluator-result-1 S7 scope note).
- `/data/projects/wp-component-editor/tests/e2e/shared/global-setup.ts` — Wrapped `copyFileSync` + env-var assignments in a `try/catch` with rollback-unlink and re-throw.
- `/data/projects/wp-component-editor/vite.config.ts` — Added `'tests/e2e/**'` to Vitest `test.exclude` array.

Files from iteration 1 that are unchanged: `tests/e2e/shared/global-teardown.ts`, `playwright.config.ts`. See `generator-result-1.md` lines 14–19 for their descriptions.

## Deviations

None from the carry-forward instructions. The three fixes were applied exactly as specified in evaluator-result-1.md (S7 remediation option 1, Q2 recommended code shape, Q4 single-line-change suggestion).

## Lessons applied

**`fixture-isolation-for-round-trip-tests`** (prescribed, weight 4): Unchanged carry-forward — see `generator-result-1.md` lines 29–31. The S7 fix makes the invariant structurally complete: the env-var bridge is now consumed at both ends (set by `global-setup.ts`, read by `wce-e2e-fixtures.php`), so the PHP `WCE_E2E_FIXTURES_DIR` constant resolves to the correct absolute path when the pool conf forwards `WCE_E2E_FIXTURES_PATH`.

**`cross-source-schema-parity`** (applied, not prescribed): Carry-forward — see `generator-result-1.md` lines 32–33.

## Acceptance Reasoning

**A4 (mu-plugin loads inert without env var):** Unchanged carry-forward — see `generator-result-1.md` lines 34–37. The S7 fix does not affect inertness: the `getenv('WCE_E2E_FIXTURES') !== '1'` gate on line 9 fires before `WCE_E2E_FIXTURES_PATH` is ever read, so the path-resolution change is unreachable when the gate is closed.

**"No test artefact in commit diff" invariant:** Unchanged carry-forward — see `generator-result-1.md` lines 37–38. Confirmed again in iteration 2 lifecycle smoke (see Validations below).

## Coordination notes

**Updated path-resolution scheme (post S7 fix):** `tests/e2e/mu-plugin/wce-e2e-fixtures.php` now uses `getenv('WCE_E2E_FIXTURES_PATH')` as primary, with `dirname(__FILE__) . '/../fixtures'` as fallback. `global-setup.ts` sets `process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH` (absolute path to `tests/e2e/fixtures/`). The bridge is now complete at the code level.

**Container-side propagation gap (unchanged, not a code defect):** PHP-FPM pool conf must forward `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` before the gate activation and the path bridge function end-to-end in the PHP process. This prerequisite is documented in `global-setup.ts` lines 22–33 and in `generator-result-1.md` lines 51–58. It is not in scope for this task (docker file modification is explicitly forbidden). Track for e2e-3-review.

## Validations

| Step | Command | Result |
|---|---|---|
| type-check | `npm run type-check` | EXIT 0 — no errors |
| lint | `npm run lint` | EXIT 0 — no errors |
| vitest discovery | `npm run test --` | EXIT 0 — 110 files, 1761 tests all passed; `tests/e2e/shared/*.ts` not picked up |
| build | `npm run build` | EXIT 0 — premium build complete, 37 chunks |
| lifecycle smoke | `WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free --reporter=list` | 1 passed (842ms) |
| git status (post-teardown) | `git status site/web/app/mu-plugins/` | `On branch main\nnothing to commit, working tree clean` |
| ls mu-plugins (post-teardown) | `ls site/web/app/mu-plugins/` | `bedrock-disallow-indexing/` and `bedrock-autoloader.php` only — no `wce-e2e-fixtures.php` |
| git diff themes (post-teardown) | `git diff site/web/app/themes/` | Empty |
