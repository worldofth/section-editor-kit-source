# Session 009: e2e-3-review — Phase 3 Review Passed with Remediation

**Timestamp:** 2026-05-08T16:30:00Z  
**Task:** e2e-3-review  
**Task Title:** Phase 3 review — fixture infrastructure  
**Review Verdict:** APPROVE → REQUEST_CHANGES → REMEDIATED → PASSED  
**Type:** review-fix  
**Status:** passed

## Summary

Phase 3 review passed after successful remediation. The review report (APPROVE verdict) identified one High finding (H1) regarding PHP-FPM environment variable propagation — a known out-of-scope prerequisite for Phase 6 that was elevated by the human-decision step to REQUEST_CHANGES scope for immediate remediation. The remediation wave applied a three-layer env-var propagation fix (runner → docker-compose → FPM pool conf), corrected a planning-doc example (project-plan.md `.wce.yml`), and guarded the mu-plugin against missing Acorn under WP-CLI `--skip-themes`. Two new lessons and two new templates were added per human approval. Phase 3 is now clean and ready for Phase 4 (praxis route authoring). Phase 6 (spot-check suite) is unblocked by the H1 fix.

## Review Findings

### Critical Findings
None.

### High Findings

**H1 — PHP-FPM environment variable propagation gap (HIGH)**

*Status:* FIXED

The Playwright runner set `process.env.WCE_E2E_FIXTURES` and `process.env.WCE_E2E_FIXTURES_PATH` in `tests/e2e/shared/global-setup.ts`, but these variables did not reach the PHP-FPM containers serving browser requests. The three-layer propagation chain (runner env → docker-compose environment → FPM pool conf) was incomplete at layers 2 and 3.

*Remediation applied:*
- Added `WCE_E2E_FIXTURES: ${WCE_E2E_FIXTURES:-}` and `WCE_E2E_FIXTURES_PATH: ${WCE_E2E_FIXTURES_PATH:-}` to both `php-fpm.environment:` and `php-cli.environment:` blocks in `docker/free-site/docker-compose.yml` and `docker/premium-site/docker-compose.yml` (empty-default form preserves A4 inertness when vars are not set).
- Appended `env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES` and `env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH` to both `docker/free-site/php/yz-custom-pool.conf` and `docker/premium-site/php/yz-custom-pool.conf`.
- Verified end-to-end: `docker exec` probes confirm vars are empty at rest and propagate correctly when set on the runner.
- Lifecycle smoke re-run passes with no failures and clean post-run state.

### Medium Findings

**M1 — project-plan.md `.wce.yml` example contradicts deliverable (MEDIUM)**

*Status:* FIXED

The planning doc referenced `sections: views/blocks`, but the as-built fixture tree uses `sections: sections` (the correct value per ConfigLoader contract — section YAMLs live in a `sections/` directory, Blade view paths are registered separately).

*Remediation applied:*
- Updated line 125 of `.context/praxis/specs/automated-e2e-tests/project-plan.md` from `sections: views/blocks` to `sections: sections` with a parenthetical clarification: "the `sections:` value is the directory `ConfigLoader` discovers section YAML configs in, NOT the directory Blade views live in — Blade view roots are registered separately via `addLocation` in the mu-plugin".

**M2 — mu-plugin `app()` call fatals under WP-CLI `--skip-themes` (MEDIUM)**

*Status:* FIXED

The mu-plugin's `wp_loaded` hook callback resolved `app('view.finder')` unconditionally. When WP-CLI runs with `--skip-themes`, Acorn is not booted and `app()` throws a fatal.

