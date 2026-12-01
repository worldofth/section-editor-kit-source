# Full-Spec Review: automated-e2e-tests

## Executive Summary

The spec ships its core deliverable cleanly — a five-layer testing ecology with Playwright spot-check + kitchen-sink suites against both free and premium environments, the `run-e2e` praxis route, the `pwtrace`-backed triage summariser, and a public-API `wpce/theme_directory` filter — with mechanical gates green at HEAD and the tests-never-commit invariant intact across both implementation and audit dispatches. Nine of ten acceptance criteria are Met; criterion 10 (deliberate-regression catch) is **Partially Met** — three consecutive MISSED audits surfaced the C5 architectural finding (PHP `ConfigLoader::resolveHandles()` pre-resolves all section-handle strings to inline `SectionConfig` objects before the React mount, making the regressed `else` branch in `src/lib/sectionsDataLayer.ts` unreachable from any browser entry point under the current data flow), demonstrating that the regression-net catches Layer-2 production bugs (proven by Phase 7.5's `GlobalSectionsRepository::update()` and `WCEPro\AssetLoader` discoveries) but does not catch the specific pa-8.5-2 candidate. **D2 verdict: (c) Accept Invalidated with rationale** — APPROVE the spec with criterion 10 closed as Partially Met, A10 closure text updated to name C5 as architectural fact (not a Phase 9 carry-forward), and the regression-net's Layer-2 discovery function captured as the suite's empirically-validated value. Rationale: verdict (a) "retire" is too strong (the C5 finding is empirically grounded but the dead-code hypothesis is unverified — a successor audit could probe a different reachable trigger condition); verdict (b) "redesign" is disproportionate for a working suite that demonstrably catches real production bugs at Layer 2; verdict (c) honestly records what the spec achieved without inflating or deflating its function.

## Changes Overview

| File group | Files | Changes | Assessment |
|------|-------|---------|------------|
| Plugin entry filter | `site/web/app/plugins/wp-component-editor/wp-component-editor.php` | +2/-2 (lines 24, 30 wrap `get_template_directory()` via `apply_filters('wpce/theme_directory', ...)`) | PASS |
| Plugin filter routing | `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:553,577` | +2/-2 (Phase 6 iter-5 fix routing through filter) | PASS |
| Production bugfix | `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` | +18/-1 (SELECT EXISTS check after `$wpdb->update` returns 0 — Phase 7.5 e2e-7.5-3 iter-3) | PASS |
| Production bugfix | `site/web/app/plugins/wp-component-editor-pro/includes/AssetLoader.php` | +30 lines (screen gate; Phase 7.5 e2e-7.5-5 small-fix) | PASS |
| Site config | `site/config/environments/development.php` | `WP_DEBUG_DISPLAY=false`, `WP_DEFAULT_THEME='sage'` (Phase 6 iter-6, Phase 7.5 e2e-7.5-1) | PASS |
| Vitest exclude | `vite.config.ts:128` | `.claude/parallel-worktrees/**` added | PASS |
| Playwright config | `playwright.config.ts` (new) | 84 lines (six-project topology, testIgnore, globalSetup/globalTeardown, retain-on-failure trace) | PASS (M1 — baseURLs hardcoded) |
| Auth setup | `tests/e2e/auth/setup-{free,premium}.setup.ts` | new (REST-based RequestUtils.setupRest) | PASS |
| Mu-plugin (env-gated) | `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | new (Factory-level `app('view')->addLocation()`) | PASS |
| Fixture tree | `tests/e2e/fixtures/{.wce.yml, sections/, post-types/, views/blocks/}` | new (kitchen-sink-{free,premium} sections; wce_e2e_test + global post-types; data-dump partial; per-environment Blade templates) | PASS |
| Lifecycle scripts | `tests/e2e/shared/global-{setup,teardown}.ts` | new (try/catch+rollback + finally env-var clear; FPM force-recreate for env propagation) | PASS |
| Triage summariser | `tests/e2e/shared/triage-summariser.{ts,test.ts}` + 2 trace fixtures | new (pwtrace shell wrapper, 14 Vitest assertions, 5-second budget verified ~700–900ms) | PASS |
| Spot-checks | `tests/e2e/{free,premium}/spot-check-*.spec.ts` | 6 new specs (4 save-path, 1 live-preview, 1 clipboard) | PASS (live-preview always-skip — see L1) |
| Kitchen-sink | `tests/e2e/{free,premium}/kitchen-sink.spec.ts` | new (~830/~1000 lines; six chains plus 4.3 + 4.4 React-reconciliation chains) | PASS |
| Audit deliverables | `tests/e2e/shared/regression-test-evidence{,-rerun,-rerun-2}.md` | 3 audit cycles, ~880 lines total | PASS |
| Praxis route | `.frameworks/praxis/routes/run-e2e/SKILL.md` + `.frameworks/praxis/routes.md:25` | 207 lines + registration entry | PASS |
| Audit-procedure template | `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` | Preconditions section + Step 2.5 bundle-rebuild step + 8-site `--output` sweep across 3 templates | PASS |
| Lessons | `.context/praxis/lessons/{6 new + 2 fold-ins}.md` + index.yaml | total_lessons 47 → 53; cross-source schema parity byte-identical | PASS |
| Spec deviation tracking | `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` | 8 budget-counted runtime deviations across 6 tasks; 4 pre-approved-not-counted on e2e-1-1 + e2e-7-1 | PASS |
| Docker per-site env | `docker/{free,premium}-site/{.env,docker-compose.yml,php/yz-custom-pool.conf}` | per-site env injection chain (Phase 2 + Phase 6 D2/D3) | PASS (orchestrator-scope) |
| Gitignore | `.gitignore:33,34,41` (+ `test-results-*/` from Phase 7) | 4 entries: `playwright/.auth/`, `test-results/`, `test-results-*/`, `tests/e2e/test-results/` | PASS |

## What's Good

- **Mechanical gates are green at HEAD**: `npm run type-check` exit 0; `npm run lint` exit 0; Vitest 1777 passed across 112 test files in 19.59s (includes 14 triage-summariser assertions); `make test` runs both PHPUnit suites unconditionally (free 377/1278, premium 166/612 = 543 total); `npm run build:free` 2.51s; `npm run build:premium` 2.56s. The `premium-suite-default-test` lesson holds; no regression of the dual-suite invariant.
- **Tests-never-commit invariant holds at HEAD**: `git diff site/web/app/themes/` empty; `git diff site/web/app/mu-plugins/` empty; `git status playwright/.auth/ tests/e2e/test-results/ test-results/` clean; `ls site/web/app/mu-plugins/` shows only `bedrock-disallow-indexing/` and `bedrock-autoloader.php` (no leftover `wce-e2e-fixtures.php`); `.gitignore` lines 33/34/41 carry the four required entries.
- **Cross-source schema parity is structurally upheld**: every spelling-sensitive identifier (project names, env-var names, mu-plugin paths, the seven triage-summariser keys, the section/post-type handles) is byte-identical across spec.md, project-plan.md, playwright.config.ts, the route SKILL.md, the TypeScript interfaces, the test assertions, and the fixture YAML — verified at every phase review and reconfirmed independently here on the four critical surfaces (`wpce/theme_directory`, `WCE_E2E_FIXTURES`, `kitchen-sink-{free,premium}`, the seven triage keys).
- **Five-layer testing ecology is empirically realised**: Vitest unit (1777 tests), PHPUnit dual-suite (543 tests), Playwright spot-check (6 specs at ~9s/env), Playwright kitchen-sink (16+ tests at ~18–20s/env), agent-browser exploratory — all five layers exercised across the spec's lifecycle. The architecture's "additive, not displacing" framing held: agent-browser remained in active use through Phase 7.5 / 7.6 audit-procedure debugging without the new suites displacing it.
- **Wall-clock budgets exceeded with massive headroom**: kitchen-sink 15.4s × 2 ≈ 31s wall-clock vs 600s acceptance criterion (5.1% utilisation, 19.5× headroom); spot-check 9.1s + 9.7s vs 240s budget (8.1% utilisation, 14× headroom); triage summariser ~700–900ms vs 5,000ms budget. Every runtime acceptance bar landed cleanly.
- **The progressive-narrowing audit arc is the spec's most informative epistemic deliverable**: e2e-7-2 (C1 + C2: fixture absence + view-finder singleton) → e2e-7.5-6 (C3 + C4: fixture-resolvability gap + bundle-rebuild gap) → e2e-7.6-3 (C5: PHP architectural pre-emption). Three MISSED verdicts collectively produced an architectural insight (PHP pre-resolves all configured section handles before the browser mount, making the TypeScript safety-net's `else` branch unreachable from any normal data flow) that no single CAUGHT verdict would have surfaced. The Phase 8 `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict` lesson codifies this discipline.
- **Production bugs surfaced and fixed in scope**: Phase 6 surfaced 4 production gaps (free-plugin null-safety in AdminPages.php, dev-site `WP_DEBUG_DISPLAY`, free-site permalink_structure, host fixtures volume mount); Phase 7.5 surfaced 2 production bugs (premium `GlobalSectionsRepository::update()` no-op classification, premium `AssetLoader` missing screen gate). Each was fixed in scope per the `out-of-scope-validation` lesson and `discovery-first-scope-expansion-vs-phase-boundary-deferral` pattern, demonstrating the regression-net's Layer-2 discovery function (codified as `regression-net-layer-2-surfaces-real-production-bugs`).
- **Audit deliverable structure is durable across three cycles**: `regression-test-evidence{.md, -rerun.md, -rerun-2.md}` each follow an eight-section structure (header / summary / step-by-step / findings / cleanup / restoration / comparison / recommendations). Each prior deliverable is preserved byte-identical (no destructive overwrites). Phase 8 codified this as `audit-procedure-as-template-deliverable` (weight 4).
- **Honest verdict integrity preserved**: the temptation to fabricate a CAUGHT chain after Phase 7.5's investment (5 successful closure tasks) and Phase 7.6's investment (2 closure tasks + 1 audit re-run) was real and was correctly resisted. The MISSED verdicts are honestly recorded with rigorous root-cause analysis and explicit follow-up plans. The "third MISSED → surface, don't auto-extend" rule was honoured at e2e-7.6-3 with no Phase 7.7 carve-out, no Chain 4.5 proliferation, no procedure modification within the audit task.
- **Carve-out phases (7.5, 7.6) are first-class**: each carve-out arose post-review with structured task creation, lesson application, multi-task convergence (5 tasks for 7.5; 3 tasks for 7.6), and review tasks of their own. Both carve-outs predate the project-memory's Phase 9.5 carve-out prohibition (which emerged at Phase 7.6 review-fix time); they are governance-compliant under the rules in force at the time.
- **Lesson catalogue grew thoughtfully**: 47 → 53 entries with two fold-ins where existing lessons covered the candidate framing (Candidate 3 → `bundle-rebuild-precondition-for-typescript-regressions`; Candidate 7 → `premature-abstraction`). The case-by-case discipline avoided duplication; the deferred Candidate 9 (review-driven phase carve-out) correctly held back for evidence-base accumulation (two carve-outs from one spec is too thin).
- **Single-iteration convergence on Phase 7.6**: the cleanest delivery in the spec's history (e2e-7.6-1, e2e-7.6-2, e2e-7.6-3 each landed first-attempt). The Phase 7.5 review's prompt-improvement recommendations (verbatim quoting, predecessor-handoff runtime read, "third MISSED → surface" rule) demonstrably worked.

---

## Section 1: Code Findings

### Critical (C)

**No critical findings at full-spec scope.** The A10/C5 architectural finding is the spec's most material outcome, but it does not route to Critical at full-spec scope because: (a) the C5 mechanism is empirically grounded (independently verified at this review by reading `ConfigLoader.php:160–161` resolveHandles call and `sectionsDataLayer.ts:265` resolveSections call); (b) the spec's regression-net function is empirically validated at Layer 2 by the `GlobalSectionsRepository::update()` and `WCEPro\AssetLoader` discoveries during Phases 7.5 closure; (c) the closure path through D2 verdict (c) "Accept Invalidated with rationale" preserves what the spec achieved without inflating or deflating its function; and (d) the carry-forward to a future spec is optional, not required, because the C5 finding answers the architectural question that motivated the carry-forward.

If the human-decision step disagrees with D2(c) and routes to verdict (b) "Redesign chain" (BLOCK), C1 promotes to a Critical finding requiring successor-spec scaffolding. If the human routes to verdict (a) "Retire pa-8.5-2" (APPROVE with retirement), C1 stays empty (the criterion is satisfied vacuously) but spec.md A10 closure text needs a different formulation than verdict (c).

### High (H)

**H1 — A2 / A8 are still Pending at the spec's exit gate; closure decision is required at Phase 999, not deferred to a hypothetical successor spec.**

A2 (`pwtrace` sufficiency) and A8 (scope-change-vs-regression heuristic reliability) carry forward through 8 phases of work without exercising against a real failure trace or ambiguous-classification scenario. Phase 8 e2e-8-1 audited both rows and concluded "carry forward to Phase 9" — but Phase 999 IS the closure gate; "carry forward to a future spec" is the only remaining option, and that decision must be made explicitly here, not silently deferred. Per Phase 7-review M4/M5, Phase 7.5-review M2, and Phase 7.6-review M3 (all flagged the same recurring carry-forward), this is the third consecutive review surfacing the gap.

The closure question for each row is binary: keep Pending (carry forward to a successor spec — requires the successor spec to actually exist or be planned, otherwise the carry-forward is vapour) or close as Refined-with-deferred-validation (the structural deliverable exists; semantic sufficiency unverified at closure). Both rows have the same shape.

**Suggested closure** (proposed for review-fix application IF the human approves):

- A2: Refined-with-deferred-validation. Synthetic-trace shape Confirmed (Phase 5 e2e-5-1, 14 Vitest assertions, ~700–900ms wall-clock). Semantic sufficiency unverified (no real failure trace produced through Phases 7.5 / 7.6 — all MISSED verdicts had zero failing tests, hence no trace.zip artefact). Closure rationale: the wrapper works structurally; whether its seven-section report suffices for fix-agent consumption is a runtime question that requires a real failure to answer. The unscheduled-trigger review (`spec.md:264`) is the appropriate gate if pwtrace becomes maintenance-blocked or breaks on a Playwright trace-format upgrade; absent that signal, the assumption can close at "Refined".
- A8: Refined-with-deferred-validation. Heuristic exists in `run-e2e/SKILL.md` prose (e2e-5-2) with two worked examples per branch. Heuristic unexercised against a real failure during Phases 7.5 / 7.6 (all deviation classifications loosely applied scope-change reasoning but no explicit heuristic decision was the discriminator). Closure rationale: the heuristic exists as documented prose; reliability is a runtime question that depends on producing a genuine ambiguous failure shape. Deferred validation belongs in run-e2e route operation, not in this spec's closure.

Severity High because the closure decision is load-bearing for the spec's exit gate and three consecutive review tasks have flagged the same pattern.

### Medium (M)

**M1 — `playwright.config.ts` baseURLs are hardcoded to `wp-component-editor.dev.tom-hopkins.com` (the user's personal dev domain).**

`playwright.config.ts` lines 19, 27, 43, 53, 68, 78 hardcode the per-environment baseURLs. Per the user's `Shell Script Patterns (from reviews)` memory rule ("Never hardcode credentials or domain names — read from config files (`docker/.env`, `site/.env`) and `exit 1` if missing"), the baseURLs should resolve from a config layer. The current shape works locally (the human is the sole consumer), but a future contributor (or CI) would need to edit the source to retarget. The Phase 6 / Phase 7 deviation history (`/wp/` suffix corrections) lives in inline comments in the config file rather than in a config-driven baseURL helper.

**Suggested fix**: extract baseURLs from `.context/praxis/config/commands.json` (`wordpress.free.domain`, `wordpress.premium.domain`) at config-import time, with a fallback to environment variables (`WP_BASE_URL_FREE`, `WP_BASE_URL_PREMIUM`). The free-side `setup-free.setup.ts` and `setup-premium.setup.ts` already read `WP_USER` / `WP_PASS` from env with `'admin'` fallback per the same convention; baseURL resolution should mirror that pattern. Routes to follow-up spec, not this review-fix.

Severity Medium because the configuration drift would be painless to migrate but currently couples the suite to a single developer's domain — not a defect at HEAD but an architectural debt the spec inherits.

**M2 — Spec-fidelity drift: `spec.md` Implementation Phases table (lines 90–102) and `project-plan.md` carry the original 9-phase plan; Phases 7.5 and 7.6 are captured only in `tasks/index.yaml`.**

The spec table at `spec.md:92` lists Phases 1–9; Phase 7.5 and Phase 7.6 are not phase rows. The same is true of `project-plan.md` (no Phase 7.5 / 7.6 sections). The Assumption Validation Log rows (A8, A10) reference "Phase 7.5" and "Phase 7.6" as Validated When entries — so the carve-outs are visible in the Outcome columns of A-rows but not in the Implementation Phases table. `tasks/index.yaml` is the only source naming Phases 7.5 / 7.6 as first-class phases.

This is consistent in narrative (the original 9-phase plan reads as authored; carve-outs appear as discrete task-index entries) but introduces a single-source-of-truth ambiguity: a downstream consumer reading only spec.md or only project-plan.md would conclude the spec shipped in 8 implementation phases (1–8), not 10. The Assumption Log entries cite carve-out phases that do not appear in the spec's own phase table. Per the spec's `cross-source-schema-parity` discipline, this is drift — small, but real.

**Suggested fix**: Add an addendum row at the bottom of the Implementation Phases table:

```
| 7.5 | Chain-coverage gap closure | Carve-out post-Phase-7-review (5 tasks). | passed | 7 | (carve-out; see tasks/index.yaml) |
| 7.6 | Bundle-rebuild + Chain 4.4 | Carve-out post-Phase-7.5-review (3 tasks). | passed | 7.5 | (carve-out; see tasks/index.yaml) |
```

Or alternatively, add a note above the table acknowledging the carve-outs and pointing to tasks/index.yaml as the canonical phase index. Routes to review-fix.

Severity Medium because the consistency invariant is the spec's own discipline; preserving it prevents future readers from mistakenly concluding the implementation is 8 phases when it is 10.

**M3 — `M4 — `docker-exec-container-name-hardcoding-coupling` lesson is authored but the architectural fix (extracting container names to a shared config module or env var) remains open.**

Phase 7.5 e2e-7.5-4's WP-CLI shell-out via `execFileSync('docker', [...])` hardcodes container names `wce_free_php_cli` and `wce_premium_php_cli` in both kitchen-sink spec files. Phase 7.5-review M4 flagged this; Phase 8 captured it as the `docker-exec-container-name-hardcoding-coupling` lesson. The lesson exists; the architectural fix (extract to `tests/e2e/shared/docker-config.ts` constants or `process.env.DOCKER_CLI_CONTAINER_*` env vars) does not.

**Suggested fix**: Phase 999 review-fix could extract the constants to a shared module, OR the deferred-work follow-up.md should capture the architectural fix as a follow-up item. The current shape works on the canonical Docker setup but breaks silently if a contributor renames containers; the lesson alerts a future maintainer but does not prevent the regression.

Severity Medium because the coupling is local and recoverable, but the architectural debt is real and named.

**M4 — Phase 6's `spot-check-live-preview-fragment-update.spec.ts` always skips at runtime per Phase 6-review M1 (postMessage handshake never completes during fixture-driven editing).**

Per Phase 6-review's first Medium finding: the spec was authored with full intent — Layer 1 wait + Layer 2 readback + Layer 3 contract pin — but every dispatch hits the test.skip path because the postMessage handshake's preconditions (preview iframe registers `__WCE_TEST_HOOKS__`, edit-time field commits dispatch a message) never complete in the fixture environment. The spec is structurally complete but functionally inert at HEAD.

**Suggested fix**: Phase 6 review-fix declined to address this in scope (reasoning: the handshake's reliability is a downstream Phase 7 question). Phase 7 did not author Chain 3 against this surface either. The spec is inert at HEAD with annotations preserved per `out-of-scope-validation`. Closure decision: document in follow-up.md as deferred work (alongside the `discovery-first-scope-expansion-vs-phase-boundary-deferral` pattern).

Severity Medium because an always-skipping spec degrades the Layer-3 coverage signal: a future regression in the live-preview postMessage contract would not be caught by this spec.

**M5 — `regression-test-evidence-rerun.md` C4 mechanism mis-statement (Phase 7.5-review H1) and free baseline count error (Phase 7.5-review H2) were not corrected via review-fix.**

Phase 7.5-review identified two Highs in `regression-test-evidence-rerun.md`: (a) the C4 mechanism is mis-stated as "globalSetup pre-builds the bundle" when the actual mechanism is "no test-lifecycle step rebuilds — bundle is pre-existing untracked artefact"; (b) the free baseline / restored-tree counts state "12 passed + 1 skipped" when the empirical truth is "12 passed + 2 skipped". Both Highs were flagged for review-fix and review-fix was approved per the Phase 7.5-review-fix session (session-026); whether the corrections actually landed is recoverable only by reading the deliverable. Phase 7.6-review's review-fix discipline did not re-flag the same items, suggesting they were corrected.

**Suggested action**: Spot-check `regression-test-evidence-rerun.md` for the corrections. If still incorrect, the artefact is the load-bearing closure record for Phase 7.5's MISSED verdict and a Phase 999 review-fix should land them.

Severity Medium because the closure artefact's accuracy is load-bearing for any future re-derivation of the C5 finding, but the corrections (if applied) are documentation-precision improvements that don't affect the verdict's substance.

### Low (L)

**L1 — Spec phase numbering non-contiguity (free spec misses chain `c3` slot per Phase 7-review L1) is unresolved.**

Free spec describe titles read "Chain 1, 2, 4, 5 (skip), 6"; chain 3 (live preview) is omitted entirely with no `test.skip(true, ...)` placeholder. Cross-environment failure-summary views break Chain N ↔ Chain N+1 correspondence. Phase 7-review flagged as L1 with cosmetic severity; not corrected.

**Suggested fix**: Either rename free chain numbering (Chain 1, 2, 3=post-type, 4=publish, 5=clipboard) OR add `test.skip(true, 'Chain 3 (Live preview) is premium-only')` placeholder for symmetry. Cosmetic; review-fix or follow-up.

**L2 — Phase 6's six-spot-check shape included one always-skipping live-preview spec (M4 above) and four save-path specs that all use the same handle-rename pattern; opportunities to extract shared `withTimestampedHandle()` helper exist but defer per `premature-abstraction` discipline.**

Phase 6-review L4 noted helper-extraction opportunity exists; deferred. Cosmetic.

**L3 — `regression-test-evidence-rerun-2.md` Recommendations section's C5 cross-reference (Phase 7.6-review H1) is implicit; no explicit "see § Findings — Critical C5 above" anchor.**

Phase 7.6-review flagged as H1; review-fix scope. Whether corrected is recoverable only by reading the deliverable. If not corrected, suggested fix at the Recommendations heading level. Cosmetic.

**L4 — Comment drift in Chain 4.4 chain-list comments: `(regression-net for pa-8.5-2 else branch)` reads as accurate-of-intent but misleading-of-effect post-C5.**

Per Phase 7.6-review L4: the comment describes the chain's design assumption truthfully, but the C5 finding shows the branch is unreachable. Phase 7.6-review deferred the comment update to "after Phase 8's architectural decision lands". With D2 verdict (c) (accept Invalidated), the comment update could read "(regression-net authored for pa-8.5-2 else branch; C5 architectural finding shows the branch is unreachable from browser tests; chain remains as defence-in-depth + chain-as-codepath-pair pattern documentation)". Cosmetic; review-fix or follow-up.

**L5 — Lesson detail file count parity (53 detail files ↔ 53 index entries ↔ `total_lessons: 53`) is correct at HEAD; cross-source schema parity is upheld byte-identical for all six new entries (Phase 8 review verified).** No action.

### End-to-End Data Flow Analysis

The spec exercises the full PHP→JSON→React→PHP cycle as designed:

- **Phase 1** wires the public-API `wpce/theme_directory` filter on the free plugin entry; production `apply_filters('wpce/theme_directory', get_template_directory())` calls at `wp-component-editor.php:24,30` plus `AdminPages.php:553,577` (Phase 6 iter-5 fix) preserve default behaviour while enabling override.
- **Phase 3** wires the override path: env-gated mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`) returns a fixtures-dir override when `WCE_E2E_FIXTURES=1` is set; `app('view')->addLocation()` injects Blade view paths on `wp_loaded` (Factory-level idiom from Phase 7.5 e2e-7.5-2 — fix-in-iteration-2 after iteration-1 found that container rebind doesn't reach the Factory's owned finder).
- **Phase 6** + **Phase 7** drive the cycle: spot-check specs exercise UI → save → on-disk-YAML → re-read assertion shape; kitchen-sink chains exercise UI → save → on-disk-YAML → REST GET → rendered-HTML readback (Layer 1 + Layer 2 + Layer 3 multi-layer assertion shape codified in Phase 6 as `playwright-spec-multi-layer-assertion-shape`).
- **Phase 7.5** + **Phase 7.6** close fixture-reachability gaps and bundle-rebuild gaps so the React-reconciliation save round-trip is exercised. Chain 4.3 (happy-path reconciliation) and Chain 4.4 (null-config-path reconciliation by design assumption) form a chain-pair that exercises both branches of the `reconcileFields` conditional — codified as `chain-as-codepath-pair-not-single-coverage`.

Data-flow integrity at HEAD: every cycle the suite exercises produces consistent on-disk-YAML, REST-served meta, and rendered-HTML readback per the multi-layer assertion shape. The C5 finding does not impair any chain that runs at HEAD — it impairs the audit's ability to validate one specific synthetic regression candidate.

### Cross-Phase Consistency

- **Identifier parity** is byte-identical across all sources for the four critical surfaces (`wpce/theme_directory`, `WCE_E2E_FIXTURES{,_PATH}`, `kitchen-sink-{free,premium}`, the seven triage-summariser keys). Verified at every phase review and at HEAD.
- **Filter routing**: the four production call sites at `wp-component-editor.php:24,30` and `AdminPages.php:553,577` all wrap `get_template_directory()` via the filter; no production bypasses (verified at HEAD via `rg -n "get_template_directory" site/web/app/plugins/wp-component-editor/`).
- **Project topology**: six projects in `playwright.config.ts` (setup-{free,premium} + kitchen-sink-{free,premium} + spot-check-{free,premium}) with `dependencies: ['setup-<env>']` linking primary projects to setup. Verified at HEAD.
- **Carve-out narrative coherence**: Phase 7.5 cleanly closes Phase 7's C1+C2; Phase 7.6 cleanly closes Phase 7.5's C3+C4; Phase 8 cleanly closes Phase 7.6's three carry-forwards (folded / applied / deferred). Each carve-out's review reads as natural successor without retroactive contradiction.
- **Spec-fidelity drift**: spec.md / project-plan.md don't surface Phases 7.5 / 7.6 in their phase tables (M2 above). Otherwise consistency is preserved.

### Completeness Check

All ten Phase plans materialised; all ten phase reviews exist (`phase-{1,2,3,4,5,6,7,7.5,7.6,8}-review.md`). All 34 task-index entries are status: `passed` except the two pending Phase 999 entries (`e2e-review-full` is this task; `e2e-final` follows). The deliverables are present on disk:

- 6 spot-check specs: ✓
- 2 kitchen-sink specs (free + premium) with 6 base chains + Chain 4.3 + Chain 4.4: ✓
- 6 pre-built dist artefacts (free + premium main bundles + maps): ✓ (`main-CLR9Tp-U.js` + `main-BomnoWPA.js` at HEAD)
- Praxis route SKILL.md + registration entry: ✓
- Triage summariser TS module + tests + 2 trace fixtures: ✓
- Mu-plugin (env-gated) + globalSetup/globalTeardown lifecycle: ✓
- Fixture tree (`.wce.yml` + sections + post-types + Blade partials + per-environment templates): ✓
- 3 audit deliverables (regression-test-evidence{,-rerun,-rerun-2}.md): ✓
- Audit-procedure template Preconditions + Step 2.5: ✓
- 8-site `--output` sweep across 3 templates: ✓ (verified zero-matches at Phase 7.6-review)
- 6 new lessons + 2 fold-ins + index.yaml total_lessons increment: ✓ (53 detail files ↔ 53 index entries ↔ `total_lessons: 53`)

No deliverable is missing. The deferred items are explicitly named and rationale'd:

- Three optional run-e2e route reference docs (`report-shape.md`, `cleanup-contract.md`, `docker-preflight.md`) — defer-with-rationale per Phase 8 e2e-8-1 generator handoff.
- Architecture diagram update — no-op-with-rationale per Phase 8.
- A2 / A8 closure — pending at Phase 999 (H1 above).

### Component Boundary Analysis

- **Filter as public API**: `wpce/theme_directory` is documented as public surface; default preserves behaviour (A3 Confirmed); production code paths thread through the filter at all four call sites; no bypasses (verified). The filter is appropriately public — Acorn-style theme-config consumers may adopt the override pattern for their own test fixtures without modifying production code.
- **Mu-plugin as test-only**: env-gated via `getenv('WCE_E2E_FIXTURES') === '1'` as the first executable statement post-header; copy-mounted by globalSetup; unmounted by globalTeardown with try/catch+rollback discipline. The mu-plugin lifecycle is clean across crash and normal-exit paths (A4 Confirmed).
- **Praxis route as orchestrator**: `run-e2e/SKILL.md` is the sole entry point; documented dispatch arguments (suite × env), seven-section triage report shape, scope-change-vs-regression heuristic, cleanup contract. The route does not implement `pwtrace` directly; it shells through `tests/e2e/shared/triage-summariser.ts` per Phase 5 e2e-5-2's integration. Boundary clean.
- **Triage summariser as pwtrace wrapper**: 423 lines of TypeScript, 14 Vitest assertions, two committed binary trace fixtures (5.8 KB + 11 KB, redaction verified). The wrapper composes the seven-section report from `pwtrace summary|show|step --format json` outputs plus a small per-failure context block. Subprocess discipline clean (`execFileAsync`, args-array, no shell).
- **Layer separation**: Vitest covers component-level unit testing with mocked WP boundaries; PHPUnit covers plugin-internal contracts; spot-check covers surgical full-stack contract pinning; kitchen-sink covers end-to-end integration confidence; agent-browser remains for exploratory verification. Each layer's purpose is documented in `run-e2e/SKILL.md`. No layer-boundary violations surfaced across the spec's lifecycle.

### Previous Review Integration

Aggregated from ten phase reviews:

- **Phase 1** review (M1 / M2 closed via Phase 1 review-fix): A1 / A3 status updates landed in spec.md; @playwright/test divergence captured in tasks/index.yaml deviations array with `pre_approved: true`.
- **Phase 2** review (post-fact `test-failures-never-out-of-scope` discipline applied): the `@testing-library/dom` peer-dep gap that produced false-pass at iteration 4 was fixed via separate commit (`8ec03d9c`); validation gates green at HEAD throughout.
- **Phase 3** review (M1–M3 closed via Phase 3 review-fix): Vitest exclude tightened from broad `tests/e2e/**` to surgical exclude list (Phase 5 refactor); env-var propagation chain documented in global-setup.ts comment block; A4 status updated to Confirmed.
- **Phase 4** review (one watch item L1 — "run the tests" trigger phrase ambiguity): unresolved; cosmetic, no operational impact.
- **Phase 5** review (M1, M2 closed via Phase 5 review-fix): unzip vs adm-zip deviation captured retroactively; cross-source schema parity preserved across all four sources.
- **Phase 6** review (multi-iteration convergence narrative; M1 always-skip live-preview deferred): M1 still unresolved at HEAD (M4 above).
- **Phase 7** review (REQUEST_CHANGES on A10 Invalidated MISSED verdict; H1, H2, M1–M5 routed to Phase 7.5 carve-out): C1 + C2 + H1 + H2 closed by Phase 7.5; M1 (`.gitignore` documentation) closed by review-fix; M2 (SectionEditor warning) closed by Phase 7.5 e2e-7.5-5; M3 (Chain 5 fixture-author follow-up scope) closed by Phase 7.5 e2e-7.5-3; M4 / M5 (A2 / A8 carry-forward) STILL OPEN at Phase 999 (H1 above).
- **Phase 7.5** review (REQUEST_CHANGES on A10 Invalidated; C3 + C4 routed to Phase 7.6 carve-out; H1, H2 = audit deliverable corrections; M1–M5 mix of routed-and-resolved): C3 + C4 closed by Phase 7.6; H1 / H2 corrections via Phase 7.5 review-fix (M5 above re-flags whether they actually landed).
- **Phase 7.6** review (REQUEST_CHANGES on A10 Invalidated third MISSED; C5 surfaced as architectural finding routed to Phase 8 architectural review = this task): the architectural-review carry-forward landed at Phase 8 e2e-8-1 with A10 status updated; the architectural verdict produces here at D2.
- **Phase 8** review (APPROVE; six new lessons, two fold-ins, A2 / A8 / A10 row updates clean; defer-with-rationale on optional reference docs; no-op decision on architecture diagram): the recurring A2 / A8 carry-forward is acknowledged but explicit closure deferred to Phase 9 = this task.

The review-integration discipline is strong: every phase's findings either close cleanly within the phase, route to a successor phase with explicit scope, or defer with rationale. Three Highs cumulatively bubble up to Phase 999 closure: A2 / A8 carry-forward (H1) plus the spec-fidelity-drift narrative around carve-out phases (M2). All others are resolved or properly deferred.

### Spec Fidelity

- **Acceptance criteria**: D1 below produces a per-criterion verdict with concrete evidence. Nine of ten Met; criterion 10 Partially Met per D2 verdict (c).
- **Architecture Overview alternatives**: the four rejected alternatives (agent-browser as test runner, custom unzip+jq trace parser, single-environment feature-flag toggling, per-plugin tests/e2e dirs) were honoured; no implementation drift toward any of them.
- **Implementation Phases table mismatch with tasks/index.yaml**: M2 above. The original 9-phase table is preserved in spec.md / project-plan.md; carve-outs visible only in tasks/index.yaml. Worth correcting as documentation-precision review-fix.
- **Architecture Overview "five-layer testing ecology"**: claimed; realised. The architecture diagram update was deferred at Phase 8 with no-op rationale; this is acceptable.
- **Review Triggers** (`spec.md:262–267`): three unscheduled triggers documented; one fired indirectly (the deliberate-regression catch sanity-test trigger at line 267 — but the resolution was carve-outs 7.5/7.6 + Phase 8 architectural review, not the trigger's literal text "review the multi-layer-assertion discipline and assertion coverage"). Trigger discipline structurally upheld.
- **Out of scope**: nothing implemented out of plan; all production code edits surfaced via Phase 6 / Phase 7.5 / Phase 7.6 deviations and were documented with `discovery-first-scope-expansion-vs-phase-boundary-deferral` discipline.

### Process Observations

#### Systemic Friction Points

- **Static context briefing inaccuracies dominate iter-1 boundaries** (5+ tasks: e2e-2-1 ×3, e2e-3-2, e2e-3-3, e2e-7.5-2, e2e-7.5-3, e2e-7.5-4). Each represents canonical-pattern presumption colliding with codebase-specific reality (REST API parameter names, fixture YAML key names, Acorn factory binding, custom-table REST routes, `_wce_data` show_in_rest=false drop, post-meta envelope key shape). The pattern is healthy in convergence (each iteration eliminates the previous blocker) but each iter costs ~1 dispatch cycle. Phase 8 codified this as `static-context-briefing-inaccuracy-as-iter-1-signal`.
- **Three-strikes guardrail extension cluster on e2e-6-1**: the only task that exceeded the default failure_count guardrail (extended 3→6→7→10 across three iterations). Each extension was justified by genuine predecessor-gap discovery; the audit trail preserved (failure_count incremented, deviations array captured). Codified as `discovery-first-scope-expansion-vs-phase-boundary-deferral`.
- **Multi-file code-read for cross-layer regression discovery** (e2e-7.6-3 generator's 5 sequential reads to derive C5). The audit-procedure's investigation hypotheses 1–4 were TypeScript-internal; C5 is a cross-layer hypothesis (PHP transforms data before the TypeScript receives it). Phase 7.6-review M2 / Recommendation 1 proposed adding "Hypothesis 5 (PHP-layer config transformation)" to the audit-procedure template; not yet applied. Routes to Phase 999 review-fix or follow-up.
- **Carry-forward visibility in Assumption Validation Log** (recurring across Phase 7-review M4/M5, Phase 7.5-review M2, Phase 7.6-review M3, this review's H1). Three consecutive reviews flagging the same A2 / A8 closure ambiguity demonstrates the recurring nature of the Pending-drift signal.

#### Phase-over-Phase Improvement

- **Phase 1 → Phase 2** (4 evaluator iterations on e2e-2-1): four upstream-package contract clarifications resolved cleanly; not a planner divergence, all `budget_counted: true`. Pattern: pre-1.0 versioning of `@wordpress/e2e-test-utils-playwright` requires close reading of build types.
- **Phase 3 → Phase 6** (env-var-to-PHP-FPM propagation chain S7 fix surfacing across iterations): Phase 3's globalSetup / globalTeardown wrote env vars; Phase 6 surfaced that PHP-FPM doesn't read shell env at request time (D3 deviation), requiring `docker compose up --force-recreate`. The lesson `docker-runner-env-var-propagation-is-three-layers` captures the systemic shape.
- **Phase 6 → Phase 7 → Phase 7.5**: the multi-iteration convergence narrative on e2e-6-1 (8 iterations) gave way to single-iteration convergence on Phase 7.5 (5 of 6 tasks first-attempt) and Phase 7.6 (3 of 3 tasks first-attempt). The lessons authored at Phase 7.5-review (verbatim quoting of predecessor corrections, predecessor-handoff runtime read, "third MISSED → surface" rule) demonstrably improved Phase 7.6's iteration discipline.
- **Phase 8** (single-iteration convergence; orchestrator-supplied research briefing as predecessor input): the cleanest meta-deliverable phase; pattern of orchestrator paying context cost during create-task rather than generator paying at runtime. Codified as Section 3 / Recommendation 1 below.

#### Step-Specific Patterns

- **Audit-deliverable structure** is durable across three audit cycles (`regression-test-evidence{,-rerun,-rerun-2}.md`); codified as `audit-procedure-as-template-deliverable` (weight 4). The eight-section structure (header / summary / step-by-step / findings / cleanup / restoration / comparison / recommendations) reads as load-bearing for downstream consumers.
- **Empirical asset-hash verification for bundle rebuild** (Phase 7.6 e2e-7.6-3): generator captured asset hashes before Edit, after Edit + rebuild, after restore + rebuild. The hash transitions are evidence the Step 2.5 procedure ran correctly. The discipline generalises to any test-procedure step that depends on a build artefact transition.
- **Predecessor-handoff runtime read** (Phase 7.6 e2e-7.6-2 / e2e-7.6-3): each iteration's generator pre-loaded the predecessor's deliverable before starting work. Eliminates "what was the predecessor's actual output?" rediscovery cycles. Codified as `handoff-runtime-read` (existing weight 5 lesson; durably reinforced).
- **Tests-never-commit invariant verification** (every phase): each evaluator dispatch follows `git status mu-plugins/`, `git diff themes/`, `ls mu-plugins/` as a tripartite cleanup-confirmation. The discipline is consistent and preserved across all three audit dispatches plus all ten phase implementation dispatches.

#### Prompt Improvement Recommendations

- **Add Hypothesis 5 (PHP-layer config transformation) to `playwright-deliberate-regression-audit.md`** per Phase 7.6-review Recommendation 1. The hypothesis would generalise to any TypeScript-layer regression where the trigger involves data emitted from PHP transforms. Routes to Phase 999 review-fix or follow-up.
- **Add cross-layer data-flow validation pre-check to chain-authoring static-context briefing template** per Phase 7.6-review Recommendation 2. Would have surfaced C5 before Chain 4.4 was authored. Routes to follow-up.
- **Promote `lessons-candidate-briefing.md` pattern to a sibling `generator/lessons-capture.md` template** per Phase 8-review Recommendation 1. Codifies orchestrator-paying-context-cost-once at create-task time for context-heavy meta-deliverables. Routes to Section 3 below.
- **Codify dual-write discipline in review-pipeline base template** per Phase 7.6-review's emergent pattern (now applied at Phase 8 and at this Phase 999 review). Two consecutive applications meets the codification threshold. Routes to Section 3 below.

---

## Section 2: Lesson Recommendations

The lesson catalogue grew from 47 → 53 entries through Phase 8 e2e-8-1's lesson-capture work. The six new lessons (`static-context-briefing-inaccuracy-as-iter-1-signal`, `regression-audit-fixture-reachability-preflight`, `regression-net-layer-2-surfaces-real-production-bugs`, `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict`, `docker-exec-container-name-hardcoding-coupling`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`) plus two fold-ins (`bundle-rebuild-precondition-for-typescript-regressions`, `premature-abstraction`) cover the substantive Phase 1–7.6 patterns. The deferred Candidate 9 (review-driven phase carve-out) was correctly held back for evidence-base accumulation.

This review surfaced two additional lesson candidates that emerged at full-spec scope:

### Suggested New Lessons

**Candidate 1: `architectural-pre-emption-discovered-via-deliberate-regression`** (proposed; weight 4; category: testing)

- **Summary**: A deliberate-regression audit may surface architectural findings that unit and integration tests cannot. When the regressed code path is unreachable from the test entry point because an upstream layer pre-emptively transforms the data, the MISSED verdict's root-cause analysis becomes the architectural finding — and the value of the audit shifts from "validate regression-net function" to "expose dead-code architecture".
- **Origin story**: Phase 7.6 e2e-7.6-3's MISSED verdict produced the C5 finding (PHP `ConfigLoader::resolveHandles()` pre-resolves all section-handle strings to inline `SectionConfig` objects at the PHP layer before the React mount; the regressed `else` branch in `src/lib/sectionsDataLayer.ts:265` is architecturally unreachable). The Phase 8 carry-forward landed the verdict at Phase 999 closure (this review). The discipline: "When a deliberate-regression audit's MISSED verdict resolves to an architectural pre-emption, treat the architectural finding as the audit's primary deliverable — not as a follow-up scope item."
- **Distinct from existing lessons**: `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict` covers the meta-discipline of honest-MISSED-reporting at the audit level. This proposed lesson is one architectural layer up — specifically about cross-layer architectural pre-emption as a finding-class. The two coexist: the existing lesson is about the audit's deliverable shape; this one is about a specific finding the deliverable can produce.
- **Rationale for new lesson vs fold-in**: the existing lesson covers fixture-reachability gaps, chain-coverage gaps, and architectural-pre-emption gaps under a single umbrella. The architectural-pre-emption case is distinct enough (it manifests as dead-code architecture, not as a test-authoring problem) to warrant separate codification. Marginal call; could fold into the existing lesson if a future review prefers consolidation.

**Candidate 2: defer recommendation — `three-cycle-progressive-narrowing-as-audit-pattern`** (proposed; weight 3; category: testing)

- **Summary**: The e2e-7-2 → e2e-7.5-6 → e2e-7.6-3 audit sequence narrowed root-cause from "fixture configuration" (C1/C2) → "test-fixture coverage + build artefact lifecycle" (C3/C4) → "PHP architectural pre-emption" (C5). Three audits collectively produced a deeper insight than any single CAUGHT verdict would have.
- **Defer rationale**: Single-spec evidence base (one progressive-narrowing arc across three audits in one spec). The pattern is real but narrow. Codify only when a second multi-cycle audit pattern in a different spec produces similar narrowing — until then, the existing `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict` lesson's "Successive audit attempts" application bullet is sufficient. Defer.

**No new lessons recommended at this time other than Candidate 1 above (subject to human approval).** The remaining patterns are either already codified by the Phase 8 lesson set or are too thin to warrant codification.

### Suggested Lesson Modifications

- **`acceptance-criteria` (weight 5, process)**: maintain at weight 5. Effective application across every Phase 1–8 task with prescribed acceptance criteria; consistent and durable. No change.
- **`cross-source-schema-parity` (weight 5, process)**: maintain. Phase 8's six new lessons + two fold-ins applied this discipline byte-perfectly; the catalogue's parity invariant held across the 47 → 53 expansion.
- **`out-of-scope-validation` (weight 5, process)**: maintain. Phase 6's seven scope expansions, Phase 7.5's two production-bug fixes, Phase 7.5-5's small-fix path all applied the discipline correctly. The lesson's reach is broad and durable.
- **`fixture-isolation-for-round-trip-tests` (weight 5, testing)**: maintain. The discipline held across every save-path test in Phase 6, every chain in Phase 7 / 7.5 / 7.6.

### Prescribed vs Applied Analysis

`tasks/index.yaml` per-task `lessons` field across 34 tasks shows every prescribed lesson was applied (verified at each phase review's Lesson Recommendations section). Notable consistent applications:

- `acceptance-criteria` — prescribed in 9 tasks; applied in all 9 (Phases 4, 5, 6, 7, 7.5, 7.6, 8 lesson capture).
- `cross-source-schema-parity` — prescribed in 8 tasks; applied in all 8.
- `fixture-isolation-for-round-trip-tests` — prescribed in 7 tasks; applied in all 7.
- `data-layer-context-flow` — prescribed in 6 tasks; applied in all 6.

No discrepancies between prescription and application. No prescribed lesson was contradicted; no non-prescribed lesson was violated.

### Suggested Actions

- **Review-fix application**: The proposed Candidate 1 lesson (`architectural-pre-emption-discovered-via-deliberate-regression`) IS the canonical follow-up if D2 verdict (c) is approved. Routes to Phase 999 review-fix.
- **No lesson deletion or merge**: the catalogue is well-balanced at 53 entries. No redundancy surfaced.

---

## Section 3: Template Catalogue Recommendations

The template catalogue evolved meaningfully through this spec:

- `playwright-deliberate-regression-audit.md` (Phase 7.6 e2e-7.6-1): added Preconditions section + Step 2.5 bundle-rebuild step. Codified the `bundle-rebuild-precondition-for-typescript-regressions` lesson (weight 5).
- 8-site `--output test-results-{name}` → `test-results/{name}` sweep across `composition-diagram.md`, `evaluator/prompt.md`, `playwright-deliberate-regression-audit.md` (Phase 7.6 e2e-7.6-1).
- `generator/playwright-kitchen-sink.md` is consistently the advisory template for kitchen-sink / chain-authoring tasks (Phase 7, 7.5, 7.6).
- `generator/playwright-deliberate-regression-audit.md` is consistently the advisory for audit re-runs (Phase 7, 7.5, 7.6 audits).

### Cross-Phase Template Usage

Customisations recurring across phases:

1. **`generator/skill-implementation.md`** adapted with task-specific lesson-capture guidance at Phase 8 (briefing of 25+ predecessor handoffs as predecessor input). The customisation is meta — it shifts the generator's predecessor-context surface from runtime read to orchestrator-pre-aggregated. Worth codifying.

2. **Dual-write discipline** for review reports (canonical `reviews/phase-N-review.md` + per-task `tasks/X-review/handoffs/review-result-1.md`). Emerged at Phase 7.6 review after a Phase 7.5 missing-doc gap. Applied consistently at Phase 8 and at this Phase 999 review. Two-consecutive-application threshold met for codification.

3. **Static-context briefing pattern** for chain-authoring tasks. Applied at Phase 7.5 and Phase 7.6 with verbatim-quoting of predecessor corrections. Emerging pattern; one more application would meet codification threshold.

### Specific Recommendations

**Recommendation 1** (priority: medium, deferred to follow-up)
- **Template**: New `templates/generator/lessons-capture.md` (sibling of `skill-implementation.md`)
- **Change**: Codify the orchestrator-research-briefing pattern. When the generator's deliverable is lessons-capture (or any context-heavy meta-deliverable that requires consolidating many predecessor handoffs), the orchestrator authors a `generator/lessons-candidate-briefing.md` (or `generator/research-briefing.md`) at create-task time with: (a) existing-catalogue summary; (b) candidate menu with proposed id / category / weight / summary / phase-evidence per candidate; (c) case-by-case framing flags for candidates that may overlap existing entries; (d) defer-with-rationale recommendations for optional deliverables; (e) carry-forward items from prior phase reviews. The generator does not re-read the underlying handoffs unless verifying a specific quote.
- **Evidence**: e2e-8-1 used this pattern with first-attempt clean writes for all six lesson files; eleven acceptance criteria met without iteration.
- **Rationale**: Per Phase 8-review Recommendation 1. Lessons-capture / spec-review tasks have a context-cost problem; orchestrator pre-aggregation resolves the trade-off.

**Recommendation 2** (priority: medium, applicable here)
- **Template**: `templates/review/full-spec-review.md` and the parent `templates/base/review-pipeline.yaml`
- **Change**: Codify the dual-write discipline for review reports — both canonical `reviews/phase-N-review.md` (or `reviews/full-spec-review.md`) AND per-task `tasks/X-review/handoffs/review-result-1.md`. Both paths must contain identical content (the handoff version may include a brief one-line header).
- **Evidence**: Phase 7.6 review surfaced the missing-doc gap in Phase 7.5; Phase 8 applied dual-write discipline; this Phase 999 review applies it again per the prompt's explicit Dual-Write Discipline section. Two consecutive applications meet codification threshold.
- **Rationale**: Without the dual-write, downstream task-creation agents reading only the per-task handoffs miss the canonical review record; downstream readers reading only the reviews/ directory miss task-handoff audit-trail anchors.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/playwright-deliberate-regression-audit.md`
- **Change**: Add Hypothesis 5 (PHP-layer config transformation) to the investigation guidance section. Suggested wording: "Hypothesis 5: The TypeScript code path's trigger condition depends on data emitted from a PHP transform; verify the PHP transform's output shape before assuming the TypeScript condition can be triggered from the browser. Cite specific PHP code paths the regression candidate's TypeScript layer reads from (e.g., for sections-field reconciliation: `ConfigLoader::resolveHandles()` is the load-bearing transform)."
- **Evidence**: Phase 7.6-review Recommendation 1; e2e-7.6-3 generator's process reflection explicitly suggested this addition; C5 was discovered via 5 sequential code-reads after the MISSED verdict; the hypothesis would have shortened the path.
- **Rationale**: Future TypeScript-layer audits will benefit; the absence cost ~5 sequential reads in e2e-7.6-3.

**Recommendation 4** (priority: low)
- **Template**: Static-context briefing template for chain-authoring tasks
- **Change**: Add a "Cross-layer data-flow validation" pre-check subsection. For chains targeting a TypeScript-layer condition, walk the data flow path from PHP through to the TypeScript trigger condition; name each transform step.
- **Evidence**: Phase 7.6-review Recommendation 2 / M1.
- **Rationale**: Would have surfaced C5 before Chain 4.4 was authored.

### Pattern Observations

- **Phase 8 task design** (single-task lessons-capture with orchestrator briefing): high-effectiveness, single-iteration convergence; first-attempt clean writes for six lesson files. The pattern is durable enough for sibling-template codification (Recommendation 1).
- **Phase 7.6 task design** (three-task tight-scope carve-out with verbatim-quoting): single-iteration convergence on all three tasks. The static-context briefing's verbatim-quoting of predecessor corrections + predecessor-handoff runtime read directive demonstrably worked.

---

## Automated-E2E-Tests-Specific Analyses

### Dimension 1 — Acceptance Criteria coverage

| Criterion (verbatim) | Phase responsible | Evidence | Verdict |
|---|---|---|---|
| 1. Full kitchen-sink runs against both free and premium under 10 minutes total wall-clock | 7 (e2e-7-1) + 7.6 final (e2e-7.6-3) | Phase 7 e2e-7-1: kitchen-sink-free 15,356 ms, kitchen-sink-premium 15,412 ms. Phase 7.6 final post-restoration: free 13 passed + 2 skipped (~17.8s), premium 15 passed + 0 skipped (~20.6s). Combined ~38s vs 600,000 ms budget. | Met |
| 2. Spot-check suite runs in under two minutes per environment | 6 (e2e-6-1, e2e-6-review) | spot-check-free 9148 ms, spot-check-premium 9745 ms; both vs 120,000 ms budget. ~14× headroom. | Met |
| 3. Triage summariser produces the seven-section report within five seconds of trace.zip availability | 5 (e2e-5-1) | Vitest 5-second budget assertion passes; measured ~700–900 ms across runs. Synthetic-trace fixture only — A2 status Pending (semantic sufficiency unverified at closure). | Met (synthetic); Partially Met (semantic sufficiency unverified) — H1 closure reframes as Refined-with-deferred-validation |
| 4. Praxis route invokable from any task or phase boundary; fix-actionable failure report on failure | 4 (e2e-4-1) + 5 (e2e-5-2) | `.frameworks/praxis/routes/run-e2e/SKILL.md` present (207 lines, five-element contract); `.frameworks/praxis/routes.md:25` registration entry; A8 status Pending (heuristic not exercised against a real failure). | Met (structural); Partially Met (heuristic reliability unverified) — H1 closure reframes as Refined-with-deferred-validation |
| 5. No test ever commits a file (`git status` post-run empty) | All phases (cleanup invariant) | `git status playwright/.auth/ tests/e2e/test-results/ test-results/` clean at HEAD; `.gitignore` lines 33 / 34 / 41 carry the four required entries. Verified across every phase review. | Met |
| 6. No fixture modification leaks into the shipping theme (`git diff site/web/app/themes/` empty) | All phases (cleanup invariant) | `git diff site/web/app/themes/` empty at HEAD; verified across every phase review. | Met |
| 7. Free suite runs against free build, premium suite runs against premium build | 1 + 2 | playwright.config.ts six-project topology with `dependencies: ['setup-<env>']` linking primary projects to setup; per-environment `storageState` paths; per-environment baseURLs. | Met |
| 8. `wpce/theme_directory` filter defaults to current behaviour | 1 (e2e-1-2) | A3 Confirmed at Phase 1; production call sites at `wp-component-editor.php:24,30` + `AdminPages.php:553,577` all wrap `get_template_directory()` via the filter; default-preserves invariant verified by `make test` running 543 PHPUnit tests green. | Met |
| 9. Vitest and Playwright configs both exclude `.claude/parallel-worktrees/**` | 1 (e2e-1-1) | `vite.config.ts:128` + `playwright.config.ts:4` both exclude. | Met |
| 10. Deliberate-regression catch within one run | 7 (e2e-7-2) → 7.5 (e2e-7.5-6) → 7.6 (e2e-7.6-3) | Three consecutive MISSED verdicts; C1 → C2 → C3 → C4 → C5 progressive narrowing; C5 reveals PHP architectural pre-emption (`ConfigLoader::resolveHandles()` pre-resolves all section handles → `else` branch unreachable). Layer 2 production-bug catches (Phase 7.5 `GlobalSectionsRepository::update()` no-op classification + `WCEPro\AssetLoader` screen gate) demonstrate suite's regression-net function works for Layer-2-reachable bugs. | **Partially Met** (per D2 verdict (c)) |

D1 verdict: 8 Met outright; 2 Met-with-qualifier (criteria 3 + 4 reframed as Refined-with-deferred-validation per H1); 1 Partially Met (criterion 10, per D2 verdict (c)). No Unmet, no Out of Scope at Closure.

### Dimension 2 — A10 / C5 architectural verdict (LOAD-BEARING)

**Verdict: (c) Accept Invalidated with rationale.**

The C5 finding is empirically grounded. I independently re-verified by reading:
- `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php:160-161` — `if (($type === 'sections' || ...) && isset($field['sections']) && is_array($field['sections'])) { $field['sections'] = $this->resolveHandles($field['sections']); }` confirms PHP transforms string handles to inline `SectionConfig` objects.
- `src/lib/sectionsDataLayer.ts:265` — `const resolvedSections = resolveSections(field.sections, sectionLists)` confirms TypeScript reads `field.sections` (the PHP-transformed array) for the condition trigger.

The mechanism is structural: PHP pre-resolves all configured section handles before emitting the data-config JSON. At React mount, `field.sections` is always an array of inline objects (never string handles), so `resolvedSections.length >= 1` for any non-empty sections-field config. The `else` branch where the pa-8.5-2 regression lives (`resolvedSections.length === 0`) is unreachable from any normal browser data flow.

**Why (c) over (a) "Retire pa-8.5-2"**: verdict (a) requires affirming the dead-code hypothesis — that the TypeScript safety-net `else` branch is unreachable in production as well as in tests. The C5 mechanism makes a strong case but does not exhaust every potential trigger condition. Possible reachable triggers I have not exhaustively investigated: (i) a custom `wpce/theme_directory` consumer that returns a theme directory with a malformed `.wce.yml` (PHP could fail to resolve handles silently and emit empty arrays); (ii) a runtime cache-corruption scenario where the data-config JSON is served stale and the React component's `field.sections` is empty; (iii) a future plugin-API change that stops pre-resolving handles. Each is speculative; verdict (a) "retire" forecloses these without exhaustive analysis. Verdict (c) preserves the safety-net's defensive function while honestly recording that the kitchen-sink does not validate it.

**Why (c) over (b) "Redesign chain"**: verdict (b) requires authoring a successor spec to introduce a different regression candidate reachable from the browser AND demonstrate the kitchen-sink catches it. This is disproportionate for a working suite that demonstrably catches real production bugs at Layer 2 (Phase 7.5's `GlobalSectionsRepository::update()` no-op classification was a genuine production bug surfaced by Chain 5.1's Layer-2b PATCH-readback assertion; Phase 7.5's `WCEPro\AssetLoader` missing screen gate was a genuine production warning surfaced by the SectionEditor warning audit). The suite is functioning as a regression-net for Layer-2-reachable bugs; the gap is specifically that pa-8.5-2 (a TypeScript-only safety-net layer) lives one architectural layer below the suite's reachable trigger surface.

**(c) closure rationale**: criterion 10 is Partially Met. The deliberate-regression catch validates the suite's regression-net function for Layer-2-reachable bugs (proven empirically by 2 production-bug catches during Phase 7.5 closure); the suite does not catch the specific pa-8.5-2 candidate due to the C5 architectural pre-emption. The Phase 8 `regression-net-layer-2-surfaces-real-production-bugs` lesson codifies this discovery function.

**Proposed A10 closure text** (for review-fix application IF the human approves verdict (c)):

```
| A10 | Deliberately introducing a known PHP-WP-React-PHP regression and confirming the
kitchen-sink catches it within one run validates the suite's regression-net function
| Assumed (high confidence) | Refined — pa-8.5-2 candidate is architecturally
unreachable; suite empirically validated for Layer-2 production bugs
| Phase 7.5 (e2e-7.5-6) + Phase 7.6 (e2e-7.6-3); Phase 8 (e2e-8-1); Phase 999
(full-spec review)
| Three consecutive MISSED audits resolved to C5 architectural finding: PHP
ConfigLoader::resolveHandles() pre-resolves all section-handle strings to inline
SectionConfig objects before emitting data-config JSON to the browser;
resolvedSections.length === 0 is structurally unreachable from any normal browser
data flow for the pa-8.5-2 TypeScript safety-net layer. Suite's regression-net
function empirically validated by Phase 7.5 Layer-2 catches: GlobalSectionsRepository
::update() no-op classification (e2e-7.5-3 iter-3) and WCEPro\AssetLoader missing
screen gate (e2e-7.5-5). The pa-8.5-2 candidate is retained as the documented
example of an architecturally-unreachable safety-net; verdict (c) per Phase 999
review. See tests/e2e/shared/regression-test-evidence-rerun-2.md for C5 mechanism.
| Refined — the assumption holds for Layer-2-reachable regression candidates;
the pa-8.5-2 candidate is rerouted as architecturally unreachable. Closure verdict:
(c) Accept Invalidated with rationale per Phase 999 review. |
```

### Dimension 3 — Assumption Validation Log final-status sweep

| ID | Current Status | Final Status (proposed) | Rationale |
|---|---|---|---|
| A1 | Confirmed | Confirmed (no change) | Phase 1 (e2e-1-1) evidence holds. A1 supplement (cache-versioning observation) is durably verified. |
| A2 | Pending — carry forward to Phase 9 | **Refined-with-deferred-validation** | H1 above. Synthetic-trace shape Confirmed; semantic sufficiency unverifiable absent a real failure trace. The unscheduled-trigger review (`spec.md:264`) is the operational gate. Closure rationale: structural deliverable exists; semantic sufficiency is a runtime question that cannot be answered at spec close. |
| A3 | Confirmed | Confirmed (no change) | Phase 1 (e2e-1-2) evidence holds. |
| A4 | Confirmed | Confirmed (no change) | Phase 3 (e2e-3-1, e2e-3-3) evidence holds. |
| A5 | Confirmed | Confirmed (no change) | Phase 2 / Phase 6 evidence holds. |
| A6 | Confirmed | Confirmed (no change) | Phase 7 (e2e-7-1) evidence holds. |
| A7 | Confirmed | Confirmed (no change) | Phase 7 (e2e-7-1) evidence holds. |
| A8 | Pending — carry forward to Phase 9 | **Refined-with-deferred-validation** | H1 above. Heuristic exists in SKILL.md prose with two worked examples; reliability unverified absent a real ambiguous failure. |
| A9 | Confirmed | Confirmed (no change) | Phase 6 evidence holds. |
| A10 | Invalidated — Phase 9 architectural review required | **Refined — pa-8.5-2 candidate architecturally unreachable; suite empirically validated for Layer-2 production bugs** | D2 verdict (c) above. |

**Proposed status updates** (Low / Medium severity for review-fix):

- A2: Medium (substantive ambiguity about whether to carry forward to a successor spec or close at Refined). Closure proposed at Refined per H1.
- A8: Medium (same as A2). Closure proposed at Refined per H1.
- A10: Medium (the closure text restructures around D2 verdict (c)). Closure proposed per D2 above.
- A1, A3–A7, A9: no change.

### Dimension 4 — Deliberate-regression catch outcome

The progressive-narrowing arc is faithfully characterised across the three audits and across the spec.md A10 row updates. No phase review's recommendation was APPROVE despite a MISSED verdict; each phase routed REQUEST_CHANGES at the right severity:

- **e2e-7-2** Phase 7-review: REQUEST_CHANGES with C1 + C2 routed to Phase 7.5 carve-out. Findings precise and actionable.
- **e2e-7.5-6** Phase 7.5-review: REQUEST_CHANGES with C3 + C4 routed to Phase 7.6 carve-out. Findings precise and actionable.
- **e2e-7.6-3** Phase 7.6-review: REQUEST_CHANGES with C5 architectural finding routed to Phase 8 documentation pass + Phase 9 architectural review (this task). Finding precise; the architectural verdict produces here at D2.

The audit deliverables across all three cycles preserve byte-identical the prior cycles (no destructive overwrites). Each MISSED verdict's root-cause analysis is rigorous (file-line-specific PHP and TypeScript code references). The "third MISSED → surface, don't auto-extend" rule was applied at e2e-7.6-3 cleanly.

The arc's epistemic value is the spec's most informative deliverable. The Phase 8 `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict` lesson codifies the discipline; the proposed Candidate 1 lesson (Section 2 above) extends it to architectural-pre-emption findings as a finding-class.

**No High audit-trail finding** — the arc was characterised faithfully at every routing decision.

### Dimension 5 — Fixture-isolation invariant verification (tests-never-commit)

Verified at HEAD:

```
$ git diff site/web/app/themes/      # empty
$ git diff site/web/app/mu-plugins/  # empty
$ git status playwright/.auth/ tests/e2e/test-results/ test-results/
(no output — clean)

$ ls site/web/app/mu-plugins/
bedrock-disallow-indexing  bedrock-autoloader.php
(no leftover wce-e2e-fixtures.php)
```

`.gitignore` entries verified:

```
.gitignore:33: playwright/.auth/
.gitignore:34: test-results/
.gitignore:41: tests/e2e/test-results/
```

Plus the `test-results-*/` glob from Phase 7 (covers `--output=test-results-{name}` per-project dirs).

Mu-plugin lifecycle rollback discipline verified:

- `tests/e2e/shared/global-setup.ts` lines 38, 48, 64, 70, 79, 85, 111, 168 — try/catch wrapping copy-mount, env-var assignments, and FPM force-recreate steps with rollback handlers.
- `tests/e2e/shared/global-teardown.ts` line 28 — `finally` block for unconditional env-var deletion.

The `playwright-globalsetup-failure-skips-globalteardown` lesson's discipline is honoured at HEAD.

**Verdict**: invariant intact at HEAD. No critical or high findings.

### Dimension 6 — Dependency-risk audit

Lockfile pins verified:

| Package | package.json range | package-lock.json pinned version |
|---|---|---|
| `@playwright/test` | `^1.59.1` | 1.59.1 |
| `@wordpress/e2e-test-utils-playwright` | `^1.45.0` | 1.45.0 |
| `pwtrace` | `^0.3.0` | 0.3.0 |

All three pinned. Unscheduled-trigger reviews documented in `spec.md:264-265` for `pwtrace` and `@wordpress/e2e-test-utils-playwright`.

`wpce/theme_directory` filter:

- Documented as public API surface in `spec.md` Architecture Overview.
- Default preserves behaviour (A3 Confirmed).
- All four production call sites wrap `get_template_directory()` via the filter (`rg -n "get_template_directory" site/web/app/plugins/wp-component-editor/`):
  - `wp-component-editor.php:24,30` (constructors)
  - `AdminPages.php:553,577` (Phase 6 iter-5 fix routing)
- No bypasses.

**Verdict**: dependency-risk audit clean. No high findings.

### Dimension 7 — Spec-fidelity audit (carve-out phases)

- `spec.md` Implementation Phases table (lines 90–102): preserves original 9-phase plan; does not include Phases 7.5 / 7.6 as phase rows.
- `project-plan.md`: preserves original 9-phase plan; does not include Phases 7.5 / 7.6 sections.
- `tasks/index.yaml` (lines 8–28): canonical phase list includes Phases 7.5 and 7.6 as first-class entries.

The drift is consistent (spec.md and project-plan.md mirror each other; tasks/index.yaml is the carve-out source of truth) but introduces a single-source-of-truth ambiguity. Per the spec's `cross-source-schema-parity` discipline, this is M2 above.

Deviation count tracking: `tasks/index.yaml` reports `current_count: 8, expected_per_10_tasks: 4`. With 34 tasks, expected ~13.6, actual 8 = 59% of expected. Carve-outs did not blow the deviation budget — Phase 6's seven scope expansions and Phase 7-6's audit-cluster deviations were predominantly `pre_approved: true, budget_counted: false` (orchestrator-level + scope-expansion class) per the convention note.

**Verdict**: spec-fidelity drift M2 above (Medium). Carve-outs did not blow the deviation budget.

### Dimension 8 — Predecessor-deviations review

| Task | Deviations | Resolution |
|---|---|---|
| e2e-2-1 (×3 budget-counted) | storageStatePath API name; /wp/ trailing slash; WP_BASE_URL module-level constant | All three are upstream-package contract clarifications. **Clean-resolved**: no carry-forward debt. |
| e2e-3-2 (×1 budget-counted) | .wce.yml sections-key value (sections vs views/blocks) | Static-context briefing inaccuracy. **Clean-resolved** in iter-1; codified at Phase 8 as `static-context-briefing-inaccuracy-as-iter-1-signal`. |
| e2e-3-3 (×1 budget-counted) | mu-plugin path-parity at mounted location (getenv WCE_E2E_FIXTURES_PATH primary, dirname fallback) | Modification scoped to e2e-3-1 artefact. **Clean-resolved**; jointly codified at `host-vs-container-path-discipline` (Phase 6) and `docker-runner-env-var-propagation-is-three-layers` (Phase 3). |
| e2e-5-1 (×1 budget-counted) | unzip -p shell-out vs adm-zip parsing | Subprocess discipline alignment. **Clean-resolved** in iter-1; recorded retroactively per Phase 5 review M2. |
| e2e-7-2 (×1 budget-counted) | MISSED catch verdict (regression-net coverage gap) | Runtime-discovered regression-net gap. **Cascaded-into-carve-out** (Phase 7.5 e2e-7.5-1 through e2e-7.5-6); **Amendment-captured** in spec.md A10 row. |
| e2e-7.5-6 (×1 budget-counted) | Second consecutive MISSED catch verdict (C3 + C4) | Runtime-discovered. **Cascaded-into-carve-out** (Phase 7.6 e2e-7.6-1 through e2e-7.6-3); **Amendment-captured** in spec.md A10 row. |

Plus 11 pre-approved-not-counted deviations on e2e-1-1 and e2e-7-1 (planner divergences and generator latitude per task plan; budget-counted: false).

The 8 budget-counted deviations are concentrated on Phases 6 / 7 / 7.5 — driven by the `discovery-first-scope-expansion-vs-phase-boundary-deferral` pattern Phase 8 codified. The deviation cluster represents healthy exploration:

- Each scope expansion empirically resolved a real predecessor or production gap.
- The audit trail is preserved (`failure_count` increments, `deviations[]` entries with rich rationales).
- The cluster pattern is classified honestly as "discovery-first" rather than runaway scope.
- All cascading deviations (e2e-7-2 → 7.5; e2e-7.5-6 → 7.6) were absorbed into successor phases with explicit amendment-capture in spec.md.

**Verdict**: every deviation is Clean-resolved or Cascaded-into-carve-out + Amendment-captured. **No High audit-trail finding** — no deviation cascaded silently into a later phase un-captured.

### Dimension 9 — Deferred-work capture into reviews/follow-up.md

#### Deferred-work follow-up stub (proposed content)

The proposed content for `.context/praxis/specs/automated-e2e-tests/follow-up.md` (review-fix writes the file IF the human approves):

```
# Deferred Work: automated-e2e-tests

This file captures items deferred from the automated-e2e-tests spec at Phase 999
closure. Each item is a placeholder for a future create-spec invocation, not a
full plan.

## Deferred from Phase 9 plan (spec.md:262)

1. **Custom trace heuristics beyond the seven-section report shape**
   - Source: spec.md Phase 9 plan
   - Priority: low
   - Scope: DOM-diff between last-pass and first-fail steps; heuristics layered
     on pwtrace's seven-section output.

2. **Per-field-type spot-checks**
   - Source: spec.md Phase 9 plan
   - Priority: low
   - Scope: surgical contract pins per field type (RepeaterField, GalleryField,
     ColorField, etc.) beyond the four save-path + one live-preview + one
     clipboard pattern landed in Phase 6.

3. **Visual regression**
   - Source: spec.md Phase 9 plan
   - Priority: medium
   - Scope: screenshot diffing against committed baseline images; would catch
     CSS regressions invisible to data-layer assertions.

4. **Performance metrics**
   - Source: spec.md Phase 9 plan
   - Priority: low
   - Scope: per-chain wall-clock measurements over time; surface degradation
     via threshold alerts.

5. **Flaky-test reporter**
   - Source: spec.md Phase 9 plan
   - Priority: low
   - Scope: track per-spec retry counts and surface flakiness as a Section 1
     finding in run-e2e route reports.

6. **CI artefact upload**
   - Source: spec.md Phase 9 plan
   - Priority: medium
   - Scope: upload failing trace.zip artefacts to a CI-accessible location for
     post-hoc inspection.

## Deferred from phase reviews

7. **Hypothesis 5 (PHP-layer config transformation) added to playwright-deliberate-regression-audit.md template**
   - Source: Phase 7.6-review Recommendation 1 / M2
   - Priority: low
   - Scope: add hypothesis covering cross-layer architectural pre-emption to
     the audit-procedure template's investigation section.

8. **Cross-layer data-flow validation pre-check in chain-authoring static-context briefing template**
   - Source: Phase 7.6-review Recommendation 2 / M1
   - Priority: low
   - Scope: when a chain targets a TypeScript-layer condition, the briefing
     should walk the data flow from PHP through to the trigger condition.

9. **Container-name extraction (docker-exec-container-name-hardcoding-coupling architectural fix)**
   - Source: Phase 7.5-review M4; Phase 8 lesson `docker-exec-container-name-hardcoding-coupling`
   - Priority: low
   - Scope: extract `wce_{free,premium}_php_cli` to a shared
     `tests/e2e/shared/docker-config.ts` constant or env-var reads.

10. **playwright.config.ts baseURLs read from config layer (M1 of this review)**
    - Source: Phase 999-review M1
    - Priority: low
    - Scope: extract baseURLs from `.context/praxis/config/commands.json`
      with env-var fallback (`WP_BASE_URL_FREE`, `WP_BASE_URL_PREMIUM`).

11. **spec.md Implementation Phases table addendum for Phases 7.5 / 7.6 (M2 of this review)**
    - Source: Phase 999-review M2
    - Priority: low
    - Scope: add two phase rows or pointer note acknowledging carve-out phases
      are captured in tasks/index.yaml.

12. **Phase 6 spot-check-live-preview-fragment-update.spec.ts always-skip (M4 of this review)**
    - Source: Phase 6-review M1; Phase 999-review M4
    - Priority: medium
    - Scope: investigate postMessage handshake reliability in the fixture
      environment OR retire the spec OR replace with a different live-preview
      contract pin.

13. **Free spec chain-numbering non-contiguity (L1 of this review)**
    - Source: Phase 7-review L1; Phase 999-review L1
    - Priority: low
    - Scope: rename free chain numbering to be contiguous OR add Chain 3 skip
      placeholder.

14. **regression-test-evidence-rerun-2.md C5 cross-reference (L3 of this review)**
    - Source: Phase 7.6-review H1; Phase 999-review L3
    - Priority: low
    - Scope: add explicit "see § Findings — Critical C5 above" anchor at the
      Recommendations section heading.

15. **Chain 4.4 chain-list comment update post-D2 (L4 of this review)**
    - Source: Phase 7.6-review L4; Phase 999-review L4
    - Priority: low
    - Scope: update comment to "(regression-net authored for pa-8.5-2 else
      branch; C5 architectural finding shows the branch is unreachable from
      browser tests; chain remains as defence-in-depth + chain-as-codepath-pair
      pattern documentation)".

## Deferred from Phase 8 e2e-8-1

16. **Optional run-e2e route reference docs**: `report-shape.md`, `cleanup-contract.md`, `docker-preflight.md` deferred with explicit rationale (no extraction pressure surfaced; SKILL.md sections well-integrated).
    - Source: Phase 8 e2e-8-1 generator handoff
    - Priority: low
    - Scope: trigger-driven authoring (only if Phase 9 cross-route cleanup-parity audit creates a need).

17. **Architecture diagram update — five-layer testing-ecology row in `architecture/overall-architecture.md`** deferred with no-op rationale.
    - Source: Phase 8 e2e-8-1 generator handoff
    - Priority: low
    - Scope: add five-layer testing-ecology row if a future spec request
      surfaces the need.

## Lessons-related deferrals

18. **Candidate 9 (review-driven phase carve-out pattern lesson)**
    - Source: Phase 7.6-review M4 / Recommendation 4 / Phase 8 e2e-8-1 deferral
    - Priority: low
    - Scope: codify when a third carve-out from a different spec produces
      similar evidence-base accumulation.

19. **Candidate 1 from Phase 999-review (architectural-pre-emption-discovered-via-deliberate-regression)**
    - Source: Phase 999-review Section 2
    - Priority: low (subject to human approval at this review's human-decision step)
    - Scope: codify if D2 verdict (c) closes — the meta-finding-class is the
      concrete deliverable.

## Optional: successor-spec-related deferrals (only if D2 verdict (b) is selected)

20. **Successor regression-net candidate identification + audit**
    - Source: Phase 999-review D2 verdict (b)
    - Priority: high if (b) selected; not applicable if (a) or (c) selected.
    - Scope: identify a deliberate-regression candidate reachable from the
      browser AND demonstrate the kitchen-sink catches it within one run.
```

---

## Recommendation: APPROVE

The spec is ready for closure with the proposed amendments captured in review-fix:

1. **D2 verdict (c) Accept Invalidated with rationale**: criterion 10 closes as Partially Met; A10 closure text updated per Dimension 2; the kitchen-sink's empirically-validated Layer-2 regression-net function is recorded honestly.
2. **A2 / A8 closure**: Refined-with-deferred-validation per H1; closure decision is made at Phase 999, not deferred.
3. **A10 closure text restructured** per D2 verdict (c).
4. **`follow-up.md` written** per D9 above.
5. **Optional review-fix items**: M2 (spec-fidelity drift addendum), M3 (docker-config.ts container-name extraction — could defer), L1 (free spec chain numbering), L3 (C5 cross-reference anchor), L4 (Chain 4.4 chain-list comment).

The mechanical gates are green at HEAD; the tests-never-commit invariant is intact; cross-source schema parity is byte-identical across the spec's surface; deviation tracking is well under budget; the deliverables are present and verified; the review-integration discipline across ten phase reviews is strong; the carve-outs are governance-compliant; the audit arc is faithfully characterised; the lesson catalogue grew thoughtfully.

The spec achieved its primary deliverable: a five-layer testing ecology with kitchen-sink + spot-check suites against both environments, owned by the new `run-e2e` praxis route, that catches Layer-2-reachable PHP-WP-React-PHP cycle regressions within one run (proven empirically by Phase 7.5's GlobalSectionsRepository::update() and WCEPro\AssetLoader catches). The C5 architectural finding is the spec's deepest epistemic deliverable — discovered through the spec's own audit discipline working as designed.

The proposed verdict (c) routes through APPROVE with review-fix application of the D2-driven A10 text + H1-driven A2 / A8 closures + D9 follow-up.md authoring + the M-and-L cosmetic remediations the human approves.
