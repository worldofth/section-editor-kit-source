---
human_decision_step_version: 1
generated_at: 2026-05-08T15:45:00Z
review_report: .context/praxis/specs/automated-e2e-tests/reviews/phase-3-review.md
review_handoff: .context/praxis/specs/automated-e2e-tests/tasks/e2e-3-review/handoffs/review-result-1.md
---

# Human Decision Result: e2e-3-review (Phase 3)

## Decision 1: Code Findings

**Verdict:** `REQUEST_CHANGES`

**Scope:** Fix H1, M1, M2. Skip the three Low findings (L1, L2, L3) — they are explicitly out of scope for this review-fix pass.

### Findings to address

- **H1 — PHP-FPM env-var propagation gap (HIGH)**
  - Container-side configuration is missing: `process.env.WCE_E2E_FIXTURES` and `process.env.WCE_E2E_FIXTURES_PATH` are set on the Playwright runner but neither propagates to the Docker FPM containers. Both FPM containers' pool confs only forward `DB_NAME`, `WP_HOME`, and `WP_SITEURL`.
  - Required action: forward `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` from the Playwright runner to PHP-FPM. The propagation is three-layered: runner env → docker-compose `environment:` (or override file) → PHP-FPM pool conf `env[]` directives. All three layers must be addressed.
  - Affected files (exact paths to be confirmed by review-fix agent during work):
    - `docker/free-site/php/yz-custom-pool.conf` (or equivalent FPM pool conf)
    - `docker/premium-site/php/yz-custom-pool.conf` (or equivalent)
    - docker-compose configuration that defines the FPM service environment for both sites
  - Verification: after the change, `docker exec <fpm-container> env | grep WCE_E2E_FIXTURES` should report both vars when the Playwright runner has them set; the lifecycle smoke that exercises `wpce/theme_directory` (or a new minimal smoke at review-fix time) should confirm the mu-plugin's gate fires inside the container.
  - This finding is required-fix-now because it gates Phase 6 (e2e-6-1) — leaving it unfixed would block the next phase boundary.

- **M1 — `project-plan.md` `.wce.yml` example contradicts deliverable (MEDIUM)**
  - The plan's `.wce.yml` example references `sections: views/blocks` whereas the as-built deliverable uses `sections: sections` (correct per the ConfigLoader contract — section YAMLs live at `sections/`, Blade view paths are registered separately via `addLocation()`).
  - Required action: update the `.wce.yml` example in `.context/praxis/specs/automated-e2e-tests/project-plan.md` (and any sibling planning docs) to match the as-built shape, with a brief inline annotation explaining the rationale (`sections:` is the YAML-discovery directory; Blade view roots are registered via `addLocation`, not via this key).
  - Verification: re-read the updated section; ensure no other plan/spec doc still shows the old `views/blocks` value.

- **M2 — `app('view.finder')` fatals under WP-CLI `--skip-themes` (MEDIUM)**
  - `tests/e2e/mu-plugin/wce-e2e-fixtures.php` resolves `app('view.finder')` on `wp_loaded`. When the plugin is exercised under `wp eval --skip-themes`, Acorn is not booted and `app(...)` throws a fatal.
  - Required action: guard the `wp_loaded` callback so it short-circuits without raising when Acorn is not available. The minimum viable shape:
    - `if (!function_exists('app')) { return; }` at the top of the closure, or
    - wrap the resolution in a `try { $finder = app('view.finder'); } catch (\Throwable $e) { return; }` block.
  - Pick whichever shape composes more cleanly with the existing single-file mu-plugin style. Either form is acceptable; do not over-engineer.
  - Verification: `WCE_E2E_FIXTURES=1 wp eval --skip-themes 'echo "OK";'` (run via `make wp` or equivalent) should print `OK` cleanly with no fatal.

### Findings explicitly skipped (Low)

- **L1** — attribute-context escape posture observation. Skipped: nice-to-have only, no risk vector.
- **L2** — theoretical teardown edge case. Skipped: not exercised by any current code path.
- **L3** — `npm run lint:e2e-fixtures` alias. Skipped: developer-experience polish, defer.

The review-fix subagent must honour this scope verbatim — fix H1, M1, M2; do NOT touch L1, L2, L3.

---

## Decision 2: Lessons

**Verdict:** `ACCEPT` all three recommendations.

1. **NEW LESSON** — `playwright-globalsetup-failure-skips-globalteardown` (weight 3, category testing).
   - Summary: Playwright does NOT invoke `globalTeardown` when `globalSetup` throws — `globalSetup` must roll back its own mounts and side effects on failure (try/catch with cleanup).
   - Provenance: e2e-3-3 evaluator iteration 1 Q2 finding; resolved by generator iteration 2.

2. **NEW LESSON** — `docker-runner-env-var-propagation-is-three-layers` (weight 3, category platform).
   - Summary: Runner `process.env` ≠ docker-compose `environment:` ≠ PHP-FPM pool conf `env[]`. All three layers must be aligned for an env var to reach PHP runtime; mutating only the runner side is a silent half-measure.
   - Provenance: e2e-3-review H1 finding; surfaced by Phase 3 review and confirmed empirically (`docker exec env | grep WCE_E2E_FIXTURES` returned empty).

3. **WEIGHT BUMP** — `fixture-isolation-for-round-trip-tests` from 4 → 5.
   - Provenance: lesson cleanly applied across three Phase 3 tasks (e2e-3-1, e2e-3-2, e2e-3-3) at a phase boundary; promotes to fundamental.

---

## Decision 3: Template Catalogue

**Verdict:** `ACCEPT` all three recommendations.

1. **NEW TEMPLATE** — `templates/generator/playwright-lifecycle.md` (priority medium).
   - Captures globalSetup/globalTeardown patterns: ESM `__dirname` resolution, copy-mount + unlink + env-var lifecycle, try/catch + rollback discipline, the three-layer env propagation note, the lifecycle-smoke validation pattern.
   - Will inform Phase 6+ tasks that touch Playwright projects, fixtures, or per-site preflights.

2. **NEW TEMPLATE** — `templates/generator/mu-plugin.md` (priority low).
   - Captures mu-plugin shape conventions re-derived in e2e-3-1: env-gate-first discipline, `getenv()` not `$_ENV` (Docker PHP-FPM gotcha), no namespace, `dirname(__FILE__)` path discipline, env-var fallback for mounted-path scenarios, no premature side effects, header docblock format.

3. **EXTEND TEMPLATES**:
   - Add a standard "Coordination notes" section to `templates/handoff/generator-result.md` (capturing cross-task and out-of-scope-but-discovered concerns surfaced during generation).
   - Extend `templates/evaluator/php-evaluator.md` (or create a sibling note) with WP-CLI `--skip-themes` brittleness guidance for mu-plugin smoke checks (default to running smokes WITHOUT `--skip-themes`; if `--skip-themes` is required for isolation, the mu-plugin must guard against missing Acorn).

---

## Summary for the Orchestrator

- Decision 1 verdict: `REQUEST_CHANGES` — review-fix runs with scope `H1, M1, M2` (Low findings explicitly skipped).
- Decision 2 verdict: `ACCEPT` (all three lesson changes apply during review-fix).
- Decision 3 verdict: `ACCEPT` (all three template-catalogue changes apply during review-fix).

The review-fix step is now required (any non-APPROVE decision triggers it). After review-fix completes, the documentation step records the session and updates task indices.
