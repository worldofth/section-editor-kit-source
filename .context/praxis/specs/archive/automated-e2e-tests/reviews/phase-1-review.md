# Code Review: automated-e2e-tests — Phase 1: Infrastructure Scaffold

## Summary

Phase 1 lays down the foundation that every later phase consumes: Playwright/Vitest infrastructure scaffold (e2e-1-1) and the `wpce/theme_directory` public filter on the free plugin entry (e2e-1-2). The phase ships across two commits (`1e17562c` and `e8911d37`) over baseline commit `37cf861d`. The diff touches 11 source/config files (plus pipeline artefacts) — three new devDependencies and a regenerated lockfile, a six-subdirectory `tests/e2e/` scaffold with `.gitkeep` placeholders, an extension to the Vitest `test.exclude` array, a new top-level `playwright.config.ts` declaring four primary projects, two `.gitignore` entries, and a deliberately literal two-line edit to `wp-component-editor.php` wrapping `get_template_directory()` with `apply_filters('wpce/theme_directory', get_template_directory())` at the two constructor instantiations.

Both implementation tasks passed on first or second iteration, both prescribed lessons were genuinely applied with verbatim code evidence, and both PHP suites (free 377 / premium 166) run unconditionally via `make test`. The pre-existing `@testing-library/dom` peer-dep failure that was already present at baseline `37cf861d` remains unchanged — the e2e-1-1 evaluator stash-tested the baseline and confirmed the failures are environmental and unrelated to the scaffold.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/wp-component-editor/wp-component-editor.php` | +2/-2 | PASS |
| `vite.config.ts` | +1/-1 | PASS |
| `playwright.config.ts` | +40/-0 (new) | PASS |
| `package.json` | +3/-0 | PASS |
| `package-lock.json` | +2683/-... (regen) | PASS |
| `.gitignore` | +2/-0 | PASS |
| `tests/e2e/{auth,fixtures,free,mu-plugin,premium,shared}/.gitkeep` | +0/-0 (new placeholders) | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | FAIL (baseline) | Pre-existing `@testing-library/dom` peer-dep gap; ~199 errors across `src/**/*.test.tsx`. Same error set as commit `37cf861d` baseline. Unrelated to Phase 1 diff. |
| Lint | PASS | `eslint .` clean. |
| Tests (Vitest) | FAIL (baseline) | 99 test files fail with `Cannot find module '@testing-library/dom'` at import. 11 test files / 330 tests pass. Identical to baseline. |
| Build | FAIL (baseline) | `tsc -b` step fails with the same TS2305/TS7006 errors as type-check; vite build never runs. Identical to baseline. |
| PHP test (`make test`) | PASS | Free: 377 tests, 1278 assertions OK. Premium: 166 tests, 612 assertions OK. Both suites run unconditionally. Total: 543 tests, 1890 assertions. |

The four TS-side failures are all baseline-attributable and have been re-verified. They do not block Phase 1 acceptance. They are an outstanding project-level cleanup item independent of this spec.

## What's Good

- Both lessons (`parallel-mode-debt-vitest-globs`, `cross-source-schema-parity`) shaped concrete, verifiable code edits. The two-touchpoint directive in e2e-1-1 produced symmetric `'.claude/parallel-worktrees/**'` entries in `vite.config.ts:124` and `playwright.config.ts:6` exactly as the lesson prescribes.
- e2e-1-2's two-line change is deliberately minimal — no constructor signature change, no helper extraction, no namespace creep. Generator resisted "creative reinterpretation".
- The default-preserves-behaviour invariant (A3) holds: `apply_filters('wpce/theme_directory', get_template_directory())` returns the literal `get_template_directory()` when no callback is registered, so production filesystem behaviour is unchanged.
- The filter site count is exactly 2 (lines 24 and 30 of `wp-component-editor.php`), matching the planned scope. Zero scope creep.
- The pre-approved `@playwright/test` vs bare `playwright` divergence is documented in three places: e2e-1-1's task-creation-result (intent), generator-result-2 Deviations section (execution), and progress session-001 prose ("driven by architectural requirements for project isolation and configuration chains, which are Test framework features").
- The `--legacy-peer-deps` requirement (driven by `@wordpress/e2e-test-utils-playwright@1.45.0`'s stale `@types/node@^20` peer) was correctly identified, applied, and explained in the handoff. Generator did not silently bypass.
- e2e-1-1's evaluator handled the baseline failure correctly: stash-tested commit `37cf861d`, confirmed identical errors, classified the failure as `baseline: true`, and produced an accurate "Pre-existing Baseline Failures Acknowledgement" section in iteration-2.
- Browser binary cache (`~/.cache/ms-playwright/`) is populated with `chromium-1217` (and ancillary binaries from prior `agent-browser` work), confirming the side-effect step ran cleanly and validating spec assumption A1 (shared Chromium cache across `agent-browser` and Playwright Test).
- `playwright.config.ts` correctly stops at the four primary projects without prematurely encoding setup-* projects, `storageState`, or `dependencies` chains — those belong to Phase 2 and were correctly excluded as "out of scope" per the task design.
- Phase 1 surfaced zero deviations from the project's expected-deviation budget (4 per 10 tasks). Zero retries required after iteration-2's baseline acknowledgement landed.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1: Assumption Validation Log entries A1, A3, A4, and A5 remain "Pending" despite Phase 1 evidence supporting validation of A1 and A3.**

The spec's "How We'll Learn" section says "Phase 1 reality-tests dependency installation, Vitest+Playwright exclude discipline, and the `wpce/theme_directory` filter's default-preserves-behaviour invariant." The Assumption Validation Log at `spec.md:62-72` lists ten assumptions; A1 (shared Chromium cache via `~/.cache/ms-playwright/`) and A3 (filter-default-preserves-behaviour) have direct Phase 1 evidence:

- A1: `~/.cache/ms-playwright/` contains `chromium-1208`, `chromium-1217`, plus webkit/ffmpeg binaries. `npx playwright --version` prints `Version 1.59.1`. The shared cache demonstrably holds binaries from both Playwright and prior `agent-browser` work — the assumption holds.
- A3: `make test` runs 543 tests (377 free + 166 premium) green with the filter wrapping `get_template_directory()`. The filter default returns the original value verbatim when no callback is registered. The assumption holds.

A4 (test-only mu-plugin gates inert without env var) and A5 (storageState validity) genuinely cannot be validated until Phases 3 and 2 respectively land. But A1 and A3 have evidence and the log row should be updated to "Confirmed" with the validation method (Phase 1 e2e-1-1 install / Phase 1 e2e-1-2 default invariant) and outcome. Leaving them "Pending" leaves future readers unsure whether Phase 1 validated them or punted.

This is a small documentation edit to `spec.md`, not a code change. The fix is the spec's own discipline — the spec's "Update Frequency" rule says "Update when deviations occur that relate to assumptions" and "Review during contemplative pauses (every N tasks)"; phase-end review is the natural pause point.

**M2: e2e-1-1's documentation step did not record the `@playwright/test` divergence using the deviation variant.**

The task-creation-result for e2e-1-1 explicitly addresses this: "the generator's pre-approved `@playwright/test` divergence does NOT trigger the deviation variant — it goes into the standard session's prose, not into `documentation/deviation.md`". Session-001 does record the divergence in its "Decisions Made" prose section. However, the task index's `deviations: []` field for e2e-1-1 is empty. The spec's deviation-tracking section at `tasks/index.yaml:34-37` says `expected_per_10_tasks: 4, current_count: 0, tasks_with_deviations: []`.

A planner-flagged divergence that was pre-approved at planning time and acknowledged in the generator-result handoff may not warrant a deviation entry — but for this kind of cross-phase signal (where Phase 5/6/7 readers might want to grep for "deviations" to understand which tasks took non-spec paths), a brief entry like `deviations: ["@playwright/test instead of bare playwright (pre-approved at planning time)"]` would help the audit trail. Leaving the array empty is defensible if the project's convention is "pre-approved divergences are not deviations", but the convention is not documented anywhere I could locate.

This is a process-trail clarity issue, not a code defect. The fix is either (a) adding a one-line entry to e2e-1-1's `deviations` field, or (b) documenting in `tasks/index.yaml`'s rules that pre-approved divergences do not count toward deviation budgets.

### Low (L)

**L1: `playwright.config.ts:7-9` `use: { ...devices['Desktop Chrome'] }` is at top level rather than per-project.**

The `use` block at top level applies to all four projects equally. This is fine for Phase 1's scope (free + premium share the same Desktop Chrome device) but Phase 2 will introduce per-project `storageState` paths under `use:`. When that happens, the per-project `use:` blocks already exist (lines 14-16, 21-23, 28-30, 35-37) — the additional `storageState` field will compose with the top-level `use:` cleanly. No change needed in Phase 1; this is a pre-emptive note for Phase 2's reviewer.

**L2: `playwright.config.ts:3` Phase-2 forward-reference comment is a useful breadcrumb but is not pinned to a specific task ID format.**

The comment reads `// Phase 2 (e2e-2-1) will add the setup-free and setup-premium projects plus storageState wiring.` — this is helpful. Future-phase comments referencing task IDs are a reasonable pattern but should be cleaned up when Phase 2 lands (the comment becomes archaeology). Not a defect; just a maintenance reminder.

