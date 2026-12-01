# Review Result: e2e-3-review (iteration 1) — Phase 3 Fixture Infrastructure

## Summary

Phase 3 review completed. Report written to `.context/praxis/specs/automated-e2e-tests/reviews/phase-3-review.md` following the canonical three-section spine (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) plus a Phase 3-Specific Analyses appendix.

**Recommendation: APPROVE**

All three implementation tasks (e2e-3-1, e2e-3-2, e2e-3-3) are sound and structurally complete. All validation checks pass at review time. Tests-never-commit invariant verified live. Cross-source schema parity audit clean across five identifiers and seven sources. Acceptance criterion A4 is `Confirmed` with cross-task evidence in the spec's Assumption Validation Log.

The Phase 3-specific cross-task coordination concern (path-parity composition between e2e-3-1's mu-plugin and e2e-3-3's lifecycle scripts) was caught by e2e-3-3's evaluator at iteration 1 (Critical S7) and resolved at iteration 2 (env-var-primary / dirname-fallback pattern). The fix was structurally complete and verified at review time.

## Findings Tally

- Critical: 0
- High: 1 (H1, out-of-scope follow-up — see below)
- Medium: 2 (M1 plan-debt, M2 WP-CLI brittleness)
- Low: 3 (L1 escape posture observation, L2 theoretical, L3 process improvement)

### H1: PHP-FPM env-var propagation is not configured for either site

The single High finding routes a known and well-documented prerequisite to a follow-up task. It is explicitly OUT OF SCOPE for Phase 3 (docker-file modification was forbidden in the e2e-3-3 task prompt) and is documented inline in `tests/e2e/shared/global-setup.ts:19–33`, in the e2e-3-3 generator-result-1.md Coordination notes, and in the e2e-3-3 evaluator-result-2.md carry-forward 1.

**Verified at review time:**
- `docker exec wce_free_php_fpm sh -c 'echo "$WCE_E2E_FIXTURES"'` → empty
- `docker exec wce_premium_php_fpm sh -c 'echo "$WCE_E2E_FIXTURES"'` → empty
- `docker/{free,premium}-site/docker-compose.yml` `php-fpm.environment:` block forwards only `DB_NAME`, `WP_HOME`, `WP_SITEURL`
- `docker/{free,premium}-site/php/yz-custom-pool.conf` `env[]` directives forward the same three vars only
- CLI containers (`wce_{free,premium}_php_cli`) DO receive the var via `docker exec -e` — both report `PROPAGATED`

The runner-side `process.env['WCE_E2E_FIXTURES'] = '1'` set by `globalSetup` therefore does not reach the FPM workers that serve browser requests. With the mu-plugin mounted, browser requests would call the gate, find `getenv('WCE_E2E_FIXTURES')` returning `false`, and the file would `return` inert.

This must be addressed before e2e-6-1 begins; it does not block Phase 4 (route authoring). The remediation shape is documented in the review report's H1 section (docker-compose `environment:` extension + pool conf `env[]` extension; both with empty-default form to preserve A4 inertness in production).

## Validations Run

| Check | Status | Notes |
|-------|--------|-------|
| type-check | PASS | `tsc -b --noEmit` exit 0 |
| lint | PASS | `eslint .` exit 0 |
| tests | PASS | 110 files, 1761 tests passing |
| build | PASS | premium build complete in 2.42s |
| PHP tests | PASS | Free 377 + Premium 166 = 543 tests, all green |
| Lifecycle smoke | PASS | `WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free` → 1 passed, post-run state clean |
| lint-config sections | PASS | 2/2 (kitchen-sink-free, kitchen-sink-premium) |
| lint-config post-types | PASS | 1/1 (wce_e2e_test) |

## Section 2 + Section 3 Routings (non-blocking)

**Lesson candidates (Section 2):**
- New lesson: `playwright-globalsetup-failure-skips-globalteardown` (weight 3, testing) — captures the lifecycle quirk that drove e2e-3-3 iteration 1 → 2's Q2 fix
- New lesson: `docker-runner-env-var-propagation-is-three-layers` (weight 3, platform) — captures the H1 class of defect for future tasks introducing cross-runtime env vars
- Weight bump: `fixture-isolation-for-round-trip-tests` 4 → 5 (three Phase-3 applications across a phase boundary plus prior cef-5-3/cef-6-2 evidence)

