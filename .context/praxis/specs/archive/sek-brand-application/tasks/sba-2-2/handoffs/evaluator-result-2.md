# Evaluator Result: sba-2-2 (iteration 2)

# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  php-test: passed
  browser: failed
  overall: failed

# Errors

```yaml
errors:
  - check: browser
    command: "npx playwright test --project=spot-check-free --output=test-results/sba-2-2/free"
    exit_code: 1
    baseline: false
    output: |
       Container sek_free_php_fpm Recreate
       Container sek_free_php_fpm Recreated
       Container sek_free_php_fpm Starting
       Container sek_free_php_fpm Started
       Container sek_premium_php_fpm Recreate
       Container sek_premium_php_fpm Recreated
       Container sek_premium_php_fpm Starting
       Container sek_premium_php_fpm Started

      Running 27 tests using 8 workers

        ✘   1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (29.2s)

        1) [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site ───────

          Error: Failed to setup REST API.

          expect(received).toBe(expected) // Object.is equality

          Expected: true
          Received: [Error: apiRequestContext.post: self-signed certificate; if the root CA is installed locally, try running Node.js with --use-system-ca
          Call log:
            - → POST https://free.sek.dev.tom-hopkins.com/wp/wp-login.php
              - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.7727.15 Safari/537.36
              - accept: */*
              - accept-encoding: gzip,deflate,br
              - content-type: application/x-www-form-urlencoded
              - content-length: 19
          ]

          Call Log:
          - Test timeout of 30000ms exceeded

            24 |   });
            25 |
          > 26 |   await requestUtils.setupRest();
               |   ^
            27 | });
            28 |
              at RequestUtils.setupRest (/data/projects/wp-component-editor/node_modules/@wordpress/e2e-test-utils-playwright/src/request-utils/rest.ts:48:2)
              at /data/projects/wp-component-editor/tests/e2e/auth/setup-free.setup.ts:26:3

          Error Context: test-results/sba-2-2/free/setup-free.setup.ts-authenticate-against-free-site-setup-free/error-context.md

          attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
          test-results/sba-2-2/free/setup-free.setup.ts-authenticate-against-free-site-setup-free/trace.zip

        1 failed
          [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site ────────
        26 did not run
  - check: browser
    command: "npx playwright test --project=spot-check-premium --output=test-results/sba-2-2/premium"
    exit_code: 1
    baseline: false
    output: |
       Container sek_free_php_fpm Recreate
       Container sek_free_php_fpm Recreated
       Container sek_free_php_fpm Starting
       Container sek_free_php_fpm Started
       Container sek_premium_php_fpm Recreate
       Container sek_premium_php_fpm Recreated
       Container sek_premium_php_fpm Starting
       Container sek_premium_php_fpm Started

      Running 33 tests using 9 workers

        ✘   1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (29.2s)

        1) [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site

          Error: Failed to setup REST API.

          expect(received).toBe(expected) // Object.is equality

          Expected: true
          Received: [Error: apiRequestContext.post: self-signed certificate; if the root CA is installed locally, try running Node.js with --use-system-ca
          Call log:
            - → POST https://sek.dev.tom-hopkins.com/wp/wp-login.php
              - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.7727.15 Safari/537.36
              - accept: */*
              - accept-encoding: gzip,deflate,br
              - content-type: application/x-www-form-urlencoded
              - content-length: 19
          ]

          Call Log:
          - Test timeout of 30000ms exceeded

            24 |   });
            25 |
          > 26 |   await requestUtils.setupRest();
               |   ^
            27 | });
            28 |
              at RequestUtils.setupRest (/data/projects/wp-component-editor/node_modules/@wordpress/e2e-test-utils-playwright/src/request-utils/rest.ts:48:2)
              at /data/projects/wp-component-editor/tests/e2e/auth/setup-premium.setup.ts:26:3

          Error Context: test-results/sba-2-2/premium/setup-premium.setup.ts-authenticate-against-premium-site-setup-premium/error-context.md

          attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
          test-results/sba-2-2/premium/setup-premium.setup.ts-authenticate-against-premium-site-setup-premium/trace.zip

        1 failed
          [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site
        32 did not run
```

