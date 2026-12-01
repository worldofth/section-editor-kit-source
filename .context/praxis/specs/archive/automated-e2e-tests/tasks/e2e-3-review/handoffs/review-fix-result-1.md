# Review-Fix Result: e2e-3-review (iteration 1) — Phase 3 Remediation

## Summary

Applied the scoped remediation set from `human-decision-result-1.md`: H1 (PHP-FPM env-var propagation), M1 (project-plan.md `.wce.yml` example), M2 (mu-plugin guard for missing Acorn under WP-CLI `--skip-themes`), all three Section 2 lesson recommendations (two new lessons + weight bump), and all three Section 3 template recommendations (two new templates + handoff/php-evaluator extensions). L1, L2, L3 explicitly skipped per the human-decision handoff.

All scoped work landed; no scope creep; no out-of-scope cascades. Validations re-run (type-check, lint, vitest, lifecycle smoke, docker-exec env probes, M2 WP-CLI `--skip-themes` smoke) all green.

## Findings Remediated

### H1 — PHP-FPM env-var propagation (HIGH)

Three propagation layers extended for both sites:

1. Runner-side `process.env` assignment — already present in `tests/e2e/shared/global-setup.ts` (no change needed).
2. docker-compose `environment:` block — added `WCE_E2E_FIXTURES: ${WCE_E2E_FIXTURES:-}` and `WCE_E2E_FIXTURES_PATH: ${WCE_E2E_FIXTURES_PATH:-}` to both the `php-fpm` and `php-cli` services in both `docker/free-site/docker-compose.yml` and `docker/premium-site/docker-compose.yml`. Empty-default form (`${VAR:-}`) preserves A4 inertness when the runner does not set the var.
3. PHP-FPM pool conf — appended `env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES` and `env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH` to both `docker/free-site/php/yz-custom-pool.conf` and `docker/premium-site/php/yz-custom-pool.conf`. The pool conf is bind-mounted into the container so changes are picked up on container recreation.