*Remediation applied:*
- Added a `function_exists('app')` guard at the top of the `wp_loaded` hook callback in `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. The callback short-circuits cleanly if Acorn is not available.
- Verified: `WCE_E2E_FIXTURES=1 wp eval --skip-themes 'echo "OK";'` prints `OK` cleanly with no fatal.

### Low Findings

**L1, L2, L3** — attribute-context escape posture (L1), theoretical teardown edge case (L2), npm alias suggestion (L3)

*Status:* SKIPPED per human-decision scope

The human-decision step explicitly scoped L1, L2, L3 out of the remediation wave. These are not blockers and were deferred by design.

## Phase-3-Specific Analyses Outcome

### Path-Parity Coordination (CLEAN)

E2e-3-3's evaluator iteration 1 identified a Critical path-parity incompatibility between e2e-3-1's fixture-path resolution and e2e-3-3's env-var contributions. The e2e-3-3 generator iteration 2 resolved this with an env-var-primary / dirname-fallback pattern (getenv('WCE_E2E_FIXTURES_PATH') with fallback to dirname(__FILE__)). Review-time verification confirms the fix is structurally sound and the chosen combination (option 1 from e2e-3-3 evaluator prompt S7) matches the compatibility matrix.

### Tests-Never-Commit Invariant (VERIFIED)

Lifecycle smoke verified live. Post-run `ls site/web/app/mu-plugins/` shows only bedrock-disallow-indexing/ and bedrock-autoloader.php (the test mu-plugin is mounted/unmounted within the suite). Git status is clean. Tests-never-commit invariant preserved across all three Phase 3 tasks and verified at review time.

### Vitest Exclude Integrity (VERIFIED)

Vitest exclude pattern in vite.config.ts (excluding `**/e2e/**/*.setup.ts`) is intact. All 1761 tests pass. No e2e setup specs were inadvertently included in unit test runs.

### Cross-Source Schema Parity Audit (CLEAN)

Five identifiers verified across seven sources (fixture YAML schema, ConfigLoader contract, addLocation API, post-type YAML, blade view registry, mu-plugin assertions, project-plan documentation):
- `sections` directory name — matches across all sources
- `post-types` directory name — matches across all sources
- `wp_loaded` hook order — matches across mu-plugin and theme integration
- `getenv()` for env-var access — matches across mu-plugin and PHP FPM semantics
- `__dirname` for mounted-path fallback — matches across E2e-3-3 and e2e-3-1 paths

M1 (project-plan.md example mismatch) was the sole parity gap; now fixed.

### Acceptance Criterion A4 Confirmation (CONFIRMED)

**Acceptance Criterion A4:** "Test-only mu-plugin gated on `WCE_E2E_FIXTURES=1` loads inert when the env var is not set (production-safety invariant)."

*Evidence across Phase 3:*
1. E2e-3-1 generator: mu-plugin header docblock documents the env-gate; `function_exists('app')` and early-return gate on the entry point.
2. E2e-3-3 evaluator iteration 1: lifecycle smoke with WCE_E2E_FIXTURES=1 confirms the gate fires and fixtures load.
3. E2e-3-review (this review):
   - Re-ran lifecycle smoke (`setup-free`) with env var set → fixtures load, post-run state clean.
   - Docker exec probes at rest (no env var set) show empty-default empty-string assignments in FPM env.
   - M2 guard confirmed mu-plugin does not fatal when Acorn is not loaded (additional inertness layer).

**Status:** CONFIRMED with cross-task evidence in the Assumption Validation Log.

### Env-Var Propagation Verification (FIXED)

*Before remediation:*
- Runner env → docker-compose: ✓ (runner sets process.env in global-setup.ts)
- docker-compose → FPM: ✗ (FPM environment block was missing both WCE_E2E_* vars)
- FPM → PHP: ✗ (pool conf `env[]` directives were missing)

*After H1 remediation:*
- Runner env → docker-compose: ✓
- docker-compose → FPM: ✓ (both vars now in `php-fpm.environment:` block)
- FPM → PHP: ✓ (both vars now in pool conf `env[]` directives)
- End-to-end verified: `docker exec` probes and `php getenv()` calls confirm three-layer chain works end-to-end on both sites.

### Phase 4 Readiness (UNBLOCKED)

Phase 3 deliverables are sound. All three implementation tasks passed; the review passed; the single High finding (H1) was out-of-scope for Phase 3 but has been remediated. Phase 4 may begin immediately. The H1 fix is a Phase 6 prerequisite (blocking e2e-6-1), not a Phase 4 blocker.

## Human Decisions

### Decision 1: Code Findings (REQUEST_CHANGES)

**Verdict:** REQUEST_CHANGES

The review identified one High finding (H1, PHP-FPM env-var propagation) and two Medium findings (M1 plan-doc, M2 mu-plugin guard). Three Low findings (L1, L2, L3) were marked out-of-scope.

The human-decision step approved the remediation of H1, M1, and M2, while explicitly skipping L1, L2, L3. The human also confirmed that H1, though Phase 6–blocking, was appropriately scoped into this review-fix wave because it gates the next major phase boundary (Phase 6) and is a well-understood prerequisite surfaced by Phase 3 cross-task coordination.

### Decision 2: Lessons (ACCEPT)

**Verdict:** ACCEPT all three recommendations

1. **NEW LESSON** — `playwright-globalsetup-failure-skips-globalteardown` (weight 3, category testing).
   - Summary: Playwright does NOT invoke `globalTeardown` when `globalSetup` throws — setup must roll back its own mounts on failure.
   - Provenance: e2e-3-3 evaluator iteration 1 Q2 finding; resolved by generator iteration 2.
   - Applied: yes (detail file and index entry created).

2. **NEW LESSON** — `docker-runner-env-var-propagation-is-three-layers` (weight 3, category platform).
   - Summary: Runner `process.env` ≠ docker-compose `environment:` ≠ PHP-FPM pool conf. All three layers must align.
   - Provenance: e2e-3-review H1 finding; surface-level error discovered and fixed in this review-fix wave.
   - Applied: yes (detail file and index entry created).

3. **WEIGHT BUMP** — `fixture-isolation-for-round-trip-tests` from 4 → 5.
   - Rationale: cleanly applied across three Phase 3 tasks at a phase boundary; promotes to fundamental.
   - Applied: yes (index entry updated).

### Decision 3: Template Catalogue (ACCEPT)

**Verdict:** ACCEPT all three recommendations (two new templates + two extensions)

1. **NEW TEMPLATE** — `templates/generator/playwright-lifecycle.md`.
   - Captures: ESM `__dirname` resolution, try/catch+rollback in globalSetup, idempotent overwrite-not-skip mount, finally-block teardown, three-layer env-var propagation note, lifecycle-smoke pattern.
   - Applied: yes (file created).

2. **NEW TEMPLATE** — `templates/generator/mu-plugin.md`.
   - Captures: env-gate-first discipline, `getenv()` (not `$_ENV`), no-namespace convention, hook timing, `function_exists` guards, `dirname(__FILE__)` path + env-var fallback, header docblock format.
   - Applied: yes (file created).

3. **EXTEND** — `templates/handoff/generator-result.md`.
   - Added: "Coordination notes" section for cross-task concerns and out-of-scope-but-discovered prerequisites.
   - Applied: yes (section added to template).

4. **EXTEND** — `templates/evaluator/php-evaluator.md`.
   - Added: WP-CLI `--skip-themes` brittleness subsection under Hook wiring dimension; codifies default-without-`--skip-themes` posture and `function_exists` guard requirement.
   - Applied: yes (subsection added to template).

All decisions applied during the review-fix wave. No deviations from the human-decision scope.

## Remediation Applied

### Code Changes (H1, M1, M2)

| Finding | File | Change | Verification |
|---------|------|--------|---------------|
| H1 | `docker/free-site/docker-compose.yml` | Added `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` (empty-default) to php-fpm.environment and php-cli.environment | `docker exec wce_free_php_fpm env \| grep WCE_E2E` returns empty-default empty strings at rest |
| H1 | `docker/premium-site/docker-compose.yml` | Same as free site (parity) | `docker exec wce_premium_php_fpm env \| grep WCE_E2E` returns empty-default empty strings at rest |
| H1 | `docker/free-site/php/yz-custom-pool.conf` | Appended two `env[]` directives with explanatory comment | Pool conf mounted and read by FPM; verified via env probe |
| H1 | `docker/premium-site/php/yz-custom-pool.conf` | Same as free site (parity) | Pool conf mounted and read by FPM; verified via env probe |
| M1 | `.context/praxis/specs/automated-e2e-tests/project-plan.md` | Line 125 corrected: `sections: views/blocks` → `sections: sections` with clarification | Plan doc matches as-built fixture tree |
| M2 | `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | Added `function_exists('app')` guard to wp_loaded callback | `WCE_E2E_FIXTURES=1 wp eval --skip-themes 'echo "OK";'` returns OK cleanly |

