# Review-Fix Remediation Plan: e2e-3-review (Phase 3)

Scope per `human-decision-result-1.md`:
- Code: H1 (PHP-FPM env-var propagation), M1 (project-plan.md `.wce.yml` example), M2 (mu-plugin guard for missing Acorn under WP-CLI --skip-themes)
- Lessons: ACCEPT all three (2 new + 1 weight bump)
- Templates: ACCEPT all three (2 new + 2 extensions)

L1, L2, L3 are explicitly skipped.

## Code Fixes

### H1 — PHP-FPM env-var propagation (coordinated, four-file sweep + container reload)

Required to make `process.env.WCE_E2E_FIXTURES` and `process.env.WCE_E2E_FIXTURES_PATH` reach the FPM workers that serve browser requests. Three propagation layers must align: docker-compose `environment:` (so docker passes the host runner env into the container) + PHP-FPM pool conf `env[]` (so PHP-FPM forwards the var into PHP request env) + the runner's `process.env` assignments (already present in `tests/e2e/shared/global-setup.ts`).

| File | Change |
|---|---|
| `docker/free-site/docker-compose.yml` | Add `WCE_E2E_FIXTURES: ${WCE_E2E_FIXTURES:-}` and `WCE_E2E_FIXTURES_PATH: ${WCE_E2E_FIXTURES_PATH:-}` to BOTH `php-fpm.environment:` and `php-cli.environment:` blocks. Empty-default form preserves A4 inertness when the runner does not set the var. |
| `docker/premium-site/docker-compose.yml` | Same change to premium site (parity with free). |
| `docker/free-site/php/yz-custom-pool.conf` | Append `env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES` and `env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH` to the pool conf so FPM forwards them from the container env into PHP request env. |
| `docker/premium-site/php/yz-custom-pool.conf` | Same change to premium site (parity with free). |

After applying, restart the FPM containers so the new pool conf is read:
```
cd docker/free-site && docker compose restart php-fpm
cd docker/premium-site && docker compose restart php-fpm
```

(`docker compose restart` is reversible and acceptable; `docker compose down --volumes` is forbidden — would destroy MySQL data.)

Verification (per the prompt's IMPORTANT operational notes): after applying, `docker exec <fpm-container> env | grep WCE_E2E_FIXTURES` should report both vars when the Playwright runner has them set in the docker-compose-runner's environment. Also re-run `npm run lint:lifecycle-smoke` (`WCE_E2E_FIXTURES=1 ... npx playwright test --project=setup-free`) to confirm the gate fires and post-run state remains clean.

Shell-script-pattern compliance:
- Hardcoded credentials/domain names: NONE (the `${WCE_E2E_FIXTURES:-}` and `${WCE_E2E_FIXTURES_PATH:-}` use docker-compose's standard variable-with-default syntax; nothing is hardcoded).
- `sudo sh -c "echo ... >> ..."`: NOT NEEDED — pool conf and docker-compose changes are made via Edit tool against unprivileged files in the project tree (the user owns these files).
- Random salts: not applicable (no secrets generated).
- Hardcoded branch names: not applicable.

### M1 — project-plan.md `.wce.yml` example

Edit `.context/praxis/specs/automated-e2e-tests/project-plan.md` line 125 — change `single-path keys 'sections: views/blocks' and 'postTypes: post-types'` to `single-path keys 'sections: sections' and 'postTypes: post-types'`. Add a one-sentence annotation explaining the rationale.

### M2 — mu-plugin guard against missing Acorn under WP-CLI --skip-themes

Edit `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — wrap the `wp_loaded` callback in a `function_exists('app')` guard so the file does not fatal when WP-CLI runs with `--skip-themes` (Acorn never boots, `app()` is undefined). One additional line; no architectural change.

## Lesson Updates (Section 2 — all ACCEPT)

| Lesson | Action | Files |
|---|---|---|
| `playwright-globalsetup-failure-skips-globalteardown` (NEW) | Create detail file `lessons/playwright-globalsetup-failure-skips-globalteardown.md`; add entry to `lessons/index.yaml` (weight 3, category testing); increment `total_lessons` from 38 → 40. |
| `docker-runner-env-var-propagation-is-three-layers` (NEW) | Create detail file `lessons/docker-runner-env-var-propagation-is-three-layers.md`; add entry to `lessons/index.yaml` (weight 3, category platform). |
| `fixture-isolation-for-round-trip-tests` (BUMP) | Edit `lessons/index.yaml` to change weight from 4 → 5. |

`total_lessons` increments by exactly 2 (38 → 40) — the weight bump does not change the count.

## Template Updates (Section 3 — all ACCEPT)

| Template | Action |
|---|---|
| `templates/generator/playwright-lifecycle.md` (NEW) | Create new template covering ESM `__dirname` resolution, try/catch+rollback in globalSetup, idempotent overwrite-not-skip, finally-block teardown env-var cleanup, three-layer env-var propagation note, lifecycle-smoke validation pattern. Update `templates/composition-diagram.md` with an entry describing what it offers. |
| `templates/generator/mu-plugin.md` (NEW) | Create new template covering env-gate-first ordering, `getenv()` not `$_ENV`, no-namespace convention, hook-timing reference (`init` for post types, `wp_loaded` for view-finder injection), `function_exists` guards for theme-dependent helpers. Update `templates/composition-diagram.md`. |
| `templates/handoff/generator-result.md` (EXTEND) | Add a standard "Coordination notes" section header (not currently present in the template) for cross-task / out-of-scope-discovered concerns. |
| `templates/evaluator/php-evaluator.md` (EXTEND) | Add a `--skip-themes` brittleness note to the browser-checkpoints / qualitative-feedback section: default to running smokes WITHOUT `--skip-themes`; if `--skip-themes` is required for isolation, the mu-plugin must guard against missing Acorn. |

## Validations to re-run

After all edits:
- `docker exec wce_free_php_fpm env | grep WCE_E2E_FIXTURES` (should report both vars only when they are set on the docker-compose runner's env; should be empty-string assignments otherwise — empty-default form, A4-preserving)
- `docker exec wce_premium_php_fpm env | grep WCE_E2E_FIXTURES` (parity check)
- `WCE_E2E_FIXTURES=1 docker exec -e WCE_E2E_FIXTURES=1 wce_free_php_fpm php -r 'echo getenv("WCE_E2E_FIXTURES");'` — confirms PHP receives the var via FPM after pool reload
- `npm run type-check && npm run lint && npm run test --` (sanity that the M2 PHP edit and M1 docs edit do not break TypeScript)
- The mu-plugin's `function_exists('app')` guard via a manual smoke (out of scope for review-fix mechanical re-run; documented in the handoff)

Out-of-scope observations: none anticipated; if the H1 verification surfaces a layer that needs additional work (e.g., container re-build is needed if the Dockerfile bakes a static FPM env), that is in scope per the human-decision (the human authorised modifying Docker config files for this fix).
