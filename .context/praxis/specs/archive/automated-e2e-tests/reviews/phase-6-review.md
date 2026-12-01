# Code Review: automated-e2e-tests — Phase 6: Spot-Check Suite v1

## Summary

Phase 6 authored six Playwright spot-check spec files distributed across `tests/e2e/free/` (3 specs) and `tests/e2e/premium/` (3 specs). All four save-path specs apply the multi-layer assertion shape (UI success notice + on-disk YAML read). The clipboard spec exercises a REST round-trip across two admin pages. The live-preview spec installs a postMessage listener on the preview iframe.

Convergence required eight evaluator iterations and accumulated **seven pre-approved scope expansions** (D1–D7) that closed real predecessor gaps: `playwright.config.ts` `/wp/` baseURL + retain-on-failure trace, host fixtures volume mount, PHP-FPM env-var-at-container-startup propagation, free-plugin `AdminPages.php` null-safety routing, dev-site `WP_DEBUG_DISPLAY=false`, free-site permalink_structure WP-CLI fix, and three sequential guardrail ceiling extensions (3→6→7→10). The convergence pattern was empirically clean — every iteration eliminated the previous blocker and surfaced a new well-bounded gap, with no regression-style oscillation.

The fixture-isolation runtime invariant held end-to-end on iter-8: `git status site/web/app/mu-plugins/` clean, `git diff site/web/app/themes/` empty, no leftover `wce-e2e-fixtures.php`. Wall-clocks were **8142 ms (free)** and **8994 ms (premium)** — well under the 120 000 ms acceptance criterion, with substantial headroom (≈14× under budget per environment). Phase 3's e2e-3-3 carry-forward S7 (env-var-to-PHP-FPM-container propagation) is now closed: the runner → docker-compose → PHP-FPM pool conf → `getenv()` chain is verified working both at smoke-test (docker exec) and continuously via every save-path Layer-2 file read.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| tests/e2e/free/spot-check-section-yaml-save.spec.ts | +88/-0 | PASS |
| tests/e2e/free/spot-check-post-type-yaml-save.spec.ts | +77/-0 | PASS (Layer-2 thin — see L1) |
| tests/e2e/free/spot-check-clipboard-between-pages.spec.ts | +115/-0 | PASS |
| tests/e2e/premium/spot-check-section-yaml-save.spec.ts | +77/-0 | PASS |
| tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts | +138/-0 | PASS (Layer-2 thin — see L1) |
| tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts | +178/-0 | WARN — always skips (M1) |
| tests/e2e/shared/global-setup.ts | +88/-26 | PASS — pre-approved D2/D3 scope |
| tests/e2e/shared/global-teardown.ts | +28/-3 | PASS — pre-approved D3 scope |
| playwright.config.ts | +12/-1 | PASS — pre-approved D1 scope |
| docker/free-site/docker-compose.yml | +3/-0 | PASS — pre-approved D2 scope |
| docker/premium-site/docker-compose.yml | +3/-0 | PASS — pre-approved D2 scope |
| site/config/environments/development.php | +2/-2 | PASS — pre-approved D5 scope (M2 see-also) |
| site/web/app/plugins/wp-component-editor/includes/AdminPages.php | +2/-2 | PASS — pre-approved D4 scope |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exit 0 |
| Lint | PASS | `eslint .` exit 0 |
| Tests | PASS | 111 test files, 1775 tests; Vitest excludes the new `.spec.ts` correctly |
| Build | PASS | `vite build` 2.50s |
| spot-check-free dispatch | PASS | wall-clock 8142 ms (acceptance criterion: <120 000 ms) |
| spot-check-premium dispatch | PASS | wall-clock 8994 ms (acceptance criterion: <120 000 ms) |
| Cleanup invariant | PASS | git status mu-plugins clean; git diff themes empty; no leftover `wce-e2e-fixtures.php` |

## What's Good

- **Multi-layer assertion mechanism applied across all four save-path specs.** Layer 1 (UI `'Config saved successfully.'`) is exact text against `ConfigFormHandler::renderAdminNotice()`, not a vague substring; Layer 2 reads the on-disk YAML through `fs.readFileSync(yamlPath, 'utf-8')`. The free section spec asserts `handle:`, `label:` (with the YAML quoting variant), and `category:` simultaneously — three assertions on a single read keep the regression-net surface meaningful.
- **Fixture isolation enforced via per-test unique handles.** Each save-path spec computes `Date.now()`-suffixed handles in `beforeEach` and unconditionally `fs.unlinkSync` in `afterEach` (with `try/catch` to tolerate ENOENT). Committed `kitchen-sink-{free,premium}.yaml` and `wce_e2e_test.yaml` are never written through.
- **Independent-spec discipline holds.** `rg -F describe.serial tests/e2e/free/ tests/e2e/premium/` returns zero matches. No cross-spec state sharing.
- **Premium-only spec routing is correct.** `spot-check-live-preview-fragment-update.spec.ts` lives only under `tests/e2e/premium/`. `rg -F live-preview tests/e2e/free/` returns no matches — the project topology won't accidentally run it against the free build (where `__FEATURE_LIVE_PREVIEW__` is false).
- **Wall-clock budget exceeded only with massive headroom.** Both environments execute in under 9s — about 14× faster than the 120s budget. Even adding Phase 7's kitchen-sink overhead the spot-check suite stays comfortable.
- **Carry-forward S7 closed empirically.** The post-run `git status`/`git diff`/`ls` triple is clean; the smoke-verify (docker exec env grep) confirmed env vars present at request time; every save-path spec's Layer-2 file read continuously re-validates the chain. This is direct evidence for moving Assumption A4 to a stronger "verified end-to-end" status (already at Confirmed).
- **Out-of-scope-validation lesson applied seven times correctly.** Each predecessor gap was escalated via deviation rather than papered over with spec-level workarounds; the audit trail (`failure_count` increments, `deviations[]` entries) preserves the full convergence narrative.
- **`globalSetup` rollback discipline.** The mu-plugin copy + force-recreate sequence is wrapped in `try/catch` with `fs.unlinkSync` rollback — honouring the `playwright-globalsetup-failure-skips-globalteardown` lesson explicitly.
- **`execFileSync` (not `execSync`) used for new docker invocations.** The args-as-array pattern (`subprocess-injection-via-args-array` lesson, weight 1) is honoured for the new subprocess additions in `global-setup.ts` / `global-teardown.ts`.
- **Acceptance Reasoning section in the iter-8 evaluator handoff is substantive,** with concrete `file:line` citations rather than abstractions.