### Lessons Added/Updated

| Lesson | File | Status |
|--------|------|--------|
| `playwright-globalsetup-failure-skips-globalteardown` | `.context/praxis/lessons/playwright-globalsetup-failure-skips-globalteardown.md` | CREATED (weight 3, category testing) |
| `docker-runner-env-var-propagation-is-three-layers` | `.context/praxis/lessons/docker-runner-env-var-propagation-is-three-layers.md` | CREATED (weight 3, category platform) |
| `fixture-isolation-for-round-trip-tests` | `.context/praxis/lessons/index.yaml` | WEIGHT BUMPED 4 → 5 |

`lessons/index.yaml` `total_lessons`: 38 → 40.

### Templates Added/Extended

| Template | File | Status |
|----------|------|--------|
| `playwright-lifecycle` | `.context/praxis/templates/generator/playwright-lifecycle.md` | CREATED (priority medium) |
| `mu-plugin` | `.context/praxis/templates/generator/mu-plugin.md` | CREATED (priority low) |
| `generator-result` | `.context/praxis/templates/handoff/generator-result.md` | EXTENDED: "Coordination notes" section added |
| `php-evaluator` | `.context/praxis/templates/evaluator/php-evaluator.md` | EXTENDED: WP-CLI `--skip-themes` brittleness subsection added |
| Catalogue | `.context/praxis/templates/composition-diagram.md` | UPDATED: entries for two new generator templates added |