**L3: `package.json` does not pin a Playwright version range to match `agent-browser`'s `playwright-core@1.57.0`.**

`@playwright/test` is pinned at `^1.59.1` while `agent-browser`'s underlying `playwright-core` is on `1.57.0`. Spec assumption A1 says the binaries are shareable via `~/.cache/ms-playwright/`; the cache directory listing shows both `chromium-1208` (from older Playwright) and `chromium-1217` (from current Playwright 1.59.1) present, so the cache shape itself is not a single binary but versioned. This is fine — Playwright's cache is keyed by major-version-aligned binary directories, so two Playwrights of slightly different minor versions coexist cleanly. No change needed; just confirming the assumption holds in practice.

### Process Observations

#### Common Friction Points

- **Pre-existing baseline failures triggered an iteration cycle in e2e-1-1.** Iteration 1's evaluator surfaced the type-check / test / build failures as a verdict-blocking issue; iteration 2's generator added the "Pre-existing Baseline Failures Acknowledgement" section explicitly, which the evaluator accepted on iteration 2. The evaluator's process reflection (`process-reflection-evaluator.md` for e2e-1-1) explicitly recommends adding a "baseline-check" instruction to the evaluator prompt: "when all mechanical checks fail with errors confined to pre-existing files (none in the generator's diff), run a stash-based baseline comparison and document the result." This would have collapsed the two-iteration cycle into one. (Friction surfaced in: e2e-1-1 evaluator iter-1 stash-test workaround, e2e-1-1 generator iter-2 acknowledgement section.)

