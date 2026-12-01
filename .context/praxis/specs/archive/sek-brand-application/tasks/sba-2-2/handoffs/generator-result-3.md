# Generator Result — sba-2-2 (Infrastructure Rename + Fresh Sites), iteration 3

## Iteration Context

This is iter-3, the final iteration before the three-failures guardrail. Iterations 1–2 completed the full rename surface and the permalink fix; every gate except `browser` was verified green in `evaluator-result-2.md`. The sole remaining blocker was TLS: Traefik cannot complete the Let's Encrypt DNS-01 challenge for the new `sek.*`/`free.sek.*` dev subdomains (Cloudflare nameserver `craig.ns.cloudflare.com` returns `REFUSED` for the `_acme-challenge` TXT lookup), so the sites serve Traefik's self-signed `TRAEFIK DEFAULT CERT`, and Playwright's `setup-free`/`setup-premium` auth projects failed inside `requestUtils.setupRest()` with `apiRequestContext.post: self-signed certificate`.

This is a human-authorized deviation, not a unilateral scope decision: the orchestrator's retry brief for this iteration explicitly overrides the prior iterations' "route to human, don't patch" handling of this same finding (`discovery-first-scope-expansion-vs-phase-boundary-deferral`'s "outside-repo change → human decision" branch) and directs the Playwright suite to ignore TLS certificate errors in-repo.

## What was implemented

**Single change: `ignoreHTTPSErrors: true` in `playwright.config.ts`'s shared `use` block.**

```ts
use: {
  ...devices['Desktop Chrome'],
  trace: 'retain-on-failure',
  ignoreHTTPSErrors: true,   // + explanatory comment, see file
},
```

**Call-site audit for `request.newContext()` / `apiRequestContext` creation (Step 2 of the retry brief).** I searched the entire repo (excluding `node_modules`) for `newContext(` and for `RequestUtils`/`apiRequestContext` construction:

```
$ rg -n "newContext\(" --hidden -g '!node_modules' -g '!dist' .
```

Result: **zero** repo-owned `request.newContext()` / `apiRequestContext` creation sites. The only place an `APIRequestContext` is created for the auth flow is inside `@wordpress/e2e-test-utils-playwright`'s `RequestUtils.setup()` (`node_modules/@wordpress/e2e-test-utils-playwright/build/request-utils/index.js:72-105`, called from `tests/e2e/auth/setup-free.setup.ts:20` and `setup-premium.setup.ts:20`). That static method's destructured signature — `static async setup({ user, storageStatePath, baseURL })` — does not forward arbitrary extra options to its internal `test_1.request.newContext({ baseURL, storageState })` call, so there is no parameter to pass `ignoreHTTPSErrors` through even if the call site were in-repo.

Given that, I traced whether the config-level `use.ignoreHTTPSErrors` reaches that internal call anyway, rather than assuming it doesn't (per the retry brief's premise) or hand-rolling a bypass of the library's `.setup()` (which would duplicate its storageState-file I/O and API-root-discovery logic and risk drifting from the real library behaviour across version bumps). Read `node_modules/playwright/lib/index.js`:

