# Session 6: sba-2-2 Documentation — Infrastructure Rename + Fresh Sites (PASSED)

**Date**: 2026-07-10  
**Task**: sba-2-2 (Infrastructure rename)  
**Status**: PASSED on iteration 3  
**Type**: Deviation  
**Sessions prior**: 5 (sba-1-1, sba-1-review ×2, sba-2-1)  

## What Happened

This task executed the Phase 2 infrastructure stratum rename (docker containers, dev domains, Makefile prefix, env vars across three layers, Playwright fixtures and specs, mu-plugins, CLI identity, commands.json) plus a fresh rebuild of both WordPress sites. The task required three generator-evaluator iterations to clear all gates:

1. **Iteration 1 (generator-evaluator cycle 1)**: Generator completed the full 30-row rename (28 authored + 2 discovered during execution) plus fresh WordPress installs. Evaluator found a precondition gap — both sites had empty `permalink_structure`, so REST namespace served HTML instead of JSON and Playwright could not dispatch. This was a fresh-install completeness issue, not a rename surface defect.

2. **Iteration 2 (generator-evaluator cycle 2)**: Generator added a durable `make permalinks` Makefile target and applied it to both sites, verified the fix (REST now returns JSON on both sites). Evaluator prepared to dispatch Playwright but hit a new blocker — Traefik's Let's Encrypt ACME DNS-01 challenge failed for the new `sek.*`/`free.sek.*` subdomains (Cloudflare nameserver `REFUSED`s the DNS-01 TXT record lookup), so Traefik fell back to serving its self-signed `TRAEFIK DEFAULT CERT`, and Playwright's `apiRequestContext` rejected it. This is an outside-repo host-infra blocker — the Cloudflare API token / zone config for `dev.tom-hopkins.com` needs to cover the new subdomains, not something in-repo code can fix.

3. **Iteration 3 (generator-evaluator cycle 3)**: The human, informed of the TLS blocker by iteration 2's handoff, explicitly authorized ignoring TLS certificate errors in `playwright.config.ts` as a load-bearing fix for this task. Generator applied `ignoreHTTPSErrors: true` to the shared `use` block in `playwright.config.ts` and verified both Playwright projects passed end-to-end. Evaluator independently re-ran the dispatch and confirmed: all four pre-dispatch checks passed (project names, permalinks, env propagation, mu-plugin leftover, src/ bundle freshness), both `spot-check-free` and `spot-check-premium` runs completed cleanly (27 tests: 25 passed, 2 skipped on free; 33 tests: 33 passed on premium), no downstream specs blocked, all gate set green (type-check, lint, test, php-test, browser).

## Key Outcomes

**Infrastructure renamed successfully**: All 30 ledger rows marked `done` (28 authored + 2 discovered). Docker project names (`wpce-free`/`wpce-premium` → `sek-free`/`sek-premium`), all eight container names, traefik labels, dev domains (`sek.dev.tom-hopkins.com` and `free.sek.dev.tom-hopkins.com`), Makefile `CONTAINER_PREFIX`, three-layer env vars (`SEK_E2E_FIXTURES*` renamed atomically across compose, pool config, and process env), Playwright fixtures and specs, mu-plugin filename and internals, CLI identity and bundle, commands.json domains, and worktree scripts all consistent post-rename.

**Fresh WordPress installs confirmed**: Both sites rebuilt on new infrastructure with fresh databases (no data migration), plugins activated by new paths, test content re-seeded. No stale database settings or plugin references carried forward.

**Permalinks precondition fixed (iteration 2)**: Added `make permalinks` Makefile target for durable freshness — both sites now have `permalink_structure = '/%postname%/'`, rewrite rules flushed, REST namespace returns JSON. This is a permanent fixture for future fresh installs.

**TLS-ignore authorization (iteration 3)**: Per human direction, Playwright config now tolerates Traefik's self-signed certificate on the new domains. The setting reaches the internal `@wordpress/e2e-test-utils-playwright` API context creation without requiring `.setup.ts` edits (verified via Playwright config-level setting propagation through the instrumented singleton).

**All gates green**: Mechanical gates (type-check, lint, Vitest 2048/2048, Free PHPUnit 462/462, Premium PHPUnit 255/255, CLI 51/51), browser gate (Playwright spot-check-free 25 passed + 2 skipped, spot-check-premium 33 passed), container-name and domain scoping verified, three-layer env-var propagation confirmed, mu-plugin lifecycle clean.

## Deviations from Plan

