# Feature: Automated End-to-End Tests

## Problem Statement

Feature regressions across the PHP-WP-React-PHP cycle land silently because unit tests mock the WordPress boundary by construction — the `data-layer-context-flow` lesson states this explicitly: only end-to-end PHP→JSON→React→PHP browser testing catches the issue. The historical evidence is concrete. `pa-8.5-2` shipped silent global-section data loss in the CMS-mode save round-trip; `pa-9-2` shipped an apiFetch contract mismatch that was invisible to passing unit tests; `cef-5-3` corrupted a committed shipped fixture during a round-trip save; `pa-9.5-5` shipped a MySQL temporary-table reopen that surfaced only when both PHPUnit suites ran; and the Phase-7 / Phase-8 fix waves on config-editor-fixes addressed several reconciliation regressions invisible to React-only unit tests. Every one of these manifests only when the full data cycle runs.

Today the regression-discovery surface is the `agent-browser` skill running inside evaluator dispatches: fantastic for exploratory in-flight verification of work-in-progress, but too token-heavy and too one-shot to function as a persistent regression net for completed features. There is no automated mechanism that exercises a kitchen-sink flow against a built-and-running site and reports back when something the project already shipped has broken.

This spec adds prescribed automated end-to-end testing built on Playwright, organised as two suites against two environments, owned by a new praxis route. `agent-browser` stays in active use for exploratory verification — the new suite is additive, handling regression-net duty without displacing the exploratory tool.

The architecture has been reasoned through during create-spec dialogue, and several non-obvious decisions emerged. Install Playwright fresh as a sibling of `agent-browser` (which is itself built on `playwright-core`) and share Chromium binaries via the `~/.cache/ms-playwright/` cache, rather than depending on `agent-browser`'s CLI as a library. Adopt `@wordpress/e2e-test-utils-playwright` for REST-based admin login and the `admin`/`editor`/`requestUtils` fixture surface (the Gutenberg-canonical pattern). Use `pwtrace` for trace.zip parsing rather than building a custom parser. Isolate test fixtures via a new `wpce/theme_directory` filter on the free plugin entry plus a test-only mu-plugin that overrides it and injects Blade view paths via Acorn's `FileViewFinder::addLocation()`.

## Epistemic Humility

### What We Know (HIGH confidence)

- `agent-browser` is built on `playwright-core` 1.57.0 with a Rust CLI / TypeScript daemon; storage state JSON is directly compatible with Playwright's. Browser binaries cache at `~/.cache/ms-playwright/` and are shareable. Installing Playwright fresh as a sibling is the cleanest reuse strategy.
- Sage's Blade resolution uses Acorn's `FileViewFinder` with runtime `addLocation()` support; `.wce.yml` discovery in `ConfigLoader.php` is keyed on a single theme directory passed at construction time. Introducing a `wpce/theme_directory` filter on the plugin entry makes the discovery directory overridable without changing production behaviour (default value is `get_template_directory()`).
- The natural infra home is `tests/e2e/` at project root, with `free/`, `premium/`, `shared/`, `fixtures/`, `auth/`, and `mu-plugin/` subdirectories. Premium and free dist artefacts already build to separate plugin `dist/` paths via the existing Vite feature-flags pipeline.
- `@wordpress/e2e-test-utils-playwright` provides REST-based admin login (faster and more reliable than UI login) and reusable `admin`/`editor`/`pageUtils`/`requestUtils` fixtures used by Gutenberg's E2E suite. Adopting it is the gold-standard pattern in the WP+Playwright ecosystem.
- `pwtrace` is a Node CLI explicitly designed for LLM consumption of trace.zip artefacts: JSON output on every command, security hardening (zip-bomb, path-traversal, header redaction), and tracking of Playwright trace-format upgrades. The triage-summariser becomes a thin shell wrapper around `pwtrace summary|show|step --format json` plus a small report-shaping step.
- The four operational lessons that must transfer verbatim are `browser-crash-fallback-via-analysis`, `fixture-isolation-for-round-trip-tests`, `wp-apifetch-parse-false-rejects`, and `data-layer-context-flow`.
- The Vitest exclude list currently misses `.claude/parallel-worktrees/**` (carry-forward debt from the parallel-mode era documented in `parallel-mode-debt-vitest-globs`); both Vitest and the new Playwright config must add this exclude to prevent test-discovery duplication when worktrees exist.
- The `tests-never-commit` discipline is load-bearing: it lets the AI cleanup agent treat git state as the source of truth for what to remove on crash.

### What We're Assuming (MEDIUM confidence)

- `pwtrace` is sufficient as the trace consumer. It is currently a single-maintainer indie tool and represents a dependency-risk we accept in exchange for not building a custom parser. If it becomes maintenance-blocked, Phase 5 includes a fallback spike branch into a custom consumer.
- `@wordpress/e2e-test-utils-playwright` at v0.x is acceptable with a lockfile pin. Gutenberg ships against it; if a breaking release lands we pin the working version and update at our own cadence.
- Introducing `wpce/theme_directory` as a permanent public filter on the free plugin entry is acceptable. The default preserves current behaviour (`get_template_directory()`); the filter becomes documented public API surface that other consumers may eventually use.
- The test-only mu-plugin gates on a `WCE_E2E_FIXTURES=1` environment variable check inside the file itself, so it loads inert in any environment without the var. The mu-plugin is committed at `tests/e2e/mu-plugin/wce-e2e-fixtures.php` and copy-mounted into the WP `mu-plugins/` directory by a test setup step.
- The kitchen-sink scenario splits its `describe.serial` chain at twelve steps OR at natural reset points (publish-and-render boundary, global-section boundary, clipboard-variants boundary).
- Free and premium dist artefacts are pre-built once before each test session via `npm run build:free` and `npm run build:premium`, not rebuilt mid-session.
- The existing `.context/praxis/templates/browser-testing/*.md` placeholder templates remain in their existing role for exploratory `agent-browser` scenarios; the new route's documentation lives alongside them as additive reference, not as a replacement.