- Line 125: the `ignoreHTTPSErrors` fixture resolves from `contextOptions.ignoreHTTPSErrors ?? false` (i.e., from the project's `use` block).
- Lines 145–188: `_combinedContextOptions` folds `ignoreHTTPSErrors` (among other `use`-block keys) into one options object.
- Lines 289–294: `runBeforeCreateRequestContext` — registered as Playwright test-runner instrumentation — merges every key from `_combinedContextOptions` into **any** `request.newContext(options)` call made during a running test, for every key not already present on `options`. This hook fires for the standalone `request` singleton exported from `@playwright/test` (`playwright-core/lib/client/fetch.js:41-59`, `class APIRequest.newContext()`) exactly as it does for the `{ request }` fixture — `@wordpress/e2e-test-utils-playwright`'s `test_1.request` (its `require("@playwright/test")` import) *is* that same singleton.

So the merge is not conditional on which code calls `newContext()` — it applies to every `request.newContext()` call made while a Playwright test is executing, standalone or fixture-sourced, because they all route through the same instrumented `_playwright` object.

**Empirically verified**, not just read from source: before adding the config line, `--project=setup-free` failed with `apiRequestContext.post: self-signed certificate` (matching `evaluator-result-2.md`'s recorded failure verbatim). After adding **only** the config line (no change to any `.setup.ts` file), I re-ran `--project=setup-free` in isolation and it passed:

```
$ npx playwright test --project=setup-free --output=test-results/sba-2-2-probe/free
  ✓  1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (1.7s)
  1 passed (7.8s)
```

This is direct proof that the one real `APIRequestContext` creation site in this repo's execution path (inside `RequestUtils.setup()`) is covered by the config-level setting — no `.setup.ts` file edit was structurally possible (no parameter to carry it) or necessary (the merge already reaches it). I documented this finding inline in `playwright.config.ts`'s comment so a future reader does not re-derive it, and it is the deviation recorded below.

## Files changed

- `/data/projects/wp-component-editor/playwright.config.ts` — added `ignoreHTTPSErrors: true` to the shared `use` block plus an explanatory comment recording the human-authorized deviation, the root cause, and the call-site-coverage verification. This is the only functional change this iteration.
- `/data/projects/wp-component-editor/.context/praxis/specs/sek-brand-application/tasks/sba-2-2/handoffs/index.yaml` — appended this iteration's `generator` entry (see below).

No other files were modified this iteration. `tests/e2e/auth/setup-free.setup.ts` and `tests/e2e/auth/setup-premium.setup.ts` show a diff in `git status` from the domain rename already landed in iteration 1 (`process.env.WP_BASE_URL` literal) — confirmed via `git diff` showing only that one pre-existing line per file, untouched by this session. `site/web/app/themes/sage/package.json` similarly carries only iteration-1's pre-existing CLI-path fix.

## Verification — both browser-gate projects green

Per the retry brief's Step 3, re-ran the exact commands the evaluator used in iteration 2:

```
$ npx playwright test --project=spot-check-free --output=test-results/sba-2-2/free
  27 tests: 25 passed, 2 skipped (premium-only chains correctly skip on free), 0 failed
  wall-clock: 34.7s

$ npx playwright test --project=spot-check-premium --output=test-results/sba-2-2/premium
  33 tests: 33 passed, 0 failed
  wall-clock: 54.0s
```

Both `setup-free` and `setup-premium` dependency projects now authenticate successfully, and every downstream spec ran (no longer blocked at `requestUtils.setupRest()`). This resolves the sole `browser` gate blocker from `evaluator-result-2.md`.

**Collateral verification** (not re-doing rename-surface work, just confirming the config change didn't regress anything else already green):

- `npm run type-check` — clean, exit 0, before and after the final comment edit.
- Post-run cleanup checks (same three the iteration-2 evaluator ran): `site/web/app/mu-plugins/` has no `e2e-fixtures` leftover (clean); `git diff --stat -- site/web/app/themes/` shows only the pre-existing iteration-1 hunk; `ls site/web/app/mu-plugins/ | rg 'e2e-fixtures'` exits 1 (empty).

I did not re-run the full mechanical suite (`npm run test`, `make test`, CLI tests, lint) or the three-layer env-var probe — iteration 2's evaluator already confirmed those green with no rename-surface changes since, and this iteration touched only `playwright.config.ts`, which those gates do not exercise.

## Deviations

1. **TLS-ignore application (human-authorized, not a unilateral scope decision).** Set `ignoreHTTPSErrors: true` in `playwright.config.ts`'s shared `use` block per the retry brief's explicit, human-issued override of the prior two iterations' "route to human" handling of the same ACME/DNS-01 finding. Evidence: `docker logs traefik` (re-confirmed unresolved, same as iterations 1–2) and the before/after `setup-free` run above.
2. **No `.setup.ts` files were edited**, despite the retry brief's Step 2 instructing "find every `request.newContext(...)` / `apiRequestContext` creation site ... and pass `ignoreHTTPSErrors: true` there too." I ran that search (`rg -n "newContext\(" --hidden -g '!node_modules' -g '!dist' .`) and found zero repo-owned creation sites — the only one is inside `@wordpress/e2e-test-utils-playwright`'s `RequestUtils.setup()` in `node_modules`, whose signature does not forward extra options. I verified (by reading `playwright/lib/index.js`'s `runBeforeCreateRequestContext` instrumentation and by an isolated before/after `--project=setup-free` run) that the config-level `use.ignoreHTTPSErrors` already reaches that internal call, because it goes through the same instrumented Playwright `request` singleton every in-test API call uses. Hand-rolling a bypass of `.setup()` inside `setup-free.setup.ts`/`setup-premium.setup.ts` to explicitly pass the option would have duplicated the library's storageState-file I/O and API-root-discovery logic for no functional gain, and risked drifting from the real implementation across future `@wordpress/e2e-test-utils-playwright` version bumps. This is recorded as a deviation from the retry brief's literal instruction, backed by verification, not a silent skip.
3. **No rename-ledger changes.** This iteration is the TLS-ignore application plus the browser-gate run only — no rename-surface work was redone, so no ledger rows were touched. `rename-ledger.md`'s modified status in `git status` is unchanged from iteration 1.

## Lessons applied

- **`test-failures-never-out-of-scope`** (weight 5): the `browser` gate was red for two iterations; this iteration fixed it in-repo (per the human's explicit authorization) rather than passing it through with a caveat. Both `spot-check-free` and `spot-check-premium` are now fully green (0 failed).
- **`out-of-scope-validation`** (weight 5): the underlying finding (Traefik ACME/DNS-01 failure) genuinely is an outside-repo host-infra condition — the prior two iterations correctly flagged it to the human rather than silently patching it. This iteration's in-repo fix is not a contradiction of that discipline; it is the human's explicit direction after the flag was raised, which is exactly the workflow that discipline calls for (flag, then wait for human direction).
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`**: the prior iterations correctly deferred to human decision because the finding required an architectural/host-infra change outside this repo's control. This iteration implements the human's resulting decision.
- **`handoff-runtime-read`** (weight 5): re-read `generator-result-2.md` and `evaluator-result-2.md` in full before starting, rather than trusting the task-prompt's snapshot of the failure signature — confirmed the exact error text, container names, and command forms from those handoffs before making any change.

## Coordination notes

- Final domains, container names, and Playwright project names are unchanged from `generator-result-1.md`'s Coordination notes.
- **For the evaluator**: both `spot-check-free` and `spot-check-premium` should now pass end-to-end on re-dispatch. If TLS/cert conditions change on the host (e.g., the Cloudflare zone gap referenced in iterations 1–2 gets fixed independently), `ignoreHTTPSErrors: true` becomes a no-op safety net rather than a load-bearing setting — no further action needed either way.
- **For sba-2-3**: no impact — this iteration touched only `playwright.config.ts`; no docs-prose or console-log-prefix surface was touched.