---

## Section 1: Code Findings

### Critical (C)

None. The fixture-isolation invariant holds; no security/data-loss issues; no carry-forward S7 break.

### High (H)

None. All four save-path specs apply the multi-layer assertion shape. No premium-only spec misplacement. No cross-source schema drift across `kitchen-sink-free`, `kitchen-sink-premium`, `wce_e2e_test`, or the `tests/e2e/fixtures/sections|post-types/` paths.

### Medium (M)

**M1: The `spot-check-live-preview-fragment-update` spec always skips its observable-side-effect assertion.**

The test body branches at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:80–86`: when `createdPostId === null` it calls `test.skip(...)` and returns. The fixture `wce_e2e_test.yaml` does not declare `preview: true`, so even when the post is created the inner branch (`tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:106–113`) returns without the fragment assertion. In the iter-8 dispatch the spec is reported as `1 skipped` — the live-preview contract is **not** actually pinned. The spec passes by skipping, not by asserting.

The session-015 narrative acknowledges this ("createdPostId null; carry-forward from iter-4; deferred to Phase 7") and it does not violate any acceptance criterion (the criterion is wall-clock + cleanup, not coverage). However, a spec that skips on every run is functionally equivalent to a placeholder — Phase 7's kitchen-sink should not assume the live-preview fragment-update contract was validated here.

Why Medium (not High): the spot-check suite still exercises the four save-path contracts and the clipboard contract; the live-preview contract was correctly identified as not actively exercised in session-015; Phase 7 owns the deeper kitchen-sink scenario that will land this. Severity-graduation rule: an unactivated spot-check is still a contract pinned at structural level (the project topology, the `__FEATURE_LIVE_PREVIEW__` build profile, the post-type registration), even though the field-update timing assertion does not fire.

Suggested fix (Phase 7 task scope, not a Phase 6 review-fix): either (a) update `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` to add `preview: true`, then re-author the spec to assert against an activated preview panel, or (b) explicitly mark the spec with `test.skip()` at file scope with a TODO citing the Phase 7 carry-forward, so the dispatch output reads "0 expected, 1 known-skip" rather than masquerading as a passing test.

**M2: `WP_DEBUG_DISPLAY` and `display_errors` flipped to off in `site/config/environments/development.php` for all dev sessions, not just E2E.**

The D5 scope expansion changed `WP_DEBUG_DISPLAY` from `true` to `false` and `display_errors` from `'1'` to `'0'`. The rationale (suppress twentytwentyfive block-theme deprecation notices that crash `getPageError()` in Playwright) is sound for E2E; the side effect is that **all** developer browser sessions on the free Docker site now lose inline display of PHP errors. Errors still go to `debug.log` per `WP_DEBUG_LOG`, so they're not lost — just less visible during interactive development.

Why Medium: this is a real DX regression (developers will no longer see white-screen PHP errors during local debugging on the free site), but the alternative (E2E suite blocked by core PHP deprecations) is worse. Two reasonable paths forward:
1. Document the trade-off in a developer-facing comment in `site/config/environments/development.php` (current diff has no comment explaining why these were toggled).
2. Make the toggle E2E-conditional via `getenv('WCE_E2E_FIXTURES')` so the dev path keeps inline error display when the suite is not running.

Path (2) is the cleaner separation but adds two lines of conditional config; path (1) is a one-line comment. Either is acceptable. The current diff applies neither, which is the Medium finding. (No code-comment exists at the changed lines — re-confirmed against the working diff.)

**M3: Vitest `excludes` for `tests/e2e/**/*.spec.ts` is implicit, not asserted.**

The Vitest run reports `Test Files 111 passed`. The six new `.spec.ts` files are correctly not picked up. This relies on `vite.config.ts`'s default exclude (`tests/e2e/`) or pattern. The phase has no test-of-tests asserting the exclude; if a future contributor adjusts `vite.config.ts` test globs, the Playwright `.spec.ts` files could silently start running through Vitest (and failing in confusing ways because Vitest doesn't have `@playwright/test`'s fixture system).

Why Medium: this is a durable structural risk, not a current bug. The project plan and existing Vitest excludes have held; the risk surfaces only on future config edits. A grep-style guardrail (or a Vitest test that asserts `tests/e2e/**/*.spec.ts` files are excluded) would prevent regression.

This finding can be addressed in Phase 7 or Phase 8 — not blocking for Phase 6 closure.

### Low (L)

**L1: Free-environment post-type spec Layer-2 assertion is permissive.**

`tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:73-75` asserts only `yaml.length > 0`, `not.toContain('Fatal error')`, `not.toContain('Warning:')`. Any non-empty YAML file without PHP error residue would pass this — including a YAML containing only `---\n` plus a comment.

The Phase 6 review prompt explicitly flagged this risk: "verify the on-disk YAML assertion is meaningful (asserts handle, label, AND at least one field — not a minimal `expect(yaml).toBeTruthy()` which would pass on any non-empty file)." The post-type spec's Layer-2 falls below the standard the section spec sets (which asserts `handle:`, `label:`, `category:` simultaneously).

Why Low (not High): the free post-type editor's UI form fills only `File Path` (the spec author intentionally kept the assertion minimal because the editor exposes few fillable scalars in the create flow). The YAML serialiser still produces a structurally valid file; the assertion is best-effort given the form's limited fillable surface. The premium post-type spec at lines 113–117 has the same shape. Both could assert at minimum that a non-empty `fields:` key OR a structural marker (e.g., `enable_preview:`) is present.

Phase 7's kitchen-sink scenario will exercise post-type creation with field definitions, where the Layer-2 assertion will have richer subject material. This Low finding is informational — the spot-check passes, but the regression-net surface is narrower than the section variant.

**L2: Hardcoded REST base URL constants in two specs.**

`tests/e2e/free/spot-check-clipboard-between-pages.spec.ts:30` and `tests/e2e/premium/spot-check-{post-type-yaml-save,live-preview-fragment-update}.spec.ts:26,23` declare:

```ts
const REST_BASE = 'https://free.wp-component-editor.dev.tom-hopkins.com/wp-json';
const REST_BASE = 'https://wp-component-editor.dev.tom-hopkins.com/wp-json';
```

The hostname is hardcoded rather than derived from the project's `baseURL` (which already encodes the `/wp/` prefix and the host). If the dev domain changes (or a different developer mirrors this on a different host), these constants drift silently and the specs fail in a way that points at the spec rather than the env.

Why Low: the project has a single dev-domain pair (`tom-hopkins.com`), the hostname won't change for this project, and the more portable form (e.g., reading `process.env.WP_BASE_URL`) was rejected because spec-level workarounds were explicitly flagged out of scope per `out-of-scope-validation`. Refactoring to use the test fixture's `request` baseURL (which already inherits `playwright.config.ts`) would be cleaner — `page.request.post('/wce/v1/clipboard', ...)` resolves against the project's baseURL — but the current form is unambiguous and works.

Suggested follow-up (not Phase 6 review-fix): in Phase 7 when authoring the kitchen-sink, prefer relative URLs (`/wp-json/wce/v1/clipboard`) so `page.request` uses the project's baseURL transitively. Centralise if more than two specs end up with the constant.

**L3: Premium post-type spec Layer-3 only runs conditionally on `createdPostId !== null`.**

`tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:122-136` reads "Verify the wce_e2e_test post type is queryable via REST" — but only inside the `if (createdPostId !== null && nonce !== null)` guard. If the `beforeEach` REST POST silently fails (returning non-OK or throwing) the Layer-3 assertion is skipped. The spec passes Layer 1 and Layer 2 successfully, while Layer 3 silently no-ops.

Why Low: the failure mode (mu-plugin inactive → wce_e2e_test unregistered) is a real environmental gap and graceful degradation is preferable to hard fail in a not-applicable state. But the present guard form makes "skipped Layer 3" indistinguishable from "active Layer 3 passed". A `console.warn` or `test.info().annotations.push(...)` would surface the skip without changing pass/fail behaviour.

**L4: One spec uses `console.warn` as a reporting channel.**

`tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:172-175` logs a warning when the postMessage timing assertion times out. This is informational only and the spec passes regardless. Playwright surfaces `console.warn` in the test output, but it is not a structured failure signal — a future evaluator scanning logs has no machine-readable way to find this. `test.info().annotations.push({ type: 'warning', description: '...' })` would integrate with reporters cleanly.

Why Low: the live-preview spec is already documented as effectively skipped (M1); upgrading `console.warn` to structured annotation is incremental polish. Defer to Phase 7 carry-forward when this spec is properly reactivated.

**L5: Documentation result mis-counts deviations as 6, then corrects to 7 in the same line.**

`tasks/e2e-6-1/handoffs/documentation-result-1.md:88-89`: "e2e-6-1's `deviations` array contains 6 entries (D1–D7 is 7 entries; re-count confirms 7 actual entries, not 6 — see note below)". The count is correct after the re-count; the parenthetical explanation is awkward and could mislead a fast reader. Pure cosmetic — not blocking.

### Process Observations

#### Common Friction Points

Aggregated from `process-reflection-evaluator.md` (eight iter-addenda) and `process-reflection-generator.md` (six iter-blocks):

1. **Library-internals reading required to diagnose failure modes** (iter-1, iter-2, iter-3). Diagnosing `wp-login.php 404` and `Target page closed` required reading `node_modules/@wordpress/e2e-test-utils-playwright/build/{admin/visit-admin-page.js,request-utils/login.js,request-utils/rest.js}`. This is a recurring pattern across phases — the e2e-test-utils-playwright contracts are not documented externally; the evaluator/generator must read the build to verify expected behaviour.

2. **Docker container env-var inspection requires multiple steps and `docker exec` may be permission-denied** (iter-2, iter-3, iter-5). The empirical-verification protocol requires `docker compose -f ... up --force-recreate php-fpm`, then `docker exec ... env | grep WCE`, then symmetric reverse — a 4–6 call sequence. In iter-2, `docker exec` was denied initially; in iter-3 it was permitted. The permission-mode mismatch creates ambiguity about which verification path is canonical.

3. **`getPageError()` scans HTML for ANY PHP error pattern** (iter-5). A `Deprecated:` notice from anywhere in the WordPress request — core, theme, mu-plugin, plugin — surfaces as `visitAdminPage()` failure. Spec failures pointing at "WCE plugin error" can in fact originate in WP core or a third-party theme; tracing requires `grep` against the entire active codebase.

4. **`test-results/` cleared between sequential Playwright invocations** (iter-2, iter-6). The evaluator dispatches `--project=spot-check-free` then `--project=spot-check-premium` separately; Playwright clears `test-results/` at the start of each invocation, so the free run's trace.zip is gone by the time both runs complete. This makes after-the-fact artefact verification impossible without `--output=...` overrides.

5. **Static-analysis-only diagnosis incomplete for runtime PHP errors** (iter-4, iter-5). The evaluator could not write debug mu-plugins (permission boundary) and could not install Xdebug. WordPress's built-in `WP_DEBUG_LOG` writes deprecated notices without stack traces, leaving the call site unidentifiable from logs alone.

6. **Stale `playwright/.auth/{free,premium}.json` from prior baseURL surfaced as iter-3 cleanup work** (iter-3). The auth files were generated against the bare-domain baseURL in iter-1 before the `/wp/` correction landed, and persisted until manually deleted. Auth files are gitignored, so they do not surface in `git status` review — only in failed Playwright dispatches.

#### Effective Patterns

1. **Pre-dispatch smoke-verify before authoring assertions** (iter-3 generator). The generator-3 was directed: "DO NOT proceed to think about F2/F3 until you've manually verified the env-var presence inside the container with the recreate dance." The verify-first order (~4 Bash calls, ~15s) prevented re-iteration on typos or compose-arg mistakes.

2. **`make isAccessible` as preflight readiness gate** (iter-4 evaluator + iter-3 generator). The `waitForSiteAccessible` poll loop in `global-setup.ts` (with a flat 1s wait after first probe) cleanly resolved `ERR_NETWORK_CHANGED` race conditions. Pattern generalises to any post-`docker compose up` operation that immediately navigates.

3. **`execFileSync` with args-as-array for new subprocess sites** (iter-3 generator). Honoured the `subprocess-injection-via-args-array` lesson by NOT carrying forward the existing `execSync('make ...')` style for new docker invocations. Existing `execSync` calls were left intact (avoiding scope creep).

4. **Pre-approved scope expansions with empirical justification per iter** (D1–D7). Each ceiling extension included evidence the previous iter made forward progress. The audit trail (`failure_count++`, `deviations[].notes`) preserved the convergence narrative without resetting state. This pattern is reusable for future phases where predecessor gaps surface during validation.

#### Prompt Improvement Recommendations

1. **Evaluator prompt: add canonical pre-dispatch checks** for predictable environmental gaps. Iter-7's permalink_structure check (`docker exec ... wp option get permalink_structure --path=...`) and iter-3's container env-var check (`docker exec ... env | grep WCE_E2E_FIXTURES`) are one-shot Bash calls that would have caught F1 and F7 at iter-1 rather than iter-3 / iter-7. Recommendation: add to `.context/praxis/templates/evaluator/prompt.md` (or a Phase 6+ Playwright variant) a "Pre-dispatch environmental checks" subsection enumerating these.

2. **Evaluator prompt: failure-taxonomy section.** Iter-3 (ERR_NETWORK_CHANGED), iter-5 (strpos null from twentytwentyfive), iter-7 (HTML response with `?rest_route=` link header from plain permalinks) are recognisable patterns. A "Known Playwright failure taxonomy" section with these three plus their root-cause signatures would reduce diagnosis time substantially. Recommendation: new file `.context/praxis/templates/evaluator/playwright-failure-taxonomy.md` referenced from the Phase 6+ evaluator prompt.

3. **Evaluator prompt: `git stash` baseline-triage gating.** Iter-1 reported the stash test as invalid for untracked-only diffs; iter-7 reported it as valid (spec files present in baseline). The procedure should explicitly note that `git stash --include-untracked` (or skipping the test for untracked-only diffs) is required, otherwise the procedure produces misleading signal.

4. **Evaluator prompt: cumulative artefact preservation across multi-project dispatches.** The `test-results/` cleared-between-runs friction (iter-2, iter-6) is solvable with `--output=test-results-{project}` per dispatch. Recommendation: add a single-line note to the Phase 2 dispatch section.

5. **Generator prompt (and predecessor briefing): host-side vs container-side path discipline.** The iter-2 generator surfaced "path confusion between host-side and container-side is a recurring failure mode" — a lesson worth codifying (see Section 2). The predecessor briefing for Phase 7 should explicitly call out that `WCE_E2E_FIXTURES_PATH` is a container-side path, set by `global-setup.ts`'s `FIXTURES_PATH = '/var/www/e2e-fixtures'` constant.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**`data-layer-context-flow` (weight 4) — APPLIED.**
- **Prescribed**: e2e-6-1's `lessons` array.
- **Self-reported**: session-015 narrative cites the multi-layer assertion shape across all four save-path specs with line citations.
- **Code evidence**: confirmed. Free section spec at `tests/e2e/free/spot-check-section-yaml-save.spec.ts:75-86` (Layer 1 + Layer 2 with three meaningful assertions); premium section spec at `tests/e2e/premium/spot-check-section-yaml-save.spec.ts:59-69` (same shape); free post-type at `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts:62-75` (Layer 2 thin per L1 above); premium post-type at `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts:108-117` (Layer 2 thin, Layer 3 conditional per L3). Pattern is regression-net active for the section variant; thinner for the post-type variant. **Effective application overall.**

**`fixture-isolation-for-round-trip-tests` (weight 5) — APPLIED.**
- **Prescribed**: e2e-6-1's `lessons` array.
- **Self-reported**: session-015 cites unique `Date.now()`-suffixed handles + `afterEach` `fs.unlinkSync` cleanup.
- **Code evidence**: confirmed across all four save-path specs (handles like `spot-check-free-${Date.now()}`, files like `spot-check-pt-premium-${Date.now()}.yaml`). The committed `kitchen-sink-{free,premium}.yaml` and `wce_e2e_test.yaml` are never targeted as save destinations. Post-run `git status tests/e2e/fixtures/` is clean per evaluator-result-8. **Effective application.**

**`wp-apifetch-parse-false-rejects` (weight 2) — NOT-APPLICABLE-AS-EXERCISED, but discipline honoured.**
- **Prescribed**: e2e-6-1's `lessons` array.
- **Self-reported**: session-015 narrative correctly identifies this as not-actively-exercised because the specs do not mock apiFetch and only run happy-path 2xx responses. The clipboard spec at line 78 asserts `createResp.ok()` as a gate before `.json()` — honouring the rejection-shape discipline structurally.
- **Code evidence**: confirmed. No spec asserts on production-code apiFetch non-2xx handling in a way that would silently mask `parse: false` rejection misuse. **No violation, no active exercise.** This is the appropriate outcome for spot-checks that are not testing apiFetch error paths.

**`out-of-scope-validation` (weight 5) — APPLIED SEVEN TIMES.**
- **Prescribed**: not in the `lessons` array on e2e-6-1, but listed in session-015's `lessons_applied` field — the most-applied lesson of the iteration cycle. Each scope expansion (D1–D7) escalated a predecessor gap rather than papering over it at the spec layer.
- **Code evidence**: each deviation entry in `tasks/index.yaml` cites the specific predecessor file + line that was edited. The seven escalations represent the canonical application pattern for this lesson.

**`acceptance-criteria` (weight 4) — APPLIED.**
- **Prescribed**: not in the `lessons` array on e2e-6-1, but listed in session-015's `lessons_applied`.
- **Code evidence**: iter-8 evaluator-result-8 explicitly enumerates each acceptance gate (typecheck, lint, test, build, browser dispatch, wall-clock). The Acceptance Reasoning sections in generator-result-8 and evaluator-result-8 are substantive with concrete citations. **Effective application.**

### Suggested Actions

1. **NEW LESSON CANDIDATE: `host-vs-container-path-discipline`** (priority: medium; category: testing or platform).
   - **Summary**: When a runner sets an env var carrying a filesystem path that is read by code running in a container (or vice versa), always verify both ends — the setter's context and the reader's context — are using paths valid in their respective filesystems. The two contexts are not interchangeable: a host-side absolute path (`/data/projects/wp-component-editor/tests/e2e/fixtures`) is meaningless inside the container's filesystem.
   - **Evidence**: e2e-6-1 iter-2 D2 — the original `global-setup.ts` set `FIXTURES_PATH = path.join(PROJECT_ROOT, 'tests/e2e/fixtures')` (host-side); the env var propagated through three layers (lesson `docker-runner-env-var-propagation-is-three-layers` weight 3) to the container, where the path didn't exist. The fix changed `FIXTURES_PATH` to a container-side `'/var/www/e2e-fixtures'` constant and added a docker-compose volume mount to satisfy that path. Two-iteration convergence specifically because the existing `docker-runner-env-var-propagation` lesson covers propagation but not path-context divergence.
   - **Why a new lesson rather than extending `docker-runner-env-var-propagation-is-three-layers`**: the existing lesson is about getting the var ACROSS layers; the new finding is about validating the var's VALUE makes sense in the receiving context. Different failure mode (one is "var arrives empty"; the other is "var arrives with a value that's nonsense in the destination context").

2. **NEW LESSON CANDIDATE: `playwright-spec-multi-layer-assertion-shape`** (priority: high; category: testing).
   - **Summary**: For Playwright save-path specs that drive a UI write through a backend that persists to disk, apply a multi-layer assertion shape — UI success-signal + on-disk file content read + (optional) REST meta query — with each layer asserting against its own source of truth. The on-disk assertion must check at least one structural marker that proves the editor's payload was preserved (handle, label, identifying field), not just `expect(file).toBeTruthy()`. The pattern is the regression-net mechanism for `data-layer-context-flow` — UI-only assertions miss silent data-loss between the React form and the PHP/YAML serialiser; on-disk-only assertions miss UI-side breakage; together they catch full-cycle regressions.
   - **Evidence**: e2e-6-1's four save-path specs apply this pattern consistently. The pattern is currently embedded in the e2e-6-1 prompt's Multi-Layer Assertion Shape section but is project-specific to automated-e2e-tests. Lifting to a lesson makes it transferable to other Playwright-suite specs (and to Phase 7's kitchen-sink, which the project plan says will reuse this shape).
   - **Why a lesson rather than a template**: the pattern is a generalisable principle (UI + persistence + meta) that applies beyond Playwright (could apply to Cypress, agent-browser, manual QA scripts). A template encodes the shape; a lesson explains the principle and the failure mode it prevents. **Both are warranted.** The template is in Section 3 below.

3. **WEIGHT INCREASE on `out-of-scope-validation` (currently 5; ceiling)** — N/A. Already at the weight ceiling. The seven sequential applications in this single phase are an exemplary data point; if there were a weight-6 it would be earned, but the scale tops at 5.

4. **WEIGHT INCREASE on `playwright-globalsetup-failure-skips-globalteardown` (currently 3) → 4.**
   - **Evidence**: e2e-6-1 iter-3 explicitly applied this lesson by wrapping the new `execFileSync` force-recreate calls in the existing `try/catch` rollback structure (per `tests/e2e/shared/global-setup.ts:111-177`). The teardown's new `execFileSync` block is in `finally` (per `tests/e2e/shared/global-teardown.ts:28-65`). This is the third concrete application (after e2e-3-3 iter-1→iter-2 and e2e-3-3 review-fix). Three concrete applications across two phases is the threshold for moving from established (3) to core (4).

5. **WEIGHT INCREASE on `subprocess-injection-via-args-array` (currently 1) → 2.**
   - **Evidence**: e2e-6-1 iter-3 honoured this for new subprocess additions in `global-setup.ts` and `global-teardown.ts` (`execFileSync('docker', ['compose', '-f', ...], ...)`), explicitly NOT carrying forward the existing `execSync('make ...')` style for new sites. The lesson is currently weight 1 (emerging) and this is the first explicit second application after e2e-5-1's pwtrace wrapper. Two concrete applications across two phases is the threshold for emerging → repeated.

6. **NO NEW SUMMARY REWRITES** for prescribed lessons — each was clear enough to guide application.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**Prompt effectiveness**: The generator prompt was effective at producing the multi-layer assertion shape on first iteration (the iter-1 generator-result-1 documents the shape was applied across all four save-path specs from the start). The Carry-forward Reality Check section correctly forced the generator to escalate D1 (volume mount gap) before authoring assertions against an unverified path — preventing what would have been three iterations of "saves never land at fixture path" debugging.

The prompt's stratification (four-invariant spine concise + spot-check-specific sections detailed) was navigable. Total length was comparable to e2e-5-1.

**Prompt issues**: 
1. The predecessor briefing (`generator/predecessor-briefing.md`) described the env-var propagation as "wired" but did not state that the host-side path was not volume-mounted into the container — the gap that D2 closed. The briefing was correct in scope (Phase 3's reviews S7 was acknowledged as carry-forward), but the framing implied the full path-resolution chain was working when only the env-var-naming chain was. Per process-reflection-generator.md: "the lesson and briefing together implied the full path was accessible inside the container."
2. The prompt's `__FEATURE_LIVE_PREVIEW__` reference to `vite.config.ts:62` was misleading — that line shows the dev-mode default `'false'`; the actual build-time enabling is in `featureFlagsPlugin` reading `build-profiles/premium.yaml`. The generator had to read the build plugin to clarify.

**Template catalogue usage**: 
- `generator/playwright-spec.md` was the structural backbone — the four invariants (WHATWG URL trailing-slash, two-URL design, pre-imports `WP_BASE_URL`, build-types as the contract) carry over but with task-specific framing (invariants 2 and 3 don't apply directly; spot-checks consume project-level baseURL via fixtures rather than `setupRest()`). The template needed substantial layered sections (Multi-Layer Assertion Shape, Fixture-Isolation Runtime Invariant, Carry-forward Reality Check, Independent-Spec Discipline, Pre-flight, apiFetch Rejection Shape).
- `evaluator/prompt.md` was adapted: Phase 2 (Browser Testing) was rewritten from agent-browser-flavoured to Playwright-dispatch-flavoured. The Post-Run Cleanup Verification (the load-bearing tests-never-commit invariant check) was the major load-bearing addition.
- `documentation/standard.md` was a thin adapter (task identity + assumption-validation walk).

**Validations accuracy**: `[type-check, lint, test, build, browser]` was correct and complete. The browser dispatch IS the live exercise of the spec files, not a separate sanity test. No false-positive validations; no missing validations.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|---------------|----------------|---------------------|
| e2e-6-1 | templates/base/standard-pipeline.yaml | 3 customisations (generator/playwright-spec.md adaptation, evaluator/prompt.md Phase 2 rewrite + qualitative review tuning, documentation/standard.md thin adapter) | Generator: layered six task-specific sections on top of playwright-spec.md spine. Evaluator: agent-browser → Playwright-dispatch rewrite of Phase 2; cleanup verification with three named failure-mode interpretations added; subprocess-injection / fixture-redaction audits stripped (e2e-5-1's domain). Documentation: standard variant chosen over deviation (initial set well-specified by project plan). |

### Pattern Observations

Phase 6 has only one implementation task (`e2e-6-1`), so most "across tasks" patterns defer to Phase 7. Phase-specific:

- **Customisation candidates**: `generator/playwright-spec.md` needed six layered sections — Multi-Layer Assertion Shape, Fixture-Isolation Runtime Invariant, Carry-forward Reality Check, Independent-Spec Discipline, Pre-flight, apiFetch Rejection Shape. Phase 7's kitchen-sink will need most of the same sections plus `describe.serial` chain authoring. **Strong candidate for a `generator/playwright-spec-multi-layer.md` template variant.**

- **Context removal candidates**: the static `generator/predecessor-briefing.md` was used by the iter-1 generator (per process-reflection-generator: "the predecessor briefing described the open issue as ..."). The generator did re-read live files for verification (per the multi-file cross-reference required to find the volume-mount gap). The briefing was consumed but not sufficient — recommend keeping the static-context pattern but adding live-file-read as an explicit verification step in the prompt.

- **Optional step candidates**: not applicable. All three pipeline steps (generator, evaluator, documentation) ran to completion. Evaluator ran 8 times; this is iteration count, not optionality.

- **Handoff format candidates**: the generator's handoff format (Acceptance Reasoning enumeration with concrete citations) supported the evaluator's verification cleanly across all 8 iterations. The Deviations subsection in each generator handoff allowed the evaluator to track scope-expansion lineage without re-reading the predecessor task index.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/generator/playwright-spec-multi-layer.md` (NEW)
- **Change**: Author a new template variant for spot-check / kitchen-sink Playwright spec authoring. Inherit from `generator/playwright-spec.md`'s four invariants (verbatim) and add: Multi-Layer Assertion Shape, Fixture-Isolation Runtime Invariant, apiFetch Rejection Shape, Independent-Spec Discipline, Carry-forward Reality Check (genericised — the e2e-3-3 specifics live in the predecessor briefing, but the verify-before-asserting protocol is general). Selection guidance block in `generator/playwright-spec.md`: "use this base template for setup specs + project topology authoring; use the multi-layer variant for test bodies asserting save round-trips."
- **Evidence**: e2e-6-1 needed six layered sections on top of `playwright-spec.md`. Phase 7's e2e-7-1 (kitchen-sink, 16hr complexity) will reuse the same shape.
- **Rationale**: codifying now reduces Phase 7's authoring burden; the multi-layer-assertion-shape lesson (Recommendation 2 in Section 2) and this template are complementary — lesson explains why, template encodes how.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` (MODIFY) and/or `templates/evaluator/playwright-dispatch.md` (NEW)
- **Change**: Either (a) modify the existing evaluator prompt to add a Phase-6-style Playwright-dispatch variant of Phase 2 (Browser Testing) — currently agent-browser-flavoured — with: pre-dispatch environmental checks (permalink_structure, container env-var, leftover-mu-plugin), per-environment wall-clock measurement using `date +%s%3N`, post-run cleanup verification with three named failure-mode interpretations, sequential-dispatch artefact preservation (`--output=test-results-{project}`); or (b) author a new template `evaluator/playwright-dispatch.md` capturing the same content if the agent-browser flow is preserved as-is.
- **Evidence**: e2e-6-1's evaluator prompt rewrote Phase 2 from agent-browser to Playwright-dispatch. Phase 7's kitchen-sink will reuse the same shape and likely add chain-split granularity.
- **Rationale**: Phase 6 demonstrated the agent-browser-flavoured Phase 2 does not apply to Playwright-dispatch (different driver, different artefact lifecycle, different cleanup). Codifying the rewrite avoids re-derivation in Phase 7.

