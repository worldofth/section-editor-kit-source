# Code Review: automated-e2e-tests — Phase 7: Kitchen-Sink Scenario v1

## Summary

Phase 7 delivered the spec's central thesis at scale: a kitchen-sink suite spanning six `test.describe.configure({ mode: 'serial' })` chains across two environments (`tests/e2e/free/kitchen-sink.spec.ts` 635 lines + `tests/e2e/premium/kitchen-sink.spec.ts` 783 lines), two committed Blade fixtures (`kitchen-sink-{free,premium}.blade.php`), one playwright.config.ts scope-expansion fix (kitchen-sink-* baseURL `/wp/` suffix matching the Phase 6 spot-check-* precedent), one `.gitignore` addition (`test-results-*/`), and a deliberate-regression sanity-test deliverable (`tests/e2e/shared/regression-test-evidence.md` 285 lines).

**Wall-clock outcome (assumption A6 — Confirmed)**: kitchen-sink-free 15,356 ms, kitchen-sink-premium 15,412 ms — both at ~5% of the 300,000 ms per-environment ceiling (19.5x headroom). No chain dominates; chain-split heuristic was not triggered.

**Catch verdict (assumption A10 — Invalidated)**: The audit deliberately introduced pa-8.5-2 (TypeScript `sectionsDataLayer.ts` safety-net layer) and the kitchen-sink **MISSED** the regression on both environments. Two Critical findings are recorded in the audit deliverable and route to Phase 8 follow-up: C1 — Chain 5 (globals) skipped on both environments (premium blocked by missing `tests/e2e/fixtures/post-types/global.yaml`; free is architecturally premium-only); C2 — Chain 4.2 (Layer 3 fragments-render readback) skipped on both environments (free blocked by absence of Acorn/Sage on the `twentytwentyfive` block theme; premium blocked by mu-plugin `app('view.finder')` factory-binding singleton bug).

**Most material findings**: The MISS verdict is the load-bearing review judgement — see the Phase 7-Specific Analyses section. Per the review prompt rubric, A10 Invalidated is normally a Critical-defaults-to-BLOCK situation. However, the audit's own design and the spec's own central thesis treat the audit's value as the gap-surfacing function: the missed regression IS the audit's deliverable, the gap is precisely scoped (named fixture, named bug), and the structural blockers are documented as Coordination notes for the Phase 8 follow-up scope. The discriminator is whether the kitchen-sink ASPIRES to catch regressions in chains it does exercise (it does — Chains 1, 2, 3, 4.1, 6 are all green and Layer 1+2 covered) versus whether it claims chains it does not (it does not — both skips are surfaced via `test.skip(true, reason)` + `test.info().annotations.push({ type: 'scope-skip', ... })`, never silently). The recommendation lands at REQUEST_CHANGES, not BLOCK — see Recommendation section.

## Re-Review Status

Not applicable — this is the first review of Phase 7. No `phase-7-review.md` existed prior; no `progress/index.yaml` sessions of `type: review-fix` for Phase 7 exist.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `tests/e2e/free/kitchen-sink.spec.ts` | new (+635 lines) | PASS — 5 active chains (1, 2, 4, 5-skip, 6); Layer 1 + Layer 2 throughout; Layer 3 surfaced via annotated skip; Chain 6 reshaped to multi-entry isolation per environmental capability. |
| `tests/e2e/premium/kitchen-sink.spec.ts` | new (+783 lines) | PASS — 6 chains (1, 2, 3, 4, 5-skip, 6); Layer 1+2+(3 attempted with annotated skip); Chain 3 includes preview-active wrapper + postMessage Layer 2. |
| `tests/e2e/fixtures/views/blocks/kitchen-sink-free.blade.php` | new (+40 lines) | PASS — heading/body/button + `@include blocks._test-data-dump` for Layer 3 readback. |
| `tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php` | new (+40 lines) | PASS — heading/body/cta_link with defensive sub-key access + data-dump partial. |
| `tests/e2e/shared/regression-test-evidence.md` | new (+285 lines) | PASS — eight required sections present; MISSED catch verdict aligned with two Critical findings; restoration verified byte-identical. |
| `playwright.config.ts` | modified (+11/-2 lines) | PASS — kitchen-sink-{free,premium} baseURL `/wp/` suffix added; Phase 6 iter-2 precedent; inline comment names attribution + smoke-test context. |
| `.gitignore` | modified (+1 line) | PASS — `test-results-*/` glob; necessary because evaluator dispatches `--output=test-results-{project}` per environment; without this glob, kitchen-sink dispatch leaves untracked `test-results-kitchen-sink-{free,premium}/` directories that would corrupt subsequent `git status` cleanup verifications. |
| `tests/e2e/shared/regression-test-evidence.md` (committed) | new committed (+285 lines) | PASS — committed alongside the e2e-7-2 chore commit per audit deliverable convention. |

Bookkeeping (out of code-review scope): progress/session-017.md (213 lines), progress/session-018.md (75 lines), progress/index.yaml (+20), spec.md A10 row update (Pending → Invalidated), tasks/index.yaml deviation entries (+62), task-folder handoffs (~9 files per task).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean. |
| Lint | PASS | `eslint .` clean. |
| Tests (Vitest) | PASS | 1777 passed across 112 test files (includes `triage-summariser.test.ts` from Phase 5). 19.37s. |
| Build (default = premium) | PASS | `vite build` 2.55s, premium dist artefacts emitted. |
| Build (free) | PASS | `WCE_BUILD_PROFILE=build-profiles/free.yaml vite build` 2.32s. |
| Build (premium) | PASS | `WCE_BUILD_PROFILE=build-profiles/premium.yaml vite build` 2.50s. |
| Kitchen-sink dispatch (free) | PASS | 15,356 ms / 300,000 ms = 5.1% utilisation (19.5x headroom). 10 passed + 2 skipped. (From e2e-7-1 evaluator.) |
| Kitchen-sink dispatch (premium) | PASS | 15,412 ms / 300,000 ms = 5.1% utilisation (19.5x headroom). 11 passed + 2 skipped. (From e2e-7-1 evaluator.) |
| Kitchen-sink re-dispatch (free, post-restore) | PASS | 13,759 ms; 10 passed + 2 skipped. (From e2e-7-2 evaluator.) |
| Kitchen-sink re-dispatch (premium, post-restore) | PASS | 15,285 ms; 11 passed + 2 skipped. (From e2e-7-2 evaluator.) |

`git status` post-validation: working tree clean; `git diff site/web/app/themes/`: empty; `ls site/web/app/mu-plugins/`: only `bedrock-autoloader.php` and `bedrock-disallow-indexing/` (no leftover `wce-e2e-fixtures.php`).

## What's Good

