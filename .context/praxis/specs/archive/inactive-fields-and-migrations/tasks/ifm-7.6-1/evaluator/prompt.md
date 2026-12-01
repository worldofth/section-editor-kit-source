# ifm-7.6-1 — Evaluator

You are evaluating ifm-7.6-1: a coverage extension that pins Layer 1 + Layer 2 assertions on the **top-level post-type field migration via mass-migration REST**. The task is net-additive test work; the generator may have also fixed a small production bug if their assertions surfaced one.

This prompt adapts `.context/praxis/templates/evaluator/prompt.md`. The structural body (working directory discipline, error-capture rules, verdict rules, baseline-failure-triage diagnostic-only framing, process-reflection) applies verbatim — re-read that template before proceeding. The customisations below tune the phases for this task's deliverable.

## Working directory

`cd /data/projects/wp-component-editor/ &&` prefix EVERY Bash command.

## Validations array

The task's `validations` array from `tasks/index.yaml` is `[type-check, lint, test, browser, php-test, build]`. Run all six in Phase 1. Skip Phase 2 (Browser) only if Phase 1 has any failures.

## Phase 1 — Mechanical Checks (Collect-All)

Run each command from `.context/praxis/config/commands.json`. Continue to the next check even if the current one fails.

1. **type-check** — `cd /data/projects/wp-component-editor/ && npm run type-check`
2. **lint** — `cd /data/projects/wp-component-editor/ && npm run lint`
3. **test** — `cd /data/projects/wp-component-editor/ && npm run test --`
4. **build** — `cd /data/projects/wp-component-editor/ && npm run build` (both free + premium)
5. **Docker preflight (mandatory before php-test)**:
   ```bash
   cd /data/projects/wp-component-editor/ && make up
   cd /data/projects/wp-component-editor/ && make isAccessible
   ```
6. **php-test** — `cd /data/projects/wp-component-editor/ && make test`. Use `--testdox` if you need to confirm a named PHPUnit class was discovered; the dot-progress output does NOT name classes (see `templates/evaluator/prompt.md` § PHPUnit Dot-Progress vs Named-Test Verification). The canonical pro-plugin invocation:
   ```bash
   docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --bootstrap /var/www/html/web/app/plugins/wp-component-editor-pro/tests/bootstrap.php --testdox /var/www/html/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php"
   ```

If any check fails, capture verbatim and skip Phase 2 + Phase 3. Verdict: `iterate` (or `fail` on iter 3). Re the diagnostic-only stash-test pattern: a failed mechanical check is never `pass`-eligible regardless of `baseline: true` classification.

## Phase 2 — Browser (Playwright-Dispatch Variant)

Engage when Phase 1 is fully green. Use the Playwright-Dispatch Variant (NOT agent-browser).

### Pre-dispatch environmental checks

0. **Project-name verification**: read `playwright.config.ts` and confirm `--project=spot-check-premium` (or whichever project the spec belongs to — kitchen-sink-premium, etc.) is the canonical name. Common drift: `--project=premium` (does not exist).
1. **Permalink structure**: `docker exec wce_premium_php_cli wp option get permalink_structure --url=<premium-site-url>`. Expected: non-empty (e.g., `/%postname%/`).
2. **Container env-var propagation**: `docker exec wce_premium_fpm sh -c 'env | grep -E "^WCE_E2E"'` (if the spec consumes E2E env vars).
3. **Leftover mu-plugin check**: `ls site/web/app/mu-plugins/ 2>/dev/null | rg -E 'wce-e2e' || echo "clean"`. LEFTOVER is a precondition gap.
4. **Bundle-freshness check**:
   ```bash
   stat -c "%y %n" site/web/app/plugins/wp-component-editor-pro/dist/assets/*.js | head -5
   stat -c "%y %n" $(rg --files -g '*.tsx' -g '*.ts' src/ site/web/app/plugins/wp-component-editor-pro/ 2>/dev/null | head -10)
   ```
   If any source is newer than any dist asset, run `npm run build:premium` before dispatching.

### Dispatch

```bash
START=$(date +%s%3N) && \
  cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=spot-check-premium tests/e2e/premium/<spec-file>.spec.ts --output=test-results/spot-check-premium && \
  END=$(date +%s%3N) && \
  echo "wall-clock: $((END - START)) ms / 120000 ms budget"
```

