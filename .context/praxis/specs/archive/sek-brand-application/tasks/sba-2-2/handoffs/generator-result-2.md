# Generator Result — sba-2-2 (Infrastructure Rename + Fresh Sites), iteration 2

This is a targeted retry. All 30 sba-2-2 ledger rows (28 authored + 2 discovered) were already flipped `done` and verified clean by `evaluator-result-1.md`'s Phase 1/2 checks; the sole item this iteration addresses is Phase 3's pre-dispatch precondition gap: both fresh WordPress installs had an empty `permalink_structure`, so the REST namespace served HTML instead of JSON and Playwright could not be dispatched. No rename-surface work was redone.

## What was implemented

**Root cause confirmed independently**, matching the evaluator's diagnosis exactly: a fresh `wp core install` never sets a pretty permalink structure by default, and the generator-1 rebuild sequence (`wp core install` → activate plugins → seed page → `make test` re-scaffold) never called `wp rewrite structure`/`wp rewrite flush`. Both `sek_free` and `sek_premium` containers from iteration 1 were still up (confirmed via `make ps SITE=free`/`SITE=premium`, both `Up`), so this iteration operated on the persisted site state rather than re-running the full rebuild — consistent with "container/site state persists between iterations."

**Immediate fix, both sites:**

```
docker exec sek_free_php_cli wp rewrite structure '/%postname%/' --url=https://free.sek.dev.tom-hopkins.com --allow-root
docker exec sek_premium_php_cli wp rewrite structure '/%postname%/' --url=https://sek.dev.tom-hopkins.com --allow-root
```

Both returned `Success: Rewrite structure set.` / `Success: Rewrite rules flushed.`

**Durable fix — new Makefile target `permalinks`**, added immediately after `wp-cli` (so future fresh-install sequences, whether run by a human, a script, or a future generator iteration, have a single reusable, idempotent command instead of re-deriving the WP-CLI invocation each time):

```makefile
permalinks: ## Set pretty permalinks + flush rewrite rules — required on every fresh install (usage: make permalinks SITE=free)
	@cd $(COMPOSE_DIR) && docker compose exec -T -w /var/www/html php-cli wp rewrite structure '/%postname%/' --allow-root
	@cd $(COMPOSE_DIR) && docker compose exec -T -w /var/www/html php-cli wp rewrite flush --allow-root
	@echo "[make permalinks] $(SITE): permalink_structure set to /%postname%/ and rewrite rules flushed."
```