# Browser Checkpoints

No checkpoints reached — both `setup-*` dependency projects failed at `requestUtils.setupRest()` before any spec body ran; `26`/`32` downstream tests in each project did not run.

- description: "Pre-dispatch permalink precondition (iteration-1's blocking finding)"
  status: passed
  screenshot: n/a (WP-CLI/curl probe, no browser involved)
- description: "Playwright dispatch — setup-free authentication"
  status: failed
  screenshot: n/a (no page rendered; failure occurred inside `requestUtils.setupRest()`'s API request context before any page navigation)
  expected: "REST API setup succeeds over HTTPS against free.sek.dev.tom-hopkins.com"
  observed: "`apiRequestContext.post` rejects with `self-signed certificate` against `https://free.sek.dev.tom-hopkins.com/wp/wp-login.php`; Traefik serves its own `TRAEFIK DEFAULT CERT` because ACME DNS-01 provisioning for the `sek.*` subdomains fails outside this repo"
- description: "Playwright dispatch — setup-premium authentication"
  status: failed
  screenshot: n/a (same nature as free)
  expected: "REST API setup succeeds over HTTPS against sek.dev.tom-hopkins.com"
  observed: "Identical `self-signed certificate` rejection against `https://sek.dev.tom-hopkins.com/wp/wp-login.php`"

# Qualitative Feedback

Not reached — Phase 3 (browser) did not complete cleanly, so per the prompt Phase 4 qualitative review was not run this iteration.

# Verdict
verdict: iterate
iteration: 2
```

---

## Fast-Path Verification (targeted-fix iteration)

**Named fix verified**: `git diff HEAD -- Makefile` shows exactly the `permalinks` target addition (5 new lines after `wp-cli`) plus the two renames already present from iteration 1 (`CONTAINER_PREFIX`, `WP_TESTS_LOAD_WPCE_PRO`→`WP_TESTS_LOAD_SEK_PRO`) — no other line touched. `git diff HEAD --name-only` shows no file changed since `evaluator-result-1.md` audited the tree, other than this one `Makefile` hunk (plus the new `handoffs/generator-result-2.md` / `handoffs/process-reflection-generator.md` untracked files and the `handoffs/index.yaml` bookkeeping edit). Confirms the generator's own "no other files were modified this iteration" claim.

**Permalink fix independently reproduced** (not just re-reading the generator's transcript):

```
$ docker exec sek_free_php_cli wp option get permalink_structure --url=https://free.sek.dev.tom-hopkins.com --allow-root
/%postname%/
exit=0
$ docker exec sek_premium_php_cli wp option get permalink_structure --url=https://sek.dev.tom-hopkins.com --allow-root
/%postname%/
exit=0

$ curl -sk -o /dev/null -w '%{http_code} %{content_type}\n' https://free.sek.dev.tom-hopkins.com/wp-json/
200 application/json; charset=UTF-8
$ curl -sk -o /dev/null -w '%{http_code} %{content_type}\n' https://sek.dev.tom-hopkins.com/wp-json/
200 application/json; charset=UTF-8
```

The iteration-1 blocking finding (empty `permalink_structure` → `/wp-json/` served HTML) is resolved and durable — `make permalinks SITE=<free|premium>` exists in the Makefile as a reusable fix for future fresh installs.

## Phase 1: Mechanical Checks (Collect-All) — re-run in full

| Check | Command | Result |
|---|---|---|
| type-check | `npm run type-check` | exit=0, clean |
| lint | `npm run lint` | exit=0, clean |
| test | `npm run test --` | exit=0, **130/130 files, 2048/2048 tests passed** (single clean run this iteration, no flake observed) |
| php-test (make test) | Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`) all exit=0, both `OK: ... returned HTTP 200`. `make test`: exit=0. Free suite: **462/462 tests, 1401 assertions, 1 skipped** (matches iteration-1 baseline). Premium suite (`WP_TESTS_LOAD_SEK_PRO=1`): **255/255 tests, 1358 assertions, OK** (matches iteration-1 baseline — gating-default preserved, premium suite count unchanged). |
| CLI suite | `cd cli && npm test` | exit=0, **6/6 files, 51/51 tests passed** |

