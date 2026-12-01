# ifm-7.6-5 — Evaluator

You are evaluating ifm-7.6-5: robustness coverage for **mass-migration preview enumeration when `_wce_data` contains orphan section instances**. May include a production fix in PHP side if outcome B or C surfaced.

Adapts `.context/praxis/templates/evaluator/prompt.md`.

## Working directory

`cd /data/projects/wp-component-editor/ &&` prefix EVERY Bash command.

## Validations array

`[type-check, lint, test, browser, php-test, build]`. All six. Run sequentially.

## Phase 1 — Mechanical Checks

1. `npm run type-check`
2. `npm run lint`
3. `npm run test --`
4. `npm run build` (both bundles)
5. Docker preflight:
   ```bash
   make up && make isAccessible
   ```
6. `make test` — use `--testdox` to confirm the new test methods are discovered:
   ```bash
   docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --bootstrap /var/www/html/web/app/plugins/wp-component-editor-pro/tests/bootstrap.php --testdox /var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations/"
   ```

If `php-test` fails on the new test methods AND the generator's handoff says they intentionally surfaced outcome B (crash) or C (malformed enumeration), the failure is verdict-shifting only if the fix is NOT included. With the fix included and tests turning green, the verdict can proceed.

## Phase 2 — Browser (Playwright-Dispatch Variant, premium)

### Pre-dispatch checks (standard)

0. Project-name verification — `playwright.config.ts`
1. Permalink structure (premium site)
2. Container env-var propagation (if applicable)
3. Leftover mu-plugin check
4. Bundle-freshness check — if any source change, rebuild `build:premium`

### Dispatch

```bash
START=$(date +%s%3N) && \
  npx playwright test --project=spot-check-premium tests/e2e/premium/<spec> --output=test-results/spot-check-premium && \
  END=$(date +%s%3N) && \
  echo "premium wall-clock: $((END - START)) ms"
```

If the generator extended `mass-migration-admin.spec.ts` (which is in kitchen-sink-premium project), adjust project accordingly.

### Post-run cleanup

1. `git status site/web/app/mu-plugins/` — clean
2. `git diff tests/e2e/fixtures/` — additive-only
3. `ls site/web/app/mu-plugins/ | rg -E 'wce-e2e'` — clean

## Phase 3 — Qualitative Code Review

### Task-specific audits

1. **Cross-source byte-symmetry** — if the generator added a fix to `SectionDescent.php`, the fix MUST mirror the TS-side intentional-skip pattern (`if (!matchingConfig) continue;`). Audit by comparing the TS source `src/lib/migrations/migrateSections.ts:82-90` against the new PHP code. Asymmetry is a finding (`cross-source-schema-parity` and `section-callsites-must-mirror-reconciliations-recursive-descent` both apply, weights 5 and 5).

2. **No orphan enumeration as pending changes** — read the new PHPUnit test assertions; the orphan-bearing scenarios must assert orphans are NOT in the pending-changes output. A test that allows orphans in pending changes is a finding.

3. **No new orphan-reporting surface** — `rg "orphan" src/` and `rg -F "orphan" site/web/app/plugins/wp-component-editor-pro/includes/` should NOT show new user-facing reporting (logs, warnings, UI elements). The TS-side is silent-skip; PHP must match. If the generator added explicit orphan reporting (e.g., a new admin notice), that's a scope creep finding.

4. **PHPUnit test discovery** — `--testdox` output names the new methods. Empty `--list-tests` for the test class = finding.

5. **Multi-layer Playwright assertion completeness** — if the Playwright spec was added, Layer 1 (UI shows only configured pending changes; orphan absent from list) AND Layer 2 (REST response body parsed directly excludes orphan) BOTH unconditional.

6. **No path-find-then-loop walker in fixes** — if the fix touched `SectionDescent` or `RestController`, the descent shape stays driven by config discriminators. New enumeration helpers that walk "places orphans can live" = finding.

7. **Fixture-isolation discipline** — Playwright per-test seed-and-cleanup; no shared state.

### Standard audits

- `git diff` for full review
- No barrel exports
- No `console.log` in shipped code
- Import paths discipline

## Verdict rules

Standard table. No baseline-pass exception.

## Process reflection

`handoffs/process-reflection-evaluator.md`.

## Output

`handoffs/evaluator-result-{N}.md` per template.