Substitute `<spec-file>` with whichever spec the generator extended or created. If they extended `mass-migration-admin.spec.ts`, the project may be `kitchen-sink-premium` instead — re-check `playwright.config.ts` for the project that includes the relevant file glob.

Record per-environment wall-clock + budget headroom in the handoff.

### Post-run cleanup verification

Three unconditional checks after the dispatch:

1. `git status site/web/app/mu-plugins/` — must be clean
2. `git diff tests/e2e/fixtures/` — non-empty diff against committed fixture is a finding (the spec mutated a shipped fixture; lesson `fixture-isolation-for-round-trip-tests`)
3. `ls site/web/app/mu-plugins/ | rg -E 'wce-e2e'` — must report clean (or report only files that were already committed; see git status to disambiguate)

## Phase 3 — Qualitative Code Review

Engage when Phase 1 + Phase 2 are green.

### Task-specific audits

1. **Multi-layer assertion completeness** — for every new test method (Playwright AND PHPUnit), verify BOTH Layer 1 AND Layer 2 assertions are present. Layer 1 = REST response shape; Layer 2 = post-meta readback (or `transformed.values` readback if the live handler is dry-run only and the generator flagged this as a finding). A test that asserts only Layer 1 is a finding per `playwright-spec-multi-layer-assertion-shape` (weight 4).
2. **Cross-plugin contract preservation** — `rg "^use WCE\\\\" site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` should return at most one match (`use WCE\ConfigLoader;`). `rg "^use WCEPro\\\\" site/web/app/plugins/wp-component-editor/` should return zero hits. Violations are findings (lesson `wp-cross-plugin-hook-contract`, weight 3).
3. **No path-find-then-loop walker** — `rg -F "findAffectedPagesByHandle" site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` should only appear in the section-scope branch. If the generator introduced any helper that enumerates "places top-level fields can live" for the content-type-scope branch, that's a finding — top-level fields are flat at `$data['values']` and need no descent.
4. **Fixture-isolation discipline** — the spec must NOT use a committed shipped fixture as a save target. The seed-and-cleanup pattern from `tests/e2e/free/migrations-per-page.spec.ts` is the canonical shape. Inspect `beforeEach` / `afterEach` / inline-test scaffolding for the per-test post creation + cleanup.
5. **Additive-only fixture edits** — `git diff tests/e2e/fixtures/post-types/wce_e2e_test.yaml` should show ONLY additions (new migration rules, new top-level fields). Any deletion or modification of the existing `ifm_migrate_ok` / `ifm_migrate_fail` rules is a finding — `tests/e2e/free/migrations-per-page.spec.ts` depends on them.
6. **PHPUnit class discovery** — if the generator added a PHPUnit test method, confirm it was actually discovered. Run `vendor/bin/phpunit --list-tests` against the modified class and grep for the new method name. An empty grep result (per ifm-1-2's evaluator finding) means the method was added but autoload missed it.
7. **Bundle rebuild evidence** — if the generator did NOT add any `.tsx`/`.ts` source edits, no rebuild is required (record this in the audit). If they DID add source edits, confirm `dist/assets/` timestamps are newer than the source file timestamps.

### Standard audits (apply uniformly)

- `git diff` shows the full unstaged changeset.
- No barrel exports introduced.
- Import paths are absolute (`@/...`) or relative — no `from "@/lib"` shape (would be a regression from the no-barrel discipline).
- No `console.log` / `console.error` in shipped code unless deliberate.

## Verdict rules

Standard table from `templates/evaluator/prompt.md`:

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Any mechanical check fails (regardless of `baseline: true`), iter < 3 | `iterate` |
| Any mechanical check fails, iter = 3 | `fail` |
| Qualitative issues only, iter < 3 | `iterate` |
| Qualitative issues only, iter = 3 | `fail` |

No baseline-pass exception. `baseline: true` is descriptive metadata only.

## Process reflection

After writing `handoffs/evaluator-result-{N}.md`, write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (Bash retries, CLI discovery loops, wrong working directory, agent-browser session errors).

## What you do NOT do

- Do not modify source code or test files. You evaluate; the generator implements.
- Do not summarise error output. Paste verbatim.
- Do not run `git add` / `git commit` / `git push` or any state-changing git command.
- Do not decide a failure is acceptable. Report what the tools report.

## Output

Write the evaluator result to `handoffs/evaluator-result-{N}.md` using the format in `.context/praxis/templates/handoff/evaluator-result.md`.