No missing `wordpress_test` database issue this iteration — persisted site state from prior iterations, consistent with the fast-path's "site state persists" expectation.

## Phase 2b: Three-Layer Env-Var Propagation Probe — re-run

```
$ docker exec sek_free_php_fpm sh -c 'env | grep "^SEK_E2E"'
SEK_E2E_FIXTURES=
SEK_E2E_FIXTURES_PATH=
probe exit=0

$ docker exec sek_premium_php_fpm sh -c 'env | grep "^SEK_E2E"'
SEK_E2E_FIXTURES=
SEK_E2E_FIXTURES_PATH=
probe exit=0

$ rg -n 'WCE_E2E' docker/ tests/e2e/ Makefile
tests/e2e/shared/regression-test-evidence.md:179: (docs prose, expected survivor — sba-2-3 scope)
tests/e2e/shared/regression-test-evidence.md:188: (docs prose, expected survivor — sba-2-3 scope)
SWEEP_DONE exit=0
```

Container names confirmed live via `make ps SITE=free`/`SITE=premium` before probing (`sek_free_php_fpm`, `sek_premium_php_fpm`, both `Up`). Both KEYS present with empty values (inertness-at-rest, as expected); zero `WCE_E2E`-form residue in code/config, only the same two docs-prose survivors already dispositioned in iteration 1. No regression.

## Ledger / Scope Spot-Check

`rg -c '\| done \| sba-2-2 \|' rename-ledger.md` → 30; `\| pending \| sba-2-2 \|` → 0 — unchanged from iteration 1, no new rows, no reopened rows. `commands.json` and `rename-ledger.md` diffs unchanged since iteration 1 (only the Makefile hunk is new this iteration). Full sweep table (2a) and fresh-install verification (2c) were not re-executed in full per the fast-path instruction (no rename-surface work was redone this iteration) — iteration 1's results for those stand.

## Phase 3: Browser Testing — Playwright-Dispatch Variant

**Pre-dispatch checks** (all before first `npx playwright test`):

0. **Project names**: `rg -F "name:" playwright.config.ts` → `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`. Matches generator's recorded final names. PASS.
1. **Permalinks**: **PASS** — see "Permalink fix independently reproduced" above. This is the precondition gap iteration 1 blocked on; it is resolved.
2. **Env propagation**: already proven clean in 2b re-run above. PASS.
3. **Leftover mu-plugin**: `ls site/web/app/mu-plugins/ | rg 'e2e-fixtures'` → exit=1 (clean). PASS.
4. **Bundle freshness**: `git diff HEAD --name-only | rg '^src/'` → exit=1 (empty, clean). PASS.

All four pre-dispatch checks pass — dispatch proceeded.

**Dispatch**:

```
$ npx playwright test --project=spot-check-free --output=test-results/sba-2-2/free
wall-clock: 37013 ms exit=1

$ npx playwright test --project=spot-check-premium --output=test-results/sba-2-2/premium
wall-clock: 36824 ms exit=1
```

Both runs failed identically: the `setup-free`/`setup-premium` dependency projects (which every other project in each run depends on) failed inside `requestUtils.setupRest()` with `apiRequestContext.post: self-signed certificate; if the root CA is installed locally, try running Node.js with --use-system-ca` against `POST https://{free.,}sek.dev.tom-hopkins.com/wp/wp-login.php`. All downstream specs (26 in the free run, 32 in the premium run) did not run as a consequence.