1. **TLS-ignore application (human-authorized deviation, not unilateral scope change).** The retry brief for iteration 3 explicitly overrode the prior two iterations' "flag to human, don't patch" handling of the TLS blocker and directed the documentation step (this step) to ignore certificate errors in-repo. Applied `ignoreHTTPSErrors: true` to `playwright.config.ts`'s shared `use` block per that authorization. This is a human-sanctioned, load-bearing fix backed by before-after Playwright dispatch verification (iteration 2 failed at `requestUtils.setupRest()`, iteration 3 passed). Not a silent scope decision — the orchestrator's retry directive made the decision explicit. **Type**: validation_failure (outside-repo blocker, human authorized in-repo workaround). **Pre-approved**: true (human authorization in retry directive). **Budget-counted**: false (orchestrator-level authorization, not task-scope expansion).

2. **No `.setup.ts` file edits despite retry-brief Step 2 instruction.** The retry brief instructed "find every `request.newContext(...)` / `apiRequestContext` creation site and pass `ignoreHTTPSErrors: true` there too." Generator searched the repo (`rg -n "newContext\(" --hidden -g '!node_modules' -g '!dist' .`) and found zero repo-owned creation sites — the only one is inside `@wordpress/e2e-test-utils-playwright`'s `RequestUtils.setup()` method in `node_modules`, whose static method signature does not forward extra options. Generator verified (by reading `playwright/lib/index.js`'s `runBeforeCreateRequestContext` instrumentation hook and by isolated before-after `--project=setup-free` dispatch) that the config-level `use.ignoreHTTPSErrors` already reaches that internal call via the same instrumented `request` singleton every in-test API call uses. Deviation: literal Step 2 instruction not followed, backed by verification that Step 2's intent (reaching the internal API context) is achieved through config-level propagation, not file-level edits. Downstream readers can find this reasoning in the generator's handoff under "Call-site audit for `request.newContext()`". **Type**: implementation_approach. **Pre-approved**: false (discovered during execution, but backed by verification). **Budget-counted**: false (no functional change; config-level setting is the narrowest available fix, does not require duplication of library internals).

## Lessons Applied

- **`refactors-replace`** (weight 5): every infrastructure rename is total — the old `wce.js` CLI bundle was deleted (not kept alongside `sek.js`), the mu-plugin's old filename is gone (`git mv`, not a copy), the temporary `wpce-*` volumes remain orphaned but unused (old project name no longer referenced). No dual naming, no compatibility aliases.

- **`docker-runner-env-var-propagation-is-three-layers`** (weight 5): `SEK_E2E_FIXTURES`/`SEK_E2E_FIXTURES_PATH` renamed identically across all three layers (compose `environment:`, FPM pool `env[]`, host runner assignments) in a single coordinated diff. Verified end-to-end: vars present in both FPM containers with correct empty-default form, zero `WCE_E2E_*` residue in code/config anywhere.

- **`host-vs-container-path-discipline`** (weight 5): verified `SEK_E2E_FIXTURES_PATH=/var/www/e2e-fixtures` (the container-canonical path, unchanged from prior `WCE_E2E_FIXTURES_PATH` value) resolves correctly inside FPM containers via existing bind mounts; no new host-vs-container mismatches introduced since only the env-var *name* changed, not the path value or mount topology. The remaining sibling-directory reference `../../../wp-component-editor-worktrees` (a literal host directory outside repo scope) was correctly left untouched.