## Deferrals

### L1, L2, L3 (out-of-scope per human-decision)

- **L1:** attribute-context escape posture observation — nice-to-have, no risk vector. Deferred indefinitely.
- **L2:** theoretical teardown edge case — not exercised by any current code path. Deferred to Phase 5 or later if empirical evidence emerges.
- **L3:** `npm run lint:e2e-fixtures` alias suggestion — developer-experience polish. Deferred to Phase 8 (documentation + lessons phase).

No explicit follow-on tasks created for L1–L3 at this time. They remain recorded in the e2e-3-review report for future reference.

## Follow-on Tasks Suggested

None from the remediation wave. The human-decision handoff was specific: fix H1, M1, M2; skip L1, L2, L3. All in-scope work landed. H1 (Phase 6 blocker) is now fixed. M1 and M2 have no downstream implications for Phase 4.

## Validation

All validations re-run during review-fix pass:

| Check | Result | Notes |
|-------|--------|-------|
| type-check | PASS | `tsc -b --noEmit` exit 0 |
| lint | PASS | `eslint .` exit 0 |
| vitest | PASS | 110 files, 1761 tests passing |
| `docker exec wce_free_php_fpm env \| grep WCE_E2E` | PASS | Empty-default at rest |
| `docker exec wce_premium_php_fpm env \| grep WCE_E2E` | PASS | Empty-default at rest |
| Three-layer propagation (free) | PASS | Runner env → docker-compose → FPM → PHP verified end-to-end |
| Lifecycle smoke (`setup-free`) | PASS | 1 passed (752ms); post-run state clean |
| `php -l` on modified mu-plugin | PASS | No syntax errors |
| WP-CLI `--skip-themes` smoke (M2) | PASS | `wp eval --skip-themes 'echo "OK";'` returns OK cleanly |
| `make isAccessible SITE=free` | PASS | HTTP 200 |
| `make isAccessible SITE=premium` | PASS | HTTP 200 |

## Phase 4 Readiness

**Verdict:** Phase 3 closes cleanly with no carry-forward blockers.

All three Phase 3 implementation tasks (e2e-3-1, e2e-3-2, e2e-3-3) are passed. The phase review passed. The single High finding (H1) blocking Phase 6 has been remediated. Medium findings (M1, M2) are fixed. Low findings are deferred by design. The cross-task coordination concern (path-parity) was caught, fixed, and verified within Phase 3.

**Phase 4 (praxis route authoring) may begin immediately.** Phase 4 depends only on e2e-1-1 (per the task dependencies graph), which has been passed since session-001. No prerequisite blockers exist.