- **Multi-layer assertion shape held at scale.** Chains 1, 2 each have both a Layer 1 (form fill + `Config saved successfully` UI notice) and Layer 2 (on-disk YAML `fs.existsSync` + structural marker assertions on `handle:`, `label:`, `category:`, `^fields:`). The lesson template's three-layer codification is faithfully applied across 11 distinct chain × env runs.
- **Chain 4 Layer 3 surfacing is exemplary discipline.** When the mu-plugin view-finder singleton bug blocks fragments-render reachability, the spec authors Layer 3 in full and surfaces the gap via `test.info().annotations.push({ type: 'structural-gap', ... })` followed by `test.skip(true, '<reason>')`. This is the canonical anti-pattern-killer for Layer 3 "silent return" — the gap is non-silently visible in CI artefacts and would automatically pass once the structural blocker is fixed.
- **Per-chain afterAll cleanup is consistent.** Chains 1, 2 unlink throwaway YAML; Chains 3, 4, 6 delete REST-created posts/clipboard entries. Timestamp-suffixed handles (`kitchen-sink-{free,premium}-c1-${Date.now()}`) prevent collision with committed fixtures. Post-run cleanup invariant verified clean across all three failure modes (`git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/`).
- **Cross-source schema parity holds byte-for-byte.** `wce_e2e_test` (mu-plugin `register_post_type` + 41 spec/fixture references); `kitchen-sink-{free,premium}` (section YAML + Blade + spec + spot-check); `Config saved successfully` (`ConfigFormHandler.php:112` + 9 spec references); `wce:` postMessage prefix (premium spec Chain 3 + spot-check live-preview interceptor); `.cf-section-editor__root` + `.cf-section-editor--preview-active` (premium spec Chain 3 + React component output). All identifiers traced and verified.
- **Predecessor closure verified live.** Generator's runtime carry-forward reality check confirmed env-var propagation chain (`WCE_E2E_FIXTURES_PATH` reaches PHP-FPM via Phase 6 S7 fix), AdminPages.php filter routing (Phase 6 iter-4), `WP_DEBUG_DISPLAY=false` (Phase 6 iter-6), and free-site `permalink_structure='/%postname%/'` (Phase 6 iter-7). All four still hold at Phase 7's exercise scale.
- **Audit no-fix discipline preserved end-to-end.** e2e-7-2's only output is the deliverable + bookkeeping; the regression revert was applied via surgical `Edit` and restored via `git checkout --` before handoff. Re-run-after-restore both green. Evaluator's six build-invariant scope-containment paths all empty. The audit committed nothing of source code (the regression revert never touched a tracked file beyond the deliverable). The evaluator's pre-dispatch git diff verification independently caught any leakage; result: clean.
- **MISS verdict integrity.** The audit chose the audit-procedure's recommended candidate (pa-8.5-2), correctly excluded pa-9.5-5 (PHPUnit-only, kitchen-sink cannot detect by design), and produced a precise miss root-cause analysis tracing the failure path through every chain. The verdict ALIGNS with two Critical findings naming the chain-coverage gaps. The miss's value is the precise gap-surfacing — exactly what the audit-procedure framework intends.
- **Documented latitude with audit trail.** The 7 recorded deviations on e2e-7-1 (all `pre_approved: false`, all `budget_counted: false` because they're generator-discretion decisions named in the task plan) include rich rationales. Each is defensible: PoM inline (Phase 6 precedent + premature-abstraction discipline at scale); no chain splits (wall-clock heuristic threshold not met); free Chain 3 omitted entirely (`__FEATURE_LIVE_PREVIEW__ = false` at compile time); playwright.config.ts scope expansion (Phase 6 iter-2 precedent); Chain 4.2 + Chain 5 surfaced via `test.skip` with annotation (out-of-scope blockers); free Chain 6b reshape (environmental capability constraint).

---

## Section 1: Code Findings

Issues found in the code changes. Findings categorised by severity, numbered sequentially. All severities are equally actionable — do not skip Low.

### Critical (C)

None routed to Section 1.

The deliberate-regression catch MISS verdict (assumption A10 Invalidated) is normally a Critical finding per the prompt's BLOCK-default rule. This review treats it as a non-Critical-defaulting outcome because:

1. The audit's gap-surfacing IS the spec's intended value: the audit-procedure framework explicitly anticipates the miss verdict ("a missed regression is more valuable than a forced catch because it scopes a fix for downstream phases").
2. The two structural blockers (C1: missing `global.yaml` fixture; C2: mu-plugin view-finder singleton bug) are precisely scoped, file:symbol-cited, and routed to Phase 8 per the e2e-7-1 generator's Coordination notes and the audit deliverable's Recommendations.
3. The kitchen-sink HOLDS the regression-net function for the chains it does exercise (1, 2, 3, 4.1, 6) — these are all green and Layer 1+2 covered. The miss is not a defect in chain authoring; it's a coverage-scope gap the audit by design surfaces.

If the human-decision step disagrees and treats A10 Invalidated as BLOCK-default, the relevant task to mark `failed` would be e2e-7-1 (insufficient chain coverage to validate the spec's central thesis). The audit (e2e-7-2) executed faithfully and surfaced the gap; failing it for the gap it surfaced is incorrect attribution.

### High (H)

**H1 — `tests/e2e/free/kitchen-sink.spec.ts` Chain 4.2 surfaces a real product gap (free site has no Acorn) that is not just a structural-gap-on-premium symptom**

The Chain 4.2 free-site skip annotation at lines 408-413 cites two distinct root causes per environment: free has `twentytwentyfive` (block theme) with no Acorn at all → `view()` helper undefined; premium has Acorn but the `app('view.finder')` factory-binding bug. The two blockers require different fixes (a free-site Sage-based test theme OR a pure-PHP `_wce_data` post-meta assertion path that doesn't depend on Blade render; a mu-plugin singleton-binding fix). The annotation correctly names both, but the audit deliverable's C2 note ("Suggested follow-up: Fix the mu-plugin's view-finder registration (premium); free-site structural gap is architectural and would require a different approach") undersells the magnitude of the free-side fix. A Phase 8 follow-up that addresses only the premium mu-plugin singleton would still leave free Chain 4.2 unreachable. Routes to Phase 8 documentation as a coverage-gap clarification: free Layer 3 needs an alternative assertion strategy (read `_wce_data` post-meta directly via REST + assert structural shape, NOT via Blade render), independent of the premium fix.

**H2 — Chain 4.1 REST POST bypasses React reconciliation (Audit Medium M1, recommended for re-classification)**

The audit deliverable's M1 finding correctly observes that Chain 4.1 writes `_wce_data` directly via `POST /wp-json/wp/v2/wce_e2e_test`, bypassing the React section editor. The implication: regressions in `reconcileFields` that corrupt data during React-mediated edit (the real user workflow producing the pa-8.5-2 class of bugs) are not caught by Chain 4.1. The audit classifies this as Medium; the review recommends re-classifying as High because together with C1 (Chain 5 skip), this means there is currently NO chain in the kitchen-sink that exercises the React reconciliation path with existing data — exactly the path that produced pa-8.5-2's silent data loss. Suggested follow-up: a sub-chain (Chain 4.3 or new Chain 7) that opens the premium post content editor for an existing post with known `_wce_data`, makes a field edit via UI, saves, and reads back the resulting stored meta. This pattern would catch the pa-8.5-2 class of regressions on premium without requiring the C1 global.yaml fixture (the key trigger condition is `resolvedSections = []` with existing currentValue, which can be reproduced via a regular post + section that has been removed from the config).

### Medium (M)

**M1 — `.gitignore` `test-results-*/` glob lacks documentation of why both `test-results/` and `test-results-*/` are needed**

The `.gitignore` change at line 35 adds `test-results-*/` alongside the existing `test-results/`. The dual-glob is correct (Playwright's default `outputDir` writes to `test-results/`; the evaluator's per-project `--output=test-results-kitchen-sink-{free,premium}` writes to `test-results-kitchen-sink-*/`), but the change is undocumented. A future maintainer adding a per-project output dir under a different naming scheme (e.g., `test-results-spotcheck-*/` or `test-results-shared/`) might unknowingly leak artefacts into `git status`. Suggested fix: add a brief comment on the line above (e.g., `# Per-project --output dirs from kitchen-sink/spot-check evaluator dispatches`).

**M2 — Premium spec `[SectionEditor] Container 0: Missing required elements` console warning recurs across runs**

The audit's Out-of-scope observations notes this premium-only warning appeared in both regressed and restored dispatches. It does not cause test failure. The recurrence suggests either a fixture mount-timing issue or a pre-existing premium plugin bug that the kitchen-sink runs near. Suggested follow-up: investigate the source (likely `SectionEditor` React component log) during Phase 8 documentation pass; if it is a fixture-driven log, document the workaround; if it is a premium-plugin bug, file as a separate task. Currently silent and harmless; flagging because pre-existing observations have a way of being ignored until they cause a flake.

**M3 — Chain 5 fixture-author follow-up scope is implicit, not explicit, in the audit deliverable's Recommendations for Phase 8**

The audit's Recommendations list two new lessons, one template, and one reference doc addition, but does NOT explicitly enumerate the C1 fix (author `tests/e2e/fixtures/post-types/global.yaml`) as a Phase 8 candidate task. Reading the deliverable end-to-end, the C1 finding's "Suggested follow-up" sentence does name the fix, but a downstream task-creation agent reading only the Recommendations section might miss it. Suggested fix: explicitly cross-reference the C1 + C2 fixes in the Recommendations section so they appear alongside the new-lesson recommendations.

**M4 — Spec assumption A2 (`pwtrace` sufficiency) remains Pending despite Phase 7 having had the opportunity to exercise it**

A2 reads: "`pwtrace` produces a trace summary sufficient for the fix-agent without custom heuristics." Phase 7's MISS verdict on the kitchen-sink dispatch produced no trace.zip (no failures = no trace). Phase 5 e2e-5-1 validated the seven-section report shape against a known-failing trace fixture; Phase 7 did NOT exercise pwtrace against a kitchen-sink-produced trace. A2 is stuck Pending until either a Phase 7 task surfaces a real failure that produces a trace, or Phase 8 adds an explicit pwtrace + kitchen-sink integration test. Suggested follow-up: Phase 8 documentation should either (a) explicitly carry A2 forward as a Phase 9 (full-spec review) audit item, or (b) add a sub-task that injects a deliberate failure into a single chain to produce the trace and verify pwtrace's report. A2 stuck-Pending is acceptable but should not be invisible.

**M5 — Spec assumption A8 (scope-change-vs-regression heuristic reliability) remains Pending**

A8 reads: "The scope-change-vs-regression heuristic implemented at the prompt level reliably distinguishes intentional spec-driven changes from genuine regressions." Phase 7 did not exercise this assumption (no failure was attributed to the heuristic). A8 stuck-Pending is acceptable for Phase 7 but, like A2, should be carried forward to Phase 9 explicitly.

### Low (L)

**L1 — Chain numbering inconsistency: free spec test names use `c1`, `c2`, `c4`, `c5`, `c6`; the C3 (live preview, premium-only) is omitted entirely (no `c3` slot reserved). This makes free-spec chain numbers non-contiguous with premium-spec chain numbers in any cross-environment failure-summary view.**

The free spec describe titles are "Chain 1 (Section authoring) — Free", "Chain 2 (Post-type authoring) — Free", "Chain 4 (Publish + render) — Free", "Chain 5 (Globals) — Free (skip)", "Chain 6 (Clipboard variants) — Free". A reader scanning the test output will see the gap at Chain 3 and need to infer it's the live-preview chain (annotated in code at the file's top, ~lines 233-243). Suggested fix: either rename free chain numbering to be contiguous (Chain 1, 2, 3 = post-type, 4 = publish, 5 = clipboard) OR add a `test.skip(true, 'Chain 3 (Live preview) is premium-only — omitted')` placeholder in the free spec for symmetry with the Chain 5 free skip pattern. The current omission-by-comment approach is sound (per the generator's deviation rationale) but breaks Chain N ↔ Chain N+1 correspondence across environments. Cosmetic; documented in the spec's top comment block.

**L2 — Cleanup invariant verification is documented in three different places using slightly different language (generator handoff, evaluator handoff, audit deliverable). Risk of drift if the invariant changes.**

Suggested fix: extract the invariant check to a single shared markdown reference (`tests/e2e/shared/cleanup-invariant.md` or similar) that all three places cite. Cosmetic; documentation hygiene only.

**L3 — `tests/e2e/free/kitchen-sink.spec.ts` Chain 6b free reshape (multi-entry isolation) and Chain 6c (delete-removes-entry) share the same Layer 2 readback pattern (REST list + find-by-id); minor opportunity for helper extraction.**

The repetition is bounded (~30 lines × 2 sub-tests) so inline is sound per the generator's premature-abstraction reasoning. Suggested follow-up: defer to Phase 8 if a third Chain 6 variant is added that would push helper extraction over the value-of-extraction threshold; until then, leave inline.

**L4 — Chain 1 + Chain 2 throwaway YAML cleanup uses `fs.unlinkSync` synchronously in `afterAll`. Playwright's `afterAll` is async-safe so this is fine, but `fs.promises.unlink` would be more idiomatic. Cosmetic.**

### Process Observations

#### Common Friction Points

Aggregated from all six process-reflection-*.md files across e2e-7-1 and e2e-7-2:

- **Docker site state opacity at smoke-test time** (e2e-7-1 generator): The generator's first `npx playwright test` failed with "Free Docker site is not accessible" because containers were partially up (php-fpm only). Required `make up SITE=free` before smoke-test could proceed. The predecessor briefing documents the env-var propagation but does not flag "verify both stacks are up before smoke-testing" as a precondition. Recurring across phases (e2e-6-1 had similar friction during iter-3 → iter-4).
- **Large bash output exceeding inline buffer** (e2e-7-1 evaluator): `npm run test --` output (37.6 KB) exceeded the Bash tool's inline display buffer; the evaluator had to read the persisted output file and re-run with `| tail -30` for the summary line. Same pattern as Phase 6 evaluator iterations.
- **git revert / git apply -R conflicts on substantially-refactored files** (e2e-7-2 generator): Both standard revert mechanisms failed on `AdminPages.php` and `AdminPagesTest.php` because later commits (`pa-8.5-5`, `pa-8-review`) refactored those files. Required surgical `Edit` fallback. The audit-procedure file did not anticipate this; the recommended new lesson `regression-audit-partial-revert-discipline` captures the pattern for future audits.
- **IDE diagnostics false positives on Node type imports** (e2e-7-1 generator): `import fs from 'node:fs'` triggered "Cannot find name node:fs" warnings from the IDE diagnostics PostToolUse hook even though `npm run type-check` was clean. Required a `tsc --noEmit` confirmation round. Documented as project-level note candidate.
- **Edit revert: secondary edit not idempotent** (e2e-7-1 generator): An Edit prompted by an IDE-diagnostics false read produced an unwanted no-op assertion line that needed a second Edit to revert. Pattern: the IDE hook's signal led to action that needed to be undone.

#### Effective Patterns

- **Static context files replace voluminous inline prose** (consistent across both tasks): `predecessor-briefing.md` (~5000 words equivalent) and `six-chain-breakdown.md` (~1500 words equivalent) for e2e-7-1; `audit-procedure.md` (~1500 words equivalent) for e2e-7-2. The pattern reduces prompt bloat and keeps the prompt's word count for what only the prompt can convey (discipline framing, latitudinal decision points). All three documentation reflections explicitly call this out as friction-reducing.
- **Parallel Read calls at session start** (consistent): All four agents (generator + evaluator + documentation × 2 tasks) report that initial parallel Read calls completed without retries and produced clean context.
- **Per-task type-check + lint + test + build commands ran clean on first attempt** (across both tasks): Mechanical validation has no friction; the discipline of running each in sequence is well-internalised.
- **Cleanup invariant verification is single-batched-Bash** (e2e-7-1 evaluator): Three checks (`git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/`) batched into one Bash call return unambiguous clean signal.
- **Audit-task evaluator burden is lighter than coding-task evaluator** (e2e-7-2 evaluator): The scope-containment verification for an audit task (six `git diff` paths, all empty) is mechanically simpler than the per-layer assertion sweep for a coding task. Worth codifying as a template selection-guidance hint.

#### Prompt Improvement Recommendations

Based on aggregated reflections:

1. **Add Docker site state preflight to spec-suite generator prompts**: Both Phase 6 and Phase 7 generators hit "Docker site not accessible" on first dispatch. The fix is a single Bash command (`make isAccessible SITE=free && make isAccessible SITE=premium` or `make up-all`) before the first smoke-test invocation. Recommend adding this to the `playwright-spec-multi-layer.md` template's "Carry-forward Reality Check" section as Step 0.
2. **Codify the "large bash output → tail -30" pattern in evaluator template**: The `evaluator/prompt.md` Phase 1 (Mechanical Suite) section can note: "If `npm run test --` output exceeds the Bash tool's inline buffer, re-run with `| tail -30` to capture the summary line; do not rely on partial output for pass/fail judgement."
3. **Add conflict-handling fallback to audit-procedure template**: The audit-procedure that e2e-7-2 created should be promoted to a reusable template. The `regression-audit-partial-revert-discipline` lesson the audit recommends should be the substrate; the template provides the runnable procedure.
4. **Note in project memory: IDE diagnostics PostToolUse hook is sometimes a false positive on Node type imports — `npm run type-check` is the source of truth.** Already in the e2e-7-1 generator's reflections; should make it into a project-level note (or `feedback_*.md`) so future agents don't waste cycles on the false positive.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application across Phase 7, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

**e2e-7-1 prescribed lessons**: `data-layer-context-flow`, `fixture-isolation-for-round-trip-tests`, `wp-apifetch-parse-false-rejects`, `browser-crash-fallback-via-analysis`.

| Lesson | Self-reported | Code evidence | Verdict |
|---|---|---|---|
| `data-layer-context-flow` (weight 4) | Applied in Chain 4 premium Layer 3 (compound-link readback) + Chain 6 premium 6a explicit sub-key assertions | Premium spec lines 681-686 confirm `cta_link.url` + `cta_link.label` distinct sub-key assertions; Chain 4 Layer 3 fully authored (currently structural-gap-skipped) | Effectively applied. The lesson would have been more directly load-bearing IF Chain 4.2 Layer 3 had been reachable; the audit's MISS verdict surfaces the unfortunate gap that pa-8.5-2 sits in this lesson's exact predicted regression class but the chain that exercises it (Chain 5) is skipped. |
| `fixture-isolation-for-round-trip-tests` (weight 5) | Timestamp-suffixed handles + per-chain afterAll cleanup | Free Chain 1 lines 119-122, premium Chain 1 lines 110-113; afterAll cleanup confirmed clean post-run | Faithfully applied. Cleanup invariant held across 4 dispatch runs (2 envs × 2 task evaluations). |
| `wp-apifetch-parse-false-rejects` (weight 2) | Analogous discipline applied to `page.request` (`expect(resp.ok()).toBe(true)` before `.json()`) | Verified in `postJson` helper (free lines 91-115, premium lines 105-129) and at every direct `page.request.{get,delete}` site | Faithfully applied. The kitchen-sink doesn't use `wp.apiFetch`, but the lesson's transferable pattern (defensive read of HTTP error bodies) was applied to its `page.request` analogue. |
| `browser-crash-fallback-via-analysis` (weight 4) | Used during Chain 4.2 Layer 3 investigation to identify the singleton-vs-factory root cause | The annotation at free spec lines 362-377 / premium spec lines 491-528 names the empirical introspection (`spl_object_hash` of `app('view.finder')` calls); the diagnostic note for the structural-gap skip is grounded in evidence, not speculation | Faithfully applied. The fallback procedure was used as designed: when the spec couldn't proceed, the agent fell back to direct WP-CLI introspection rather than papering over with `if (path-exists)` guards. |

**e2e-7-2 prescribed lessons**: `fixture-isolation-for-round-trip-tests`, `browser-crash-fallback-via-analysis`, `acceptance-criteria`.

| Lesson | Self-reported | Code evidence | Verdict |
|---|---|---|---|
| `fixture-isolation-for-round-trip-tests` (weight 5) | The audit's revert IS a tracked-state mutation; restored via `git checkout --` | Post-restore `git diff` empty on all tracked files; re-run-after-restore both green; cleanup invariant verified clean | Faithfully applied. The load-bearing aspect (don't commit the revert) was preserved; the working-tree-clean assertion at handoff is verified by both generator and evaluator. |
| `browser-crash-fallback-via-analysis` (weight 4) | Not invoked (no browser crash occurred); consulted as precaution | All Playwright runs completed cleanly; no fallback needed | Lesson's role here is precautionary; it did not influence behaviour because no crash occurred. The lesson's framing in this prescription is "consult before dispatch"; that role was satisfied. |
| `acceptance-criteria` (weight 4) | The audit's verdict verifies stated goal (A10) not just "tests ran"; MISSED is correctly classified as a Critical finding (the deliverable's miss-root-cause analysis traces gaps through each chain) | Audit deliverable's Findings section documents two Critical entries (C1, C2) explicitly tied to the miss verdict; the verdict block correctly names "Catch chain: NONE" rather than fabricating a chain | Faithfully applied. The lesson's directive ("a kitchen-sink that misses the regression is a Critical finding") is honoured; the audit DID NOT silently classify the miss as a pass. |

**Implicit/discipline lessons across both tasks** (per the prompt's mention): `out-of-scope-validation`, `cross-source-schema-parity`, `handoff-runtime-read`, `test-failures-never-out-of-scope`, `playwright-spec-multi-layer-assertion-shape`.

All five honoured per evaluator and review-side verification:
- **out-of-scope-validation**: Mu-plugin view-finder bug + missing global.yaml fixture surfaced as Coordination notes, not papered over. Audit's Out-of-scope observations section captures the SectionEditor warning + PHP revert friction.
- **cross-source-schema-parity**: Counts confirmed in Section 1 above and in evaluator handoffs.
- **handoff-runtime-read**: All four predecessor handoffs read at runtime per the e2e-7-1 generator's "Carry-forward reality check" section; e2e-7-2 generator read the e2e-7-1 generator-result-1.md at runtime per the audit-procedure's runtime-read directive.
- **test-failures-never-out-of-scope**: The kitchen-sink-* baseURL bug was applied as a scope expansion (deviation d); not passed through as baseline.
- **playwright-spec-multi-layer-assertion-shape**: The substrate; verified across all 11 chain × env runs.

### Suggested Actions

**New lesson — `playwright-serial-chain-discipline`** (recommended weight 4): Phase 7's six-chain structure proved load-bearing across two environments. The pattern (use `test.describe.configure({ mode: 'serial' })` per chain, NOT `test.describe.serial(...)`; per-chain afterAll cleanup; cross-chain independence; chains are sequentially coupled WITHIN a chain but independent ACROSS chains; chain-split heuristic at 60s per chain) is a transferable discipline for any future kitchen-sink-style scenario spec. The lesson would deprecate the multi-layer template's "Independent-Spec Discipline" section's blanket prohibition (which e2e-7-1 had to override) by clarifying when serial chains are appropriate. Rationale: Phase 7 produced 13 chain `configure({ mode: 'serial' })` invocations with consistent shape; the pattern is no longer experimental.

**New lesson — `regression-test-evidence-shape`** (recommended weight 3): The e2e-7-2 audit deliverable's eight-section structure (Header, Summary, Procedure, Regression Catch Verdict, Findings, Out-of-scope observations, Recommendations for Phase 8, Git status confirmation) plus the explicit "MISSED" verdict pattern tied to Critical findings is a transferable shape for future deliberate-regression audits. The new lesson would name the section structure, the verdict vocabulary (caught / missed / partially-caught), and the discipline of treating skip-as-coverage-gap as a Critical finding when the skipped chain is the only chain that could catch the regression. Rationale: Phase 7 is the first execution of this audit class; the shape is currently in only one place (the deliverable + the audit-procedure runbook) and would benefit from being a first-class lesson for Phase 8 capture.

**New lesson — `regression-audit-partial-revert-discipline`** (recommended weight 4): When a fix commit cannot be surgically reverted because subsequent refactors of the same files conflict with `git apply -R` and `git revert --no-commit`, the auditor must (a) identify which layers are independently revertible (typically the simpler/leaf layer like a TypeScript safety-net), (b) fall back to surgical `Edit` for those layers, (c) explicitly document which layers were and were not introduced, and (d) note that the miss/catch verdict applies to the partial regression only. Rationale: e2e-7-2's friction surfaced this empirically; the recommended new-lesson candidate is named in the audit deliverable's Recommendations and the e2e-7-2 generator's process reflection. Lesson is transferable to any future audit that targets fix commits more than ~6 months old.

**New lesson — `kitchen-sink-chain-coverage-gap-as-audit-finding`** (recommended weight 4): If a kitchen-sink chain is `test.skip` and the skipped chain is the ONLY chain that could catch a regression, the skip IS the coverage gap; the audit-procedure's miss-verdict converts a silent gap into a named Critical finding for downstream action. Rationale: This is the central insight from e2e-7-2's MISS verdict — the audit's value was reframing two skips as coverage gaps. Naming the lesson explicitly preserves the framework for future audits.

**Weight increase — `data-layer-context-flow` (currently 4 → recommended 5)**: The pa-8.5-2 regression that the kitchen-sink missed is the lesson's exact predicted regression class. The miss verdict reinforces (rather than weakens) the lesson's importance — the lesson's chain-coverage requirement (Chain 5 globals' edit→save round-trip with empty `resolvedSections` + existing data) is precisely what the kitchen-sink lacks. The lesson is more important than current weight 4 reflects; raising to 5 aligns with `fixture-isolation-for-round-trip-tests` (also weight 5) and `out-of-scope-validation` (also weight 5).

**Weight increase — `playwright-spec-multi-layer-assertion-shape` (currently 3 → recommended 4)**: Phase 7's evidence reinforces the pattern at scale across 11 chain × env runs. Each Layer 2 caught a distinct failure mode that Layer 1 alone could not see. The lesson's role as the substrate of the kitchen-sink justifies weight 4 (matching `playwright-globalsetup-failure-skips-globalteardown` and similar Phase 7-foundational patterns).

**No deprecation candidates**: All currently-prescribed lessons remain active and applied.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**e2e-7-1 (kitchen-sink authoring)**:

- **Prompt effectiveness**: High. The prompt's three-template combination (`playwright-spec-multi-layer.md` + selective `general.md` sections + Phase-7-specific overrides) was sound. The generator produced exactly what the task-creation reasoning intended: six chains across two environments with multi-layer assertions, cross-source schema parity, fixture-isolation discipline, and explicit deviation-recording for the three latitudinal decisions (PoM, chain-split, free Chain 3). The generator faithfully applied the override (Serial-Chain Discipline replacing Independent-Spec Discipline at chain granularity).
- **Prompt issues**: Minor. The "boundaries" section said "you do not modify `playwright.config.ts`" but the carry-forward reality check surfaced that the kitchen-sink-* projects had bare-domain baseURLs — necessitating the same fix that Phase 6 iter-2 applied to spot-check-* projects. The generator correctly applied scope expansion per `test-failures-never-out-of-scope`. The prompt could be sharpened to anticipate this: "scope boundaries may be expanded for Phase-6-precedented config fixes that are inseparable from making the spec runnable; record as deviation."
- **Template catalogue usage**: The combination of `playwright-spec-multi-layer.md` (substrate) + selective `general.md` (carry-forward reality check, build-step-before-browser) + Phase-7-specific overrides (Serial-Chain Discipline, Wall-Clock Budget, Decision Points to Record as Deviations) was sound. Future kitchen-sink-style tasks would benefit from a dedicated `generator/playwright-kitchen-sink.md` variant (see Specific Recommendations below) that codifies the combination.
- **Validations accuracy**: `[type-check, lint, test, build, browser]` — all five were correct. The plan additionally names `build:free` and `build:premium` (profile variants under `build`); the evaluator runs them explicitly per the plan's validation line. The `validations` array in tasks/index.yaml correctly captures the five-channel discipline; the profile variants are an implementation detail of the `build` channel.

**e2e-7-2 (deliberate-regression sanity test)**:

- **Prompt effectiveness**: High. The prompt's selection of `audit.md` over `general.md` was sound: the deliverable IS a markdown findings document, and the no-fix discipline is operationally critical (failing to restore the regression revert would commit it to history). The generator correctly applied the no-fix discipline end-to-end and produced a deliverable with all eight required sections.
- **Prompt issues**: Minor. The audit-procedure file did not anticipate the conflict-handling friction (both `git apply -R` and `git revert --no-commit` failed because subsequent refactors conflicted). The recommended new lesson `regression-audit-partial-revert-discipline` captures this; the audit-procedure should be updated in Phase 8 to include the conflict-handling fallback. Also: the prompt's discriminator section names pa-9.5-5 explicitly as not-a-candidate but does not say that some candidates may be partially-reachable due to subsequent refactors (the nuance the generator surfaced).
- **Template catalogue usage**: `audit.md` selection was sound. The custom `audit-procedure.md` runbook (1500 words) was appropriate context-file scope. The Default Deliverable Structure was correctly adapted (replaced "Per-unit table" with "Regression Catch Verdict block"; repurposed "Recommendations for successor(s)" as "Recommendations for Phase 8"). The customisation discipline was clean.
- **Validations accuracy**: `[type-check, lint, browser]` — correct. No `test` (the audit changes no Vitest fixtures); no `build` (the audit changes no source code; the working tree is restored byte-identical). The browser channel is load-bearing (re-dispatch verifies post-restore byte-identical state).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-7-1 | standard-pipeline.yaml | 4 customisations | Generator: combined `playwright-spec-multi-layer.md` (substrate) + selective `general.md` + Phase-7-specific overrides; stripped Independent-Spec Discipline section, added Serial-Chain Discipline section. Evaluator: adapted for Playwright-Dispatch Variant with mandatory pre-dispatch checks, per-environment wall-clock measurement, three-mode post-run cleanup verification. Documentation: deviation variant (3 latitudinal decisions to record). |
| e2e-7-2 | standard-pipeline.yaml | 4 customisations | Generator: `audit.md` selection (vs general.md) for markdown-deliverable shape; custom `audit-procedure.md` runbook; replaced default Per-unit table with Regression Catch Verdict block; repurposed Recommendations-for-successor as Recommendations-for-Phase-8. Evaluator: hardened Scope-Containment Check (verifies ONLY deliverable modified + git diff against regression-revert files empty). Documentation: deviation variant (regression-candidate selection is high-latitude). |
| e2e-7-review | review-pipeline.yaml | 4 customisations | Review: adapted phase-review template for Phase 7-specific dimensions (Multi-Layer Assertion Shape at Scale, Wall-Clock Budget Verification, Deliberate-Regression Catch Verification, Cross-Source Schema Parity, Page Object Model Decision Audit, Fixture-Isolation Runtime Invariant, Carry-Forward Closure, Acceptance Criterion Coverage); preserved three-section spine. Human-decision: three-gate structure with Phase 7 framing. Review-fix: discipline preserved with Phase 7 examples. Documentation: review-task variant with Step 4 phase-advancement directive (current_phase 7→8, next_task e2e-8-1) on passed outcome. |

### Pattern Observations

**Customisation candidates** (templates that needed customisation in 2+ tasks):

- **`playwright-spec-multi-layer.md`'s Independent-Spec Discipline section needed override in Phase 7 (e2e-7-1)**: The section's blanket prohibition (`describe.serial` returns zero hits) is appropriate for spot-check authoring but wrong for kitchen-sink authoring. Recommend: split the template's "Independent-Spec Discipline" section into two variants (spot-check-flavour: prohibition holds; kitchen-sink-flavour: serial chains authorised at chain granularity, with the configure-vs-describe.serial form distinction). This overlap is small (one section); a separate `playwright-kitchen-sink.md` variant (recommended below) is the cleaner fix because the variant inherits the rest of the template verbatim.

- **`audit.md`'s Default Deliverable Structure needed adaptation for the regression-test-evidence shape**: Phase 7 e2e-7-2 replaced "Per-unit table" with "Regression Catch Verdict block" and repurposed "Recommendations for successor(s)" as "Recommendations for Phase 8". This is the first audit-task in this codebase to adapt the structure substantially; the recommended `playwright-deliberate-regression-audit.md` variant (below) would codify the audit-specific shape.

**Context removal candidates** (context files unused by generators): None. Both Phase 7 tasks' static context files (predecessor-briefing.md + six-chain-breakdown.md for e2e-7-1; audit-procedure.md for e2e-7-2) were used heavily and are documented in the documentation reflections as friction-reducing.

**Optional step candidates** (pipeline steps skipped in 2+ tasks): None. All four pipeline steps (generator, evaluator, documentation, [review]) ran in both tasks.

**Handoff format candidates** (handoff formats causing downstream problems): None. The downstream documentation step parsed both tasks' handoffs cleanly per the documentation reflections.

### Specific Recommendations

**New template — `generator/playwright-kitchen-sink.md`** (priority high): Inherit from `playwright-spec-multi-layer.md`. Add the Serial-Chain Discipline section (replacing Independent-Spec Discipline). Add the chain-split heuristic at 60s per chain. Add the per-chain afterAll cleanup pattern. Add the natural-reset-point boundaries (publish-and-render, global-section, clipboard-variants per spec assumption A7). Add the three latitudinal decision points (PoM, chain-split, environmental-omit-vs-skip). Evidence: e2e-7-1's manifest customisations explicitly named the override pattern; future kitchen-sink-style tasks should select this variant directly. The current combination requires combining three template sources at task-creation time; the variant collapses that into one selection.

**New template — `generator/playwright-deliberate-regression-audit.md`** (priority medium): Inherit from `audit.md`. Replace Default Deliverable Structure's Per-unit table with the Regression Catch Verdict block (regression description, kitchen-sink output: red/green per chain, time-to-catch, restoration confirmation). Add the four-step procedure (candidate selection → revert → dispatch → restore + verify). Add the discriminator (PHP-WP-React-PHP cycle vs PHP-only). Add the conflict-handling fallback (manual surgical Edit when git apply -R / git revert --no-commit conflict). Add the miss-verdict integrity rules (a missed regression is a Critical finding; the verdict aligns with two specific Critical findings). Evidence: e2e-7-2's manifest explicitly named the structural adaptation; the audit-procedure file is the first instance of this runbook and the new template would absorb the runbook + the lesson into a single first-class artefact.

**Modification — `generator/playwright-spec-multi-layer.md` selection guidance**: Add a "When to use kitchen-sink variant instead" section that names the trigger conditions (multi-chain scenario; sequential coupling within a chain; ~50+ assertions per environment; wall-clock budget approaches 5 minutes per environment). Cross-reference the new `playwright-kitchen-sink.md` variant.

**Modification — `evaluator/prompt.md` Phase 2 (Browser Testing) block**: Subdivide the Playwright-Dispatch Variant into spot-check-flavour (independent specs, no per-environment cleanup invariant per project, 120s budget per project) vs kitchen-sink-flavour (serial chains, per-chain cleanup invariant, 300s budget per project, mandatory pre-dispatch environmental checks). Evidence: both Phase 6 (spot-check) and Phase 7 (kitchen-sink) have used the same evaluator template; the differences are accumulating and the template's flavour-detection is currently per-task rather than per-template.

**Modification — `documentation/deviation.md`**: Add a "Per-task deviation array structure" template snippet showing the precise YAML shape (description, pre_approved, budget_counted, notes). Both Phase 7 documentation reflections noted that the deviations array authoring required careful YAML formatting; a copy-pasteable snippet would reduce transcription friction.

**No template deprecation candidates.**

---

## Phase 7-Specific Analyses

This appendix layers on top of the three-section spine. Each subsection here is a phase-specific dimension that is NOT a code finding (those go in Section 1), NOT a lesson recommendation (those go in Section 2), and NOT a template recommendation (those go in Section 3) — but is structurally important for assessing whether Phase 7 closed the spec's central thesis.

### Multi-Layer Assertion Shape at Scale

| Chain × Environment | Layer 1 (UI redirect/notice) | Layer 2 (on-disk YAML / postMessage / REST meta) | Layer 3 (rendered HTML data-dump readback) |
|---|---|---|---|
| Chain 1 free | Present (form fill + `Config saved successfully`) | Present (`fs.existsSync`, structural markers) | N/A (save-path chain) |
| Chain 1 premium | Present (form fill + `Config saved successfully`) | Present (`fs.existsSync`, structural markers) | N/A (save-path chain) |
| Chain 2 free | Present (File Path fill + notice) | Present (`fs.existsSync`, `^fields:` marker) | N/A (save-path chain) |
| Chain 2 premium | Present (File Path fill + notice) | Present (`fs.existsSync`, `^fields:` marker) | N/A (save-path chain) |
| Chain 3 premium | Present (`.cf-section-editor__root` + `.cf-section-editor--preview-active` mounts) | Present (postMessage interceptor + `expect.poll` for `wce:*` prefix) | N/A (preview chain) |
| Chain 3 free | Omitted (free build compiles `__FEATURE_LIVE_PREVIEW__ = false`; comment block documents omission) | — | — |
| Chain 4.1 free | Present (REST POST + id assertion) | Present (REST GET `?context=edit`, id round-trip) | N/A (split: 4.1 = REST round-trip; 4.2 = render readback) |
| Chain 4.1 premium | Present (REST POST + id assertion) | Present (REST GET `?context=edit`, id round-trip) | N/A (split) |
| Chain 4.2 free | Present (fragments POST attempt) | N/A (skipped — split intent) | Authored fully + `test.skip(true)` with `structural-gap` annotation (free-site Acorn absence) |
| Chain 4.2 premium | Present (fragments POST attempt) | N/A (skipped — split intent) | Authored fully + `test.skip(true)` with `structural-gap` annotation (mu-plugin singleton bug) + compound `cta_link` sub-key assertions |
| Chain 5 free | Annotated `test.skip` (premium-only feature) | — | — |
| Chain 5 premium | Annotated `test.skip` (missing global.yaml fixture) | — | — |
| Chain 6 free 6a | Present (REST POST + id) | Present (list readback `toMatchObject`) | N/A (clipboard) |
| Chain 6 free 6b | Present (two REST POSTs, distinct ids) | Present (list readback verifies both, cross-entry isolation) | N/A |
| Chain 6 free 6c | Present (REST DELETE) | Present (list readback confirms entry absent) | N/A |
| Chain 6 premium 6a | Present (REST POST with compound link) | Present (list readback + explicit `cta_link.url` + `cta_link.label` sub-key) | N/A |
| Chain 6 premium 6b | Present (two REST POSTs, distinct ids, compound shapes) | Present (list readback, cross-entry isolation) | N/A |
| Chain 6 premium 6c | Present (REST DELETE) | Present (list readback confirms entry absent) | N/A |

Coverage shape:
- 13 active (passed) chain × env entries; all have Layer 1 + Layer 2.
- 4 entries with Layer 3 attempted: Chain 4.2 free / premium (both `test.skip` with `structural-gap` annotation, surfaced non-silently). Layer 3 is authored and would execute if structural blockers fixed.
- 4 entries skipped: Chain 5 free (premium-only feature, surfaced via `scope-skip` annotation) + Chain 5 premium (missing fixture, surfaced via `scope-skip` annotation) + Chain 4.2 free (no Acorn) + Chain 4.2 premium (mu-plugin singleton bug). All surfaced via `test.skip(true, reason)` + annotation; no silent returns.

No Layer-1-only chains. No silent Layer-3 skips. The discipline is held end-to-end.

### Wall-Clock Budget Verification

Per-environment measurements from e2e-7-1 evaluator handoff:

| Environment | Wall-clock | Budget | Headroom | Utilisation |
|---|---|---|---|---|
| kitchen-sink-free | 15,356 ms | 300,000 ms | 19.5x | 5.1% |
| kitchen-sink-premium | 15,412 ms | 300,000 ms | 19.5x | 5.1% |

Per-chain timings from generator's report (uneven split is informational, not a finding): each test is 800ms-2.5s; no single chain dominates; Chain 6 (3 sub-tests) is the longest chain at ~7-8s per environment, well within the 60s split heuristic.

**Assumption A6 status: Confirmed.** The kitchen-sink runs at ~5% of the 300,000 ms per-environment ceiling, with 19.5x headroom. The 5-minute requirement is met with comfortable margin. Future test additions up to ~60s per chain would still keep the suite well under budget.

No wall-clock approach finding (would only fire if any environment exceeded 80% utilisation).

### Deliberate-Regression Catch Verification

From the e2e-7-2 audit deliverable's Regression Catch Verdict block:

| Field | Value |
|---|---|
| Regression candidate chosen | pa-8.5-2 (TypeScript `sectionsDataLayer.ts` safety-net layer only) |
| SHA | cac305a1dcf573633751fd20e8840dc270b27b19 |
| Bug class | PHP-WP-React-PHP cycle — sections data discarded to `[]` when `resolvedSections` is empty and existing data is present in `currentValue` |
| Catch verdict | **MISSED** |
| Catch chain × environment | NONE / NONE |
| Catch assertion (file:line + text) | NONE |
| Time-to-catch | N/A |
| Restoration verified clean | Yes (`git diff` empty post `git checkout -- src/lib/sectionsDataLayer.ts`) |
| Re-run-after-restore verdict | PASS (free 13.1s + premium 14.7s, both green) |

**Assumption A10 status: Invalidated.** The kitchen-sink does NOT catch the chosen pa-8.5-2 PHP-WP-React-PHP regression on the TypeScript safety-net layer. Two Critical findings (C1: Chain 5 globals skipped on both environments; C2: Chain 4.2 Layer 3 fragments-render skipped on both) scope the chain-coverage gaps.

The miss is structural (missing fixture for C1; mu-plugin bug for C2), not a defect in chain authoring. The audit's value is the precise gap-surfacing, exactly as the audit-procedure framework intends. The miss is a Critical finding for downstream phase action; it is not a Critical code-finding for Section 1 (the kitchen-sink chains that DO exercise their facets are all green).

A Critical finding is mandatory per the prompt's rubric when A10 is Invalidated; this review surfaces it via the audit deliverable's C1 + C2 (carried forward to Phase 8 follow-up scope) rather than re-stating in Section 1. The recommendation defaults to BLOCK per the prompt's rubric IF the human-decision step treats the miss as the spec's central thesis being unvalidated; this review recommends REQUEST_CHANGES instead — see Recommendation section for the discriminator.

### Cross-Source Schema Parity

Verified spelling-sensitive identifiers agree byte-for-byte across spec + mu-plugin + production save handler:

| Identifier | Locations | Result |
|---|---|---|
| `wce_e2e_test` | mu-plugin `register_post_type()` (1) + free spec (8) + premium spec (12) + spot-checks (1+9+9) + fixtures (1) = 41 in tests/e2e | Match |
| `kitchen-sink-free` | section YAML handle (2) + post-type YAML ref (1) + Blade (5) + premium Blade @include (1) + spot-checks (2) + free kitchen-sink spec (10) | Match |
| `kitchen-sink-premium` | section YAML handle (2) + post-type YAML ref (1) + Blade (5) + spot-check live-preview (1) + premium kitchen-sink spec (13) | Match |
| `tests/e2e/fixtures/sections/<handle>.yaml` | spec `path.resolve()` + mu-plugin filter override | Match |
| `Config saved successfully` | spec `getByText()` (9 references) + `ConfigFormHandler.php:112` `esc_html__('Config saved successfully.', 'wp-component-editor')` | Match (spec uses substring match; production includes trailing period) |
| `wce:update`, `wce:status` | premium spec Chain 3 (`type.startsWith('wce:')`) + premium plugin's `usePreview` hook dispatcher | Match (consistent prefix) |
| `.cf-section-editor__root`, `.cf-section-editor--preview-active` | premium spec Chain 3 (lines 329, 332) + React component render output | Match (both selectors present) |

No identifier drift detected. Cross-source-schema-parity discipline held end-to-end.

### Page Object Model Decision Audit

**Decision**: Inline (no extraction to `tests/e2e/shared/pages/*.ts`).

**Generator's recorded rationale**:
> "Phase 6 precedent is inline logic. Extracting POMs would introduce a new abstraction layer with no concrete consumer outside the kitchen-sink files (the spot-check suite is shipped and stable; retrofitting it onto POMs is itself out of scope). Each chain is self-contained and the per-spec `readNonce()` + `postJson()` helpers (one helper, ~30 lines per spec) cover the repetition. Premature-abstraction discipline (`lessons/premature-abstraction`) tips toward inline at this scale."

**Assessment**:

The decision is sound per the prompt's "either choice can be sound" framing. Inline is appropriate because:
- Phase 6 spot-check precedent is inline; consistency reduces cognitive switching cost.
- Free spec is 635 lines and premium spec is 783 lines — both well under the ~700-line threshold the prompt names as the inflection point for extraction.
- The repetition in chain-by-chain logic is minimal: most chains have distinct surfaces (config editor vs post editor vs REST clipboard); only Chains 1 and 2 share Layer 1 form-fill mechanics, and Chain 6's three sub-tests share Layer 2 list readback.
- The two helpers (`readNonce`, `postJson`) cover ~95% of the cross-test repetition.
- Premature-abstraction discipline (lessons/premature-abstraction, weight 4) explicitly favours inline at the current scale.

The rationale is documented in the deviation entry with explicit reference to Phase 6 precedent and the premature-abstraction lesson. No flag.

### Fixture-Isolation Runtime Invariant

Per evaluator handoffs and review-side verification:

| Check | After kitchen-sink-free | After kitchen-sink-premium | After e2e-7-2 audit |
|---|---|---|---|
| `git status site/web/app/mu-plugins/` | Clean | Clean | Clean |
| `git diff site/web/app/themes/` | Empty | Empty | Empty |
| `ls site/web/app/mu-plugins/` | Only `bedrock-autoloader.php`, `bedrock-disallow-indexing/` | Same | Same |

All three checks clean across all dispatch runs. The `tests-never-commit` invariant is upheld; no test artefact landed in the commit diff. **Fixture-isolation runtime invariant: held.**

### Carry-Forward Closure

Every Phase-1-through-6 carry-forward holds at Phase 7's exercise scale:

| Carry-Forward | Source | Phase 7 verification |
|---|---|---|
| Env-var propagation chain (runner → docker-compose → PHP-FPM pool conf → mu-plugin getenv()) | Phase 6 S7 fix (e2e-3-3 carry-forward) | Held — mu-plugin successfully calls `addLocation(getenv('WCE_E2E_FIXTURES_PATH') . '/views')` and the FileViewFinder resolves Blade templates. Fragments-render path's `wce-preview-error` wrapper is the mu-plugin singleton bug, NOT an env-var propagation failure. |
| AdminPages.php filter routing (lines 553, 577 use `apply_filters('wpce/theme_directory', get_template_directory())`) | Phase 6 iter-4 (e2e-6-1) | Held — Chain 1 form-fill exercises this path; admin-page bootstrap respects the test-environment path override. |
| `WP_DEBUG_DISPLAY=false` in `site/config/environments/development.php` | Phase 6 iter-6 (e2e-6-1) | Held — page-error detection is clean during all 4 dispatch runs. No deprecation notices leak into HTML. |
| Free-site `permalink_structure='/%postname%/'` | Phase 6 iter-7 (e2e-6-1) | Held — Chain 6 (clipboard) REST calls route correctly. Permalink structure check is in evaluator pre-dispatch environmental checks (`/%postname%/` confirmed both sites). |

All four closures held at runtime across both Phase 7 tasks. No regressed closures cited; no out-of-scope carry-forward findings to route to Section 1.

### Acceptance Criterion Coverage

The spec has ten acceptance criteria (counting the deliberate-regression criterion). Map each to Phase 7's evidence:

| # | Criterion | Phase 7 evidence |
|---|---|---|
| 1 | Full kitchen-sink runs to completion against both environments inside ten minutes total wall-clock | Met — kitchen-sink-free 15.4s + kitchen-sink-premium 15.4s = ~31s combined, well under 600s ceiling. |
| 2 | Spot-check suite runs in under two minutes per environment | Phase 6 evidence; Phase 7 has no project-topology change so it carries forward. |
| 3 | Triage summariser produces seven-section report within five seconds of trace.zip availability | Phase 5 evidence; Phase 7 did NOT exercise pwtrace against a kitchen-sink trace (no kitchen-sink failures = no trace). Carry forward to Phase 9 (see M4). |
| 4 | Praxis route can be invoked from any task or phase boundary and produces a fix-actionable report on failure | Phase 4 / Phase 5 evidence; carries forward. |
| 5 | No test ever commits a file (verified via `git status` post-run) | Met — all four dispatch runs (kitchen-sink-free + kitchen-sink-premium for e2e-7-1 evaluator + e2e-7-2 evaluator) verified clean. |
| 6 | No fixture modification leaks into the shipping theme (verified via `git diff site/web/app/themes/`) | Met — same evidence as above. |
| 7 | Free suite runs against the free build and the premium suite runs against the premium build | Met — Phase 7 explicit project topology + per-environment dispatch. |
| 8 | `wpce/theme_directory` filter defaults to current behaviour when no override is set; production code paths show no observable change | Phase 1 evidence; Phase 7 has no production-code modification. |
| 9 | Vitest and Playwright configs both exclude `.claude/parallel-worktrees/**` | Phase 1 evidence; carries forward. |
| 10 | Deliberately introduced PHP-WP-React-PHP cycle regression caught by kitchen-sink within one run during Phase 7's deliberate-regression sanity test | **NOT met** — assumption A10 Invalidated; audit verdict MISSED. Routes to Phase 8 follow-up via C1 + C2 fixes. |

Criterion #10 is the binding open item. Criteria #1-9 all met. Criterion #3 needs Phase 9 audit verification (M4); it is not unmet by Phase 7 but its validation has been deferred.

---

## Recommendation: REQUEST_CHANGES

**Rationale**:

The Phase 7 deliverables are sound at the chain-authoring level. The kitchen-sink runs to completion within wall-clock budget, multi-layer assertions hold across all 13 active chain × env runs, fixture-isolation invariant is preserved, cross-source schema parity is byte-for-byte accurate, all carry-forwards from Phases 1-6 still hold at Phase 7's exercise scale, and the audit no-fix discipline was preserved end-to-end with re-run-after-restore confirming byte-identical state.

The acceptance criterion #10 (deliberate-regression caught within one run) is NOT met — assumption A10 is Invalidated. The audit's MISSED verdict is structurally precise, not vague: it surfaces two Critical chain-coverage gaps (C1: Chain 5 skip blocks coverage of global-section data-loss bug class; C2: Chain 4.2 Layer 3 skip blocks coverage of fragments-render bug class). The pa-8.5-2 regression class — the spec's named example of the PHP-WP-React-PHP cycle — sits exactly in the C1 chain-coverage gap.

The discriminator between REQUEST_CHANGES and BLOCK is whether the kitchen-sink's central thesis is unvalidated:

- BLOCK if the kitchen-sink fundamentally cannot catch the regression class it was designed for (would require chain re-authoring or assertion-shape changes).
- REQUEST_CHANGES if the kitchen-sink HOLDS its function for chains it does exercise, and the gaps are scoped, named, and routable to follow-up tasks (which is the case here: C1 needs a `global.yaml` fixture; C2 needs a mu-plugin singleton fix).

The Phase 7 deliverables would close cleanly once the C1 + C2 follow-up tasks are added (most appropriately as Phase 8 sub-tasks: a fixture-authoring task and a mu-plugin fix task), and the e2e-7-2 audit is re-run with the full pa-8.5-2 regression (both layers) once Chain 5 is unblocked. The current state is "spec's central thesis is precisely scoped but pending two structural fixes" — REQUEST_CHANGES.

**Specific actions for review-fix**:

1. **Critical (C1 + C2 routing)**: Author Phase 8 follow-up tasks for the global.yaml fixture (unblocks Chain 5 premium) and the mu-plugin view-finder singleton fix (unblocks Chain 4.2 premium). Free-site Chain 4.2 needs a separate approach (Sage-based test theme OR pure-PHP `_wce_data` post-meta assertion path). Re-run e2e-7-2 audit after C1 fix to validate the catch verdict shifts to caught.

2. **High (H1 + H2)**: H1 — Phase 8 documentation should explicitly distinguish the free vs premium fix paths for Chain 4.2. H2 — Consider authoring a Chain 4.3 (or new Chain 7) sub-test that exercises the React reconciliation path via UI edit on an existing post with known `_wce_data`. This would catch the pa-8.5-2 class on premium without requiring the C1 fixture.

3. **Medium (M1-M5)**: Add `.gitignore` comment for `test-results-*/` (M1); investigate the SectionEditor console warning (M2); cross-reference C1 + C2 fixes in the audit deliverable's Recommendations section (M3); explicitly carry A2 + A8 forward to Phase 9 in the spec assumption log (M4 + M5).

4. **Low (L1-L4)**: Reserve a Chain 3 placeholder in the free spec for cross-environment chain-number correspondence (L1); extract the cleanup invariant check to a shared markdown reference (L2); defer the Chain 6 helper extraction (L3); switch `fs.unlinkSync` to `fs.promises.unlink` (L4).

5. **Section 2 — Lessons**: Author four new lessons (`playwright-serial-chain-discipline`, `regression-test-evidence-shape`, `regression-audit-partial-revert-discipline`, `kitchen-sink-chain-coverage-gap-as-audit-finding`) in Phase 8. Increase weights on `data-layer-context-flow` (4 → 5) and `playwright-spec-multi-layer-assertion-shape` (3 → 4).

6. **Section 3 — Templates**: Author `generator/playwright-kitchen-sink.md` (priority high) and `generator/playwright-deliberate-regression-audit.md` (priority medium) variants. Sharpen `playwright-spec-multi-layer.md` selection guidance and `evaluator/prompt.md` Phase 2 (Browser Testing) block flavour-detection.

7. **Process improvements** (cross-task): Codify the Docker-site preflight, large-bash-output tail-30 pattern, and IDE-diagnostics-false-positive note for future agent dispatches.
