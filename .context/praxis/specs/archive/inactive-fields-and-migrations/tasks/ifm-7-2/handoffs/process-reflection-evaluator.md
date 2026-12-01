# Process Reflection — Evaluator (ifm-7-2, Iterations 1–2)

## Tool-Call Friction

**rg pipe character escaping.** The `rg` commands using `pattern: 'foo|bar'` as a regex alternation returned no results when I used the Grep tool with a `|` in the pattern across two separate function names. Switching to a `python3 -c` one-liner with string contains was required to locate `setValueAtPath` and `removeValueAtPath` in the file. The issue is that rg (used via the Grep tool) requires the `|` to be unescaped in the regex but the Bash rg call also had quoting ambiguities. The project CLAUDE.md warns about this: "rg uses `-g '*.ext'` for glob filtering" but doesn't address alternation escaping. For future alternations, using `-F` (fixed string) doesn't work for OR, but using two separate rg calls or a Python fallback is cleaner.

**Large test output.** The Vitest run produced 373KB of output, which the Bash tool persisted to a file. Reading it required multiple `Read` calls at different offsets to find the summary line and the specific failure. The evaluator prompt's "Large Output Handling — Read the persisted file rather than re-running" guidance was followed, but it took 5 Read calls at offset 300, 400, 500, 680, 840, 950, and finally the tail command to find the summary. A tighter approach: run `npm run test -- 2>&1 | tail -20` first to get the summary, then re-read the full file if there are failures.

**phpunit binary discovery.** The prompt specified `docker exec wce_premium_php_cli bash -c "cd ... && vendor/bin/phpunit ..."` but the premium plugin directory has no `vendor/` (it uses the free plugin's vendor). Required an extra discovery step to find the correct phpunit path (`/var/www/html/web/app/plugins/wp-component-editor/vendor/bin/phpunit`) and run it from the free plugin's directory with `WP_TESTS_LOAD_WPCE_PRO=1`.

**Fatal PHP error diagnosis.** The 500 error from Playwright (Test 1) required three steps: (1) reading the AdminPages.php diff to spot `wp_get_theme()->get_stylesheet_uri()`, (2) running `wp eval` in the container to confirm the method doesn't exist, (3) verifying the correct WordPress function name. The container `wp eval` approach worked well — one `docker exec` call confirmed the root cause definitively. The diagnostic was not circular.

**Lint exit code subtlety.** ESLint exits with code 0 even when there are errors (only exits non-zero on fatal configuration errors in some versions). The `EXIT:0` after the lint run initially suggested a pass, but reading the verbatim output revealed the error. The evaluator should always read lint output regardless of exit code.

## What Worked Well

- The build leak audit was a clean one-liner (rg exit code 1 = no matches = clean).
- PHP syntax check (`php -l`) in container immediately confirmed no parse errors in AdminPages.php before the runtime test revealed the method error.
- The `--testdox` PHPUnit run for new test discovery worked perfectly once the correct phpunit path was found.
- Bundle freshness check was straightforward — timestamps are unambiguous.

---

## Iteration 3 Addendum

**Variable naming discrepancy resolved cleanly.** The evaluator-result-2 advisory snippet used `$values` as the Blade template variable name. The generator correctly identified this as wrong by reading `PreviewController.php` directly (line 252: `view($templatePath, ['data' => $values])->render()`). Using `$data` is confirmed correct by both the source code and the existing `kitchen-sink.blade.php` precedent. Test 7 passes immediately on the first Playwright dispatch with zero residual issues.

**Test 8 unblocked as predicted.** Serial-mode Test 8 (previously skipped due to Test 7 failure) ran and passed in both project variants once Test 7 was fixed. The prediction in iter-2 ("Test 8's Layer 2 assertion would pass — any bad templatePath returns wce-preview-error") was correct. No changes to Test 8 were needed.

**All 17 tests in a single Playwright dispatch.** No retries or restarts required. Wall-clock 25892 ms / 300 000 ms budget (8.6% used).

**One new file, zero regressions.** The entire iter-3 change was a single Blade file creation. All 6 mechanical checks passed on first run. This is the cleanest iteration in the sequence.

**PHPUnit testdox path unchanged.** The correct path from iter-2 (free plugin vendor, `WP_TESTS_LOAD_WPCE_PRO=1`) reused without friction. The PHPUnit prompt advisory remains misleading for agents starting fresh on any iteration.

---

## Iteration 2 Addendum

**Test 7 root cause investigation.** The fragment endpoint returning `wce-preview-error` for the happy path was diagnosed in 3 steps: (1) direct curl against the endpoint with test credentials confirmed the error response, (2) `docker exec find` confirmed `mass-migration-test.blade.php` does not exist, (3) host filesystem listing confirmed the same. Total tool calls for diagnosis: 3. Clean.

**PHPUnit testdox path reuse.** The same path discovery issue from iteration 1 (no `vendor/` in the pro plugin directory) would have triggered again. Having already resolved it in iteration 1, the correct command was reused without friction. The evaluator prompt's suggested command remains incorrect and will cause the same friction for any evaluator agent starting fresh on iteration 3+.

**Serial test mode and Test 8.** Test 7 failing in serial mode silently skipped Test 8. The skip reason ("did not run" = "blocked by Test 7 failure in serial mode, not a test defect") must be explicit in the handoff so the generator understands Test 8 is not broken — it just hasn't run yet.

**No spurious restarts.** Single Playwright dispatch. No stale browser session issues. The direct `npx playwright test` approach (not `agent-browser`) is correct for this evaluator pattern.