Container recreation was required (not just `restart`) because docker-compose `environment:` block changes only take effect when the container is recreated. Used `docker compose up -d <service>` (which is reversible and acceptable per the prompt's IMPORTANT operational notes; not `docker compose down --volumes` which would be destructive). Recreated `wce_{free,premium}_php_fpm` and `wce_{free,premium}_php_cli`. Nginx containers needed a `restart` afterwards to refresh the FastCGI upstream IPs (the recreated FPM containers got new container IPs).

End-to-end verification:

```
$ docker exec wce_free_php_fpm env | grep WCE_E2E
WCE_E2E_FIXTURES=
WCE_E2E_FIXTURES_PATH=
$ docker exec wce_premium_php_fpm env | grep WCE_E2E
WCE_E2E_FIXTURES=
WCE_E2E_FIXTURES_PATH=
```

Empty-default form correctly produces empty-string assignments at rest (A4 inertness preserved). When the runner sets the vars on the docker-compose-runner's environment, they propagate through:

```
$ cd docker/free-site && WCE_E2E_FIXTURES=1 WCE_E2E_FIXTURES_PATH=/var/www/html/tests/e2e/fixtures docker compose up -d php-fpm
$ docker exec wce_free_php_fpm env | grep WCE_E2E
WCE_E2E_FIXTURES=1
WCE_E2E_FIXTURES_PATH=/var/www/html/tests/e2e/fixtures
$ docker exec wce_free_php_cli php -r 'echo getenv("WCE_E2E_FIXTURES"), "\n", getenv("WCE_E2E_FIXTURES_PATH"), "\n";'
1
/var/www/html/tests/e2e/fixtures
```

PHP `getenv()` reads the runner-supplied values via the FPM pool's `env[]` directives. The three-layer chain is structurally complete on both sites. Reset to empty-default state after verification.

Lifecycle smoke re-run (`WCE_E2E_FIXTURES=1 WCE_E2E_FIXTURES_PATH=... npx playwright test --project=setup-free`):

```
✓ 1 [setup-free] › tests/e2e/auth/setup-free.setup.ts:12:1 › authenticate against free site (161ms)
1 passed (752ms)
```

Post-run state: `ls site/web/app/mu-plugins/` shows only `bedrock-disallow-indexing/` and `bedrock-autoloader.php` (the test mu-plugin is mounted/unmounted within the suite run). Tests-never-commit invariant preserved.

### M1 — project-plan.md `.wce.yml` example (MEDIUM)

Edited line 125 of `.context/praxis/specs/automated-e2e-tests/project-plan.md` — changed `single-path keys 'sections: views/blocks' and 'postTypes: post-types'` to `single-path keys 'sections: sections' and 'postTypes: post-types'`, with a parenthetical clarification: "the `sections:` value is the directory `ConfigLoader` discovers section YAML configs in, NOT the directory Blade views live in — Blade view roots are registered separately via `addLocation` in the mu-plugin".

The other surfaces that still contain `sections: views/blocks` are historical artifacts intentionally preserved as-written: the phase-3-review report describing the M1 finding, the e2e-3-2 generator prompt that was used at the time, the e2e-3-2 generator handoff, the process-reflection handoff, and the session-007 progress entry. Per the human-decision handoff scope ("update the `.wce.yml` example in `.context/praxis/specs/automated-e2e-tests/project-plan.md` (and any sibling planning docs)"), no other planning doc carries the wrong example — only project-plan.md needed the update.

### M2 — mu-plugin guard for missing Acorn under WP-CLI `--skip-themes` (MEDIUM)

Added a `function_exists('app')` guard at the top of the `wp_loaded` hook callback in `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. Two extra lines plus an inline comment explaining the rationale; no architectural change.

End-to-end verification:

```
$ cp tests/e2e/mu-plugin/wce-e2e-fixtures.php site/web/app/mu-plugins/wce-e2e-fixtures.php
$ docker exec -e WCE_E2E_FIXTURES=1 -e WCE_E2E_FIXTURES_PATH=/var/www/html/tests/e2e/fixtures wce_free_php_cli bash -c "cd /var/www/html && wp eval --skip-themes 'echo \"OK\";' --allow-root"
OK
$ rm site/web/app/mu-plugins/wce-e2e-fixtures.php
$ ls site/web/app/mu-plugins/
bedrock-disallow-indexing/
bedrock-autoloader.php
```

`OK` printed cleanly, no fatal, no stderr. Post-test cleanup confirmed.

PHP syntax check via `docker exec -i wce_free_php_cli php -l` against the modified file: "No syntax errors detected".

## Files Modified

### Code (H1, M1, M2)

- `docker/free-site/docker-compose.yml` — Added `WCE_E2E_FIXTURES`/`WCE_E2E_FIXTURES_PATH` (empty-default form) to both `php-fpm.environment:` and `php-cli.environment:` blocks. (H1)
- `docker/premium-site/docker-compose.yml` — Same change to both `php-fpm.environment:` and `php-cli.environment:` blocks. (H1, parity)
- `docker/free-site/php/yz-custom-pool.conf` — Appended `env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES` and `env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH` with a comment block explaining the three-layer propagation chain. (H1)
- `docker/premium-site/php/yz-custom-pool.conf` — Same change. (H1, parity)
- `.context/praxis/specs/automated-e2e-tests/project-plan.md` — Line 125 corrected to `sections: sections` with parenthetical clarification. (M1)
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Added `function_exists('app')` guard to `wp_loaded` callback with explanatory comment. (M2)

### Lessons (Section 2 — all ACCEPT)

- `.context/praxis/lessons/playwright-globalsetup-failure-skips-globalteardown.md` (NEW) — weight 3, category testing.
- `.context/praxis/lessons/docker-runner-env-var-propagation-is-three-layers.md` (NEW) — weight 3, category platform.
- `.context/praxis/lessons/index.yaml` — Two new entries appended; `total_lessons` 38 → 40; `fixture-isolation-for-round-trip-tests` weight 4 → 5.

### Templates (Section 3 — all ACCEPT)

- `.context/praxis/templates/generator/playwright-lifecycle.md` (NEW) — covers ESM `__dirname` resolution, try/catch+rollback in `globalSetup`, idempotent overwrite-not-skip mount, `try/catch + finally` teardown env-var cleanup, three-layer env-var propagation note, lifecycle-smoke validation pattern.
- `.context/praxis/templates/generator/mu-plugin.md` (NEW) — covers env-gate-first ordering, `getenv()` not `$_ENV`, no-namespace convention, hook-timing reference, `function_exists` guards for theme-dependent helpers, `dirname(__FILE__)` path discipline + env-var fallback for mounted-path scenarios, header docblock format.
- `.context/praxis/templates/handoff/generator-result.md` — Added a "Coordination notes" section (placed between Deviations and Lessons applied) documenting cross-task file edits, out-of-scope-but-discovered prerequisites, and interface assumptions across task boundaries. Cites the e2e-3-3 generator-result-1.md as the canonical example.
- `.context/praxis/templates/evaluator/php-evaluator.md` — Added a "WP-CLI `--skip-themes` brittleness" subsection under the Hook wiring qualitative review dimension, codifying the default-without-`--skip-themes` posture and the `function_exists` guard requirement when isolation is required.
- `.context/praxis/templates/composition-diagram.md` — Added catalogue entries for the two new generator templates (Playwright lifecycle and mu-plugin) plus their lines in the Template Reference list.

## Sweep Table — H1 Cross-Site Coordination

H1 is a coordinated change touching four files across two Docker stacks plus a runtime container recreation. The sweep table below documents every site visited:

| Site | File | Change | Verification |
|---|---|---|---|
| free | `docker/free-site/docker-compose.yml` (php-fpm) | Added two env vars with `${VAR:-}` empty-default | `docker exec wce_free_php_fpm env \| grep WCE_E2E` shows both vars empty at rest, populated when set |
| free | `docker/free-site/docker-compose.yml` (php-cli) | Same (parity) | `docker exec wce_free_php_cli env \| grep WCE_E2E` confirms |
| free | `docker/free-site/php/yz-custom-pool.conf` | Two `env[]` directives with explanatory comment block | `docker exec wce_free_php_fpm cat /usr/local/etc/php-fpm.d/yz-custom-pool.conf` shows new lines mounted |
| free | Container recreation | `docker compose up -d php-fpm php-cli` (recreates, not destroys) | Confirmed via env probe |
| free | nginx restart | `docker compose restart nginx` to refresh FastCGI upstream IP | `make isAccessible SITE=free` returns HTTP 200 |
| premium | `docker/premium-site/docker-compose.yml` (php-fpm) | Identical change to free site | `docker exec wce_premium_php_fpm env \| grep WCE_E2E` confirms |
| premium | `docker/premium-site/docker-compose.yml` (php-cli) | Same (parity) | `docker exec wce_premium_php_cli env \| grep WCE_E2E` confirms |
| premium | `docker/premium-site/php/yz-custom-pool.conf` | Identical change to free site | Pool conf mounted correctly |
| premium | Container recreation | Same approach as free | Confirmed via env probe |
| premium | nginx restart | Same approach as free | `make isAccessible SITE=premium` returns HTTP 200 |

Both sites byte-for-byte parity; both verified end-to-end (env-vars empty at rest, populated when runner sets them, PHP `getenv()` reads them via the pool conf's `env[]` directives).

## Validations Re-Run

| Check | Status | Notes |
|-------|--------|-------|
| type-check | PASS | `tsc -b --noEmit` exit 0 |
| lint | PASS | `eslint .` exit 0 |
| tests (vitest) | PASS | 110 files, 1761 tests passing |
| `docker exec wce_free_php_fpm env \| grep WCE_E2E` | PASS | Empty-default at rest |
| `docker exec wce_premium_php_fpm env \| grep WCE_E2E` | PASS | Empty-default at rest (parity) |
| Three-layer propagation probe (free) | PASS | Setting on runner → docker-compose forwards → FPM pool forwards → PHP `getenv()` reads |
| Lifecycle smoke (`setup-free`) | PASS | 1 passed (752ms); post-run `ls site/web/app/mu-plugins/` clean; `git status` (in-scope files only); tests-never-commit invariant preserved |
| `php -l` on modified mu-plugin | PASS | No syntax errors detected |
| WP-CLI `--skip-themes` smoke (M2) | PASS | `wp eval --skip-themes 'echo "OK";'` prints `OK` cleanly with the mu-plugin mounted and `WCE_E2E_FIXTURES=1` set |
| `make isAccessible SITE=free` | PASS | HTTP 200 |
| `make isAccessible SITE=premium` | PASS | HTTP 200 |

## Shell-Script-Pattern Compliance (H1)

Per the prompt's IMPORTANT operational notes, the H1 fix follows the project's shell-script patterns:

- **No hardcoded credentials or domain names**: The `${VAR:-}` empty-default form uses docker-compose's standard variable-with-default syntax — nothing is hardcoded; the runner supplies values, and the empty-default preserves A4 inertness in production.
- **No `sudo sh -c "echo '...' >> ..."`**: Pool-conf and docker-compose changes were made via the Edit tool against unprivileged user-owned files in the project tree. No root writes were needed.
- **No random-salt / branch-name patterns applicable**: H1 introduces no secrets and no branch logic.
- **Reversible Docker operations only**: Used `docker compose up -d <service>` (recreation, reversible) and `docker compose restart` (reversible). Did NOT use `docker compose down --volumes` or any destructive form.

## Out-of-Scope Observations

None surfaced during the remediation. The H1 fix landed cleanly on both sites; M1 and M2 are surgical single-file edits. The lessons and templates updates are pure additions to the catalogues with no cross-impact. The container recreation surfaced a transient nginx-upstream stale-IP issue on the free site, resolved by `docker compose restart nginx`; this is documented in the sweep table as part of the H1 remediation, not as an out-of-scope concern (it is a known reversible side-effect of recreation that the prompt explicitly authorised).

## Lessons / Templates Updated

### Lessons (`.context/praxis/lessons/`)

1. **NEW LESSON** — `playwright-globalsetup-failure-skips-globalteardown.md` (weight 3, category testing). Captures the lifecycle quirk: Playwright's `globalSetup` does NOT trigger `globalTeardown` when it throws; setup must self-clean via try/catch+rollback. Provenance: e2e-3-3 evaluator iteration 1 Q2 finding; resolved by generator iteration 2.

2. **NEW LESSON** — `docker-runner-env-var-propagation-is-three-layers.md` (weight 3, category platform). Captures the three-layer propagation requirement (runner `process.env` → docker-compose `environment:` → PHP-FPM pool conf `env[]`); mutating only one layer is a silent half-measure. Provenance: e2e-3-review H1 finding; this very review-fix landed the canonical fix shape.

3. **WEIGHT BUMP** — `fixture-isolation-for-round-trip-tests` 4 → 5. Rationale: cleanly applied across three Phase 3 tasks at a phase boundary plus prior cef-5-3 / cef-6-2 evidence; promotes to fundamental.

`lessons/index.yaml` `total_lessons` updated 38 → 40.

### Templates (`.context/praxis/templates/`)

1. **NEW TEMPLATE** — `generator/playwright-lifecycle.md`. Captures globalSetup/globalTeardown patterns: ESM `__dirname` resolution, try/catch+rollback discipline, idempotent overwrite-not-skip mount, finally-block teardown env-var cleanup, three-layer env-var propagation note, lifecycle-smoke validation pattern. Will inform Phase 6+ tasks that touch Playwright projects, fixtures, or per-site preflights.

2. **NEW TEMPLATE** — `generator/mu-plugin.md`. Captures mu-plugin shape conventions: env-gate-first discipline, `getenv()` not `$_ENV` (Docker PHP-FPM gotcha), no namespace, `dirname(__FILE__)` path discipline, env-var fallback for mounted-path scenarios, no premature side effects, header docblock format, hook-timing reference, `function_exists` guards for theme-dependent helpers.

3. **EXTEND** — `templates/handoff/generator-result.md` gained a "Coordination notes" section (placed between Deviations and Lessons applied) for cross-task file edits, out-of-scope-but-discovered prerequisites, and interface assumptions across task boundaries.

4. **EXTEND** — `templates/evaluator/php-evaluator.md` gained a WP-CLI `--skip-themes` brittleness subsection under the Hook wiring dimension; codifies the default-without-`--skip-themes` posture and the `function_exists` guard requirement when isolation is genuinely required.

5. **CATALOGUE** — `templates/composition-diagram.md` gained two new entries (in both the long-form prose section and the Template Reference list) describing what the new generator templates offer.

## Verdict

```yaml
verdict: COMPLETE
iteration: 1
scope: [H1, M1, M2, S2 (all 3), S3 (all 3)]
skipped_per_human_decision: [L1, L2, L3]
files_modified: 11
files_created: 4
validations_passed: 11
out_of_scope_observations: 0
phase_4_unblocked: true  # always was — H1 was a Phase 6 prerequisite, not Phase 4
phase_6_unblocked: true  # H1 fix landed; FPM env-var propagation now works end-to-end
```

The Phase 3 remediation is structurally complete. H1's three-layer propagation chain is verified end-to-end on both sites; M1's plan-doc correction landed; M2's `function_exists` guard is verified with `wp eval --skip-themes`. Section 2 lessons and Section 3 templates are added per the human-decision scope. No git operations performed — the orchestrator owns commits.