### What We Don't Know (Questions to resolve)

- How aggressively `pwtrace` tracks Playwright trace-format upgrades in practice — first-quarter-2026 release pace looks healthy but isn't guaranteed.
- Whether the seven-section triage-summariser report shape (header, failed step, last-five actions, console errors, failed network, screenshot refs, DOM snippet) is sufficient for the fix-agent, or whether we need custom heuristics layered on top (e.g., DOM-diff between last-pass and first-fail steps).
- Whether the kitchen-sink should split into "free-flow" and "premium-flow" chains run sequentially in one execution, or run as two independent invocations of the route. Current default is two independent invocations.
- How the triage-summariser handles teardown crashes (test passed, cleanup hung) versus assertion crashes (test failed mid-action) — both produce trace artefacts but the report shape differs.
- Whether the kitchen-sink runs in under five minutes per environment in practice (target, unproven).
- Whether the scope-change-vs-regression heuristic can be made reliable enough at the prompt level, or whether structured spec/task context exposure is needed.

### How We'll Learn

- Phase 1 reality-tests dependency installation, Vitest+Playwright exclude discipline, and the `wpce/theme_directory` filter's default-preserves-behaviour invariant.
- Phase 2 reality-tests REST-based login against both Docker sites and the storageState-per-environment topology.
- Phase 3 reality-tests the test-only mu-plugin plus Blade `addLocation()` injection plus temporary post type pattern under live WordPress.
- Phase 4 reality-tests the route's interface in isolation via the markdown-only evaluator.
- Phase 5 reality-tests `pwtrace`-based report generation by feeding it a known-failing trace and asserting the report shape; a custom-parser spike branches off here if `pwtrace` proves insufficient.
- Phase 6 reality-tests the spot-check trigger model and independent-test discipline against both environments.
- Phase 7 reality-tests the full sequential-coupled flow, the multi-layer assertion discipline, and the deliberate-regression catch.
- Phase 8 reality-tests whether the work yielded transferable lessons distinct from the existing operational-lessons-transferred list.
- Phase 9 reality-tests the spec holistically against the regression class it set out to catch.

### Assumption Validation Log

