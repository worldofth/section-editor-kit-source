# ifm-7.6-2 — Evaluator

You are evaluating ifm-7.6-2: a Playwright coverage extension for **section-level field migration via React reconcile, top-of-page section, NO tabs wrapper**. The task is net-additive test work (TS-only, no PHP); a runtime bug surfaced by the assertion would be in scope to fix per `test-failures-never-out-of-scope`.

This prompt adapts `.context/praxis/templates/evaluator/prompt.md`. The structural body (working directory discipline, error-capture rules, verdict rules, baseline-failure-triage diagnostic-only framing, process-reflection) applies verbatim.

## Working directory

`cd /data/projects/wp-component-editor/ &&` prefix EVERY Bash command.

## Validations array

`[type-check, lint, test, browser, build]`. Five gates; no `php-test`. Run all five in Phase 1; Phase 2 only if Phase 1 is fully green.

## Phase 1 — Mechanical Checks

1. **type-check** — `npm run type-check`
2. **lint** — `npm run lint`
3. **test** — `npm run test --`
4. **build** — `npm run build` (both free + premium)

NO Docker preflight (no php-test). If any check fails, capture verbatim and skip Phase 2/3. Verdict: `iterate` (or `fail` on iter 3).

## Phase 2 — Browser (Playwright-Dispatch Variant, free-tier)

### Pre-dispatch environmental checks

0. **Project-name verification**: read `playwright.config.ts` and confirm `--project=spot-check-free` is canonical
1. **Permalink structure (free site)**: `docker exec wce_free_php_cli wp option get permalink_structure --url=<free-site-url>`. Expected: non-empty
2. **Container env-var propagation** (if spec consumes E2E env vars): `docker exec wce_free_fpm sh -c 'env | grep -E "^WCE_E2E"'`
3. **Leftover mu-plugin check**: `ls site/web/app/mu-plugins/ 2>/dev/null | rg -E 'wce-e2e' || echo "clean"`. LEFTOVER is a precondition gap.
4. **Bundle-freshness check** (binding — lesson weight 5):
   ```bash
   stat -c "%y %n" site/web/app/plugins/wp-component-editor/dist/assets/main-*.js
   stat -c "%y %n" $(rg --files -g '*.tsx' -g '*.ts' src/lib/migrations/ src/main.tsx src/hooks/ 2>/dev/null)
   ```
   If any source is newer than dist, run `npm run build:free` before dispatching.

### Dispatch

```bash
START=$(date +%s%3N) && \
  cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=spot-check-free tests/e2e/free/<spec-file>.spec.ts --output=test-results/spot-check-free && \
  END=$(date +%s%3N) && \
  echo "wall-clock: $((END - START)) ms / 120000 ms budget"
```

If the generator extended `migrations-per-page.spec.ts` instead of creating a new file, omit the per-spec path argument and let the project's file glob discover both. Record per-environment wall-clock + budget headroom.

### Post-run cleanup verification

1. `git status site/web/app/mu-plugins/` — clean
2. `git diff tests/e2e/fixtures/` — additive-only is the discipline (option A or B both result in additive diffs); flag any deletion or modification of existing rules/fields
3. `ls site/web/app/mu-plugins/ | rg -E 'wce-e2e'` — clean

## Phase 3 — Qualitative Code Review

### Task-specific audits

1. **Multi-layer assertion completeness** — every new test exercises Layer 1 (UI render) AND Layer 2 (hidden-input JSON readback). A Layer-1-only test is a finding.
2. **No path-find-then-loop walker introduced** — `rg -F "findAffectedPagesByHandle" src/lib/migrations/` should still return no hits (it lives in PHP only). `rg -F "for.*sections" src/lib/migrations/migrateSections.ts` reveals the actual descent shape; any new helper that enumerates "places sections can live" is a finding per `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5).
3. **Additive-only fixture edits** — `git diff tests/e2e/fixtures/` should show only additions to existing files OR new files. Any removal or modification of existing `migrations:` rules in shared files is a finding (would break `tests/e2e/free/migrations-per-page.spec.ts` or `tests/e2e/free/kitchen-sink.spec.ts`).
4. **Fixture-isolation discipline** — the spec uses per-test seed-and-cleanup; no shared `createdPostId` at the suite level; no `test.describe.configure({ mode: 'serial' })` (this is spot-check flavour). Find `beforeEach`/`afterEach` (or inline-test scaffolding) confirming cleanup.
5. **Wrapper-shape discriminator** — if Layer 2 reads the hidden input, verify the helper matches `parseHiddenInputWrapper` byte-identically (within copyright tolerance). A divergent copy is a finding — the canonical source is the spec at `tests/e2e/premium/migrations-recursive-descent.spec.ts:55-75`.
6. **No regression in `migrateSections.test.ts` unit corpus** — if the walker was unexpectedly touched (it should not be), the 9-case corpus must remain green. `make test` in Phase 1 covers this; here just confirm the diff did not modify `migrateSections.ts` or `migrateSections.test.ts`.
7. **Bundle rebuild evidence** — if no `src/**` files were changed, no rebuild required. If they were, verify dist timestamps are newer.

### Standard audits

- `git diff` for full unstaged review
- No barrel exports
- No `console.log` in shipped code
- Import paths absolute (`@/...`) or relative — no `from "@/lib"` shape

## Verdict rules

Standard table from `templates/evaluator/prompt.md`. No baseline-pass exception.

## Process reflection

Write `handoffs/process-reflection-evaluator.md` per the standard format.

## Output

Write the evaluator result to `handoffs/evaluator-result-{N}.md` using `.context/praxis/templates/handoff/evaluator-result.md`.