**Template candidates (Section 3):**
- New template: `coding/playwright-lifecycle.md` (priority medium) — captures ESM path resolution, try/catch+rollback in globalSetup, idempotent overwrite-not-skip mount, finally-block teardown env-var cleanup
- New template: `coding/mu-plugin.md` (priority low) — captures env-gate-first ordering, no-namespace convention, hook timing reference, `function_exists` guards for theme-dependent helpers
- Handoff template change: add a standard "Coordination notes" section to `templates/handoffs/generator-result.md` for tasks that touch a sibling task's deliverable or surface a cross-task prerequisite
- Evaluator template change: extend the browser-checkpoints example with the WP-CLI `--skip-themes` brittleness note

## Pipeline Outcome Anticipation

The next pipeline step is the human-decision dispatch. Anticipated outcomes:

- **Decision 1 (Section 1: Code Findings):** APPROVE expected. The single High finding (H1) is out-of-scope by design; the human-decision likely routes it to a follow-up infrastructure task (or to the Phase 4 route's setup-prerequisites doc). M1, M2, L1–L3 are not blockers.
- **Decision 2 (Section 2: Lesson Recommendations):** ACCEPT expected for the two new lesson candidates and the weight bump on `fixture-isolation-for-round-trip-tests`. The lessons capture genuinely new patterns observed in Phase 3 not present in the existing index.
- **Decision 3 (Section 3: Template Catalogue Recommendations):** ACCEPT expected for the two new templates and the handoff/evaluator template extensions. The patterns are recurring (Phase 5/6/7 will likely re-author Playwright lifecycle scripts and may add more mu-plugins).

## Files Read During Review

Spec and plan:
- `.context/praxis/specs/automated-e2e-tests/spec.md`
- `.context/praxis/specs/automated-e2e-tests/project-plan.md` (Phase 3 section, lines 102–164)
- `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`
- `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`

Per-task handoffs:
- `tasks/e2e-3-1/handoffs/{generator-result-1,evaluator-result-1,documentation-result-1,process-reflection-generator}.md`
- `tasks/e2e-3-2/handoffs/{generator-result-1,evaluator-result-1,documentation-result-1,process-reflection-generator}.md`
- `tasks/e2e-3-3/handoffs/{generator-result-1,evaluator-result-1,generator-result-2,evaluator-result-2,documentation-result-1,process-reflection-generator}.md`
- `tasks/e2e-3-review/handoffs/task-creation-result.md`

Deliverable files:
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php`
- `tests/e2e/fixtures/.wce.yml`
- `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml`
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`
- `tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php`
- `tests/e2e/shared/global-{setup,teardown}.ts`
- `playwright.config.ts`
- `vite.config.ts`

Lessons:
- `.context/praxis/lessons/index.yaml`
- `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md`

Docker stack (for env-var propagation verification):
- `docker/{free,premium}-site/docker-compose.yml`
- `docker/{free,premium}-site/php/yz-custom-pool.conf`

## Verdict

```yaml
verdict: APPROVE
iteration: 1
report_path: .context/praxis/specs/automated-e2e-tests/reviews/phase-3-review.md
high_findings: [H1]
medium_findings: [M1, M2]
low_findings: [L1, L2, L3]
critical_findings: []
section_2_recommendations: 3  # 2 new lessons + 1 weight bump
section_3_recommendations: 4  # 2 new templates + 2 template extensions
phase_4_blocked: false
phase_6_blocked_by: [H1]
```

**Reason:** Phase 3 deliverables are sound. The cross-task coordination concern was caught and fixed within Phase 3 via the e2e-3-3 iteration 1 → 2 cycle. The single High finding (H1) is out-of-scope for Phase 3 by design and is well-documented as a known prerequisite. Phase 4 may begin immediately; H1 must be addressed before Phase 6.