**Taxonomy classification** (`.context/praxis/templates/evaluator/playwright-failure-taxonomy.md`): this signature does not match any of the five catalogued entries (`ERR_NETWORK_CHANGED`, `strpos(): Passing null`, `Unexpected token '<'` from REST POST, `wp-login.php 404`, `Target page closed`). It is a distinct TLS/certificate-trust failure shape — `apiRequestContext.post: self-signed certificate`. Root-cause class: network/TLS, not REST routing, not browser lifecycle. Confirmed root cause independently (not merely trusting the generator's narrative):

```
$ docker logs traefik --since 30m | rg -i acme
... ERR ... Unable to obtain ACME certificate for domains ... error="unable to generate a certificate for the domains [sek.dev.tom-hopkins.com]: ... propagation: time limit exceeded: last error: authoritative nameservers: NS craig.ns.cloudflare.com.:53 returned REFUSED for _acme-challenge.sek.dev.tom-hopkins.com."

$ openssl s_client -connect free.sek.dev.tom-hopkins.com:443 -servername free.sek.dev.tom-hopkins.com </dev/null 2>/dev/null | openssl x509 -noout -issuer -subject
issuer=CN=TRAEFIK DEFAULT CERT
subject=CN=TRAEFIK DEFAULT CERT
```

This independently reproduces the generator's Deviation-2 finding: Traefik cannot complete the Let's Encrypt DNS-01 challenge for the new `sek.*`/`free.sek.*` subdomains (Cloudflare nameserver `REFUSED`s the `_acme-challenge` TXT lookup), so it falls back to its self-signed default cert, which Playwright's `apiRequestContext` (unlike a browser context with `ignoreHTTPSErrors`) rejects outright. `traefik` is a shared, host-level container outside this repo's docker-compose files — not something sba-2-2 (or any in-repo change) can fix. This is a genuine outside-repo blocker, not a regression introduced by this iteration's Makefile change, and not something further in-repo work can resolve.

**Post-run cleanup verification** (all three, unconditionally):

```
$ git status site/web/app/mu-plugins/ --short
(empty — clean)

$ git diff --stat -- site/web/app/themes/
site/web/app/themes/sage/package.json | 2 +-
(the pre-existing, already-vetted CLI-path fix from iteration 1's generator pass — no e2e-injected content)

$ ls site/web/app/mu-plugins/ | rg 'e2e-fixtures'
(empty, exit=1 — clean)
```

All three clean.

## Phase 4: Qualitative Review

Not reached — Phase 3 did not complete cleanly (browser check `failed`). Per the prompt, qualitative review only runs "when Phases 1–3 are clean."

## Human-Escalation Finding (does not change the verdict per the prompt's explicit instruction)

The TLS/self-signed-certificate blocker is outside this repo's control: it requires the Cloudflare API token / zone configuration for `dev.tom-hopkins.com` to permit ACME DNS-01 `_acme-challenge` TXT-record writes for the new `sek.*` and `free.sek.*` subdomains (currently `REFUSED` by `craig.ns.cloudflare.com`), matching what the old `wp-component-editor.*` subdomains already had. Until that DNS/zone change is made outside this repo, no TLS-validating HTTPS client (Playwright's `apiRequestContext`, `curl` without `-k`, etc.) can complete a request against either dev site — even though the sites themselves are fully functional over plaintext-tolerant probes (`curl -k`, WP-CLI) as demonstrated throughout Phases 1–3 above. This is a re-confirmation of the same blocker the iteration-1 and iteration-2 generators already flagged (Deviation 2 / this handoff's "coordination notes"), not a new problem introduced by either generator iteration.

Per the prompt: "Outside-repo blockers (DNS not resolving the new domains) are reported as human-escalation findings in the qualitative section, but the verdict still follows the table — never `pass` with an unreachable site." Accordingly the verdict below is `iterate` despite this being a blocker no further in-repo generator work can resolve. If iteration 3 hits the identical outside-repo blocker with no further in-repo fix available, the appropriate action at that point is for the orchestrator/human to make the DNS/Cloudflare-zone change directly (outside any generator's tool access) before a final iteration-3 dispatch, or to accept `fail` on iteration 3 with this blocker as the recorded reason and treat the DNS fix as a follow-up action item outside the spec's task graph.

## What Was NOT Modified

No source code, config, ledger, or site state was modified beyond the read-only probes and the idempotent `make up`/`isAccessible` preflights (both already running; preflight was a no-op confirmation) and the Playwright dispatches (which recreate the `*_php_fpm` containers via `global-setup.ts`, an expected side effect of any Playwright run, not an evaluator action) specified as in-scope for this evaluator.
