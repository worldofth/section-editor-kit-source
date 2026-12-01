# Docker runner env-var propagation is three layers

**What we learned**: `process.env.X = 'value'` set on a Node-side runner does NOT reach a containerised PHP/Python/Ruby process unless three propagation layers are configured. Mutating only the runner side is a silent half-measure: unit tests and integration tests that don't span the runtime boundary will pass while the var silently disappears between processes. Document all three layers in a single check at the time the env var is introduced.

The three layers, in order:

1. **Runner-side `process.env` assignment** — e.g., Node's `process.env['WCE_E2E_FIXTURES'] = '1'` in a Playwright `globalSetup`. This makes the var visible to the docker-compose CLI when invoked from that runner process.

2. **docker-compose `environment:` block** — the service definition must declare the var (typically with `${VAR:-}` empty-default form). Without this, docker-compose does not pass the runner's env into the container's process tree, regardless of what the runner sets.

3. **Language-runtime worker-pool configuration** — the language runtime's pool/worker config explicitly forwards the var into the request env. For PHP-FPM this is the pool conf's `env[VAR] = $VAR` directive; for gunicorn it is `--env`/`raw_env`; for Puma it is `before_fork` ENV-passing. Without this, even a var present in the container's process env is cleared at request time when FPM (or equivalent) sanitises the per-request environment.

If any layer is missing, the defect is invisible to per-process tests because nothing inside the container "knows" the var was supposed to arrive — it just isn't there. The class of defect is invisible to type-check, lint, unit tests, and PHP unit tests; only an end-to-end probe across the runtime boundary surfaces it.

**Origin story**: `automated-e2e-tests` Phase 3 review (e2e-3-review) verified empirically that `process.env.WCE_E2E_FIXTURES` set by `tests/e2e/shared/global-setup.ts` did not reach the Docker FPM containers serving browser requests. Both `wce_free_php_fpm` and `wce_premium_php_fpm` returned empty strings for `WCE_E2E_FIXTURES`. Inspection of `docker/{free,premium}-site/docker-compose.yml` showed the `php-fpm.environment:` block forwarded only `DB_NAME`, `WP_HOME`, `WP_SITEURL`. Inspection of `docker/{free,premium}-site/php/yz-custom-pool.conf` showed the pool `env[]` directives forwarded the same three. The runner's `process.env` was set; the container's env had nothing.

The H1 finding routed the fix to the review-fix step. Fix shape (now landed):

```yaml
# docker/{free,premium}-site/docker-compose.yml — php-fpm.environment:
WCE_E2E_FIXTURES: ${WCE_E2E_FIXTURES:-}
WCE_E2E_FIXTURES_PATH: ${WCE_E2E_FIXTURES_PATH:-}
```

```ini
; docker/{free,premium}-site/php/yz-custom-pool.conf
env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES
env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH
```

The `${VAR:-}` empty-default in docker-compose is load-bearing — when the runner does not set the var (production), the container receives an empty string, the pool forwards an empty value to PHP, `getenv()` returns `''`, and any `!== '1'` gate closes correctly. This preserves the inertness invariant: the propagation chain costs nothing at rest and only "lights up" when the runner explicitly sets the var.

**When it applies**:
- Any task that introduces an env var consumed across a runtime boundary (Node→PHP, Node→Python, host→container, runner→worker).
- Any test infrastructure that uses an env var as a feature flag for code that runs inside a container served via FPM/uwsgi/gunicorn.
- Any developer-experience flag that needs to reach an in-container process (e.g., debug toggles, fixture switches, mock-vs-real backends).

**Counter-examples**:
- Vars consumed only by the host-side runner (e.g., a Playwright-only timeout flag, a Node-only debug flag) — no propagation needed; `process.env.X` is sufficient.
- Vars consumed only by the docker-compose CLI itself (e.g., `COMPOSE_PROFILES`) — they are read by the CLI, not forwarded into containers.
- Vars set in `.env` files at the docker-compose level — these go through layer 2 by default but still need layer 3 for PHP-FPM (`env[VAR] = $VAR`).

**Formal procedure**: When introducing an env var that must reach in-container code, run a three-layer compatibility check at authoring time:

1. Read the runner-side assignment (e.g., `tests/e2e/shared/global-setup.ts`).
2. Confirm the docker-compose `environment:` block forwards it (with `${VAR:-}` empty-default unless a hardcoded value is intentional).
3. Confirm the language-runtime pool/worker conf forwards it (e.g., PHP-FPM `env[VAR] = $VAR`).

Verification end-to-end: with the runner's env-var set, `docker exec <fpm-container> env | grep VAR` should report the value. For PHP request env specifically, the container's process env is necessary but not sufficient — `getenv()` inside an FPM-served request reads a sanitised environment that is repopulated only via `env[]` directives.

If any layer is missing, the var silently does not reach in-container code, and the test that should exercise the gated behaviour will instead silently exercise the inert path.

**Validation**: One incident (e2e-3-review H1) verified empirically with `docker exec` probes; remediation re-verified end-to-end at review-fix-1 (env vars confirmed in FPM container's env after recreation; PHP `getenv()` returns the runner-supplied values). Pattern is established (weight 3); likely to recur in any future task introducing host→container env-var propagation.