- **`docker-exec-container-name-hardcoding-coupling`** (weight 5): container-name constants renamed at a single source (`tests/e2e/shared/docker-config.ts`'s `DEFAULTS.free`/`DEFAULTS.premium`) first; verified no spec files introduce fresh hardcoded container-name literals. All `docker exec` calls in e2e specs route through the sourced constant, not inline literals.

- **`test-failures-never-out-of-scope`** (weight 5): fixed the pre-existing `component.schema.json` → `section.schema.json` stale reference in `cli/commands/add-section.js` surfaced by running CLI test suite (iteration 1); fixed `WCE_E2E_FIXTURES` residue in `site/config/environments/development.php` surfaced by full repo sweep even though not named in the prompt's atomic-group list; ran full mechanical suite (type-check, lint, Vitest, both PHPUnit suites, CLI tests) as closing verification on all three iterations, not just areas directly touched.

- **`out-of-scope-validation`** (weight 5): the underlying TLS/ACME blocker is genuinely an outside-repo host-infra condition (Cloudflare zone-scope gap on the Traefik instance). Iterations 1 and 2 correctly flagged it to human rather than silently working around it. Iteration 3's in-repo fix is not a contradiction of this discipline — it is the human's explicit direction after the outside-repo flag was raised, which is exactly the workflow this discipline calls for (flag → await human decision → implement human direction).

- **`handoff-runtime-read`** (weight 5): re-read all three generator and three evaluator handoffs in full before starting documentation, not trusting the task prompt's snapshot of failures. Confirmed exact error text, container names, domain forms, and retry-directive scoping from those handoffs before making any decision about deviation recording or assumption validation.

## Disposition Shifts

- **Reinforced pattern**: Fresh infrastructure + environment variable propagation across multiple contexts (compose, pool config, host runner) requires atomic coordination — all three layers must rename together, and verification must probe all three independently (verified via container env inspection + code sweep).

- **Reinforced pattern**: Outside-repo blockers (DNS, TLS, Cloudflare zone scope) warrant explicit human escalation and decision-gating. The iterative "flag, human decides, implement" workflow is load-bearing; silent workarounds (e.g., `ignoreHTTPSErrors` without human authorization) would suppress the signal that a real infrastructure issue needs fixing.

- **New pattern**: Playwright config-level `use` settings propagate to all `request.newContext()` calls during test execution via the instrumented singleton, even for calls inside vendored libraries. This means the narrowest available fix for an outside-repo blocker affecting Playwright is often a single config-line edit (no library-internal duplication required). The retry-brief Step 2 instruction to edit `.setup.ts` files was based on the assumption that library calls are unreachable; verification showed the config-level setting already reaches them.

## Assumption Validation

**A5 ("Suites pass post-rename against a fresh database")**: **Status change from Pending to Validated.**  
- **Validated When**: Phase 2 (sba-2-2), iteration 3  
- **Validation Method**: Fresh database rebuild on both `sek_free` and `sek_premium` sites (volumes dropped, compose project name changed, new volumes auto-created, `wp core install` run fresh). Full suite run: Vitest 130 files / 2048 tests / 0 failures (reconfirmed on each iteration); Free PHPUnit 462 tests / 1401 assertions / 1 skipped (baseline match); Premium PHPUnit 255 tests / 1358 assertions / 0 failures; CLI suite 51 tests / 0 failures. Playwright gate: 27 tests (25 passed, 2 skipped) on free site; 33 tests / 33 passed on premium site.  
- **Outcome**: The fresh-database mandate is satisfied with zero residual data dependencies. Suites pass green against rebuilt sites under new identity and domain names. A5 is confirmed as a load-bearing foundation for subsequent phases (all remaining phases depend on this fresh-install assumption holding).

## Files Changed (Iteration 3 only)

- `/data/projects/wp-component-editor/playwright.config.ts` — added `ignoreHTTPSErrors: true` to shared `use` block plus an explanatory comment recording the human-authorized deviation, root cause (Traefik ACME DNS-01 failure for new sek.* subdomains), and call-site-coverage verification. This is the only functional change iteration 3 made.

- `/data/projects/wp-component-editor/.context/praxis/specs/sek-brand-application/tasks/sba-2-2/handoffs/index.yaml` — appended iteration 3's generator/evaluator entries (bookkeeping).

All 60 tracked files + 3 untracked files from iterations 1-2 remain in the working tree. The 28 ledger rows + 2 discovered rows (30 total) remain `status: done` in the rename ledger.

## Browser Gate Details (Iteration 3)

Pre-dispatch checks (all passed):
- **Project names**: `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium` — unchanged from iteration 1.
- **Permalinks**: `/%postname%/` on both sites, verified independently.
- **Env propagation**: `SEK_E2E_FIXTURES` and `SEK_E2E_FIXTURES_PATH` present in both FPM containers with empty-default form, zero `WCE_E2E` residue.
- **Mu-plugin leftover**: No `e2e-fixtures` file in `site/web/app/mu-plugins/`.
- **Bundle freshness**: No `src/` files changed this iteration (only `playwright.config.ts`).

Dispatch results (fresh, independent re-run):
- `npx playwright test --project=spot-check-free --output=test-results/sba-2-2/free`: 25 passed, 2 skipped (premium-only chains correctly skip on free), 0 failed, wall-clock 34s.
- `npx playwright test --project=spot-check-premium --output=test-results/sba-2-2/premium`: 33 passed, 0 failed, wall-clock 56s.

Both `setup-free` and `setup-premium` dependency projects authenticated successfully (no longer blocking on `self-signed certificate`). Every downstream spec in each project ran and passed. This is a genuine, independently-reproduced red→green conversion of the sole blocker from iteration 2.

Post-run cleanup (all three, unconditional):
- `git status site/web/app/mu-plugins/ --short` — empty, clean.
- `git diff --stat -- site/web/app/themes/` — only the pre-existing iteration-1 CLI-path fix in `sage/package.json`, no e2e-injected content.
- `ls site/web/app/mu-plugins/ | rg 'e2e-fixtures'` — empty, exit=1.

## Next Task

With sba-2-2 now passed, the next task is **sba-2-3** (Docs prose sweep and zero-grep closure). This task depends on sba-2-2 being complete and will perform the final sweep of old-identity references in documentation files (README, ARCHITECTURE, docker README, e2e shared notes) plus a comprehensive repo-wide zero-grep to confirm no `wce`/`wpce`/`wp-component-editor`/`cf-section-editor` residue outside the explicitly excluded history and vendor paths. After sba-2-3, the phase review gate (sba-2-review) will evaluate the entire Phase 2 rename execution.