This section tracks how assumptions evolve as implementation progresses.

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Installing Playwright fresh as a sibling of `agent-browser` shares Chromium binaries cleanly via the `~/.cache/ms-playwright/` cache | Assumed (high confidence) | Confirmed | Phase 1 (e2e-1-1) | `npx playwright --version` reports `1.59.1`; `~/.cache/ms-playwright/` contains both `chromium-1217` (current Playwright) and `chromium-1208` (older `agent-browser` work) plus webkit/ffmpeg binaries — versioned subdirectories prevent collision | Confirmed: shared cache holds binaries from both Playwright and prior agent-browser work without collision; `@playwright/test 1.59.1` and agent-browser's `playwright-core 1.57.0` coexist cleanly |
| A2 | `pwtrace` produces a trace summary sufficient for the fix-agent without custom heuristics | Assumed (medium confidence) | Refined-with-deferred-validation | Phase 5 (e2e-5-1) shape Confirmed; Phase 999 (e2e-review-full) closure | Phase 5 (e2e-5-1): synthetic-trace shape Confirmed via 14 Vitest assertions against two committed binary trace fixtures (5.8 KB + 11 KB), wall-clock ~700–900 ms vs 5,000 ms budget. Phases 7.5 and 7.6 produced no kitchen-sink failures (MISSED verdicts have zero failing tests, hence no trace.zip artefact), so the wrapper has not been exercised against a real failure trace at closure time. Phase 8 audit (e2e-8-1) confirmed pwtrace was not exercised during Phases 7.5 or 7.6. | Refined-with-deferred-validation: the seven-section synthetic-trace shape is structurally Confirmed (Phase 5 Vitest assertions); whether the report shape is semantically sufficient for fix-agent consumption against a real kitchen-sink failure trace is unverified at closure. The shape works structurally; semantic sufficiency is a runtime question that requires a real failure to answer. The unscheduled-trigger review (`spec.md` Review Triggers section) is the appropriate gate if `pwtrace` becomes maintenance-blocked or breaks on a Playwright trace-format upgrade; absent that signal, the assumption closes at Refined. No successor spec is planned; the watch-item is captured in `reviews/follow-up.md` as a standing reference. |
| A3 | The `wpce/theme_directory` filter with a default of `get_template_directory()` preserves current behaviour for all production code paths | Assumed (high confidence) | Confirmed | Phase 1 (e2e-1-2) | `wp-component-editor.php:24,30` use literal `apply_filters('wpce/theme_directory', get_template_directory())` as constructor argument for both `\WCE\ConfigLoader` and `\WCE\ConfigFileManager`; with no callback registered, `apply_filters()` returns the second argument verbatim; `make test` runs 543 PHP tests green (377 free + 166 premium) | Confirmed: production runtime behaviour is preserved exactly; the default-preserves-behaviour invariant holds across both PHPUnit suites |
| A4 | The test-only mu-plugin gated on `WCE_E2E_FIXTURES=1` loads inert in production environments | Assumed (high confidence) | Confirmed | Phase 3 (e2e-3-1, e2e-3-3); Phase 6 reinforcement (e2e-6-review) | e2e-3-1: Manual WP-CLI smoke test with `wp eval` without env var confirmed inert. e2e-3-3: globalSetup/globalTeardown lifecycle smoke test (`WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free`) verified mount at setup, teardown removal, and post-run `git status` clean. e2e-6-review: Six spot-check specs across two environments exercised the mu-plugin at scale with explicit post-run cleanup verification (git status, git diff, leftover-file scan). | Confirmed: env-gate check is first executable statement after plugin header; all side effects conditional on gate; inertness verified when env var absent (e2e-3-1); mount-and-teardown cycle verified clean (e2e-3-3 lifecycle smoke); Phase 6 scale-level validation confirmed zero residue across both free and premium environments (git status mu-plugins clean, git diff themes empty, no leftover wce-e2e-fixtures.php). tests-never-commit invariant preserved |
| A5 | `@wordpress/e2e-test-utils-playwright` REST-based login produces a valid storageState that survives across spec runs in the same suite | Assumed (high confidence) | Confirmed | Phase 2 (e2e-2-1); direct Phase 6 validation (e2e-6-1, e2e-6-review) | Phase 2: setup projects exit 0; storageState files materialise with correct-origin cookies and valid nonce. Phase 6: spot-check-free runs 3 specs (plus 1 setup) on a single storageState file with zero auth regeneration; spot-check-premium runs 2 active specs (plus 1 setup, plus 1 skipped) on a single storageState file; both suites complete without auth errors, confirming cross-suite-run survival. Review-fix evaluator confirmed zero per-spec auth setup between specs. | Confirmed: REST-based login produces valid storageState that survives across multiple spec runs in the same test execution. Phase 6 is the first phase directly validating cross-suite-run survival at scale (six spot-check specs across two environments consume single per-environment storageState established at setup, with zero per-spec auth regeneration). All six specs pass with wall-clock well under budget, proving survival of cookies/nonce across entire suite run. |
| A6 | The kitchen-sink scenario runs in under five minutes per environment | Assumed (medium confidence) | Confirmed | Phase 7 (e2e-7-1) | Per-environment wall-clock measurement from evaluator dispatch: kitchen-sink-free 15,356 ms (10 passed + 2 skipped); kitchen-sink-premium 15,412 ms (11 passed + 2 skipped). Both under 300,000 ms budget per environment (5-minute requirement). No chain dominates (each test 800ms–2.5s) | Confirmed: kitchen-sink runs at 5.1% utilization per environment (19.5× headroom). Wall-clock is well under five-minute budget; no chain-split required. Suite is suitable for persistent regression-net duty without blocking other test execution. |
| A7 | Splitting `describe.serial` chains at twelve steps or natural reset points produces useful diagnostic granularity without losing integration confidence | Assumed (medium confidence) | Confirmed | Phase 7 (e2e-7-1) | No chain-split decisions were applied (wall-clock well under heuristic threshold). Evaluator dispatch confirmed six distinct chains execute successfully as atomic units. Each chain tests a specific cycle facet (section YAML → post-type YAML → live preview → publish+render → globals → clipboard). Diagnostic granularity is achieved through chain structure (natural reset points); splitting was not needed to stay within budget. | Confirmed: six-chain structure (not split) provides useful diagnostic granularity. Each failing test points to a specific lifecycle phase. Integration confidence is high — chains are sequentially coupled (later chains depend on earlier state) and atomicity is preserved. The heuristic (split if exceeds 60s per chain) does not trigger; no split needed. |
| A8 | The scope-change-vs-regression heuristic implemented at the prompt level reliably distinguishes intentional spec-driven changes from genuine regressions | Assumed (medium confidence) | Refined-with-deferred-validation | Phase 5 (e2e-5-2) prose authored; Phase 999 (e2e-review-full) closure | Heuristic exists as documented prose in `.frameworks/praxis/routes/run-e2e/SKILL.md` (Phase 5 e2e-5-2) with two worked examples per branch. Phase 8 audit (e2e-8-1) confirmed the heuristic was not exercised during Phases 7.5 or 7.6 — all MISSED verdicts were structural chain-coverage gaps, not heuristic-driven classifications; deviation classifications in handoffs loosely applied scope-change reasoning, but no explicit heuristic decision was the discriminator. | Refined-with-deferred-validation: the heuristic exists as documented prose in run-e2e/SKILL.md; reliability against a real ambiguous failure is unverified at closure. Reliability is a runtime question that depends on producing a genuine ambiguous failure shape — not a closure-blocking gap, since deferred validation belongs in run-e2e route operation, not in this spec's closure. The unscheduled-trigger review (`spec.md` Review Triggers section) is the appropriate gate if the heuristic produces a misclassification in operational use. No successor spec is planned; the watch-item is captured in `reviews/follow-up.md` as a standing reference. |
| A9 | Pre-building both free and premium dist artefacts once before each test session is acceptable wall-clock cost | Assumed (high confidence) | Confirmed | Phase 6 (e2e-6-1, e2e-6-review) evaluator build dispatch | iter-8 evaluator: `npm run build:free` 2.59s, `npm run build:premium` 2.69s; combined pre-dispatch overhead ~5s, negligible vs. 8–9s dispatch wall-clock per environment. e2e-6-review evaluator: `npm run build:free` 2.59s, `npm run build:premium` 2.69s maintained across final validation runs. | Confirmed: Both builds consistently complete in ~2.6s each (well under 30s threshold, ~14× headroom vs. total dispatch time). Pre-building once per test session is acceptable cost; no rebuild between specs needed. Wall-clock headroom: spot-check-free 9148ms, spot-check-premium 9745ms, both vs. 120,000ms budget. |
| A10 | Deliberately introducing a known PHP-WP-React-PHP regression and confirming the kitchen-sink catches it within one run validates the suite's regression-net function | Assumed (high confidence) | Invalidated | Phase 7.5 (e2e-7.5-6) + Phase 7.6 (e2e-7.6-3); Phase 8 update (e2e-8-1); Phase 999 (e2e-review-full) closure per D2 verdict (c) | Phase 7.5 re-run audit: same candidate (pa-8.5-2 TypeScript sectionsDataLayer.ts safety-net layer, surgical Edit fallback, SHA cac305a1). Phase 7.5 closure work (Sage activation e2e-7.5-1, view-finder singleton fix e2e-7.5-2, global.yaml fixture e2e-7.5-3, Chain 4.3 React-mode regression-net e2e-7.5-4, Chain 5.1 CMS-mode regression-net e2e-7.5-3) was fully in place at dispatch time: free 12 passed + 1 skipped, premium 14 passed + 0 skipped at baseline. Regression applied (values[field.handle] = [] replacing the Array.isArray(currentValue) ternary). Kitchen-sink dispatched: free 12 passed + 2 skipped (16,129 ms), premium 14 passed + 0 skipped (18,546 ms). Neither environment failed. Catch verdict: MISSED. Root-cause: the `else` branch (where the regression lives) is only reached when resolvedSections.length === 0. Chain 4.3 seeds the post with section handle `kitchen-sink-premium`, which IS present in the wce_e2e_test.yaml fixture's sections list — so resolveSections() returns length=2 and the if branch (reconcileSections) is taken, never reaching the regressed else branch. Chain 5.1 exercises GlobalSectionsRepository via CMS REST API — does not traverse TypeScript reconcileFields at all. No chain in the current suite reaches the else branch under the test's fixture configuration. New critical finding C3: Chain 4.3 cannot catch the pa-8.5-2 TypeScript-layer regression because the fixture provides resolvable section handles; a dedicated chain using an unresolvable handle (or bypassing the fixture) is required. Restoration verified clean: git diff empty post-restore; re-run-after-restore both green (free: 12 passed + 1 skipped, premium: 14 passed). Phase 7.6 (e2e-7.6-3) re-run with C3 + C4 closed STILL produced MISSED. Root cause C5 (new): PHP `ConfigLoader::resolveHandles()` resolves all section-handle strings to inline SectionConfig objects before emitting the data-config JSON to the browser. At React mount time, field.sections is an array of inline objects (never string handles), so resolveSections() always returns resolvedSections.length >= 1 and the else branch (resolvedSections.length === 0) is architecturally unreachable from the browser. Chain 4.4's unresolvable-section-handle appears only in the seeded _wce_data (the currentValue), NOT in the post-type config's field.sections list — so it has no effect on the resolveSections() call. Restoration verified clean: git diff empty post-restore; re-run-after-restore free 13 passed + 2 skipped, premium 15 passed + 0 skipped. Phase 8 (e2e-8-1) confirmed C5 as architectural fact: PHP pre-resolution guarantees all configured section handles resolve before reaching the browser, so the condition `resolvedSections.length === 0` cannot be triggered by the current data flow from any browser entry point. Phase 999 (e2e-review-full) D2 verdict (c) closure: accept Invalidated with rationale; the suite's empirically-validated regression-net function at Layer 2 (Phase 7.5 `GlobalSectionsRepository::update()` and `WCEPro\AssetLoader` discoveries) is preserved as the substantive deliverable. | Invalidated. Three consecutive MISSED verdicts (Phases 7, 7.5, 7.6) across five critical findings (C1–C5) confirm the kitchen-sink does NOT catch the pa-8.5-2 TypeScript-layer regression. **C5 is an architectural fact, not a Phase 9 carry-forward**: PHP `ConfigLoader::resolveHandles()` (`site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php:160–161`) pre-resolves all section-handle strings to inline `SectionConfig` objects before the React mount, making the `else` branch at `src/lib/sectionsDataLayer.ts:265` (`resolvedSections.length === 0`) architecturally unreachable from any browser entry point under the current data flow. The pa-8.5-2 TypeScript safety-net layer is therefore not a viable regression-net target via browser-driven E2E tests. **Acceptance Criterion 10 closes as Partially Met** (per D2 verdict (c) at Phase 999 e2e-review-full): the suite empirically catches Layer-2 production bugs — Phase 7.5's `GlobalSectionsRepository::update()` (premium no-op classification) and `WCEPro\AssetLoader` (missing screen gate) discoveries are codified as `regression-net-layer-2-surfaces-real-production-bugs` (lessons index, weight 5) — but pa-8.5-2-class regressions specifically are uncatchable via browser tests due to PHP pre-resolution. **No carry-forward to a successor spec** (no successor spec is planned; the user has stated the goal is to close this spec with the suite ready for active development). The architectural finding answers the question that motivated any prospective carry-forward: the regression candidate is invalid as a browser-test target, not under-specified. See `tests/e2e/shared/regression-test-evidence-rerun-2.md` for the C5 analysis and `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md` Section "Architectural Verdict" / D2 for the verdict-(c) rationale. |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every N tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