- **`npm install --save-dev @wordpress/e2e-test-utils-playwright` ERESOLVE on first attempt.** The generator's process reflection (`process-reflection-generator.md` for e2e-1-1) flags this: the package's `@types/node@^20` peer fights the project's `^24`, requiring `--legacy-peer-deps`. The generator resolved it on the second call but suggests the prompt itself should pre-warn: "the prompt should note that --legacy-peer-deps will be required due to the @types/node version mismatch, saving one failed npm install attempt."

- **Bash truncation of long type-check / build error output.** The evaluator process reflection notes that the type-check and build commands produce ~12,000 characters of output and the Bash tool truncates the middle. This forced cross-referencing between iterations to confirm the truncated middle matched. Suggestion: pipe to a temp file or note that truncated middle sections may be inferred from prior iteration when the set is unchanged.

#### Effective Patterns

- **Verbatim-quote discipline in handoffs.** Both generator handoffs quote the exact lines they wrote (e2e-1-1: the `vite.config.ts` exclude line and `playwright.config.ts` testIgnore line; e2e-1-2: lines 24 and 30 of `wp-component-editor.php`). This made the evaluator's structural greps frictionless and made the documentation step's lesson-application narrative easy to write without re-reading source files.

- **Parallel-batch context reads.** e2e-1-2's generator reflection notes "all eight context file reads were issued in two parallel batches (four in the first, four in the second) — both batches resolved cleanly". This is the optimal pattern for context loading — pin all readable files explicitly in the prompt and batch the reads.

