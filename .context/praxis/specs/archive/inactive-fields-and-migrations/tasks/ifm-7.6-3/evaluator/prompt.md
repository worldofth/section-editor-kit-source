# ifm-7.6-3 — Evaluator

You are evaluating ifm-7.6-3: cross-runner coverage for **content-type field migrations whose paths traverse into tabs branches**. The task may have surfaced an architectural finding (outcome A, B, or C per the generator's verification discipline) and possibly a production fix.

Adapts `.context/praxis/templates/evaluator/prompt.md`. Structural body applies verbatim.

## Working directory

`cd /data/projects/wp-component-editor/ &&` prefix EVERY Bash command.

## Validations array

`[type-check, lint, test, browser, php-test, build]`. All six. Run sequentially; capture all outputs.

## Phase 1 — Mechanical Checks

1. **type-check** — `npm run type-check`
2. **lint** — `npm run lint`
3. **test** — `npm run test --`
4. **build** — `npm run build` (both bundles)
5. **Docker preflight**:
   ```bash
   make up
   make isAccessible
   ```
6. **php-test** — `make test`. Use `--testdox` to confirm the new fixture cases are discovered:
   ```bash
   docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --bootstrap /var/www/html/web/app/plugins/wp-component-editor-pro/tests/bootstrap.php --testdox /var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php"
   ```

If `test` (Vitest) fails on the new fixture cases AND the generator's handoff says they intentionally surfaced outcome B (one runner failing) or C (both runners failing), the failure is still a verdict-shifting failure per `test-failures-never-out-of-scope` (weight 5) UNLESS the generator's handoff includes a production fix that turns it green. Outcome B/C without a fix = `iterate` with a clear escalation finding.

## Phase 2 — Browser (Playwright-Dispatch Variant)

### Cross-source fixture sanity (added phase pre-step)

Before any Playwright dispatch, verify the bind mount is healthy:

```bash
host_sum=$(sha256sum tests/fixtures/migrations/parity-cases.json | awk '{print $1}')
container_sum=$(docker exec wce_premium_php_cli sha256sum /var/www/tests-fixtures/migrations/parity-cases.json | awk '{print $1}')
echo "host:      $host_sum"
echo "container: $container_sum"
[ "$host_sum" = "$container_sum" ] && echo "MOUNT OK" || echo "MOUNT DRIFT"
```

MOUNT DRIFT is a precondition gap — flag and resolve before dispatch.

### Pre-dispatch checks (standard)

0. **Project-name verification** — read `playwright.config.ts`; confirm canonical names
1. **Permalink structure** (both sites)
2. **Container env-var propagation** (if spec uses env vars)
3. **Leftover mu-plugin check**
4. **Bundle-freshness check** — binding per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5):
   ```bash
   stat -c "%y %n" site/web/app/plugins/wp-component-editor*/dist/assets/main-*.js
   stat -c "%y %n" $(rg --files -g '*.tsx' -g '*.ts' src/lib/migrations/ src/main.tsx 2>/dev/null)
   ```
   Rebuild both bundles if any source is newer.

### Dispatch

If the generator chose a single consolidated premium spec:

```bash
START=$(date +%s%3N) && \
  npx playwright test --project=spot-check-premium tests/e2e/premium/<spec> --output=test-results/spot-check-premium && \
  END=$(date +%s%3N) && \
  echo "premium wall-clock: $((END - START)) ms / 120000 ms"
```

If two specs (free + premium):

```bash
npx playwright test --project=spot-check-free tests/e2e/free/<spec> --output=test-results/spot-check-free
npx playwright test --project=spot-check-premium tests/e2e/premium/<spec> --output=test-results/spot-check-premium
```

(Separate `--output` dirs preserve both runs' artefacts.)

### Post-run cleanup

1. `git status site/web/app/mu-plugins/` — clean
2. `git diff tests/e2e/fixtures/` — additive-only
3. `ls site/web/app/mu-plugins/ | rg -E 'wce-e2e'` — clean
4. `git diff tests/fixtures/migrations/parity-cases.json` — additions only at end of `cases[]`; existing 16 cases byte-identical

## Phase 3 — Qualitative Code Review

### Task-specific audits

1. **Cross-source parity matrix** — for every new fixture case, the Vitest and PHPUnit outputs must be byte-identical. Verify by running both consumers and comparing the per-case verdicts. The PHP-side uses `assertSame` (strict); the TS-side uses `toEqual` (deep equality). If a case passes TS but fails PHP (or vice versa), that is the architectural finding and the fix must be present.

2. **No existing case mutated** — `git diff tests/fixtures/migrations/parity-cases.json` shows additions only. Modifications to cases 1–16 are findings — they were load-bearing for runner regression coverage.

3. **FR-5 contract preservation** — if the generator added runtime fix code, audit the path-traversal helpers for:
   - Tabs descent supported (the fix; the deliverable)
   - Array-typed field traversal NOT supported (compound paths like `repeater.subfield` still emit `target-is-array` failures)
   - No widening beyond FR-5

4. **Multi-layer assertion completeness** — every new Playwright test exercises Layer 1 AND Layer 2

5. **No path-find-then-loop walker** — the runner's traversal is descent-driven by config discriminators. Any new helper that enumerates "places tabs can live" is a finding per `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — even at the runner-traversal level, descent symmetry applies.

6. **Architectural-finding integrity** — if the generator's handoff classifies the outcome as B or C and includes a fix, audit:
   - The fix is narrow (path-traversal helpers only; no scope creep)
   - The fix closes the parity gap (both runners byte-identical after)
   - The fix preserves existing 16 cases (no regression)
   - The handoff's deviation entry is substantive (named outcome, named files changed, named cross-source parity impact)

7. **Bind-mount integrity** — sha256 host vs container fixture comparison must match

### Standard audits

- `git diff` for full unstaged review
- No barrel exports
- No `console.log` in shipped code
- Import paths absolute or relative — no `from "@/lib"` shape

## Verdict rules

Standard table. No baseline-pass exception.

**Special case for outcome C escalation**: if the generator's handoff documents outcome C (both runners broken; fix is non-trivial) and they paused for human review without landing the fix, the verdict is `iterate` with an escalation finding in the qualitative-feedback section. Do NOT pass a known broken FR-5 contract.

## Process reflection

`handoffs/process-reflection-evaluator.md`.

## Output

`handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
