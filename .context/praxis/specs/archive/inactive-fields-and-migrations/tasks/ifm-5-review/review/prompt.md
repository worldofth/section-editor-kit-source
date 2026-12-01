# Review — ifm-5-review: Phase 5 review

You are conducting a single-phase code review for Phase 5 of the inactive-fields-and-migrations spec. This adapts `templates/review/phase-review.md`. The three-section spine is non-negotiable; Phase 5-specific concerns are layered as appendices after Section 3.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by phase-specific appendices, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. Section 2 and Section 3 must NOT be subordinated to Section 1 or collapsed into a flat numbered list of "things the report must include". Empty sections still keep their headings — "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear.

Phase 5-specific concerns are layered as **appendices** under `## Phase 5-Specific Analyses` after Section 3, before the final Recommendation. The three appendices are documented at the end of this prompt.

## Your Task

Review all changes made during Phase 5 of the inactive-fields-and-migrations spec. Analyse every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorised by severity.

Phase 5's entire risk profile is **TS↔PHP byte-identical parity drift**. The two tasks in this phase (ifm-5-1 + ifm-5-2) seed and complete the cross-source-schema-parity discipline. The review's load-bearing job is to confirm parity holds end-to-end and to surface any drift vectors before downstream phases multiply them.

## Context

You are reviewing phase `5` of spec `inactive-fields-and-migrations`. The spec directory is at `.context/praxis/specs/inactive-fields-and-migrations`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`. Phase 5 contains three tasks: `ifm-5-1` (Shared parity-cases.json fixture + TS runner fixture-driven assertions), `ifm-5-2` (WCEPro\\Migrations\\Runner PHP class + PHPUnit fixture-driven parity tests), and `ifm-5-review` (this review). Note their IDs, statuses, complexity, deviations, and `lessons` fields. Both implementation tasks prescribe `cross-source-schema-parity` (weight 5) as their canonical lesson; this lesson is THE structural backbone of the phase and the review's primary alignment check.

2. **Progress sessions**: Read `.context/praxis/specs/inactive-fields-and-migrations/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches Phase 5 tasks. Read every matching session `.md` file in full — decisions, deviations, retries, reflections, lessons applied.

3. **Task-creation handoffs**: Read `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-5-1/handoffs/task-creation-result.md` and `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-5-2/handoffs/task-creation-result.md` to understand the task author's intentions (template selection, expected deviations, why the static-context files were structured as they were, the three-layered-defence discipline application). Compare against actual execution.

4. **Previous review check**: Glob `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-5-review.md` and `phase-5-re-review.md`. If a previous report exists, this is a **re-review** — read the previous report and filter `progress/index.yaml` for sessions with `type: review-fix` related to Phase 5.

5. **Git history**: Run `git log --oneline` to identify Phase 5's start and end commits. Phase 4's closing commit is `95a23257 [ifm-4-review]: chore - Close Phase 4 review (4 findings fixed)` — Phase 5 starts after that.