- **Two-touchpoint directive paid off.** The lesson `parallel-mode-debt-vitest-globs` was encoded as a structural directive ("add exclude to BOTH vite + playwright configs; quote both lines verbatim in handoff so the evaluator's grep can confirm") rather than a citation footnote. The result: zero ambiguity, zero retry, both touchpoints landed.

- **Static evaluator-target greps.** Both evaluator prompts ran two `rg -F` greps with literal strings — `vite.config.ts` for `'.claude/parallel-worktrees/**'`, `playwright.config.ts` for the same, `wp-component-editor.php` for `apply_filters('wpce/theme_directory'`, and the spec tree for the underscore form vs hyphen form. All four greps returned the expected results in one Bash call each. This is the right shape for cross-source-parity verification — explicit, mechanical, fast.

#### Prompt Improvement Recommendations

**PR1: Add a `Baseline-Failure Triage` block to `templates/evaluator/prompt.md` (and `php-evaluator.md`).** Specify that when all mechanical checks fail with errors confined entirely to files outside the generator's diff, the evaluator should: (a) run `git stash`, (b) re-run the failing command, (c) compare error sets, (d) `git stash pop`, and (e) classify the failures as `baseline: true` in the evaluator-result handoff. Cite the e2e-1-1 evaluator process reflection: "Pre-existing failure attribution required stash-test workaround". This pattern is general — every infrastructure scaffold task that touches package.json or config files but not src/** will hit the same trap.

**PR2: Add a `peer-dependency-conflict pre-flag` block to the generator prompt template when the install set includes `@wordpress/e2e-test-utils-playwright` (or any package known to require `--legacy-peer-deps` on this codebase).** The information lives in the lockfile metadata after first install — the prompt could simply say "if `npm install` exits with `ERESOLVE`, retry with `--legacy-peer-deps` and document the upstream peer conflict in the Deviations section." Cite the e2e-1-1 generator process reflection.

**PR3: Add a `truncation-handling` note for evaluator prompts running long commands.** Suggest piping to a temp file in `.claude/scratch/` or noting that truncated middle sections may be inferred from prior iteration when the error set is unchanged. Cite the e2e-1-1 evaluator process reflection.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**`parallel-mode-debt-vitest-globs`** (prescribed for `e2e-1-1`):
- **Prescribed**: `tasks/index.yaml` `e2e-1-1.lessons: [parallel-mode-debt-vitest-globs]`.
- **Self-reported**: Generator-result-2 names both touchpoints (vite.config.ts + playwright.config.ts), quotes both lines verbatim, and explains the two-touchpoint requirement. Session-001's "Lessons Applied" section restates the same with explicit reasoning about discovery-multiplication symptom invisibility.
- **Code evidence**: `vite.config.ts:124` reads `exclude: ['**/node_modules/**', '**/dist/**', '.claude/context/**', '.claude/parallel-worktrees/**']`. `playwright.config.ts:6` reads `testIgnore: ['**/node_modules/**', '**/dist/**', '.claude/parallel-worktrees/**']`. Both are confirmed by direct Read and `rg -F`. **PASS** — lesson applied genuinely with verbatim code evidence.

