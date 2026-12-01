# Review Result: e2e-6-review (iteration 1)

## Recommendation

**APPROVE**

Phase 6 is approved. All six spot-check specs converge green; the multi-layer assertion shape is applied across save-path specs; the fixture-isolation runtime invariant holds end-to-end; both wall-clocks are massively under the 120 000 ms acceptance criterion (8142 ms free, 8994 ms premium — 14× headroom); the e2e-3-3 carry-forward S7 propagation chain is verified working.

## Report Location

Full review report written to:
`/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/reviews/phase-6-review.md`

## Section 1 — Code Findings (counts)

- **Critical**: 0
- **High**: 0
- **Medium**: 3 (M1 live-preview spec always skips; M2 `WP_DEBUG_DISPLAY=false` affects all dev sessions; M3 Vitest exclude not asserted)
- **Low**: 5 (L1 post-type Layer-2 assertion thin; L2 hardcoded REST_BASE; L3 conditional Layer-3 silent-skip; L4 `console.warn` not structured; L5 doc result deviation count typo)

None are blocking for Phase 7 entry.

## Section 2 — Lesson Recommendations (summary)

- **NEW LESSON CANDIDATE**: `host-vs-container-path-discipline` (medium priority) — host-side absolute paths are meaningless inside the container; verify both ends of a path-carrying env var are valid in their respective filesystems. Distinct from existing `docker-runner-env-var-propagation-is-three-layers` (which covers the var arriving, not the value making sense).
- **NEW LESSON CANDIDATE**: `playwright-spec-multi-layer-assertion-shape` (high priority) — companion to Section 3 Recommendation 1.
- **WEIGHT INCREASE**: `playwright-globalsetup-failure-skips-globalteardown` 3 → 4 (third concrete application across two phases).
- **WEIGHT INCREASE**: `subprocess-injection-via-args-array` 1 → 2 (second concrete application; emerging → repeated).
- Prescribed lessons applied effectively: `data-layer-context-flow`, `fixture-isolation-for-round-trip-tests`, `wp-apifetch-parse-false-rejects` (not-applicable-as-exercised but discipline honoured), `out-of-scope-validation` (seven applications), `acceptance-criteria`.

## Section 3 — Template Catalogue Recommendations (summary)

- **REC 1 (high)**: NEW `templates/generator/playwright-spec-multi-layer.md` — codifies the multi-layer assertion shape for spot-check / kitchen-sink Playwright specs. Reduces Phase 7 authoring burden.
- **REC 2 (medium)**: MODIFY `templates/evaluator/prompt.md` (or NEW `evaluator/playwright-dispatch.md`) — Phase 6 rewrote agent-browser-flavoured Phase 2 to Playwright-dispatch; codify.
- **REC 3 (medium)**: NEW `templates/evaluator/playwright-failure-taxonomy.md` — five recognisable failure shapes from Phase 6 iterations (ERR_NETWORK_CHANGED, strpos null, plain-permalinks, missing /wp/, Target page closed).
- **REC 4 (low)**: SHARPEN `templates/generator/playwright-spec.md` — selection-guidance block clarifying setup-spec vs multi-layer-test usage.
- **REC 5 (low, defer to Phase 8)**: developer documentation on permalink_structure requirement for both Docker sites.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exit 0 |
| Lint | PASS | `eslint .` exit 0 |
| Tests | PASS | 111 test files, 1775 tests; six new `.spec.ts` correctly excluded from Vitest |
| Build | PASS | `vite build` 2.50s |
| spot-check-free dispatch | PASS | wall-clock 8142 ms (per evaluator-result-8) |
| spot-check-premium dispatch | PASS | wall-clock 8994 ms (per evaluator-result-8) |
| Cleanup invariant | PASS | git status mu-plugins clean; git diff themes empty; no leftover `wce-e2e-fixtures.php` (re-verified during this review) |

## Phase-Specific Highlights

- **Carry-forward S7 (env-var-to-PHP-FPM-container propagation)**: CLOSED. Verified via iter-3 docker-exec smoke-test AND continuous validation via every save-path Layer-2 file read.
- **Multi-layer assertion shape**: applied across all four save-path specs. Free + premium section specs assert handle/label/category simultaneously; post-type variants are thinner (L1, informational).
- **Independent-spec discipline**: zero `describe.serial` matches across both new spec directories.
- **Premium-only routing**: live-preview spec correctly lives only under `tests/e2e/premium/`.
- **Cross-source schema parity**: no drift on `kitchen-sink-free`, `kitchen-sink-premium`, `wce_e2e_test`, fixture paths, or the shipping-theme exclusion.
- **Wall-clock headroom**: ≈14× under budget per environment.
- **Seven scope expansions (D1–D7)**: all pre-approved; each closed a real predecessor gap rather than papering over at spec layer; convergence pattern was empirically clean (no oscillation).

## Phase 7 Readiness

**GO**, with three carry-forward items:
1. M1 — reactivate the live-preview spec (currently always skips because `wce_e2e_test.yaml` lacks `preview: true`).
2. L1 — strengthen the post-type Layer-2 assertion when the kitchen-sink form exposes more fillable fields.
3. L2 — replace hardcoded REST_BASE constants with relative URLs against `page.request`'s baseURL.

Spot-check primitives (timestamp-suffixed handles, `fs.readFileSync` + `yaml`-content `toContain`, `page.request` for nonce-bearing REST, `globalSetup`/`globalTeardown` env-var propagation) are reusable as kitchen-sink substrate. POM deferral was sound for Phase 6; Phase 7 should plan explicit POM-extraction.

## Next Action

Human-decision step on this review:
1. Approve / Request-Changes / Block (recommendation: APPROVE)
2. Decide on Section 2 actions (two new lesson candidates + two weight increases)
3. Decide on Section 3 template-catalogue actions (five recommendations, priorities high/medium/low)

After human-decision, route to documentation step to mark `e2e-6-review` passed and update `tasks/index.yaml` / `progress/index.yaml`.
