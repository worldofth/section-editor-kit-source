# Code Review: automated-e2e-tests — Phase 2: Auth setup + project topology

## Summary

Phase 2 ships the REST-based authentication foundation that every later phase depends on: two near-identical setup specs (`tests/e2e/auth/setup-{free,premium}.setup.ts`) using `@wordpress/e2e-test-utils-playwright@1.45.0`'s `RequestUtils.setupRest()`, and a six-project `playwright.config.ts` topology where each of the four primary projects (`kitchen-sink-{free,premium}`, `spot-check-{free,premium}`) declares the matching `setup-{free,premium}` as a `dependencies` entry alongside a per-environment `storageState` path.

The implementation is structurally clean, the cross-source-schema-parity discipline is applied byte-for-byte across all four spelling-sensitive identifiers, and the live browser run produced valid storageState files with correct-origin cookies. However, this phase landed under a now-superseded validation discipline: e2e-2-1's iteration-4 evaluator returned `verdict: pass` while three of four mechanical gates were red (type-check, test, build) under `baseline: true` classification. Per the new `test-failures-never-out-of-scope` lesson (weight 5), authored after the fact, this was incorrect. The orchestrator has since landed `[ce]: fix - Restore validation gates by installing missing @testing-library/dom peer dep` (commit `8ec03d9c`) which makes all four gates genuinely green at HEAD; this review confirms that, and surfaces the systemic implications for the template catalogue.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `tests/e2e/auth/setup-free.setup.ts` | new | PASS |
| `tests/e2e/auth/setup-premium.setup.ts` | new | PASS |
| `playwright.config.ts` | +27/-12 (rewrite of projects array) | PASS |
| `.gitignore` | +1/-0 (root `test-results/`) | PASS |
| `.claude/settings.json` | new (subagent permissions) | PASS |
| `docker/free-site/.env`, `docker/premium-site/.env` | new (per-site env overrides) | PASS (orchestrator-scope) |
| `docker/{free,premium}-site/docker-compose.yml` | env injection blocks | PASS (orchestrator-scope) |
| `docker/{free,premium}-site/php/yz-custom-pool.conf` | env directives | PASS (orchestrator-scope) |
| `docker/README.md` | First-Time Database Bootstrap section | PASS (orchestrator-scope) |
| `package.json`, `package-lock.json` (post-Phase-2 fix commit `8ec03d9c`) | +`@testing-library/dom@^10` dev | PASS (separate commit; restores gates) |

## Validation Results