Uses the same direct `docker compose exec ... wp` pattern as the existing `wp-cli` target rather than the flag-forwarding `wp` target, because `wp` forwards raw `MAKECMDGOALS` and GNU `make` intercepts `--`-style flags before they reach WP-CLI (the same bug the prior generator's Deviation 5 hit with `wp core install --url=...`). `/%postname%/` contains no `--` flags so this specific invocation would likely have worked through `wp` too, but hardcoding the structure string directly into the target avoids relying on that fragility and keeps `make permalinks SITE=free` a fixed, zero-argument, always-correct command.

Ran it against both sites to confirm idempotency and correctness from a clean invocation (not just my earlier manual `docker exec`):

```
$ make permalinks SITE=free
Success: Rewrite structure set.
Success: Rewrite rules flushed.
Success: Rewrite rules flushed.
[make permalinks] free: permalink_structure set to /%postname%/ and rewrite rules flushed.

$ make permalinks SITE=premium
Success: Rewrite structure set.
Success: Rewrite rules flushed.
Success: Rewrite rules flushed.
[make permalinks] premium: permalink_structure set to /%postname%/ and rewrite rules flushed.
```

## Verification — REST namespace returns JSON

```
$ docker exec sek_free_php_cli wp option get permalink_structure --url=https://free.sek.dev.tom-hopkins.com --allow-root
/%postname%/
$ docker exec sek_premium_php_cli wp option get permalink_structure --url=https://sek.dev.tom-hopkins.com --allow-root
/%postname%/

$ docker exec sek_free_php_cli wp rewrite list --url=https://free.sek.dev.tom-hopkins.com --allow-root | head -3
match  query  source
sitemap_index\.xml$  index.php?sitemap=1  other
([^/]+?)-sitemap([0-9]+)?\.xml$  index.php?sitemap=$matches[1]&sitemap_n=$matches[2]  other
# (no longer "Warning: No rewrite rules.")

$ curl -sk -o /dev/null -w '%{http_code} %{content_type}\n' https://free.sek.dev.tom-hopkins.com/wp-json/
200 application/json; charset=UTF-8
$ curl -sk -o /dev/null -w '%{http_code} %{content_type}\n' https://sek.dev.tom-hopkins.com/wp-json/
200 application/json; charset=UTF-8
$ curl -sk https://free.sek.dev.tom-hopkins.com/wp-json/ | head -c 200
{"name":"SEK Free","description":"","url":"https:\/\/free.sek.dev.tom-hopkins.com\/wp",...,"namespaces":["oembed\/1.0","contact-form-7\/v1","sek\/v1","yoast\/v1",...
$ curl -sk -o /dev/null -w '%{http_code} %{content_type}\n' https://free.sek.dev.tom-hopkins.com/wp-json/sek/v1
200 application/json; charset=UTF-8
$ curl -sk -o /dev/null -w '%{http_code} %{content_type}\n' https://sek.dev.tom-hopkins.com/wp-json/sek/v1
200 application/json; charset=UTF-8
```

The `sek/v1` namespace (and its `/sek/v1/clipboard` etc. routes) is present and served as JSON on both sites — confirmed by GETting `/wp-json/sek/v1` directly and inspecting the route list, not just the root index.

One correction versus the evaluator's own probe: the evaluator's `curl .../wp/wp-json/` (with a `/wp/` prefix) returns 404 even now — that path form was never correct. It "worked" (returned 200 HTML) only in the broken pre-fix state, because with an empty `permalink_structure` WordPress had no rewrite rules at all and fell through to serving the front page for any unmatched pretty path. The site's actual `home`/pretty-URL root is `https://{domain}/` (no `/wp/` segment — Bedrock keeps WordPress core under `/wp` but pretty front-end URLs, including `/wp-json/`, live at the site root), confirmed via `wp option get home` (`https://free.sek.dev.tom-hopkins.com`, no `/wp` suffix) vs `wp option get siteurl` (`.../wp`). `/wp-json/` (no `/wp/` prefix) is the correct REST root and now returns clean JSON on both sites; this is also the path form Playwright's `@wordpress/e2e-test-utils-playwright` `requestUtils` and the app's own REST calls use (confirmed against `sek\/v1` appearing in the served `namespaces` array).

`make isAccessible SITE=free` / `SITE=premium` both still `OK: ... returned HTTP 200` after the change. Confirmed the setting survived the `php-fpm` container recreate triggered by my later smoke-test run (Playwright's `global-setup.ts` recreates `*_php_fpm` on every run) — `permalink_structure` is a database value, not container state, so it is unaffected by container lifecycle, as expected.

## Files changed

- `/data/projects/wp-component-editor/Makefile` — added the `permalinks` target (7 lines) directly after `wp-cli`. No other line in the file touched this iteration (the `CONTAINER_PREFIX`/`WP_TESTS_LOAD_SEK_PRO` renames already present are iteration-1's work, unchanged).

No other files were modified this iteration. `git status` before and after this session's work is otherwise identical to the state `evaluator-result-1.md` audited (same 60 tracked + 3 untracked files from iteration 1, plus this one Makefile hunk) — confirmed via `git diff --stat HEAD -- Makefile` and a full `git status --short` diff against the evaluator's recorded file list.

## New finding surfaced during my own smoke check (not fixed — outside repo/task scope, re-flagging a known blocker)

Per this task's boundaries I ran one smoke Playwright spec (`--project=spot-check-free tests/e2e/free/spot-check-post-type-yaml-save.spec.ts`) to sanity-check the permalink fix's real-world effect, since the mechanical curl/WP-CLI checks above don't exercise a browser or Playwright's own request context. The `setup-free` dependency project failed — but on a **different** error than the one this task was scoped to fix:

```
Error: apiRequestContext.post: self-signed certificate; if the root CA is installed locally, try running Node.js with --use-system-ca
  → POST https://free.sek.dev.tom-hopkins.com/wp/wp-login.php
```

This is the exact TLS/ACME issue the iteration-1 generator already identified and flagged as **Deviation 2** in `generator-result-1.md`: Traefik's Let's Encrypt DNS-01 challenge fails for both new `sek.*` hostnames (`authoritative nameservers: NS craig.ns.cloudflare.com.:53 returned REFUSED for _acme-challenge.<domain>`), so Traefik falls back to serving its self-signed `TRAEFIK DEFAULT CERT`. I independently reproduced and re-confirmed this is still unresolved:

```
$ docker logs traefik --since 30m | rg -i acme
... ERR ... Unable to obtain ACME certificate for domains ... error="unable to generate a certificate for the domains [sek.dev.tom-hopkins.com]: ... propagation: time limit exceeded: last error: authoritative nameservers: NS craig.ns.cloudflare.com.:53 returned REFUSED for _acme-challenge.sek.dev.tom-hopkins.com."
... same error for free.sek.dev.tom-hopkins.com

$ openssl s_client -connect free.sek.dev.tom-hopkins.com:443 -servername free.sek.dev.tom-hopkins.com | openssl x509 -noout -issuer -subject
issuer=CN=TRAEFIK DEFAULT CERT
subject=CN=TRAEFIK DEFAULT CERT
```

`traefik` is a shared, host-level container (its logs show ACME activity for `n8n`, `chat`, `portainer`, `pgadmin` — unrelated services outside this repo), not something this project's docker-compose files or Makefile control. This is not a new problem I introduced or discovered — it is the same already-documented outside-repo blocker from iteration 1, requiring the Cloudflare API token's zone scope (or DNS/CAA config) for `dev.tom-hopkins.com` to cover the new `sek.*` subdomain the way it covered the old `wp-component-editor.*` one. I did not attempt an in-repo workaround (e.g., `ignoreHTTPSErrors: true` in `playwright.config.ts`) because that would silently change what the test suite verifies (real TLS validation → none) as a unilateral scope decision on an issue that was already correctly routed to the human for external action — consistent with `out-of-scope-validation` (flag to human, don't pass with caveats) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (scope expansions requiring changes outside this repo's control warrant a human decision, not a silent fix).

**Practical implication for the next evaluator run**: the permalink precondition check (check 1) will now PASS. Playwright dispatch will proceed further than iteration 1, but the `setup-free`/`setup-premium` auth projects will fail on the pre-existing TLS/self-signed-cert error above, at `requestUtils.setupRest()`'s `apiRequestContext.post`. This is expected and is the same Cloudflare-zone-scope gap Deviation 2 already named — not a regression from this iteration's change, and not something further Makefile/permalink work can address.

## Deviations

None from the assigned fix (permalink structure + durable Makefile target + JSON verification). The TLS/ACME finding above is not a deviation in the sense of unauthorized scope change — it is a re-confirmation of a pre-existing, already-flagged blocker, surfaced incidentally by the one smoke-test run this task's boundaries explicitly permit ("You may run a single smoke Playwright spec to sanity-check your own wiring").

## Lessons applied

- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`**: the TLS/ACME gap is exactly the "requires architectural changes or violates explicit scope_boundaries" carve-out this lesson names — routed to the human via this handoff rather than silently patched with `ignoreHTTPSErrors`.
- **`host-vs-container-path-discipline`** (verification habit, not a path change this iteration): confirmed the fix by checking both the WP-CLI-internal view (`wp rewrite list`) and the actual HTTP-serving path through nginx (`curl` against the live domain) rather than trusting the WP-CLI check alone — the evaluator's own probe showed exactly this kind of internal/external mismatch is possible (its `/wp/wp-json/` vs the correct `/wp-json/` path).
- **`test-failures-never-out-of-scope`**: did not declare success on the strength of `wp option get permalink_structure` alone; ran the harder-to-fake DoS-of-truth checks (`wp rewrite list`, live `curl` against both domains with content-type assertions, a real namespace-route GET, and one live smoke Playwright dispatch) before writing this handoff.

## Coordination notes

- **For the evaluator**: pre-dispatch check 1 (Permalinks) should now pass on both sites. Re-running `npx playwright test` will very likely hit the TLS/self-signed-cert failure at the `setup-free`/`setup-premium` projects next (see finding above) — this is Deviation 2 from `generator-result-1.md`, unresolved, and outside this task's and this repo's control.
- **For the human**: the Cloudflare API token / zone config for `dev.tom-hopkins.com` needs to permit ACME DNS-01 `_acme-challenge` TXT record writes for the `sek.*` and `free.sek.*` subdomains (currently `REFUSED` from `craig.ns.cloudflare.com`), the same way it worked for the old `wp-component-editor.*` subdomains. Until that's fixed, Playwright (and any other TLS-validating HTTPS client) cannot complete a request against either dev site, even though the sites themselves are fully functional (confirmed via `curl -k` and WP-CLI throughout this and the prior iteration).
- Final domains/container names/Playwright project names are unchanged from `generator-result-1.md`'s Coordination notes — this iteration touched only the Makefile.