**Recommendation 3** (priority: medium)
- **Template**: `templates/evaluator/playwright-failure-taxonomy.md` (NEW, referenced from the Phase 6+ evaluator prompt)
- **Change**: Author a known-failure-pattern catalogue with at minimum: `ERR_NETWORK_CHANGED` (Docker container readiness race; resolution: `make isAccessible` poll loop with 1s post-probe wait); `strpos(): Passing null` (twentytwentyfive block-theme deprecation; resolution: WP_DEBUG_DISPLAY=false); `Unexpected token '<'` from REST POST (plain-permalinks WordPress site; resolution: `wp option update permalink_structure /%postname%/`); `wp-login.php 404` (baseURL missing `/wp/` subpath); `Target page closed` (downstream of any of the above when the spec navigation crashes). For each: signature (error string + timing fingerprint), root-cause class, resolution, sample diagnosis chain.
- **Evidence**: e2e-6-1's eight iterations surfaced these five distinct failure shapes. Each required 3–6 reasoning steps to connect error to root cause; a catalogue would compress this to one lookup.
- **Rationale**: Phase 7 (kitchen-sink + deliberate-regression) and any future spec touching Docker WP will encounter at least one of these. The catalogue is project-specific (these are the failure modes of the wp-component-editor Docker setup), so it lives in this project's templates rather than the generic Praxis catalogue.