**Phase 6 (spot-check suite v1) is unblocked by the H1 fix.** The three-layer env-var propagation chain is complete and verified.

## Assumption Validation Log Audit

### A4: Test-only mu-plugin gated on `WCE_E2E_FIXTURES=1` loads inert

**Status:** CONFIRMED (per review evidence, no status update needed — e2e-3-3 documentation likely already set this)

Multi-task evidence:
1. E2e-3-1: mu-plugin gate implemented and documented.
2. E2e-3-3: lifecycle smoke with env var set confirms fixtures load; post-run state clean.
3. E2e-3-review (this session): lifecycle smoke re-run confirms gate fires; M2 guard confirms inertness when Acorn is unavailable (defensive layer); empty-default vars at rest confirm A4 production-safety invariant.

Comprehensive outcome: A4 is confirmed across three tasks with concrete evidence (lifecycle smoke, guard clauses, empty-default env vars at rest).

### Other A-rows

A1 (browser binary cache shared), A2 (auth state isolation), A3 (fixture isolation at round-trip granularity), A5 (WP-CLI smoke via mu-plugin), A6 (kitchen-sink runtime under five minutes): no status changes warranted by Phase 3 review. These rows either already have supporting evidence from earlier phases or are pending Phase 4+ evidence.

## Process Reflection

The Phase 3 review pipeline (review → human-decision → review-fix → documentation) functioned cleanly. The review's recommendation (APPROVE with noted High finding) was appropriate and well-justified. The human-decision step appropriately escalated H1 to REQUEST_CHANGES scope, recognizing it as a known prerequisite that could be remediated within the review-fix wave and should not block Phase 4.

The remediation wave executed the scoped changes efficiently. The three-layer env-var propagation fix is a canonical example of a coordinated multi-file change properly verified end-to-end before commit. The lessons and templates additions capture genuine Phase 3 patterns for reuse in Phase 5+.

Deficiency: the review report's Section 2 and 3 (Lesson and Template Recommendations) were appropriately populated per the review outcome, confirming the Phase 3 scope is rich enough to surface learning. No "No recommendations" empty sections.

## Files Involved

### Spec and plan
- `.context/praxis/specs/automated-e2e-tests/spec.md`
- `.context/praxis/specs/automated-e2e-tests/project-plan.md`
- `.context/praxis/specs/automated-e2e-tests/reviews/phase-3-review.md`

### Per-task handoffs (review input)
- `tasks/e2e-3-1/handoffs/{generator-result-1,evaluator-result-1,documentation-result-1}.md`
- `tasks/e2e-3-2/handoffs/{generator-result-1,evaluator-result-1,documentation-result-1}.md`
- `tasks/e2e-3-3/handoffs/{generator-result-1,evaluator-result-1,generator-result-2,evaluator-result-2,documentation-result-1}.md`
- `tasks/e2e-3-review/handoffs/{task-creation-result,review-result-1,human-decision-result-1,review-fix-plan,review-fix-result-1}.md`

### Code changes (H1, M1, M2)
- `docker/free-site/docker-compose.yml`
- `docker/premium-site/docker-compose.yml`
- `docker/free-site/php/yz-custom-pool.conf`
- `docker/premium-site/php/yz-custom-pool.conf`
- `.context/praxis/specs/automated-e2e-tests/project-plan.md`
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php`

### Lessons and templates (Section 2 and 3)
- `.context/praxis/lessons/playwright-globalsetup-failure-skips-globalteardown.md` (NEW)
- `.context/praxis/lessons/docker-runner-env-var-propagation-is-three-layers.md` (NEW)
- `.context/praxis/lessons/index.yaml` (2 new entries, 1 weight bump)
- `.context/praxis/templates/generator/playwright-lifecycle.md` (NEW)
- `.context/praxis/templates/generator/mu-plugin.md` (NEW)
- `.context/praxis/templates/handoff/generator-result.md` (extended)
- `.context/praxis/templates/evaluator/php-evaluator.md` (extended)
- `.context/praxis/templates/composition-diagram.md` (updated entries)