**`cross-source-schema-parity`** (prescribed for `e2e-1-2`):
- **Prescribed**: `tasks/index.yaml` `e2e-1-2.lessons: [premium-suite-default-test, cross-source-schema-parity]`.
- **Self-reported**: Generator-result-1 explicitly names `wp-component-editor.php` as the canonical source, runs a parity grep against the spec tree, confirms underscore-form throughout, and quotes the literal `apply_filters('wpce/theme_directory', get_template_directory())` written. Session-002 restates the canonical-source pin in its "Lessons Applied" section.
- **Code evidence**: `rg -F 'wpce/theme_directory' site/web/app/plugins/wp-component-editor/wp-component-editor.php` returns exactly two matches (lines 24 and 30) with underscore form. `rg -F 'wpce/theme-directory' .context/praxis/specs/automated-e2e-tests/ site/web/app/plugins/wp-component-editor/` returns zero matches in source files (the only matches are inside the e2e-1-review prompt scaffolding and inside `evaluator-result-1.md`/`generator/prompt.md` where the hyphen is mentioned only as a counter-example to verify against). **PASS** — lesson applied genuinely; canonical name is consistently underscored everywhere it counts.

**`premium-suite-default-test`** (prescribed for `e2e-1-2`):
- **Prescribed**: `tasks/index.yaml` `e2e-1-2.lessons: [premium-suite-default-test, cross-source-schema-parity]`.
- **Self-reported**: Generator-result-1 explicitly states "no `WP_TESTS_LOAD_WPCE_PRO=1` flag needed" and "Adding such a flag would be misleading to future readers; it was not added". Session-002 restates the invariant and notes the Makefile internally passes the env var when invoking the premium bootstrap (an internal Makefile detail, not something added by the generator).
- **Code evidence**: `rg -F 'WP_TESTS_LOAD_WPCE_PRO' Makefile` returns one match at line 101 — `WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../wp-component-editor-pro/tests'`. This is internal to the `make test` target itself (the existing pa-9.5-review M1 fix), not a new gate added by Phase 1. The Phase 1 diff did not modify the Makefile at all. `make test` verification confirms both free (377 tests) and premium (166 tests) suites run unconditionally. **PASS** — lesson applied genuinely; no env-var gate was re-introduced.

### Suggested Actions

No new lessons are recommended from this phase. The three prescribed lessons all held cleanly and the patterns they describe are already well-captured.

One minor observation worth feeding back into existing lesson detail files (no immediate action required):

- The `parallel-mode-debt-vitest-globs` lesson detail file mentions "Equivalent change for any other test runners that walk the project tree (Jest, Playwright, etc.) — none currently used here." This phase is the first concrete instance of the Playwright touchpoint actually existing. When Phase 8 captures lessons, consider lightly updating `parallel-mode-debt-vitest-globs.md` to note that the Playwright touchpoint is now real (with a code reference to `playwright.config.ts:6`) rather than hypothetical. Not a finding — just a forward-looking note for the Phase 8 documentation step.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**e2e-1-1 (Playwright Infrastructure Scaffold):**
- **Prompt effectiveness**: HIGH. The generator produced exactly what the task-creation reasoning intended on iteration 2. The only iteration cycle was driven by the baseline-failure acknowledgement requirement, not by prompt ambiguity. The verbatim-quote directive ("quote both lines verbatim in the handoff so the evaluator's grep can confirm") produced clean, immediately-verifiable handoffs.
- **Prompt issues**: One minor — the prompt did not pre-flag the `--legacy-peer-deps` requirement for `@wordpress/e2e-test-utils-playwright` (see PR2 in Process Observations). The generator handled it correctly on the retry, but a one-iteration save would be cheap.
- **Template catalogue usage**: `templates/generator/general.md` was the right base — the task is config + scaffolding, not a React component or refactor or audit. The customisations (planner-divergence inline, run-sheet, two-touchpoint directive) are all task-specific and don't suggest a new template variant. `templates/evaluator/prompt.md` was the right evaluator base; the Phase 1-Specific Verification block is a task-specific extension that doesn't suggest a template-level change.
- **Validations accuracy**: `[type-check, lint, test, build]` is correct for a scaffold that adds a new top-level `.ts` file and modifies the lockfile. `php-test` correctly excluded. `browser` correctly excluded.