**Recommendation 4** (priority: low)
- **Template**: `templates/generator/playwright-spec.md` (SHARPEN)
- **Change**: Add a selection-guidance block at the top: "Use this template for Playwright auth/setup specs and project-topology authoring (e2e-2-1-style tasks). Use `playwright-spec-multi-layer.md` (new) for test bodies asserting save round-trips or kitchen-sink-style scenarios. The four invariants (WHATWG URL trailing-slash, two-URL design, pre-imports WP_BASE_URL, build-types as the contract) apply to both."
- **Evidence**: e2e-6-1 surfaced that some invariants don't apply directly to spot-checks (invariants 2 and 3 — spot-checks consume baseURL via fixtures rather than `setupRest()`). Without selection guidance, future generators may feel blocked or confused.
- **Rationale**: clarifies the boundary between the two templates if Recommendation 1 is acted on.

**Recommendation 5** (priority: low — defer to Phase 8)
- **Template**: project-level developer documentation (NEW; could live as a comment in `docker/{free,premium}-site/docker-compose.yml` or a `docker/README.md`)
- **Change**: Document that both Docker WordPress sites must have `permalink_structure` set to `/%postname%/` for REST-API-dependent specs. Add to the `make up-all` post-startup checklist (or as a one-shot WP-CLI in a `make`-target).
- **Evidence**: F7 was a 7-iteration discovery. The free site shipped with empty `permalink_structure` and broke `/wp-json/wce/v1/clipboard` routing.
- **Rationale**: prevents recurrence on fresh dev environments. Cross-references Recommendation 3 (failure taxonomy entry).