Re-run independently as part of this review (the lesson explicitly instructs the reviewer not to trust the prior evaluator's pass verdict):

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | exit 0; clean. |
| Lint (`npm run lint`) | PASS | exit 0; clean. |
| Tests (`npm run test --`) | PASS | 110/110 test files pass; 1761/1761 tests pass. |
| Build (`npm run build`) | PASS | `tsc -b && vite build` exit 0; vite build completed. |
| Browser (setup-free / setup-premium) | PASS (per evaluator handoff; spot-checked) | `playwright/.auth/free.json` (2044 bytes) and `playwright/.auth/premium.json` (2215 bytes) both contain correct-origin cookies and a nonce. Verified by Read+`rg -F`: `free.json` cookie domains all `free.wp-component-editor.dev.tom-hopkins.com`; `premium.json` cookie domains all `wp-component-editor.dev.tom-hopkins.com` with no `free.` subdomain prefix — no project-wiring inversion. |

## What's Good

- **Cross-source schema parity is byte-perfect.** All four spelling-sensitive identifiers agree across every consumer:
  - `setup-free`: appears 4× in `playwright.config.ts` (project name, testMatch regex, two `dependencies:` arrays).
  - `setup-premium`: same structure, 4× in `playwright.config.ts`.
  - `playwright/.auth/free.json`: 1× in `setup-free.setup.ts` as `STORAGE_STATE` constant, 2× in `playwright.config.ts` as `storageState`.
  - `playwright/.auth/premium.json`: same structure.
- **API surface used correctly against v1.45.0.** `RequestUtils.setup({ user, baseURL, storageStatePath })` matches the type definition in `node_modules/@wordpress/e2e-test-utils-playwright/build-types/request-utils/index.d.ts:32-36` exactly. The package's `setupRest()` is invoked as the documented entry point. No deprecated method signature, no v1.44.x → v1.45.0 drift.
- **Both setup specs are intentionally near-identical.** Same shape, same import order, same structural skeleton — diverging only on the env-specific URL and message string. This satisfies the spec's "intentionally near-identical except for the env-specific path" expectation.
- **No-hardcoded-credentials audit clean.** Both specs read `process.env.WP_USER ?? 'admin'` and `process.env.WP_PASS ?? 'admin'` — only the documented `'admin'` fallback (per `commands.json`) appears as a literal credential. No template literals, no JSON imports, no dotenv reads, no second literal.
- **The `testIgnore` parallel-worktrees exclude survived.** `playwright.config.ts:4` retains `'.claude/parallel-worktrees/**'` — the `parallel-mode-debt-vitest-globs` discipline did not regress.
- **Maintenance-reminder comments removed.** The Phase-1 forward-looking comments (the Phase-2 placeholder block and the top-level `use:` reminder) are gone, as scoped.
- **No globalSetup / globalTeardown introduced.** Phase 3 lifecycle hooks correctly deferred — strict scope discipline.
- **Storage-state writers produce correct-origin cookies.** `free.json` rootURL is `…/index.php?rest_route=/` (REST-discovery fallback for the free site's permalink configuration) and `premium.json` rootURL is `…/wp-json/` (standard REST root) — both consistent with each site's actual REST configuration. Cross-environment isolation verified via the mandatory cookie-domain spot-check.
- **The `tests-never-commit` invariant held.** `git status playwright/` and `git status tests/e2e/test-results/` produce no output; both gitignored paths are clean.
- **Iterative learning was substantive.** The four iterations uncovered four distinct, real failure modes (`storageState` vs `storageStatePath` API name, missing `/wp` subpath, missing trailing slash for WHATWG resolution, module-level `WP_BASE_URL` constant). All four are captured in the task's `deviations` array with `budget_counted: true`, plus one orchestrator-level Docker per-site env discovery with `budget_counted: false`. The handoffs document the package's two-URL design (the package reads `WP_BASE_URL` as a module-level constant via `getAPIRootURL()` while `login()` uses the instance-level `baseURL`) — this is non-obvious from the README and only discoverable by reading `node_modules/@wordpress/e2e-test-utils-playwright/build/`.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

**H1: e2e-2-1 was passed under the now-superseded "baseline: true permits pass" convention; iteration 4's evaluator-result-4 explicitly recorded `typecheck: failed`, `test: failed`, `build: failed` and still returned `verdict: pass`.**

Per `evaluator-result-4.md` lines 6-11:

```yaml
status:
  typecheck: failed
  lint: passed
  test: failed
  build: failed
  browser: passed
  overall: passed
```

The new lesson `.context/praxis/lessons/test-failures-never-out-of-scope.md` (weight 5) is explicit: "A passing verdict requires green type-check, green lint, green test, green build. 'Baseline-failing but not caused by us' is not a pass-eligible state. It is a fail-eligible state with a proximate cause that needs investigation, not absolution." That lesson did not exist when iteration 4 ran, but it now does, and it specifically names this exact e2e-2-1 outcome as the counter-pattern it is trying to extinguish.

The proximate harm has been remediated by the orchestrator's separate `[ce]: fix` commit (`8ec03d9c`) which installed the missing `@testing-library/dom` peer dependency. All four mechanical gates are now genuinely green at HEAD. Re-validated by this review: type-check exit 0, lint exit 0, tests 1761/1761 pass, build exit 0.

This finding is High (not Critical) because the harm is already remediated. It remains a finding because:
- The systemic discipline failure (evaluator + orchestrator + documentation all signing off on red gates) is what the lesson is targeting, and the audit trail should reflect that the failure occurred, was identified, and is being structurally addressed downstream.
- The templates TR1 (Baseline-Failure Triage in `evaluator/prompt.md`) and TR2 (Known peer-dep section in `generator/general.md`) — both shipped by Phase 1's review — are structurally implicated. TR1 explicitly authorises `baseline: true` as pass-eligible; this directly contradicts the new lesson and must be reconciled (see Section 3 / Recommendation 1).
- The peer-dependency that caused the baseline (`@testing-library/dom` is a peer of `@testing-library/react@^16` per `react`'s metadata, and was simply never installed in this repo) is exactly the failure mode TR2 was supposed to catch. TR2 covers the `@types/node@^20` vs `^24` conflict for `@wordpress/e2e-test-utils-playwright`, but missed the `@testing-library/dom` peer of `@testing-library/react`. The Phase 1 spec evidence shows this peer-dep gap was already present before Phase 1 started — four consecutive task evaluations (e2e-1-1, e2e-1-2, e2e-1-review remediation, e2e-2-1) all classified it `baseline: true` and rolled forward. That is the exact accumulation pattern the new lesson warns against.

Remediation (already landed): `8ec03d9c [ce]: fix - Restore validation gates by installing missing @testing-library/dom peer dep`.

Forward action (Section 3): TR1 and TR2 need revision in light of the new lesson — see Recommendations 1 and 2.

### Medium (M)

**M1: Assumption Validation Log entry A5 in `spec.md` still shows `Current Status: Pending` despite Phase 2's browser phase passing cleanly with both storageState files materialised and re-readable.**

`spec.md` line 65 (the A5 row in the Assumption Validation Log table) reads:

```
| A5 | `@wordpress/e2e-test-utils-playwright` REST-based login produces a valid storageState that survives across spec runs in the same suite | Assumed (high confidence) | Pending | - | - | - |
```

Phase 2's evidence supports validation:
- `playwright/.auth/free.json` (2044 bytes) contains 7 cookies all with origin `free.wp-component-editor.dev.tom-hopkins.com`, plus a nonce, plus a `rootURL` resolving to the free site's REST endpoint via the `?rest_route=` permalink fallback.
- `playwright/.auth/premium.json` (2215 bytes) contains 8 cookies all with origin `wp-component-editor.dev.tom-hopkins.com`, plus a nonce, plus a `rootURL` resolving to the premium site's `/wp-json/` REST endpoint.
- Both setup projects exit 0 (`setup-free`: 1 passed in 722ms; `setup-premium`: 1 passed in 1.2s) per the iteration-4 evaluator handoff.
- The "survives across spec runs in the same suite" portion of the assumption is technically still pending — Phase 2 only validated a single setup-spec run, not a multi-run survival case. But the substantive validation (REST-based login produces a valid storageState) is fully evidenced.

The recommended update is a small `spec.md` edit setting A5's `Current Status` to `Confirmed` (or `Refined` if the cross-suite-run aspect is being deferred), `Validated When` to `Phase 2 (e2e-2-1)`, `Validation Method` to "setup-free and setup-premium projects exit 0; storageState files materialise with correct-origin cookies and valid nonce; cookie-domain spot-check confirms no cross-environment contamination" and `Outcome` to a one-sentence confirmation referencing the byte sizes and rootURLs.

This is the same pattern the Phase 1 review surfaced as M1 (entries A1, A3, A4, A5 left at "Pending" despite Phase 1 evidence). Phase 1's review fix updated A1 and A3 to Confirmed. A5 was correctly left Pending after Phase 1 (it is Phase 2's territory). Phase 2 should now update A5. The fact that this drift recurs across phases suggests the documentation step's instruction to update spec.md is not consistently retained — see Section 3 / Recommendation 3.

Severity Medium because it is a documentation-trail issue, not a code defect; it is fixable by a small spec.md edit during review-fix.

**M2: Iteration-1 evaluator pre-classified the `@testing-library/dom` baseline failures based on a commit-history analysis ("baseline confirmed in iteration 1") rather than running stash-test independently, then carried that classification forward through iterations 2-4 without re-running the stash test.**

This is a soft pattern observation that becomes load-bearing under the new lesson. From `evaluator-result-4.md` lines 30-32:

```
[... identical 99-file @testing-library/dom peer-dependency error set as confirmed baseline in iteration 1 —
     stash-test in iteration 1 confirmed identical failure set at HEAD; generator's diff in all four iterations
     touches only playwright.config.ts and tests/e2e/auth/*.setup.ts (untracked new files) — no src/ files.
     Baseline classification carries forward. All errors are in src/**/*.test.tsx.]
```

This carry-forward is reasonable under the old TR1 discipline (the diff is unchanged, the error set is unchanged → re-running stash-test would consume time without new signal). It is the correct application of TR1 as currently written. Under the new lesson, however, the entire chain is the failure: TR1 authorised the carry-forward, the carry-forward authorised the pass verdict, the pass verdict authorised the documentation step, and the documentation step authorised the commit. Each link locally rational; the chain globally destructive (per the lesson's own framing).

The remediation pathway is structural (Section 3 recommendations on TR1), not per-task. Logging this as M2 so the audit trail makes the chain visible.

**M3: Five iterations (4 generator + 1 orchestrator-level Docker fix during evaluator iteration 1) consumed against a per-task budget that the spec's `tasks/index.yaml` rule note nominally caps at 4 deviations per 10 tasks (`deviation_tracking.expected_per_10_tasks: 4`).**

`e2e-2-1`'s `deviations` array currently lists four entries: three with `budget_counted: true` (storageState API parameter, trailing slash, WP_BASE_URL env timing) and one with `budget_counted: false` (Docker per-site env overrides, flagged "orchestrator-level deviation discovered during evaluator iteration 1. Not in task scope but necessary for browser validation").

Three counted deviations on a single task is significant — the `expected_per_10_tasks: 4` budget allows only one more across the remaining 17 implementation tasks before the spec's deviation rate exceeds expectations. Two questions for the human:

1. **Is the budget-counted classification correct?** The Docker per-site env override is described as "orchestrator-level" but it is also "necessary for browser validation" of e2e-2-1's deliverable. If the deviation is necessary for the task to pass, it is arguably a task-scope deviation that happens to be implemented at the docker layer. The current `budget_counted: false` flag may be under-counting. The Phase 1 review's TR3 recommendation (deviation-tracking convention documented) is partially addressed by the rule note added at `tasks/index.yaml:34` ("Pre-approved planner divergences do NOT count toward the per-task deviation budget"); the boundary between "pre-approved planner divergence" (uncounted) and "runtime orchestrator-level discovery" (currently uncounted by convention) is not explicit in the rule.

2. **Is the meta-counter `deviation_tracking.current_count` updated?** It currently reads `0` and `tasks_with_deviations: []`. With three counted deviations on e2e-2-1, the counter should read at least 3 and the array should include `e2e-2-1`. The documentation step's process reflection acknowledges adding deviation entries to the per-task `deviations` array but does not mention updating the meta-counter. This is an oversight that should be corrected during review-fix.

Severity Medium because it is a process-trail issue that compounds across the spec if not corrected — by Phase 7's start the meta-counter would diverge significantly from the per-task summed counts, eroding the budget signal.

### Low (L)

**L1: `process.env.WP_BASE_URL = '...'` is set in source rather than via `playwright.config.ts`'s per-project `env:` key.**

This is the documented OPTION A from the iteration-3 → iteration-4 transition, deliberately chosen and explained in both setup specs' header comments. It works (verified by browser phase passing) and the inline-comment justification is good documentation. The trade-off: the env var assignment is now slightly less discoverable to anyone scanning `playwright.config.ts` for environment configuration. A future maintainer who finds the setup specs and updates the URL would also need to know to update the matching project `baseURL` in `playwright.config.ts:14` and `:22` (which currently includes the trailing-slash `/wp/` form for `login()`'s relative resolution, while the source-set `WP_BASE_URL` is the bare site root).

The documentation handoff captures this intentionally as "the OPTION A approach… avoids spreading the site-root URL across two different config files (playwright.config.ts baseURL + env key), reducing cross-source-schema-parity friction." This is a defensible reading. The alternative reading is that we now have THREE URL forms across two files (`https://…com` in setup spec, `https://…com/wp/` in config setup project, `https://…com` (no slash) in config primary projects) and the cross-source-schema-parity discipline is now structurally split.

Not a defect; flagged for visibility because the choice has trade-offs the reader should be able to find.

**L2: `process-reflection-evaluator.md` (iteration 1) raised a Bash truncation pattern for `make isAccessible` and a stash-test echo-ordering pitfall; neither is captured back into evaluator template guidance.**

From the iteration-1 evaluator reflection:
- "stash-test echo ordering — exit code captured from git stash pop, not from target command (iteration 1)"
- "URL trailing-slash behavior not immediately obvious from RequestUtils API surface (iteration 2)"

The first is genuinely template-actionable: a small clarification in the TR1 stash-test prose would prevent the trap. The second is also actionable — a short note in `templates/generator/general.md` (or a new playwright-test advisory) about WHATWG URL resolution and trailing slashes would have collapsed iterations 2 and 3 into one. Both feed Section 3 as low-priority refinements (see Recommendations 4 and 5).

**L3: `.claude/settings.json` was added in the e2e-2-1 commit but is praxis-pipeline infrastructure that ought to land on a separate `[ce]: chore` commit per the codebase's commit-message convention.**

`session-004.md` and `documentation-result.md` both flag the file as "Praxis pipeline infrastructure for subagent Playwright permissions" — i.e., it is environmental machinery, not part of the e2e-2-1 deliverable. Lumping it with the feature commit dilutes the commit's semantic boundary. Trivial — the future cherry-pick or revert grain is now slightly coarser. Not worth a fix-commit on its own; flag only because the pattern recurs (Phase 1 also had a small mixed-concern commit).

### Process Observations

#### Common Friction Points

- **Package API discoverability for `@wordpress/e2e-test-utils-playwright@1.45.0`.** Three of the four iterations (1, 3, 4) involved diving into `node_modules/@wordpress/e2e-test-utils-playwright/build/` to discover behaviour not documented in the README: the `storageStatePath` parameter name (caught at type-check before execution), the trailing-slash requirement of WHATWG URL resolution (caught only after running login), and the module-level `WP_BASE_URL` constant in `getAPIRootURL()` (caught only after `login()` succeeded and exposed the next layer). Each was a real package-design quirk; cumulatively they were the dominant source of iteration cost.
- **Source-diving pattern recurs across iterations.** Both generator and evaluator process reflections explicitly identified `node_modules/@wordpress/e2e-test-utils-playwright/build/{config,login,rest,index}.js` as the canonical contract. The build-types directory provides shapes; the build directory provides behaviour. This is a sound pattern but expensive — three iterations of unmasking sequential failure modes, each diagnosable only by reading the next layer.
- **Docker environment failures masked as task failures during evaluator iteration 1.** The shared `site/.env` `DB_NAME='wordpress_premium'` issue caused the free site to return HTTP 500; the evaluator correctly diagnosed via curl-on-error-page and `docker logs` but the path was longer than expected because `docker exec` was permission-blocked. This is the documented expected behaviour (environment failures should not burn generator iterations), and the orchestrator's per-site env override fix is the right structural answer.

#### Effective Patterns

- **Cross-source-schema-parity grep discipline.** The evaluator's structural-greps section ran on the first attempt in every iteration with no reformulation needed. The four spelling-sensitive identifiers (`setup-free`, `setup-premium`, `playwright/.auth/free.json`, `playwright/.auth/premium.json`) were genuinely consistent in every iteration's final state, and the grep counts were stable.
- **Verbatim quoting of API surface.** Generator-result-4 quotes the exact `process.env.WP_BASE_URL = 'https://…';` lines and the comment block, plus the rationale citing `build/config.js:4` and `build/request-utils/rest.js:61`. This made the iteration-4 → documentation handoff trivial to verify against source.
- **Storage-state cookie-domain spot-check.** Iteration 4's evaluator confirmed both `free.json` cookie domains and `premium.json` cookie domains independently and ran `rg -F '"free.'` against `premium.json` (returning no matches) to detect any wiring inversion. This is exactly the discipline the L4 evaluator-prompt revision (per `task-creation-result.md` lines 53-57) made mandatory; it caught nothing this time but the existence of the check is the point.
- **Pre-imports `process.env` assignment with explanatory comment.** The setup specs' header comments are clear, link to the package's `build/config.js` line that justifies the placement, and document the CJS source-order invariant. This is a high-quality "next maintainer" handoff.

#### Prompt Improvement Recommendations

These feed Section 3 as concrete template/lesson actions:

- **TR1 (Baseline-Failure Triage) needs reconciliation with the new `test-failures-never-out-of-scope` lesson.** As written, TR1 explicitly authorises `verdict: pass` when failed checks are `baseline: true`. The new lesson explicitly forbids this. One of them must change. (Recommendation 1.)
- **TR2 (Known peer-dep section in `generator/general.md`) covered the `@types/node@^20` vs `^24` conflict for `@wordpress/e2e-test-utils-playwright`, but did not surface the `@testing-library/dom` peer of `@testing-library/react` that was the actual root cause of the baseline failures.** TR2 needs sharpening so its scope is "all known peer-dependency gaps for this codebase," not just install-time-discoverable ones. (Recommendation 2.)
- **A short Playwright-specific advisory addressing WHATWG URL resolution + module-level package constants would have saved 2-3 iterations on this task and is generalisable.** (Recommendation 4.)
- **The documentation step's instruction to update Assumption Validation Log entries needs sharpening — A5's drift-to-Pending pattern recurs.** (Recommendation 3.)
- **The deviation-tracking meta-counter update needs to be explicit in the documentation template.** Currently `current_count` remains `0` despite three counted deviations. (Recommendation 6.)

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

The task's prescribed `lessons` array was empty (`[]`). The documentation step appended `cross-source-schema-parity` after the generator self-reported applying it.

**`cross-source-schema-parity`** (self-applied, not prescribed):
- **Prescribed**: nothing — `tasks/index.yaml` `e2e-2-1.lessons: []` initially.
- **Self-reported**: Generator-result-4 explicitly states the `STORAGE_STATE` constant in each setup spec agrees byte-for-byte with the `storageState:` fields in `playwright.config.ts`; the WP_BASE_URL values were cross-referenced against the primary project `baseURL` values; `setup-free` and `setup-premium` project names are consistent across `name:`, `testMatch:`, and `dependencies:` arrays.
- **Code evidence**: All four spelling-sensitive identifiers verified consistent in this review (`rg -F` checks; section "What's Good"). PASS.

The application is genuine and load-bearing — without this discipline, the four iterations could easily have introduced a typo (e.g., `'setup_free'` underscore vs `'setup-free'` hyphen) that would surface only as silent project-skip at runtime. Generalising the lesson to Playwright project names and storageState paths (rather than just filter names and React schemas, the prior application contexts) is a sound extension.

**`env-var-timing`** (generator-named candidate, not yet a lesson):
- The generator handoff names this as a candidate for capture: "Module-level constants in Node.js packages are read at first `require()` time. When a package's behavior depends on `process.env` values that become constants, the env var must be set before the module is first loaded."
- This is genuinely transferable beyond `@wordpress/e2e-test-utils-playwright` — any Node.js package with module-level `process.env` reads (Sentry SDKs, OpenTelemetry SDKs, various WP-tooling packages) will exhibit the same pattern. It is also subtle (CJS source-order matters; ESM hoisting changes the rules; Playwright runs CJS so OPTION A works, but a similar test running natively in Node ESM would fail).
- Recommendation: capture as a new lesson during Phase 8 (`e2e-8-1`'s explicit deliverable is "Capture new lessons emerging from phases 1-7"), not as a Phase 2 review-fix output. The lesson is valuable but the codification work belongs in Phase 8's scope.

### Suggested Actions

**Action 1 (high priority): Extend `cross-source-schema-parity.md`'s examples list to include Playwright project names and storageState paths.** The lesson's current examples (filter names and SectionConfig schemas) reflect prior application contexts; adding Playwright project names and storageState paths to the examples list documents Phase 2 as a successful precedent for the project-name-and-path-pair generalisation. Single-paragraph addition.

**Action 2 (defer to Phase 8): Capture `env-var-timing` as a new lesson.** The generator-result handoff already names it; the worked example in the setup specs (with comment block) is a good codification. Phase 8 (`e2e-8-1`) is the natural home for this capture.

**Action 3 (no immediate change): The new `test-failures-never-out-of-scope` lesson (weight 5) was authored mid-phase as a structural correction.** It is comprehensive and well-aligned with the user's stated discipline. No sharpening needed; it correctly invalidates TR1 as currently written and provides clear guidance for evaluators, generators, orchestrators, and task-creators.

**Action 4 (low priority): Note in `parallel-mode-debt-vitest-globs.md` that the Playwright touchpoint is now real (`playwright.config.ts:4`).** Phase 1 review's lesson-suggestion section already flagged this for Phase 8; mirror the suggestion here for visibility. No change needed in this phase.

No new lessons are recommended for capture during this Phase 2 review; the actions above are extensions/captures suited to later phases or to the lesson detail file directly.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**e2e-2-1 (Auth setup specs + project topology):**
- **Prompt effectiveness**: HIGH structurally (the cross-source-schema-parity directive, the verbatim Predecessor Output, the Out-of-Scope list, and the structural-marker re-location discipline all worked as intended). MEDIUM at the API-surface layer (the exemplar-vs-contract distinction surfaced as a real friction point in iteration 1; the iteration-4 root cause was undocumented in the package README and only discoverable by source-diving).
- **Prompt issues**: One genuine: the exemplar in the run-sheet used `storageState: STORAGE_STATE` (the v1.44.x API name) rather than `storageStatePath:` (the v1.45.0 name). Generator caught this during the mandatory pre-draft API read but the prompt could have prevented it. Documented in iteration-1 generator process reflection.
- **Template catalogue usage**: `templates/generator/general.md` was the right base. The customisations (Predecessor Output, run-sheet, cross-source-schema-parity directive, Out-of-Scope list with six items) are all task-specific and don't suggest a new template variant — except possibly a future "Playwright spec authoring" advisory if patterns recur in Phase 6 / Phase 7 (see Recommendation 4).
- **Validations accuracy**: `[type-check, lint, test, build, browser]` is the correct full set for a TypeScript + Playwright config task. All five checks were genuinely necessary and the browser check was load-bearing.

**e2e-2-review (this task):**
- **Prompt effectiveness**: HIGH. The three-section spine prescription is clear; the worked example for severity-bucketing across analysis dimensions is useful; the appendix-vs-section-1 boundary is well-explained.
- **Mandatory verification step for the Assumption Validation Log** is precisely the discipline-binding addition needed. It does not protect against the M1 finding here (because the documentation step, not the review step, is the right place to update spec.md); it does ensure the review surfaces the drift.
- **Critical addition by user prompt**: the orchestrator's instruction to "independently RE-RUN these validations" and "do not trust the prior evaluator's pass verdict" is the structural binding that the new lesson requires. This is the right shape for review going forward.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-2-1 | templates/base/standard-pipeline.yaml | 3 (per `manifest.yaml`) + 6 post-review-fix updates (per `task-creation-result.md`) | Generator: stripped capability-stripping/round-trip/synthetic-regression sections; added Predecessor Output, run-sheet, Cross-Source Schema Parity directive, Out-of-Scope list, Context Loading section. Evaluator: kept full mechanical-check suite; preserved Baseline-Failure Triage; stripped new-symbol-leak/deletion-completeness/Form-Rendering sections; added Phase-2 structural verification block. Documentation: thin adapter for task identity. |
| e2e-2-review | templates/base/review-pipeline.yaml | 4 (per `manifest.yaml`) | Review: preserved three-section spine; added Phase-2-specific subsections in Section 1 (Auth-Flow API, Project Topology, Cross-Source Schema Parity, No-Hardcoded-Credentials); added appendix for Phase 2-Specific Analyses; injected TR1/TR2 audit context. Human-decision: kept three-gate structure. Review-fix: minimal adaptation; passes human-decision handoff to fix. Documentation: standard review-task flow with phase advancement on APPROVE. |

### Pattern Observations

- **Customisation candidate (HIGH PRIORITY): Reconcile TR1 with `test-failures-never-out-of-scope`.** Both Phase 1 and Phase 2 evaluators applied TR1 as written, classifying the same `@testing-library/dom` baseline failures as pass-eligible across four task evaluations. The new lesson explicitly forbids this. The next phase's evaluator will face the same decision; without TR1 reconciliation, the carry-forward continues. (Recommendation 1.)
- **Customisation candidate: TR2's scope is too narrow.** TR2 surfaces install-time peer-dep conflicts; `@testing-library/dom` is a peer that was never installed and only surfaces at type-check / test / build time. TR2 needs to be sharpened to cover "all known peer-dependency gaps for this codebase," potentially with a one-line "before starting any task that runs validations, run `npm ls --depth=0 2>&1 | rg -i 'peer dep|missing'` and report any gaps" preflight. (Recommendation 2.)
- **Optional step candidate: None.** Both tasks ran the full pipeline.
- **Context removal candidate: None.** All named context files were referenced by handoffs.
- **Handoff format candidate: None at the format level**, but the per-iteration process reflection files (`process-reflection-generator-3.md`, `process-reflection-generator-4.md`, `process-reflection-evaluator-4.md`) accumulated as separate files alongside the original `process-reflection-generator.md` (which contained iteration-1 + iteration-2 addendum). The naming convention is inconsistent — some files include the iteration number in the filename, others use the addendum-within-file pattern. Worth standardising.

### Specific Recommendations

**Recommendation 1** (priority: HIGH)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` (lines 122-138, the Baseline-Failure Triage section, and lines 290-300, the verdict rules table)
- **Change**: Reconcile TR1 with `test-failures-never-out-of-scope`. Two options for the human to choose:
  - **Option A (the lesson wins)**: Remove the "Failed checks all classified `baseline: true`, no qualitative issues → `pass`" row from the verdict table. Replace TR1's prose with: "If a mechanical check fails, the verdict is NOT `pass`. The stash-test pattern is still useful for diagnosing whether the failure is from this diff or pre-existing, but the result is `iterate` (with the failure as a finding for the generator) or escalation to the human (if the failure is environmental and the generator cannot fix it). A `baseline: true` failure is a fail-eligible discovery, not an absolution." This aligns the template with the new lesson.
  - **Option B (TR1 keeps a narrow allowance, with explicit guardrails)**: Retain `baseline: true` as a documented classification, but constrain the pass verdict to require all of: (a) the baseline is named in the spec's known-baseline list with a remediation owner, (b) the spec is in its first phase or the baseline pre-existed the spec's start commit, (c) explicit human acknowledgement at task-creation time. This is more permissive than Option A but still much stricter than the current allowance, which had no guardrails.
- **Evidence**: Phase 1 review M1 (A1, A3, A4, A5 left at "Pending"), Phase 1 review's TR1 deployment, this Phase 2 review's H1 (e2e-2-1 passed with three red gates under TR1), and the new lesson `.context/praxis/lessons/test-failures-never-out-of-scope.md` (weight 5, weight-class fundamental).
- **Rationale**: The conflict between TR1 and the lesson is structural; without reconciliation, every future task evaluation runs into the same fork. The orchestrator's `[ce]: fix` commit is the proof that the right move was install-the-peer-dep, not classify-and-roll-forward.

**Recommendation 2** (priority: high)
- **Template**: `.context/praxis/templates/generator/general.md` (lines 79-90, the Known peer-dependency conflicts section)
- **Change**: Broaden TR2's scope from install-time-conflicts to all-known-peer-dep-gaps. Add a short preflight directive at the top of the section: "Before starting any task that runs `type-check`, `test`, or `build` validations, run `npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'` and report any output in the handoff's Notes section. Missing peer dependencies that surface as silent runtime failures (e.g., `@testing-library/dom` peer of `@testing-library/react` causing `Cannot find module '@testing-library/dom'` at type-check time) are within scope to fix as part of any task that runs validations against them." This makes the install-vs-checked-in-not-installed distinction visible to the generator at the start of every task.
- **Evidence**: The `@testing-library/dom` peer-dep gap that caused four consecutive baseline-failure classifications across the spec's first four task evaluations was install-time-undiscoverable (it was already in `package.json` as a peer of `@testing-library/react` but never installed locally). TR2 as written did not catch it. The orchestrator's `[ce]: fix` commit identified it post-hoc.
- **Rationale**: Pairs with Recommendation 1. If the lesson is the rule and Recommendation 1 closes off `baseline: true → pass`, the generator needs a clear mechanism to discover and remediate peer-dep gaps as part of normal task work. TR2-as-broadened provides that mechanism.

**Recommendation 3** (priority: medium)
- **Template**: `.context/praxis/templates/documentation/standard.md` (the section discussing spec.md updates)
- **Change**: Strengthen the Assumption Validation Log update instruction. Current behaviour: the documentation prompt instructs the haiku agent to consider whether spec.md needs updates, but the instruction is not load-bearing. Phase 1's review surfaced M1 (A1, A3, A4, A5 unchanged); Phase 2's documentation again did not update A5. Recommended: add an explicit "Assumption Validation Log Audit" sub-step — for each row in the log, check whether this task's evidence supports a status change, and if so, perform the edit (or note the override decision in the documentation handoff). This makes the audit a checklist item rather than a contemplative pass.
- **Evidence**: Two-phase repeat of the same documentation drift. Phase 1 review M1; Phase 2 review M1.
- **Rationale**: The fix is mechanical (add a checklist item); the value is that the spec's own assumption tracker becomes a reliable signal of which assumptions are actually validated, not a graveyard of "Pending" labels that future readers must read against the prose.

**Recommendation 4** (priority: medium)
- **Template**: New advisory at `.context/praxis/templates/generator/playwright-spec.md` (or extension to `general.md`)
- **Change**: Add a short Playwright-specific advisory covering: (a) WHATWG URL resolution and the trailing-slash invariant for any base URL with a subpath; (b) the `@wordpress/e2e-test-utils-playwright` two-URL design (instance `baseURL` + module-level `WP_BASE_URL`) and the pre-imports `process.env.WP_BASE_URL` assignment pattern; (c) the build-types directory as the contract for v1.45.0 API (storageStatePath, not storageState; user.username/password, not WP_USERNAME/WP_PASSWORD module defaults); (d) the CJS-source-order discipline that makes pre-imports env-var assignment work in Playwright's runner.
- **Evidence**: Three of four iterations on e2e-2-1 (1, 3, 4) required source-diving into `node_modules/@wordpress/e2e-test-utils-playwright/build/`. The patterns are stable and likely to recur in Phase 6 (spot-checks) and Phase 7 (kitchen-sink), both of which depend on the same package.
- **Rationale**: Forward-saving — Phase 6 and Phase 7 will use the same package; codifying the discoveries reduces iteration cost downstream.

**Recommendation 5** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` (the Baseline-Failure Triage section)
- **Change**: If Recommendation 1 Option B is chosen (TR1 retained with guardrails), tighten the stash-test pattern's exit-code capture: the documented pattern is `git stash && npm run test -- 2>&1 | tail -20; echo 'EXIT:$?'` which captures `git stash`'s exit code, not the test command's. Recommended replacement: `git stash; npm run test -- > /tmp/test-out.txt 2>&1; TEST_EXIT=$?; git stash pop; cat /tmp/test-out.txt; echo "EXIT:$TEST_EXIT"`. If Recommendation 1 Option A is chosen (TR1 removed), this recommendation is moot.
- **Evidence**: e2e-1-1 evaluator process reflection identified the trap; iteration-4 evaluator on e2e-2-1 carried it forward without re-running stash-test (per M2).
- **Rationale**: Small correctness fix; only applies if TR1 survives in some form.

**Recommendation 6** (priority: medium)
- **Template**: `.context/praxis/templates/documentation/standard.md` (the section discussing tasks/index.yaml updates)
- **Change**: Add an explicit step to update the meta-counter `deviation_tracking.current_count` and the `tasks_with_deviations` array whenever a per-task `deviations` entry has `budget_counted: true`. Currently the per-task array is updated but the meta-counter is left at `0`.
- **Evidence**: e2e-2-1 added three `budget_counted: true` deviations; `meta.deviation_tracking.current_count` still reads `0` and `tasks_with_deviations` is `[]`.
- **Rationale**: The meta-counter is the spec-level signal; per-task arrays are the audit trail. Without the meta-counter being maintained, the spec-level expected_per_10_tasks budget cannot be checked.

---

## Phase 2-Specific Analyses

### Assumption Validation Log Status

Audited per the prompt's mandatory verification step against `spec.md` lines 61-72:

- **A1 (shared Chromium binary cache)**: status `Confirmed` per Phase 1 (e2e-1-1). Phase 2 ran no Playwright minor-version change (`@playwright/test@^1.59.1` unchanged in `package.json`); the cache invariant did not need re-validation. No row update needed.
- **A2 (`pwtrace` summary sufficiency)**: status `Pending`. Out of Phase 2 scope (Phase 5 territory). No update.
- **A3 (`wpce/theme_directory` filter default-preserves-behaviour)**: status `Confirmed` per Phase 1 (e2e-1-2). Out of Phase 2 scope. No update.
- **A4 (test-only mu-plugin loads inert without env var)**: status `Pending`. Out of Phase 2 scope (Phase 3 territory). No update.
- **A5 (REST-based login produces valid storageState surviving across spec runs)**: status `Pending` — **but the Phase 2 evidence supports a `Confirmed` (or `Refined`) classification**. See M1 in Section 1 for the evidence. **This is a Medium finding.**
- **A6 through A10**: out of Phase 2 scope. No updates.

The pattern of leaving rows at "Pending" despite evidence is the same drift Phase 1's review surfaced. Recommendation 3 in Section 3 addresses the systemic cause.

### Phase 1 → Phase 2 Template Evolution Audit

The Phase 1 review shipped three template recommendations: TR1 (Baseline-Failure Triage), TR2 (Known peer-dep), TR3 (deviation-tracking convention).

- **TR1 application in Phase 2**: APPLIED. The evaluator's iteration-1 used TR1's stash-test pattern to classify the `@testing-library/dom` failures as `baseline: true`; iterations 2-4 carried the classification forward. Per the new lesson, this application is now systemically incorrect (see Recommendation 1). The recommendation as currently written did its job; the lesson invalidates that job retroactively. TR1 must be revised.
- **TR2 application in Phase 2**: NOT EXERCISED. Phase 2 required no `npm install` (the Playwright stack was installed in Phase 1's e2e-1-1; e2e-2-1's diff includes no `package.json` change). However, TR2 missed a peer-dep gap that was already present at Phase 1 start. This is a gap in TR2's scope, not in its application — see Recommendation 2.
- **TR3 application in Phase 2**: PARTIALLY APPLIED. The convention note at `tasks/index.yaml:34` ("Pre-approved planner divergences do NOT count toward the per-task deviation budget") is in place. e2e-2-1's `deviations` array correctly uses `budget_counted: true` for runtime-discovered deviations. However, the meta-counter `deviation_tracking.current_count` was not incremented; see M3 in Section 1 and Recommendation 6.

Three recommendations from Phase 1, three applied with surfaced gaps. The template-evolution discipline is alive and producing actionable feedback; the gaps are addressable in Phase 3 / pre-Phase-3 review-fix.

---

## Recommendation: REQUEST_CHANGES

The Phase 2 deliverable is structurally sound — auth specs, project topology, cross-source-schema parity, and the live browser run all pass. All four mechanical gates are now genuinely green. The discrete recommended fixes are small and bounded:

- **M1 (spec.md A5)**: a single table-row edit setting A5 to Confirmed (or Refined) with Phase 2 evidence.
- **M3 (deviation meta-counter)**: increment `deviation_tracking.current_count` to reflect e2e-2-1's three `budget_counted: true` entries; populate `tasks_with_deviations: [e2e-2-1]`.
- **Section 3 Recommendations 1 and 2 (high priority)**: TR1 reconciliation with the new lesson, TR2 scope broadening.
- **Section 3 Recommendations 3, 4, 6 (medium priority)**: documentation-step Assumption Log audit checklist, Playwright-specific advisory, deviation meta-counter doc-step instruction.

REQUEST_CHANGES is the right verdict because the H1 finding (the now-invalidated baseline-pass-eligibility convention) reflects a structural template gap that Phase 3 will hit immediately if not addressed. The orchestrator's `[ce]: fix` commit closed the proximate harm; the template evolution that flowed from the new lesson must be applied before Phase 3 starts so the next infrastructure task does not repeat the pattern. The "fix all" discipline applies — the Low findings (L1, L2, L3) and Recommendation 5 should also be addressed during review-fix unless the human explicitly scopes them out.

If the human prefers APPROVE_WITH_CONCERNS, the minimum scope is: TR1 reconciliation (R1), TR2 scope broadening (R2), and the M1+M3 spec.md / index.yaml edits. The remaining items can be deferred to later phases without compromising Phase 2's deliverable.