**e2e-1-2 (`wpce/theme_directory` filter):**
- **Prompt effectiveness**: HIGH. The generator produced exactly the literal two-line edit on first iteration, no retry. The verbatim before/after quoting (lines 24 and 30) was the right insurance for a deliberately-literal task.
- **Prompt issues**: None observed. The prompt resisted the "creative reinterpretation" failure mode by being explicit about what NOT to do (no constructor signature change, no helper extraction, no namespace creep).
- **Template catalogue usage**: `templates/generator/general.md` for the generator was correct (PHP single-file edit, not a refactor). `templates/evaluator/php-evaluator.md` was the right evaluator base (PHP-only validations: `[php-test]`); the Phase 3 Structural Verification block is task-specific and doesn't suggest a template-level change.
- **Validations accuracy**: `[php-test]` is correct — no TypeScript, JavaScript, or build artefact changes. The `make test` invocation correctly exercises both `\WCE\ConfigLoader` and `\WCE\ConfigFileManager` indirectly via existing AdminPagesTest cases.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-1-1 | templates/base/standard-pipeline.yaml | 5 | Generator: planner-divergence inline + run-sheet + side-effect step + two-touchpoint lesson directive. Evaluator: stripped Browser Testing phase, added Phase 1-Specific Verification block, added Phase-2 scope-boundary check. |
| e2e-1-2 | templates/base/standard-pipeline.yaml | 5 | Generator: default-preserves-behaviour invariant + cross-source-schema-parity directive. Evaluator: php-evaluator base (not standard) + Phase 3 Structural Verification with two `rg -F` greps + qualitative review tuned to PHP filter convention. |

### Pattern Observations