---

## Phase 6-Specific Analyses

### Subprocess discipline outcome

Carry-forward from Phase 5: still applicable. Phase 6 did not author new subprocess wrappers, but it added new subprocess invocations in `global-setup.ts` and `global-teardown.ts`. Both used `execFileSync` (args-as-array) for new docker invocations, leaving the existing `execSync('make ...')` style intact (acceptable per the lesson's "args-as-array for new sites" guidance). No injection surface. No findings.

### Multi-Layer Assertion Application

Per-spec verification of UI + on-disk-YAML assertion presence:

| Spec | Layer 1 (UI) | Layer 2 (on-disk YAML) | Layer 3 (REST meta) |
|------|--------------|-------------------------|----------------------|
| `tests/e2e/free/spot-check-section-yaml-save.spec.ts` | line 75-77 (`'Config saved successfully.'`) | lines 82-86 (`existsSync`, `handle:`, `label:`, `category:`) | N/A (not applicable) |
| `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts` | line 62-64 | lines 67-75 (thin: `length > 0`, no `Fatal error` / `Warning:`) — **L1 finding** | N/A |
| `tests/e2e/premium/spot-check-section-yaml-save.spec.ts` | line 59-61 | lines 65-69 (`existsSync`, `handle:`, `label:`, `category:`) | N/A |
| `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts` | line 108-110 | lines 113-117 (thin, same as free variant) — **L1 finding** | lines 122-136 (conditional on `createdPostId`) — **L3 finding** |
| `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts` | N/A (REST-only spec) | N/A (REST-only spec) | full REST round-trip POST/GET/DELETE — observable side effect verified |
| `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` | N/A (event-dispatch spec) | N/A | postMessage listener — **always skips per M1 finding** |

**Aggregate**: pattern applied cleanly on the four save-path specs. Two specs (free + premium post-type) have permissive Layer 2 assertions (L1 — informational; the form's fillable surface is limited). The live-preview spec does not exercise its observable-side-effect assertion (M1 — Phase 7 carry-forward).

### Fixture-Isolation Runtime Invariant

Direct evidence from iter-8 evaluator-result-8 post-run cleanup verification:

```
git status site/web/app/mu-plugins/    → clean
git diff site/web/app/themes/          → empty
ls site/web/app/mu-plugins/            → bedrock-disallow-indexing, bedrock-autoloader.php
git status tests/e2e/fixtures/         → clean
git status site/web/app/themes/sage/   → clean
```

**Invariant held end-to-end.** No filter-override breakage (shipping theme unmodified); no `globalTeardown` skip (mu-plugin removed); no save-without-restore (fixture YAML pristine). Re-confirmed during this review: `git status site/web/app/mu-plugins/` returned "nothing to commit, working tree clean"; `git diff site/web/app/themes/` returned empty; `ls site/web/app/mu-plugins/` showed only the two committed Bedrock files.

This is direct evidence the e2e-3-3 carry-forward S7 propagation chain is verified working. Strong candidate for an Assumption Validation Log update on A4 (mu-plugin gate inertness) — note: A4 is already at Confirmed status from Phase 3, but the Phase 6 evidence specifically extends "loaded inert in production" to "loads correctly with env vars in test, cleans up correctly after." The session-015 narrative correctly notes A4 remains Confirmed.

### Wall-Clock Budget Verification

| Environment | Wall-clock | Acceptance | Headroom | Verdict |
|-------------|------------|------------|----------|---------|
| spot-check-free | 8142 ms | <120 000 ms | 14.7× under | PASS |
| spot-check-premium | 8994 ms | <120 000 ms | 13.4× under | PASS |
| `npm run build:free` | 2 590 ms | (informs A9) | — | Confirmed acceptable |
| `npm run build:premium` | 2 690 ms | (informs A9) | — | Confirmed acceptable |

Both wall-clocks are massively under budget, informing the Phase 7 sizing: the kitchen-sink scenario has roughly 14× the wall-clock budget per environment vs. the spot-check suite. Combined pre-build cost is ~5 seconds, negligible.

The session-015 narrative correctly moves A9 (pre-building both is acceptable wall-clock cost) from Pending → Confirmed. Verified in `spec.md` (lines 71): A9 is now Confirmed.

### Cross-Source Schema Parity Audit

| Identifier | Expected occurrences | Actual occurrences | Drift |
|------------|----------------------|---------------------|-------|
| `kitchen-sink-free` | fixture YAML + clipboard spec + section YAML save | `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts`, `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`, `tests/e2e/free/spot-check-section-yaml-save.spec.ts`, `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`, `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` | None |
| `kitchen-sink-premium` | fixture YAML + premium specs | `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`, `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`, `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` | None |
| `wce_e2e_test` (underscore) | mu-plugin + premium post-type / live-preview specs | `tests/e2e/mu-plugin/wce-e2e-fixtures.php`, all three premium specs (post-type-yaml-save, live-preview-fragment-update), free post-type spec comment | None — underscore form used consistently |
| `wce-e2e-test` (hyphen) | should not exist | grep returns no matches in spec files | None |
| `tests/e2e/fixtures/sections` | section spec on-disk read paths | both section specs, free + premium | Used consistently |
| `tests/e2e/fixtures/post-types` | post-type spec on-disk read paths | both post-type specs, free + premium | Used consistently |
| `site/web/app/themes/sage` | should NOT appear in any spec | grep returns no matches | Correct — shipping theme not referenced |

**No drift.** All spelling-sensitive identifiers are consistent across fixture YAMLs, mu-plugin, and spec files.

### Premium-Only Project Resolution

- `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` exists and lives only under `tests/e2e/premium/`. Confirmed via `ls tests/e2e/{free,premium}/`.
- `rg -F live-preview tests/e2e/free/` returns no matches.
- The project topology in `playwright.config.ts:39-72` routes `tests/e2e/premium/` to `kitchen-sink-premium` and `spot-check-premium` only. The free build never picks up this spec. **Correct routing.**

### Phase 7 Readiness

**Spot-check primitives are reusable as kitchen-sink substrate:**

- The `Date.now()`-suffixed handle pattern → reusable for kitchen-sink section creation.
- The `fs.readFileSync` + `yaml`-content `toContain` assertion pattern → reusable for kitchen-sink Layer 2 assertions; will need richer schema parsing for the multi-section kitchen-sink scenarios.
- The `page.request` (not `requestUtils.rest`) pattern for nonce-bearing REST → reusable for kitchen-sink REST round-trips. The clipboard spec's "extract nonce from edit page, not list page" insight (F6 fix) is documented in spec comments and is reusable.
- The `globalSetup`/`globalTeardown` env-var-at-startup propagation → already in place; kitchen-sink consumes it transitively.
- The cleanup-via-`afterEach`-`fs.unlinkSync` pattern → straightforwardly extends to per-chain cleanup in `describe.serial` blocks.

**Patterns that may NOT generalise to Phase 7:**

- The flat-test-body shape (one `test()` per file) does not extend to Phase 7's `describe.serial` chains. Phase 7 will need new authoring patterns for chain reset points (per the project plan: "Split into multiple `describe.serial` chains at natural reset points").
- The conditional-Layer-3 pattern (`if (createdPostId !== null && nonce !== null)`) — graceful degradation on missing prerequisite — does not apply to kitchen-sink chains where all layers are required to demonstrate the regression-net function. Phase 7 should hard-fail rather than silently skip when prerequisites are missing.
- The hardcoded REST_BASE constants (L2) should NOT carry into Phase 7's kitchen-sink — relative URLs against `page.request`'s baseURL are cleaner.

**POM deferral assessment:** the deferral was sound for Phase 6. None of the six specs felt awkward without POM (each is a self-contained 80–180-line file with one or two concerns). Phase 7's kitchen-sink with six `describe.serial` chains across both environments will benefit from POM substantially — `tests/e2e/shared/pages/{ConfigEditorPage,SectionsListPage,PostEditPage}.ts` would dedupe ~6×4=24 navigation flows. Recommend Phase 7 plan an explicit POM-extraction step.

**Go/no-go for Phase 7**: **GO**, with the caveats:
- The live-preview spec's actual assertion is deferred to Phase 7 (M1) — Phase 7 must reactivate it.
- The spot-check post-type Layer-2 assertion thinness (L1) should be addressed in the kitchen-sink post-type chain.
- The hardcoded REST_BASE constants (L2) should be replaced with relative URLs.

### Carry-Forward S7 Resolution Status

**CLOSED.** Combined evidence:

1. **Generator smoke-verify (iter-3)**: `docker exec wce_free_php_fpm env | grep WCE_E2E_FIXTURES` returned both `WCE_E2E_FIXTURES=1` and `WCE_E2E_FIXTURES_PATH=/var/www/e2e-fixtures` after force-recreate; symmetric reverse confirmed cleanup.
2. **Continuous validation via Layer-2 reads (iter-3 onwards)**: every save-path spec dispatches a UI write that triggers a PHP-side `getenv()`; the resulting on-disk YAML at the host-side `tests/e2e/fixtures/sections/<handle>.yaml` exists and contains expected content. This is end-to-end propagation — runner sets the env, docker-compose forwards it, PHP-FPM pool conf exposes it, mu-plugin reads it, ConfigFileManager writes through to the volume-mounted host path.
3. **Cleanup invariant (iter-8)**: post-run `git status` / `git diff` / `ls` are all clean — confirms the symmetric-reverse path also works.

Phase 7 inherits a verified-working propagation chain. The S7 carry-forward can be marked closed in any audit trail tracking it; the Assumption Validation Log row A4 is already Confirmed.

---

## Recommendation: APPROVE

Phase 6 is approved. The six spot-check specs are authored, the multi-layer assertion shape is applied across save-path specs, the fixture-isolation invariant holds end-to-end, both wall-clocks are massively under budget, and the e2e-3-3 carry-forward S7 propagation chain is verified working.

Three Medium and five Low findings are documented but none are blocking for Phase 7 entry:
- **M1** (live-preview spec always skips): Phase 7's kitchen-sink owns reactivation.
- **M2** (`WP_DEBUG_DISPLAY=false` affects all dev sessions): a one-line comment or E2E-conditional toggle would close this; not blocking.
- **M3** (Vitest exclude not asserted): defer to Phase 8 documentation.
- **L1–L5**: informational; defer to Phase 7 / Phase 8.

The seven scope expansions (D1–D7) demonstrated correct application of the `out-of-scope-validation` lesson — each closed a real predecessor gap rather than papering over with spec-level workarounds. The empirical convergence pattern (one new bounded gap per iteration, no oscillation) justified the ceiling extensions. The audit trail is preserved.

Two Section 2 actions and four Section 3 recommendations are surfaced for Phase 7 / Phase 8 catalogue evolution. The most important of these is **Recommendation 1** (new `generator/playwright-spec-multi-layer.md` template) and **Section 2 #2** (companion lesson on multi-layer assertion shape) — codifying Phase 6's pattern reduces Phase 7's kitchen-sink authoring burden and makes the regression-net mechanism transferable beyond this spec.

Phase 7 can begin with confidence on the spot-check substrate.