6. **Git diff**: Run `git diff <phase-5-start-commit>..HEAD` to see all changes. For re-reviews, scope to remediation commits.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail files for any lessons the review identifies as relevant — in particular `cross-source-schema-parity.md` (weight 5 — Phase 5's canonical use case; read in full), `premium-suite-default-test.md` (weight applied — RunnerTest must run unconditionally under `make test`), `host-vs-container-path-discipline.md` (fixture-file path resolution from Docker container), `wp-cross-plugin-hook-contract.md` (free→premium dependency direction; A4 assumption validation), `test-failures-never-out-of-scope.md` (weight 5), `handoff-runtime-read.md` (weight 5), `out-of-scope-validation.md` (weight 5), `agent-git-discipline.md`.

8. **Spec context**: Read `.context/praxis/specs/inactive-fields-and-migrations/spec.md`. Particular focus:
   - **FR-5 / FR-9** (TS + PHP migration runners) — the two runner contracts that Phase 5 validates parity between.
   - **AC-7** ("PHP/TS parity: the PHP migration runner produces byte-identical output to the TS runner across every fixture in `parity-cases.json`") — the primary acceptance criterion this phase closes.
   - The "TS↔PHP parity surface" Architecture Overview subsection — the three-contracts framing (rule shape, path resolution, transform effect).
   - **Assumption Validation Log row A4** ("Premium plugin can read free-plugin classes directly without a hook contract") — Phase 5 validates this via ifm-5-2's `use WCE\Migrations\Path` import; the validation log row must be updated to Confirmed.

9. **Plan context**: Read `.context/praxis/specs/inactive-fields-and-migrations/project-plan.md` Phase 5 section. The plan's prose specifies the two tasks' deliverables and the fixture-file location. Verify the task-creation-result handoffs and actual execution match the plan's intent.

10. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions

Analyse all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorisation, input sanitisation, secrets exposure. Limited scope for Phase 5 — pure-PHP transform class + JSON fixture; no auth, no user input, no DB writes. Verify: the PHP runner does NOT execute any code paths reachable from REST endpoints or admin pages (those are Phase 6 territory); the fixture file contains no credentials or secret-shaped strings (`rg -i 'secret|password|token' tests/fixtures/migrations/parity-cases.json` should return zero hits).

- **Type safety**: TypeScript: the fixture's typed casts at the JSON boundary (`as SectionConfigField[]`, `as MigrationRule[]`) are sound — the fixture's shape is the contract; runtime validators are out-of-scope. PHP: `declare(strict_types=1)` is present in both new PHP files; method signatures use typed arrays in docblocks; class constants are typed; strict comparison (`in_array(..., true)`, `=== true`) is used wherever a coercion-prone predicate fires.

- **Logic correctness**: The PHP runner's algorithm must structurally mirror ifm-3-1's TS runner. Particular focus:
  - Source lookup order: `lostValues` first, then `values`.
  - `resolveFieldConfig` returns `$match` (NOT null) when the path has remaining segments and the current match is non-traversable — the post-iter-2 contract from ifm-3-1; case 7d depends on it.
  - `tabs` and `tab` traversal on destination only; all other types stop at the matched config.
  - Immutability: the runner does NOT mutate its inputs.
  - The three sentinel `reason` strings are exactly `'target-missing'`, `'target-is-array'`, `'source-missing'` — no underscored variants.
  - The `'source-missing'` sentinel is in the closed enum but not emitted by `migrateAfterReconcile` — it appears in the source as a class constant or docblock for grep-discoverability.

- **Pattern consistency**: The PHP runner class matches the existing premium-class shape (`SectionWalker`, `GlobalSectionsRepository`). The PHPUnit class extends `WP_UnitTestCase` per premium convention. Imports are direct (no barrel files; project convention from CLAUDE.md). The free-plugin path utility import is `use WCE\Migrations\Path;` (single statement; the only cross-plugin dependency in the runner).

- **Test coverage**: Phase 5's test layer is the fixture-driven parity assertions. Verify:
  - The fixture has 15 cases in the specified order: 1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b.
  - The TS test's new `describe` block reads the fixture and asserts each case via `it.each` (or `describe.each`) with `expected.values`, `expected.lostValues`, AND `drainFailures()`-collected failures.
  - The PHP test's `@dataProvider fixtureCases` yields 15 entries keyed by case name, and the single test method asserts each via three `assertSame` calls.
  - No fixture-case is hardcoded in either test file — both read the fixture as the single source.

- **Assumption Validation Log audit**: A4 ("Premium plugin can read free-plugin classes directly without a hook contract") is primed to confirm at ifm-5-2 via the `use WCE\Migrations\Path` import. Verify the documentation step's progress-session entry performed the row-status shift from Pending → Confirmed. If the row is still Pending despite ifm-5-2's clear dependency on the free plugin's `Path` class, that is a Medium finding (audit-trail gap). If A4 shifted to Refined rather than Confirmed (because the implementation surfaced an unanticipated concern), the qualification is appropriate; flag the rationale.

### Phase 5 Focus Areas

These are the concerns most likely to surface findings for this phase. Audit them deliberately, not just incidentally:

1. **Three-layered defence completeness (cross-source-schema-parity, weight 5).** The lesson's discipline:
   - **Layer 1 — Prompt directive**: both ifm-5-1 and ifm-5-2 generator prompts enumerate byte-identical surfaces explicitly. Verify by reading the prompts; both should have a section explicitly stating the parity surfaces (rule shape, path-segment encoding, transform-effect shape, failure-record shape, sentinel reason strings, ARRAY_FIELD_TYPES, source lookup order, tabs traversal).
   - **Layer 2 — Static-context verbatim quotes**: both task folders should have a `cross-source-parity-table.md` static-context file (ifm-5-1's seed and ifm-5-2's mirror) quoting the canonical text verbatim — the canonical-source pin sentence (with the `↔` U+2194 character), the eight parity surfaces with examples, the closed-enum sentinel strings, the ARRAY_FIELD_TYPES three-string set.
   - **Layer 3 — Evaluator confirmatory grep**: both evaluator prompts include the grep checklist. Verify by reading the evaluators; both should have a Step that runs `rg -F` against the canonical-source pin in three locations + sentinel strings + ARRAY_FIELD_TYPES set members.
   
   Missing any layer is a High finding. The discipline's load-bearing nature is documented at weight 5 in the lessons index; weakening it here would set a regression precedent.

2. **Canonical-source pin sentence at three locations (live verification).** Independently verify all three locations have the exact pin sentence:
   ```bash
   cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' tests/fixtures/migrations/parity-cases.json
   cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' src/lib/migrations/runner.test.ts
   cd /data/projects/wp-component-editor/ && rg -F 'is the canonical source of truth for TS↔PHP migration runner parity' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
   ```
   Each must return exactly one hit. Zero hits at any location is a Critical finding (parity discipline broken). The sentence carries the `↔` character (U+2194 LEFT RIGHT ARROW) — drift to an ASCII approximation (`<->`, `<=>`) is a finding because `rg -F` is literal and downstream tooling would silently miss it.

3. **Fixture-case enumeration order and byte-identical content.** Run:
   ```bash
   cd /data/projects/wp-component-editor/ && jq '.cases | length' tests/fixtures/migrations/parity-cases.json
   # expected: 15
   cd /data/projects/wp-component-editor/ && jq -r '.cases | map(.name) | .[]' tests/fixtures/migrations/parity-cases.json
   # expected: case 1, case 2, ..., case 11b — in that order
   ```
   Then spot-check three cases against `src/lib/migrations/runner.test.ts`: case 1, case 7d, case 11b. The fixture's `input` and `expected` must byte-identically reproduce the test's setup and assertions. Drift on any case is a High finding — the entire phase's parity proof rests on the fixture being byte-identical to the TS test's canonical enumeration.

4. **PHP runner algorithm fidelity.** Read `Runner.php` and compare side-by-side against `src/lib/migrations/runner.ts`:
   - The `for (const rule of migrations)` loop body in TS has a matching `foreach` in PHP.
   - The `'to' in rule` discriminator in TS is `array_key_exists('to', $rule)` in PHP.
   - The `appendFailure({sectionPath: [], rule, reason: ...})` in TS produces a structurally-equivalent PHP entry `['sectionPath' => [], 'rule' => $rule, 'reason' => 'target-...']` appended to the local failures array.
   - The four immutable helpers (`getAtPath`/`setAtPath`/`deleteAtPath`/and their nested counterparts) each have a PHP mirror with the same early-returns and copy-on-write semantics.
   
   Structural drift here is a High finding (case-level parity breaks ship as test failures, but undetected algorithmic divergences ship as silent drift waiting for an edge-case input).

5. **PHPUnit `--testdox` data-set name verification.** Run:
   ```bash
   docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox ../wp-component-editor-pro/tests/Migrations"
   ```
   Confirm the output enumerates all 15 cases by name (the case names from the fixture). If `--testdox` shows generic data-set names ("with data set #0", "with data set #1"), the generator's `@dataProvider` used sequential `yield [$case]` instead of named `yield $case['name'] => [$case]`. That's a Medium finding (the data-provider key is the data-set name in PHPUnit's named-test verification surface).

6. **Premium-suite default-test discipline.** Confirm `make test` runs `RunnerTest` unconditionally:
   ```bash
   cd /data/projects/wp-component-editor/ && make test 2>&1 | rg -i 'RunnerTest|premium-plugin suite|OK \('
   ```
   Expected: `[make test] Running premium-plugin suite...` line followed by an `OK (N tests, M assertions)` line where N includes the 15 fixture-case invocations. If the premium suite is skipped (output shows `Premium test directory not found — skipping premium suite.`), that's a Critical finding (gating broke). If RunnerTest is skipped at the class level (`getenv` calls inside RunnerTest gate it), that's a High finding (per-class gating violates the `premium-suite-default-test` discipline).

7. **Free/premium boundary audit.** Read `Runner.php` and verify only one cross-plugin import exists:
   ```bash
   cd /data/projects/wp-component-editor/ && rg "^use " site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
   # expected: single line, `use WCE\Migrations\Path;`
   ```
   Any other cross-namespace `use` is scope expansion or boundary violation. Specifically: NO `use WCE\ConfigLoader`, `use WCE\PostMeta`, or similar — the runner is a leaf-level pure-PHP transform.
   
   Also confirm no free-plugin file imports any `WCEPro` namespace:
   ```bash
   cd /data/projects/wp-component-editor/ && rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
   # expected: zero hits — the inverse direction must not exist
   ```
   Any hit is a Critical finding (the free→premium dependency direction inverts; `wp-cross-plugin-hook-contract` violated).

8. **No write-path leak.** ifm-5-2's scope is transform-only. Verify the runner does NOT call any of:
   ```bash
   cd /data/projects/wp-component-editor/ && rg -F 'update_post_meta|wp_save_post_revision|wp_update_post|do_action|apply_filters|UsageIndexer::' site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
   # expected: zero hits
   ```
   Any hit is a Critical scope violation — ifm-6-3 owns the write strategy; the runner is transform-only.

9. **Test-coverage gap audit (source lookup order)**. The current 15-case fixture does NOT include a case where the same key exists in BOTH `lostValues` and `values`. If a PHP runner mistakenly checked `values` first (instead of `lostValues` first), the current fixture would NOT catch the drift. Verify:
   - The task-creation-result for ifm-5-2 mentions this gap (it should — the concerns and risks section in `ifm-5-2/handoffs/task-creation-result.md` flags it).
   - The progress session for ifm-5-2 (or the documentation step's commit message) flags it.
   - If neither flags it, that's a Medium finding (the gap is real and the audit trail should record it for future fixture-evolution work).

10. **Fixture-path resolution discipline.** Verify the PHP test uses `__DIR__` + `realpath()` (not hardcoded absolute paths):
    ```bash
    cd /data/projects/wp-component-editor/ && rg -F '__DIR__' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
    cd /data/projects/wp-component-editor/ && rg -F 'realpath' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
    cd /data/projects/wp-component-editor/ && rg -F '/var/www/html/' site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
    # __DIR__ + realpath expected to hit; hardcoded /var/www/html/ should NOT
    ```
    Hardcoded container-absolute paths are a Medium finding (`host-vs-container-path-discipline` violation — the path must resolve in both container and host environments via `__DIR__`).

### Task Design Assessment

For each task with a `task-creation-result.md` handoff, compare the task author's stated intentions against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Where did the generator follow the prompt faithfully, and where did it deviate or misinterpret?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from process reflections.
3. **Template catalogue usage**: Was the `cross-source-parity-table.md` static-context format effective at delivering the byte-identical surfaces in a digestible form? Did the generator reference it correctly?
4. **Validations accuracy**: Were the validations arrays in the task prompts correct and complete? Did the evaluator catch what it should, or were validations too strict, too loose, or missing key checks?

Summarise these findings per task, then identify cross-task patterns. Findings from this assessment inform the **Template Catalogue Recommendations** section of the report.

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory within Phase 5. Aggregate the patterns:

1. **Common friction points**: Issues that multiple agents reported across different tasks (e.g., both ifm-5-1's generator and ifm-5-2's generator may have hit fixture-path resolution issues; both evaluators may have hit `make test` output truncation).
2. **Effective patterns**: Things that consistently went well across reflections.
3. **Prompt improvement recommendations**: Specific prompt changes that would reduce friction. Cite which reflections support each recommendation.

Include these observations in the "Process Observations" section of Section 1.

### Template Evolution Analysis

For each task in Phase 5, compare the manifest's `customisations` entries (the task author's documented adaptations) against actual execution. Identify patterns: did the same customisation appear in both tasks' manifests? That signals a candidate for template catalogue evolution (a new template variant or a modification to an existing template).

Likely candidates specific to Phase 5:

- **Cross-source-parity-table.md as a first-class generator-template-catalogue entry**. If both ifm-5-1 and ifm-5-2 adapted it similarly, propose it as a standalone generator-template selection option for any future cross-source-parity task.
- **Documentation/deviation.md adaptations** for cross-language work. ifm-5-2's manifest selected deviation.md because cross-language work surfaces encoding edge cases. If the deviation template needed Phase-5-specific framing (e.g., "PHP empty-array shape distinguishability" called out explicitly), propose adding that framing to the deviation template's "common deviation shapes" section.

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, crashes, free/premium boundary violations, parity-discipline broken (canonical-source pin missing at all three locations). Must be resolved before merging.
- **High** (`H{n}`): Type safety violations, missing error handling at system boundaries, logic errors, algorithm structural drift between TS and PHP runners, canonical-source pin missing at one or two locations, PHP runner emits non-closed-enum reason strings, per-class env-var gating on RunnerTest. Should be fixed.
- **Medium** (`M{n}`): Pattern inconsistencies with existing code, missing edge cases, fixture-case ordering drift, missing `__DIR__`+`realpath()` path resolution, A4 Assumption Validation Log row not updated, `--testdox` data-set names not legible. Worth addressing.
- **Low** (`L{n}`): Style preferences, minor optimisations, documentation improvements. Equally actionable.

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, etc.

### Re-Review Verification

When a previous review report exists, perform additional verification for each previous finding:

- **RESOLVED**: Fix confirmed in the remediation diff
- **PARTIALLY_RESOLVED**: Attempted but incomplete
- **UNRESOLVED**: Not addressed in remediation commits
- **REGRESSED**: Fix introduced new problems

Also check whether remediation introduced any new issues not present in the original review.

### Lesson Alignment Verification

For Phase 5, the load-bearing lesson is `cross-source-schema-parity` (weight 5). Both ifm-5-1 and ifm-5-2 prescribed it. Perform three-step verification:

1. **What was prescribed**: both tasks have `cross-source-schema-parity` in their `lessons` arrays in `tasks/index.yaml`.
2. **What was self-reported**: each task's progress session must have a `Lessons Applied` narrative for `cross-source-schema-parity` describing how the three-layered defence was applied — what static-context quotes were carried, what canonical-source pin location was added, what evaluator grep gates ran.
3. **What the code evidence shows**: confirm the three-layered defence is materially in place via the canonical-source pin grep (three locations), the sentinel-strings grep, and the ARRAY_FIELD_TYPES grep.

Flag discrepancies where:
- The lesson was claimed as applied but the code contradicts it (e.g., the pin sentence is paraphrased rather than verbatim).
- A non-prescribed lesson was clearly violated (e.g., `wp-cross-plugin-hook-contract` violated by an inverted dependency).
- A lesson was prescribed but the progress session does not mention it.

Note where lessons were effective — prescriptions that demonstrably prevented known mistakes.

### Running Validation

Run the validation commands from `config/commands.json` and record results:

- `npm run type-check`
- `npm run lint`
- `npm run test --` (full Vitest suite, not just the fixture-driven describe block)
- `make test` (both PHPUnit suites — free + premium)

Phase 5's deliverable validation gate is `make test` (premium suite includes the new `RunnerTest`); the TS-side gate is `npm run test`. Both must pass.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later. AC-7 closed.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. User should run review-fix to address findings.
- **BLOCK**: Critical issues must be resolved immediately. Mark the most relevant task as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-5-review.md`. If this is a re-review, save to `phase-5-re-review.md` (preserves the original as audit trail).

The report MUST follow the structural template below. The three-section spine is non-negotiable; appendices come AFTER Section 3 and BEFORE the final Recommendation.

```markdown
# Code Review: inactive-fields-and-migrations - Phase 5: PHP migration runner

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| tests/fixtures/migrations/parity-cases.json | new | PASS/WARN/FAIL |
| src/lib/migrations/runner.test.ts | +N/-M | PASS/WARN/FAIL |
| site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php | new | PASS/WARN/FAIL |
| site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php | new | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | details if failed |
| Lint | PASS/FAIL | details if failed |
| Tests (Vitest) | PASS/FAIL | X/Y passing |
| PHPUnit (free + premium) | PASS/FAIL | counts for each suite; --testdox confirms RunnerTest 15-data-set discovery |

## What's Good
[Positive aspects — three-layered defence held, canonical-source pin at three locations verified, algorithm fidelity confirmed, fixture single-source-of-truth respected]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially.

### Critical (C)
[Security vulnerabilities, data loss risks, parity-discipline broken at all three pin locations, free/premium boundary violations, write-path leaks. Must be resolved before merging.]

### High (H)
[Type safety violations, algorithm structural drift between TS and PHP, canonical-source pin missing at one or two locations, PHP runner emits non-closed-enum reason strings, per-class env-var gating on RunnerTest. Should be fixed.]

### Medium (M)
[Pattern inconsistencies, fixture-case ordering drift, missing `__DIR__`+`realpath()` path resolution, A4 row not updated, `--testdox` data-set names not legible, source-lookup-order gap not documented. Worth addressing.]

### Low (L)
[Style preferences, minor optimisations, documentation improvements.]

### Process Observations

#### Common Friction Points
[Aggregated from Phase 5's process-reflection-*.md files]

#### Effective Patterns
[Things that consistently went well across process reflections]

#### Prompt Improvement Recommendations
[Specific prompt changes citing which reflections support each]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

For ifm-5-1 (prescribed: cross-source-schema-parity):
- What was prescribed: [...]
- What the generator self-reported: [...]
- What the code evidence shows: [...]
- Verdict: [Effective / Partially Effective / Ineffective / Violated]

For ifm-5-2 (prescribed: cross-source-schema-parity):
- What was prescribed: [...]
- What the generator self-reported: [...]
- What the code evidence shows: [...]
- Verdict: [...]

### Suggested Actions

[Specific actionable suggestions. For Phase 5, likely candidates:]

- **cross-source-schema-parity weight adjustment**: confirm the lesson held at weight 5. If Phase 5 exposed the canonical N=3 axes (fixture, TS test, PHP test) cleanly with zero drift, the lesson stays at 5. If drift surfaced at any axis, that's signal that the lesson's three-layered defence has a gap worth strengthening (propose specific wording adjustments).
- **premium-suite-default-test weight**: if RunnerTest was discovered unconditionally and ran under `make test` without intervention, the lesson worked; propose stay/increase.
- **host-vs-container-path-discipline weight**: if the `__DIR__` + `realpath()` pattern worked first-attempt without iteration friction, propose stay or increase.
- New lesson candidates if any patterns surfaced multiple times.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment

For ifm-5-1: [...]
For ifm-5-2: [...]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-5-1 | templates/base/standard-pipeline.yaml | N customisations | brief summary |
| ifm-5-2 | templates/base/standard-pipeline.yaml | N customisations | brief summary |

### Pattern Observations

[Customisation candidates, context removal candidates, optional step candidates, handoff format candidates]

### Specific Recommendations

[Each recommendation: template path, proposed change, evidence (task IDs and observations), priority (high/medium/low)]

Likely candidates specific to Phase 5:

- **Add `generator/cross-source-parity-table.md` as a first-class generator-template-catalogue entry**. Currently it exists as a per-task static-context file; if both ifm-5-1 and ifm-5-2's manifests reference the same structure (which they do by design), the file should be promoted to a reusable template under `templates/generator/` so future cross-source-parity tasks have a single canonical source.
- **Extend `templates/documentation/deviation.md`** with a "Cross-language encoding edge cases" section listing the known shapes (PHP `{}` vs `[]` distinguishability, `array_key_exists` vs `isset`, integer-vs-string segment coercion). Phase 5's task-creation-result for ifm-5-2 listed these inline; the template could absorb the framing.
- **Add an evaluator template variant** for "PHP-only with cross-source parity grep checklist" — `templates/evaluator/php-cross-source-parity.md`. Both ifm-5-1 and ifm-5-2's evaluator prompts include a grep-checklist Phase; a variant template would prevent each future task from re-deriving the checklist.

---

## Phase 5-Specific Analyses

### Appendix A — Cross-Source Parity Audit

Per-fixture-case byte-identical verdict for all 15 cases (1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b):

| Case | TS result | PHP result | Verdict |
|------|-----------|------------|---------|
| 1    | PASS / FAIL | PASS / FAIL | byte-identical / drift |
| ... | ... | ... | ... |
| 11b | ... | ... | ... |

Independent confirmation:

| Check | Status |
|-------|--------|
| Canonical-source pin at location 1 (fixture `_meta.canonical_source`) | PASS / FAIL |
| Canonical-source pin at location 2 (`src/lib/migrations/runner.test.ts`) | PASS / FAIL |
| Canonical-source pin at location 3 (`...wp-component-editor-pro/tests/Migrations/RunnerTest.php`) | PASS / FAIL |
| Case-name enumeration order matches in fixture and PHP `--testdox` | PASS / FAIL |
| Sentinel `reason` strings `{target-missing, target-is-array, source-missing}` appear in Runner.php source | PASS / FAIL (per string) |
| ARRAY_FIELD_TYPES set members `{repeater, sections, children}` appear in Runner.php source | PASS / FAIL (per string) |
| No fixture-case hardcoded in RunnerTest.php (single-source discipline) | PASS / FAIL |

Acceptance criterion AC-7 status: [MET / UNMET / PARTIAL]. If MET, cite the validation evidence. If UNMET, name the failing parity-case(s) and propose remediation.

### Appendix B — Premium-Suite-Default Verification

| Check | Status | Evidence |
|-------|--------|----------|
| `make test` runs premium suite unconditionally | PASS / FAIL | output of `make test 2>&1 | rg -i 'premium-plugin suite'` |
| `--testdox` lists 15 data-set invocations for RunnerTest | PASS / FAIL | output of `phpunit --testdox ../wp-component-editor-pro/tests/Migrations` |
| No per-class env-var gating on RunnerTest | PASS / FAIL | output of `rg getenv site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` |
| RunnerTest data-set names are legible (case names, not "#0/#1/...") | PASS / FAIL | output of `--testdox` |
| Premium-suite test count delta vs pre-Phase-5 baseline matches expectation (+15) | PASS / FAIL | compare against the prior baseline count |

### Appendix C — Free/Premium Boundary Audit

| Check | Status | Evidence |
|-------|--------|----------|
| `Runner.php` imports `use WCE\Migrations\Path` (single line; only cross-plugin import) | PASS / FAIL | output of `rg '^use ' site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` |
| No premium-namespace import in free plugin tree | PASS / FAIL | output of `rg 'use WCEPro' site/web/app/plugins/wp-component-editor/` |
| Runner does NOT call WordPress globals or write functions | PASS / FAIL | output of `rg 'update_post_meta\|wp_save_post_revision\|do_action\|apply_filters\|UsageIndexer::' site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` |
| Free-plugin `Path` is the only WCE-namespace dependency | PASS / FAIL | `Runner.php` `use` statements |
| A4 Assumption Validation Log row updated to Confirmed (premium reads free plugin classes directly) | PASS / FAIL | spec.md row A4 |

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation, citing the three appendices' PASS/FAIL tallies, the three-section spine's findings, and any cross-cutting concerns. Cross-source parity is the load-bearing criterion; AC-7 closure status is the headline.]

- **APPROVE**: Changes are sound, three-layered defence held end-to-end, AC-7 closed.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. Specify which findings to address.
- **BLOCK**: Critical issues must be resolved immediately. Mark the most relevant task as `status: failed`.
```