**Customisation candidate: Pre-existing-baseline-failure detection in evaluator templates.** Both `templates/evaluator/prompt.md` and `templates/evaluator/php-evaluator.md` would benefit from a standard "Baseline-Failure Triage" block describing the stash-test pattern. Evidence: e2e-1-1 evaluator iteration 1 had to invent the workaround on the fly; iteration 2 had to dedicate a generator-handoff section to the acknowledgement. This is a recurring pattern — any infrastructure scaffold task that touches package.json or config files but not src/** will hit it. (Cross-references the existing `out-of-scope-validation` lesson which says "Out-of-scope blockers FAIL the test" — the baseline-failure case is a dual: in-scope checks failing for out-of-scope reasons. The triage discipline distinguishes them.)

**Optional step candidate: None.** Both tasks ran the full pipeline (generator → evaluator → documentation) without skipping any step.

**Context removal candidate: None.** Both tasks named eight readable context files explicitly in their generator prompts, and both generators cited each context file in their handoffs. No dead context.

**Handoff format candidate: None.** The standard handoff format served both tasks cleanly.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` and `.context/praxis/templates/evaluator/php-evaluator.md`
- **Change**: Add a "Baseline-Failure Triage" block: when all mechanical checks fail with errors confined entirely to files outside the generator's diff, the evaluator should run `git stash`, re-run the failing command, compare error sets, `git stash pop`, and classify the failures as `baseline: true` in the evaluator-result handoff. Document the `baseline: true` schema field as a sibling of the existing `errors[].output` field.
- **Evidence**: e2e-1-1's evaluator-result-1 had to reinvent this pattern, costing one generator iteration. e2e-1-1's evaluator process reflection explicitly recommends adding it to the prompt.
- **Rationale**: This pattern recurs across infrastructure scaffold tasks (anything that touches package.json or config files but not src/**). Codifying it in the evaluator prompt template prevents the iteration cycle and makes the handoff schema standard.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/generator/general.md`
- **Change**: Add an optional "Known peer-dependency conflicts" section that task authors can fill in for installs known to require `--legacy-peer-deps`. The section is removed when not needed.
- **Evidence**: e2e-1-1's generator process reflection: "First `npm install` exited with ERESOLVE... Required a second call with --legacy-peer-deps to succeed." The information was reachable but the prompt did not surface it.
- **Rationale**: A one-iteration save per affected install task. Low priority because the failure mode is recoverable (the generator did the right thing on retry) and the cost is small (one Bash call).

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` (or the spec template that defines deviation-tracking semantics)
- **Change**: Document whether pre-approved planner divergences count toward the deviation budget. Two reasonable conventions: (a) "pre-approved divergences are deviations" — record them in the per-task `deviations` field with a note like `pre-approved`; or (b) "pre-approved divergences are not deviations" — document this exclusion in the rules section so future readers don't expect them in the array.
- **Evidence**: e2e-1-1's `@playwright/test` divergence was pre-approved at planning time, recorded in the generator handoff's Deviations section, and referenced in the progress session — but `tasks/index.yaml`'s `e2e-1-1.deviations` array is empty.
- **Rationale**: Audit-trail clarity. Either convention is defensible; the issue is that the convention is currently undocumented.

---

## Phase 1-Specific Analyses

### A1. Default-preserves-behaviour invariant (acceptance criterion A3)

**PASS.** Direct read of `wp-component-editor.php`:

```
24: $configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));
30: $configFileManager = new \WCE\ConfigFileManager(apply_filters('wpce/theme_directory', get_template_directory()));
```

Both call sites use the literal `get_template_directory()` as the second argument. WordPress's `apply_filters()` returns the second argument verbatim when no callback is registered for the filter name. Production runtime behaviour is preserved exactly. The 543-test PHP suite (377 free + 166 premium) runs green, confirming no constructor-level breakage.

### A2. Filter-name canonical-source pin (cross-source-schema-parity)

**PASS.**

- `rg -F 'wpce/theme_directory' site/web/app/plugins/wp-component-editor/wp-component-editor.php` → 2 matches (lines 24, 30). Underscore-form throughout.
- `rg -F 'wpce/theme-directory' .context/praxis/specs/automated-e2e-tests/ site/web/app/plugins/wp-component-editor/` → 0 matches in source files. Hyphen-form appears only inside the e2e-1-review prompt scaffolding (where it is documented as the counter-example to grep against), inside e2e-1-2's evaluator/generator prompts (also as counter-examples), and inside e2e-1-2's evaluator-result-1 (confirming the parity check). Zero hyphen-form in actual source.

The canonical underscore-form is locked across `wp-component-editor.php`, `spec.md`, `project-plan.md`, and the prompt scaffolding. Phase 3's mu-plugin will inherit the same name.

### A3. Vitest+Playwright exclude verification (parallel-mode-debt-vitest-globs)

**PASS.**

`vite.config.ts:124` (verbatim):
```
    exclude: ['**/node_modules/**', '**/dist/**', '.claude/context/**', '.claude/parallel-worktrees/**'],
```

`playwright.config.ts:6` (verbatim):
```
  testIgnore: ['**/node_modules/**', '**/dist/**', '.claude/parallel-worktrees/**'],
```

Both touchpoints landed. The lesson `parallel-mode-debt-vitest-globs` warns that the symptom is invisible without worktrees on disk; this verification is structural (reads the config files directly) so it catches the trap regardless of whether the symptom would manifest at runtime.

### A4. Build-artefact / browser-binary verification

**PASS.**

`npx playwright --version` → `Version 1.59.1`.

`~/.cache/ms-playwright/` contents:
- `chromium-1208`
- `chromium-1217` (the version e2e-1-1's generator-result names)
- `chromium_headless_shell-1208`
- `chromium_headless_shell-1217`
- `ffmpeg-1011`
- `webkit_ubuntu20.04_x64_special-2092`

The shared cache contains the Chromium binary the generator-result-2 handoff claimed it installed (chromium-1217). The presence of older chromium-1208 and webkit/ffmpeg binaries from prior `agent-browser` work confirms spec assumption A1: the cache is shared cleanly across `agent-browser` and `@playwright/test` without collision. The install side-effect step ran cleanly.

### A5. Planner-divergence audit

**PASS.**

- `package.json:46` declares `"@playwright/test": "^1.59.1"`. No bare `"playwright":` key in `package.json` (`rg "\"playwright\":"` returned no matches).
- e2e-1-1's generator-result-2 names the divergence in its Deviations section: "Pre-approved deviation: `@playwright/test` instead of `playwright` — The spec lists `playwright` in its DevDependencies requirement, but the plan deliberately substitutes `@playwright/test`..."
- e2e-1-1's session-001 records the divergence in its "Decisions Made" prose: "The decision to use `@playwright/test` over bare `playwright` was driven by architectural requirements for project isolation and configuration chains, which are Test framework features."

The divergence is recorded in three sources: task-creation-result intent, generator-result execution, and progress session prose. The `tasks/index.yaml` `e2e-1-1.deviations` field is empty — see M2 in Code Findings for the audit-trail observation.

### A6. Premium-suite-default-test invariant

**PASS.**

- `rg -F 'WP_TESTS_LOAD_WPCE_PRO' Makefile` → one match at line 101 (the existing pa-9.5-review M1 internal `make test` plumbing). The Phase 1 diff did not modify Makefile at all.
- `rg -F 'WP_TESTS_LOAD_WPCE_PRO' site/` → no matches.
- `rg -F 'WP_TESTS_LOAD_WPCE_PRO' .context/praxis/specs/automated-e2e-tests/` → matches in prompts/handoffs (the e2e-1-2 prompt explicitly tells the generator NOT to add the env var; the handoffs confirm none was added).
- `make test` runs both suites unconditionally: free 377 tests / 1278 assertions OK, premium 166 tests / 612 assertions OK. Total 543 / 1890.

No env-var gate was re-introduced. The lesson held.

### A7. Filter site count invariant

**PASS.**

`grep -c "wpce/theme_directory" site/web/app/plugins/wp-component-editor/wp-component-editor.php` → 2 (lines 24 and 30 only). No additional filter sites elsewhere in `site/web/app/plugins/wp-component-editor/`. No scope creep. Phase 3's mu-plugin will register `add_filter('wpce/theme_directory', ...)` later — but that is a different file (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`, not authored yet) and does not count against this invariant.

---

## Recommendation: APPROVE

All seven Phase 1-Specific Analyses pass. Zero Critical findings. Zero High findings. Two Medium findings, both documentation/process-trail items (Assumption Validation Log update; deviation-tracking convention) that can be addressed in passing during the next contemplative pause. Three Low findings, all forward-looking notes rather than defects.

The phase delivered exactly what was intended:
- Three Playwright devDependencies installed and pinned in the lockfile.
- Six-subdirectory `tests/e2e/` tree with `.gitkeep` placeholders.
- Vitest exclude extended to include `.claude/parallel-worktrees/**`.
- Top-level `playwright.config.ts` declaring four primary projects with matching `testIgnore`.
- Two `.gitignore` entries (`playwright/.auth/`, `tests/e2e/test-results/`).
- The `wpce/theme_directory` filter on the free plugin entry, with the literal `get_template_directory()` default preserving production behaviour.
- 543 PHP tests green across both suites.

Both prescribed lessons (`parallel-mode-debt-vitest-globs` for e2e-1-1; `premium-suite-default-test` and `cross-source-schema-parity` for e2e-1-2) shaped concrete, verifiable code edits with no contradictions between self-report and code evidence.

The pre-existing `@testing-library/dom` baseline failure remains unchanged from commit `37cf861d` and is unrelated to this spec; it is an outstanding project-level cleanup item that should be tracked separately. Recommending APPROVE with the M1/M2 medium findings recorded for the next opportunity to address them.