**Cache-versioning observation (A1 supplement, Phase 1 e2e-1-review):**
`@playwright/test 1.59.1` (this project) and `agent-browser`'s `playwright-core 1.57.0` coexist in the shared `~/.cache/ms-playwright/` cache without collision because the cache is keyed by versioned subdirectory (e.g., `chromium-1208`, `chromium-1217`, `webkit_ubuntu20.04_x64_special-2092`, `ffmpeg-1011`). Each Playwright minor version downloads its own browser-binary subdirectory and operates against it independently; minor-version drift across consumers does not require pinning to a single Playwright version across the system. If a future Playwright release ever changes the cache-keying scheme to flat (un-versioned) paths, this observation needs to be re-evaluated, but the versioned-subdirectory layout has held across at least Playwright 1.4x → 1.5x.

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Infrastructure scaffold | Install `playwright`, `@wordpress/e2e-test-utils-playwright`, and `pwtrace` as devDependencies. Create the `tests/e2e/` tree (`free/`, `premium/`, `shared/`, `fixtures/`, `auth/`, `mu-plugin/`). Add `.claude/parallel-worktrees/**` to the Vitest exclude list (carry-forward debt cleanup) and configure a base `playwright.config.ts` with the same exclude. Introduce the `wpce/theme_directory` filter on the free plugin entry with a default of `get_template_directory()`, threading the filtered value through `ConfigLoader` and `ConfigFileManager` instantiations. (General TypeScript / config / PHP filter; full-suite evaluation, no browser.) | pending | - | [project-plan.md#phase-1-infrastructure-scaffold](project-plan.md#phase-1-infrastructure-scaffold) |
| 2 | Auth setup + project topology | Author `setup-free.setup.ts` and `setup-premium.setup.ts` using `@wordpress/e2e-test-utils-playwright`'s `RequestUtils.setupRest()`; write per-environment storageState to `playwright/.auth/free.json` and `playwright/.auth/premium.json` (gitignored). Define the four primary projects (kitchen-sink-free, kitchen-sink-premium, spot-check-free, spot-check-premium) with per-project `baseURL`, `testDir`, `storageState`, and `dependencies` linking to the matching setup project. (General TypeScript; full-suite evaluation + browser test verifying auth produces valid sessions in both Docker sites.) | pending | 1 | [project-plan.md#phase-2-auth-setup--project-topology](project-plan.md#phase-2-auth-setup--project-topology) |
| 3 | Fixture infrastructure | Author the test-only mu-plugin at `tests/e2e/mu-plugin/wce-e2e-fixtures.php` gated on `WCE_E2E_FIXTURES=1`. Inside the mu-plugin: register a `wce_e2e_test` temporary post type, apply the `wpce/theme_directory` filter to point at `tests/e2e/fixtures/`, and inject Blade view paths via `FileViewFinder::addLocation()` on `wp_loaded`. Create `tests/e2e/fixtures/` with `.wce.yml`, `sections/`, `post-types/`, `views/blocks/`, plus the generic `_test-data-dump.blade.php` data-dump template. Write a setup script that copy-mounts the mu-plugin into the WP `mu-plugins/` directory at suite start and removes it at suite teardown. (PHP + general; full-suite + php-evaluator + browser test verifying fixture isolation.) | pending | 1 | [project-plan.md#phase-3-fixture-infrastructure](project-plan.md#phase-3-fixture-infrastructure) |
| 4 | Praxis route authoring | Author `.frameworks/praxis/routes/run-e2e/SKILL.md` documenting dispatch arguments (suite selection: `kitchen-sink|spot-check|all`; environment selection: `free|premium|both`), the summariser report shape, the scope-change-vs-regression heuristic, and the cleanup contract. Register the route in `.frameworks/praxis/routes.md`. (Skill-implementation generator; markdown-only evaluator.) | pending | 1 | [project-plan.md#phase-4-praxis-route-authoring](project-plan.md#phase-4-praxis-route-authoring) |
| 5 | Triage summariser | Implement the `pwtrace` shell wrapper that produces the seven-section report from a `trace.zip` path. Implement the scope-change-vs-regression heuristic logic in the route's prompt content (instructed comparison of failing assertion against active spec/task scope when present). Integrate into the route's dispatch flow. Validate by feeding a deliberately failing trace fixture and asserting the report shape. (General TypeScript + skill-implementation; full-suite evaluation.) | pending | 4 | [project-plan.md#phase-5-triage-summariser](project-plan.md#phase-5-triage-summariser) |
| 6 | Spot-check suite v1 | Author 4–6 initial spot-checks across free + premium covering config-editor file-save round-trip (free + premium), live-preview fragment update (premium-only feature), clipboard between pages (free), and any other surgical contract pin worth pinning early. Each spot-check independent; no `describe.serial`. Multi-layer assertions: UI action verified against on-disk YAML and (where applicable) stored meta. (General TypeScript Playwright specs; full-suite evaluation + browser run against both Docker sites.) | pending | 2, 3, 5 | [project-plan.md#phase-6-spot-check-suite-v1](project-plan.md#phase-6-spot-check-suite-v1) |
| 7 | Kitchen-sink scenario v1 | Author the long sequential-coupled scenario covering kitchen-sink section creation via config editor (free + pro variants, YAML output verification), post-type creation via config editor, page authoring with live preview, publish-and-render assertion, global-section creation (single + multi-section variants), and clipboard variants (page-to-page, page-to-global, global-to-page-as-section). Split into multiple `describe.serial` chains at natural reset points. Multi-layer assertions throughout (UI-driven action verified against on-disk YAML, stored post meta, and rendered HTML). Deliberate-regression sanity test confirms the suite catches a known PHP-WP-React-PHP regression. (General TypeScript; full-suite + extended browser run.) | pending | 2, 3, 5 | [project-plan.md#phase-7-kitchen-sink-scenario-v1](project-plan.md#phase-7-kitchen-sink-scenario-v1) |
| 8 | Documentation + lessons capture | Capture lessons that emerged during phases 1–7 as new entries in `.context/praxis/lessons/` index plus detail files. Document operational patterns that the new route relies on but aren't fully covered by existing lessons. CLAUDE.md updates only if pointer-style additions are warranted (the project memory rule says CLAUDE.md is intentionally near-empty — likely no change). (Skill-implementation generator; markdown-only evaluator.) | pending | 6, 7 | [project-plan.md#phase-8-documentation--lessons-capture](project-plan.md#phase-8-documentation--lessons-capture) |
| 9 | Full-spec review | Holistic review across all phases: dependency-risk audit (`pwtrace`, `@wordpress/e2e-test-utils-playwright`), filter-as-public-API surface, fixture-isolation invariant verification, kitchen-sink runtime measurements, the deliberate-regression catch outcome, and assumption-validation-log statuses. Capture deferred work (custom trace heuristics, per-field-type spot-checks, visual regression, performance metrics, flaky-test reporter, CI artefact upload) into `follow-up.md`. (Review pipeline; human decision gates.) | pending | 8 | [project-plan.md#phase-9-full-spec-review](project-plan.md#phase-9-full-spec-review) |

## Requirements

### Infrastructure (Phase 1)

- DevDependencies: `playwright`, `@wordpress/e2e-test-utils-playwright`, `pwtrace`. Lockfile pinned.
- Directory tree: `tests/e2e/{free,premium,shared,fixtures,auth,mu-plugin}/`. `playwright/.auth/`, `test-results/` (project-root, Playwright's default `outputDir`), and `tests/e2e/test-results/` gitignored.
- Vitest exclude updated: add `.claude/parallel-worktrees/**` to the existing exclude list in `vite.config.ts`.
- Playwright config: top-level `playwright.config.ts`, applying the same exclude.
- New filter: `apply_filters('wpce/theme_directory', get_template_directory())` in `wp-component-editor.php` plugin entry. Both `ConfigLoader` and `ConfigFileManager` instantiations consume the filtered value.

### Auth + Topology (Phase 2)

- Setup projects: `setup-free` and `setup-premium`, each matching `*<env>.setup.ts` with `baseURL` pointing at the corresponding Docker site.
- StorageState files: `playwright/.auth/free.json` and `playwright/.auth/premium.json`, written by setup, gitignored.
- Primary projects: kitchen-sink-free, kitchen-sink-premium, spot-check-free, spot-check-premium. Each with `baseURL`, `testDir`, `storageState`, and `dependencies: ['setup-<env>']`.
- Login mechanism: REST-based via `RequestUtils.setupRest()` from `@wordpress/e2e-test-utils-playwright`. Credentials passed via `WP_USER` and `WP_PASS` env vars.

### Fixture Infrastructure (Phase 3)

- Test-only mu-plugin: `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. Gates on `WCE_E2E_FIXTURES=1`; inert otherwise.
- Inside the mu-plugin: register `wce_e2e_test` post type with `'public' => false, 'show_in_rest' => true`, apply `wpce/theme_directory` filter to the fixtures directory, hook `wp_loaded` to call `$finder->addLocation(WCE_E2E_FIXTURES_DIR . '/views')` on Acorn's view-finder.
- Fixture tree: `tests/e2e/fixtures/.wce.yml` (single sections + postTypes paths matching production shape), `tests/e2e/fixtures/sections/*.yaml`, `tests/e2e/fixtures/post-types/*.yaml`, `tests/e2e/fixtures/views/blocks/*.blade.php`.
- Generic data-dump template: `tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php` rendering `<div class="test-data-dump" data-test-data="{{ json_encode($data) }}"></div>` so test-specific section templates can `@include` it for assertion-friendly output.
- Setup script: copy-mounts the mu-plugin into the WP `mu-plugins/` directory at suite start; removes it at suite teardown.

### Praxis Route (Phase 4)

- Route file: `.frameworks/praxis/routes/run-e2e/SKILL.md`.
- Registered in `.frameworks/praxis/routes.md` under an appropriate group.
- Documented dispatch contract: arguments accept suite (`kitchen-sink|spot-check|all`) and environment (`free|premium|both`).
- Documented summariser report shape (seven sections: header, failed step, recent actions, console, network, screenshots, DOM snippet).
- Documented scope-change-vs-regression heuristic.
- Documented cleanup contract (`tests-never-commit` invariant; AI git-state inspection on crash).

### Triage Summariser (Phase 5)

- Shell wrapper around `pwtrace summary|show|step --format json`.
- Composes the seven-section report.
- Scope-change-vs-regression heuristic at prompt level: compare failing assertion against active spec/task scope when route is invoked from a task context; escalate to human when heuristic cannot decide.
- Validated against a deliberately failing trace fixture committed under `tests/e2e/shared/fixtures/`.

### Spot-Check Suite v1 (Phase 6)

Suggested initial set (4–6 spot-checks):
- Config-editor saves valid section YAML when section is created and saved (free + premium).
- Config-editor saves valid post-type YAML when content type is created and saved (free + premium).
- Live preview emits fragment update on field change (premium-only).
- Clipboard copy between pages persists section data correctly (free).

Each spot-check independent (no `describe.serial`). Multi-layer assertions where applicable: UI action plus on-disk YAML plus stored meta.

### Kitchen-Sink Scenario v1 (Phase 7)

Long sequential-coupled scenario split into chains at natural reset points:

- Chain 1: Section authoring — create kitchen-sink-free section and kitchen-sink-premium section via config editor; verify YAML output on disk.
- Chain 2: Post-type authoring + section template generation — create the test post-type via config editor; generate section templates from the data-dump base.
- Chain 3: Page authoring with live preview — create page using the test post type; edit fields; verify live preview reflects edits.
- Chain 4: Publish + render — publish page; verify all data saved to post meta; verify rendered HTML matches stored data via the data-dump templates.
- Chain 5: Global section creation + reference — create single-section global and multi-section global; add to test page; verify live preview and rendered output.
- Chain 6: Clipboard variants — copy block page-to-page, copy block page-to-global, copy global-to-page-as-section.

Run against both free and premium environments (some chains free-only, some premium-only, most cross-environment). Multi-layer assertions throughout. Deliberate-regression sanity test: introduce a known PHP-WP-React-PHP regression on a branch, run the kitchen-sink, verify it catches the regression within one run.

### Documentation + Lessons (Phase 8)

- New lessons captured in `.context/praxis/lessons/` for any operational patterns that emerged during phases 1–7 and aren't covered by existing lessons.
- Route reference docs at `.frameworks/praxis/routes/run-e2e/` (anything beyond the SKILL.md itself, for example a reference doc for the summariser report shape).
- No CLAUDE.md additions unless explicitly warranted.

## Architecture Overview

### Two-suite plus two-environment topology

The Playwright config defines six projects: two setup projects (`setup-free`, `setup-premium`) and four primary suites (`kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`). Each primary project depends on its environment's setup project via `dependencies:`. Setup runs first, writes storageState, then primary suites run in parallel against their respective environments. The kitchen-sink suite uses `test.describe.configure({ mode: 'serial' })` within each scenario file, splitting at natural reset points; the spot-check suite is independent and parallel-safe within its own project.

### Fixture isolation via filter plus mu-plugin plus Blade injection

Production code paths read the theme directory via the new `wpce/theme_directory` filter, defaulting to `get_template_directory()`. The test-only mu-plugin (loaded only when `WCE_E2E_FIXTURES=1`) overrides the filter to point at `tests/e2e/fixtures/`, registers a `wce_e2e_test` temporary post type, and injects Blade view paths into Acorn's `FileViewFinder` via `addLocation()` on `wp_loaded`. The shipping theme is never modified; the production runtime is unaffected when the env var is absent.

### Praxis route as orchestrator

The new `run-e2e` route is the sole entry point for invoking the suite from the praxis pipeline. It accepts arguments naming the suite and environment, dispatches Playwright via `npx playwright test --project=...`, reads the `test-results/` directory and `trace.zip` artefacts, runs `pwtrace` to compose the triage report, applies the scope-change-vs-regression heuristic when active spec/task context is present, and either reports pass, produces a fix-actionable failure report, or escalates to human if the heuristic cannot decide. On crash or timeout, the route dispatches an AI cleanup subagent that uses `git status` and `git diff` to remove uncommitted fixtures or theme modifications.

### Triage summariser as pwtrace wrapper

Rather than building a custom trace.zip parser, the summariser shells out to `pwtrace summary|show|step --format json`. The seven-section report shape composes outputs from those three commands plus a small per-failure context block. This keeps the maintenance surface small and tracks Playwright trace-format upgrades through `pwtrace`'s release cadence.

### Five-layer testing ecology

The project's testing surface becomes five distinct layers with one-line per-layer purposes documented in the route's reference materials. Vitest covers component-level confidence with mocked WP boundaries. PHPUnit covers plugin-internal contracts. Playwright spot-checks cover surgical contract pinning at full-stack level. Playwright kitchen-sink covers end-to-end integration confidence. `agent-browser` is preserved for exploratory verification of work-in-progress where prescribed tests would be premature.

### Alternatives considered

Reusing `agent-browser` as the test runner via subprocess was rejected: it adds CLI translation overhead, complicates debugging (two protocols to read), and couples prescribed tests to `agent-browser`'s daemon protocol.

A custom trace.zip parser built from `unzip` plus `jq` was rejected: it duplicates `pwtrace`'s security hardening (zip-bomb, path-traversal, header redaction) and maintenance work for no benefit.

A single environment with feature-flag toggling at runtime was rejected: it doesn't match how free vs. premium ships in production (different builds, different plugin sets), so testing them as one environment loses fidelity.

Per-plugin `tests/e2e/` directories (e.g. `wp-component-editor/tests/e2e/`) were rejected: E2E tests span both plugins by design, so housing them under one plugin would be architecturally dishonest.

Skipping the `wpce/theme_directory` filter and using a child theme for tests was rejected: a phantom child theme in production violates the "don't pollute the shipping theme" requirement, and committing test sections to the production theme exposes them to end users.

## Data Models

The new artefacts are mostly file-shaped.

`tests/e2e/` tree as described in Architecture Overview, with `free/`, `premium/`, `shared/`, `fixtures/`, `auth/`, `mu-plugin/` subdirectories.

`tests/e2e/fixtures/.wce.yml` mirrors the production `.wce.yml` shape with single-path keys for `sections` and `postTypes`.

`tests/e2e/fixtures/post-types/wce_e2e_test.yaml` registers the temporary post-type's allowed sections.

`tests/e2e/fixtures/sections/*.yaml` defines per-test section configs with predictable handles (e.g. `kitchen-sink-free`, `kitchen-sink-premium`).

`tests/e2e/fixtures/views/blocks/*.blade.php` houses test-specific section templates, each `@include`-ing or extending `_test-data-dump.blade.php` for assertion-friendly output.

`tests/e2e/mu-plugin/wce-e2e-fixtures.php` is the test-only mu-plugin.

`playwright/.auth/{free,premium}.json` are storageState files (gitignored).

`test-results/` (at the project root) is Playwright's default `outputDir` (gitignored). The path `tests/e2e/test-results/` is also gitignored as a defensive precaution against any future `outputDir` reconfiguration; the live runtime currently writes to project-root `test-results/` because `playwright.config.ts` does not set an explicit `outputDir`.

The triage-summariser report is a JSON-serialisable structure with seven top-level keys: `header` (project, spec, test title, status, duration, retry), `failed_step` (action, selector, error, stack), `recent_actions` (last five with timing — actions before the failing step on a failing trace, or the last five overall on a passing trace), `console` (errors and warnings in the ~5s before failure), `network` (failed requests), `screenshots` (paths or base64 refs to last-pass and failure-moment), and `dom_snippet` (cropped DOM at failure step around the failing selector).

## Testing Strategy

The spec's own validation strategy is layered to match how each phase's deliverable is verified.

Phase 1 validates installation mechanically: Playwright runs, configs parse, directories exist, the new filter has the correct default. Phase 2 validates auth setup against both Docker sites — login produces valid storageState, navigation to wp-admin succeeds. Phase 3 validates fixture isolation: the mu-plugin loads only when env var is set, the filter overrides correctly, Blade views inject without affecting the shipping theme (verified by `git diff site/web/app/themes/` returning empty after a test run). Phase 4 validates the praxis route's structural correctness via the markdown-only evaluator. Phase 5 validates the triage summariser by feeding a known-failing trace.zip and asserting the seven-section report shape. Phase 6 produces the first spot-checks and validates them by running them green against both sites. Phase 7 produces the kitchen-sink and validates it by running it green against both sites and then by deliberately introducing a regression and confirming the suite catches it. Phase 8 closes documentation and lesson capture, validated structurally.

The validation types that apply across phases include unit/integration tests (Vitest) for any TypeScript helpers and report-shaping logic, type-checking and linting for code quality, build verification for compilation, browser testing via Playwright itself for phases that produce or use Playwright tests, and `agent-browser` for in-flight verification of WP admin behaviour during fixture infrastructure work.

## Acceptance Criteria

The full kitchen-sink runs to completion against both free and premium environments inside ten minutes total wall-clock.

The spot-check suite runs in under two minutes per environment.

The triage summariser produces the seven-section report within five seconds of trace.zip availability.

The praxis route can be invoked from any task or phase boundary and produces a fix-actionable report on failure.

No test ever commits a file (verified via `git status` post-run).

No fixture modification leaks into the shipping theme (verified via `git diff site/web/app/themes/`).

The free suite runs against the free build and the premium suite runs against the premium build.

The `wpce/theme_directory` filter defaults to current behaviour when no override is set; production code paths show no observable change.

The Vitest and Playwright configs both exclude `.claude/parallel-worktrees/**`.

A deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run during Phase 7's deliberate-regression sanity test.

## Review Triggers

- End-of-phase review for every implementation phase (1–8).
- Full-spec review after Phase 8 (Phase 9).
- Unscheduled trigger: if `pwtrace` becomes maintenance-blocked or breaks on a Playwright trace-format upgrade, immediately review whether to fork or replace.
- Unscheduled trigger: if `@wordpress/e2e-test-utils-playwright` ships a breaking release that cannot be cleanly accommodated via lockfile pin, review fork-vs-pin-vs-replace.
- Unscheduled trigger: if the kitchen-sink runtime exceeds twelve minutes on either environment, review chain split / parallelisation strategy.
- Unscheduled trigger: if a deliberate-regression sanity test fails to catch the regression, review the multi-layer-assertion discipline and assertion coverage.
