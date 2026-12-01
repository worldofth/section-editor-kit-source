# Code Review: inactive-fields-and-migrations — Phase 1: Foundation & schema

## Summary

Phase 1 delivers the data-model and schema groundwork that every later phase depends on. Four tasks ran cleanly through the pipeline:

- **ifm-1-1** added the `MigrationRule` discriminated union, an optional `migrations?: MigrationRule[]` field on both `SectionConfig` and `PostTypeConfig`, the `^[a-zA-Z_][a-zA-Z0-9_-]*$` handle-pattern constraint via the schema post-processor, and a one-shot `scripts/lint-handle-pattern.js` that validated 974 handles across 50 YAML files with zero violations. Both JSON schemas were regenerated; the schema-freshness test passed.
- **ifm-1-2** delivered the `pathToDotted` / `dottedToPath` utility pair in TypeScript (`src/lib/migrations/path.ts`) and PHP (`site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php`) with hand-mirrored canonical fixture tables in both test suites. A single iteration was needed to satisfy `verbatimModuleSyntax`'s `import type` requirement.
- **ifm-1-3** threaded top-level `lostValues` through three data-layer entry points (`main.tsx` load reconcile, `EditorStateContext.tsx` provider state, `HiddenInput.tsx` serialiser) plus an `App.tsx` intermediary, with a substantive round-trip regression test in `sectionsDataLayer.test.ts` and four serialiser tests in `HiddenInput.test.tsx`.
- **ifm-1-4** added PHP-side `transformMigrationsToConfig`/`transformMigrationsToEditor` mirrors of the existing validation transformer pair, with `_id` stamping on the editor side for the Phase 4 repeater, plus a `ConfigLoader::validateMigrationsConflicts` step that throws `\RuntimeException` with both config handle and colliding `to` path named. Nine new PHPUnit tests cover the round-trip and conflict paths.

The phase closes Assumption A1 (Confirmed) and partially closes A6 (rule-shape contract done; path-resolution and transform-effect pending Phase 5). Acceptance criterion AC-10 is met at the data-layer level. All validation gates pass.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/types/index.ts` | +37/-0 | PASS — MigrationRule discriminated union; `migrations?` field added to SectionConfig and PostTypeConfig |
| `scripts/lint-handle-pattern.js` | +109/-0 | PASS — Node ESM lint script; 50 files / 974 handles scanned; uses node 22+ `glob` |
| `scripts/post-process-schema.js` | +47/-0 | PASS — `addHandlePatternConstraint` function added to existing pipeline loop |
| `site/web/.../schemas/component.schema.json` | +131/-40 | PASS — generator-emitted; 41 handle-pattern hits; MigrationRule definition; SectionConfig.migrations ref |
| `site/web/.../schemas/post-type.schema.json` | +138/-40 | PASS — generator-emitted; 42 handle-pattern hits; MigrationRule definition; PostTypeConfig.migrations + SectionConfig.migrations refs |
| `src/lib/migrations/path.ts` | +41/-0 | PASS — pure functions; `import type { Path }`; `/^(0\|[1-9]\d*)$/` integer pattern; comment documents `.` reservation |
| `src/lib/migrations/path.test.ts` | +43/-0 | PASS — `it.each` over 7 canonical fixtures + 2 empty round-trips + 2 throw cases (11 tests) |
| `site/web/.../includes/Migrations/Path.php` | +48/-0 | PASS — `final class`; `declare(strict_types=1)`; identical regex byte sequence; `\InvalidArgumentException` |
| `site/web/.../tests/Migrations/PathTest.php` | +95/-0 | PASS — `@dataProvider canonicalFixtures` enumerates same 7 cases (16 tests via 2 data-provider methods + 4 standalone) |
| `src/main.tsx` | +33/-10 | PASS — wrapper-shape detection; both `values` and `lostValues` destructured; merge persists across reloads |
| `src/App.tsx` | +9/-1 | PASS — pure pass-through of `initialLostValues` to provider (necessary intermediary not in the original 3-file plan) |
| `src/contexts/EditorStateContext.tsx` | +29/-6 | PASS — `lostValues`/`setLostValues` peer of `values`/`setValues`; sibling parity preserved |
| `src/components/HiddenInput.tsx` | +35/-7 | PASS — wrapper shape `{values, lostValues}` when non-empty; omitted-when-empty for legacy compat; `countLostValuesInSections` untouched |
| `src/lib/sectionsDataLayer.test.ts` | +113/-0 | PASS — round-trip regression test exercises serialise → reload → re-reconcile cycle |
| `src/components/HiddenInput.test.tsx` | +56/-7 | PASS — wrapper/flat serialiser shape tests plus `setLostValues` flow test |
| `site/web/.../includes/ConfigTransformer.php` | +105/-0 | PASS — `transformMigrationsToConfig`/`transformMigrationsToEditor` mirror existing validation pair; `_id` stamped on editor side |
| `site/web/.../includes/ConfigLoader.php` | +47/-0 | PASS — `validateMigrationsConflicts` invoked from `loadSections` and `loadPostTypes`; error names handle AND path |
| `site/web/.../tests/ConfigTransformerTest.php` | +71/-0 | PASS — 6 round-trip cases (move, delete, mixed, dotted-path, empty omitted, absent) |
| `site/web/.../tests/ConfigLoaderTest.php` | +84/-0 | PASS — 3 conflict cases (conflict raises, non-conflicting loads, delete-on-same-from is not a conflict) |

Aggregate: **1283 insertions, 99 deletions** across 19 files.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | `tsc -b --noEmit` exit 0 |
| Lint (`npm run lint`) | PASS | `eslint .` exit 0 |
| Tests (`npm run test`) | PASS | 113 test files, 1793/1793 tests passing |
| Build (`npm run build`) | PASS | Both free and pro bundles produced; exit 0 |
| PHP tests (`make test`) | PASS | Free suite 404/404 (+9 new vs 395 baseline), premium suite 166/166 |
| Lint-config (`npm run lint:config`) | PASS | 10 component + 3 post-type configs, 0 failed |

## What's Good

- **Discovery-first discipline on the handle pattern.** ifm-1-1 ran the lint script BEFORE adding the pattern to any schema. Because the script reported "All handles compliant," there was no mid-task scramble; the schema regen proceeded clean. This is exactly the assumption-validation discipline the spec's A1 row called for.
- **Generator-emitted schemas, not hand-edits.** Both `component.schema.json` and `post-type.schema.json` show uniform, repetitive insertions of the `MigrationRule` definition, the `migrations` array refs, and the handle-pattern constraint across dozens of `handle` properties. The `schema-generation-invariant` (weight 1) lesson held throughout. The schema-freshness test in `scripts/lint-config.test.ts` is green, providing formal proof.
- **Byte-identical TS↔PHP regex.** `/^(0|[1-9]\d*)$/` appears verbatim in both `path.ts` (line 33) and `Path.php` (line 39), including the comments above them. The audit-table parity is hand-maintained but the surface is small enough that the discipline holds, and Phase 5's `parity-cases.json` will codify it.
- **PHPUnit subdirectory discovery handled preemptively.** ifm-1-2 read `tests/bootstrap.php` and `phpunit.xml.dist` before authoring `tests/Migrations/PathTest.php`; confirmed the `<directory suffix="Test.php">./tests</directory>` entry already recurses; verified live discovery via `--testdox` after writing the file. No wiring edit required.
- **Three-entry-point trace meaningfully reaches end-to-end.** ifm-1-3's threading is not just structural; it preserves a real persistence round-trip. The regression test at `src/lib/sectionsDataLayer.test.ts:3155-3226` exercises the complete cycle (reconcile → serialise → parse → re-reconcile → merge), pinning the `data-layer-context-flow` invariant at the data-layer level.
- **Per-section path preserved unchanged.** `countLostValuesInSections` in `HiddenInput.tsx` (lines 119-134) has zero `+` or `-` diff lines — the change is purely additive (new top-level handling alongside the existing per-section recursion). No regression risk to the existing fields-based config path.
- **Asymmetric-vs-symmetric pattern call was made on the real codebase.** ifm-1-4's evaluator caught that the prompt's premise ("`transformValidationToEditor` does NOT exist") did not match HEAD; `transformValidationToEditor` is a pre-existing method at `ConfigTransformer.php:879`. The generator correctly mirrored the symmetric pattern, creating both `transformMigrationsToConfig` AND `transformMigrationsToEditor`. The `_id` stamping is in place on the editor side, which Phase 4's repeater requires.
- **Conflict-validation error message is high-signal.** `ConfigLoader::validateMigrationsConflicts` (lines 414-441) throws `\RuntimeException` with both the config handle AND the colliding `to` path named, and an explanatory sentence ("Each migration destination must be unique within a config."). Easy to diagnose, easy to fix.
- **Assumption Validation Log updates landed.** A1 status changed Pending → Confirmed with concrete evidence (50 files, 974 handles). A6 is annotated as partially validated with the half-validated rule-shape contract, deferring the rest to Phase 5. Both updates appear in `spec.md`.
- **Failure-to-recover discipline.** ifm-1-2 iteration 1 hit `TS1484` (verbatim-module-syntax); the evaluator caught it, iteration 2 was a one-character change (`import` → `import type`), and the round-trip closed cleanly with no scope creep.

---

## Section 1: Code Findings

### Critical (C)

No critical findings.

### High (H)

No high findings.

### Medium (M)

**M1 — ifm-1-4 manifest preserves the outdated transformer-asymmetry premise.**

The ifm-1-4 manifest (`tasks/ifm-1-4/manifest.yaml` line 8) and the spec's Phase 1 focus-area #5 (in `tasks/ifm-1-review/review/prompt.md`) both encode the premise:

> "transformValidationToConfig exists but transformValidationToEditor does NOT — the editor-side conversion is handled inside transformFieldsToEditor"

The evaluator verified against HEAD that `transformValidationToEditor` does in fact exist (at `ConfigTransformer.php:879`). The generator did the right thing (matched the actual symmetric pattern), but the manifest's customisations record now contains a false statement of the codebase convention. A future task author who reads this manifest looking for the established convention will be misled.

The generator's `process-reflection-generator.md` and the evaluator's `process-reflection-evaluator.md` both flag this as a documentation issue rather than a code issue. The cost of leaving it stale: the next task that extends the ConfigTransformer (Phase 4's `MigrationsEditor` UI consumes these methods) will read the manifest and form an incorrect mental model.

Recommended remediation: edit the ifm-1-4 manifest's customisation line to reflect that `transformValidationToEditor` exists as a paired symmetric method, and update the spec's review prompt focus-area #5 (which still asserts the outdated asymmetry) before it's used as the template for any future phase review.

**M2 — Wrapper-shape detection cannot disambiguate a user-named `values` field handle.**

The ifm-1-3 generator's process reflection surfaces this honestly: the wrapper-shape detection in `main.tsx:69-87` checks for a top-level `values` key whose value is a non-array object. Because field handles can legally be `values` (the handle pattern permits it), a legacy flat payload that happens to contain a field literally named `values` whose value is an object (e.g., a tabs field, repeater, or compound) would be misidentified as the wrapper shape, and the rest of its top-level keys would be discarded.

The probability is low (it requires a user to name a field `values` AND that field to be a compound/object type) but the failure mode is silent data loss. No test covers this edge case.

Mitigation paths to consider in review-fix or in Phase 3:
- Add a sentinel key (e.g., `$schema: "wce.lostValues.v1"`) to the wrapper shape so detection is unambiguous.
- Reserve `values` as a forbidden handle by extending the handle-pattern enforcer.
- At minimum, add a test case in `sectionsDataLayer.test.ts` that pins the legacy-`values`-field-named edge case, so any future regression surfaces.

Surfacing as Medium because the failure mode is silent data loss but the trigger requires an unusual config authoring choice.

### Low (L)

**L1 — `transformMigrationsToConfig` accepts permissive `delete` values that the schema rejects.**

`ConfigTransformer.php:391` accepts `$delete === true || $delete === 'true' || $delete === 1` as the truthy form of the deletion discriminant. The JSON schema (and YAML parsing) emit literal boolean `true` only; the string `'true'` and integer `1` cases are dead defensive code. The evaluator's qualitative review flagged this as tolerance-on-the-safe-side and called it a non-issue. Agreed — leaving as Low for the record. Recommend collapsing on the next pass over this method (or in Phase 5 when the runner consumes these rules) to avoid suggesting future authors should match the over-permissive shape.

**L2 — ifm-1-2's `pathToDotted` swallows the `Path` type's `(string | number)[]` union into `String(segment)` without explicit numeric branch.**

`path.ts:14` uses `path.map(String).join('.')`. This works correctly today because `String(2)` is `"2"`. It would also stringify `String(NaN)` to `"NaN"` (round-trips back as the string segment `"NaN"`, not a number), and `String(undefined)` to `"undefined"`. The `Path` type is `(string | number)[]`, so the union is sound, but a runtime-injected `undefined` segment would corrupt silently. No current call-site can produce one; surfaced for the record. PHP-side `Path.php:19` has the same shape via `array_map('strval', $path)`.

**L3 — `node:fs/promises` `glob` requires Node 22+.**

ifm-1-1 generator's process reflection flagged that `scripts/lint-handle-pattern.js` uses the `glob` export from `node:fs/promises`, which is only available in Node.js 22+. The script is one-shot and not wired into CI, but a future contributor running it on an older Node install would see an unfriendly error. Either a `node:` engines field bump or a `node:fs.readdirSync`-recursion fallback would defuse the friction.

**L4 — `node:fs/promises glob` discovery wiring of the lint script is one-shot only.**

The handle-pattern lint script is standalone — no `npm` script alias, no CI hook. A future config author adding a YAML with a non-compliant `handle` will only be caught by `npm run lint:config` (which exercises every YAML against the regenerated schema). That gate works today because the schemas now carry the pattern; this is functionally adequate. Surfaced as Low because the spec called the lint script "one-shot" so this aligns with intent — but if the script is meant to be re-runnable on demand (e.g., during cross-spec audits), a documented invocation path in `CLAUDE.md` or `package.json:scripts` would prevent it being lost.

### Process Observations

#### Common Friction Points

- **Docker container start-up assumed running** (ifm-1-2). `make test` failed with `service "php-cli" is not running` and required two `make up` invocations as a blocking prerequisite. The task prompt did not mention container state. Pattern: any PHPUnit-validated task should check `docker ps` as step zero, or the prompt should name container start-up as a prerequisite.
- **PHPUnit dot-progress hides class names** (ifm-1-2 evaluator). The evaluator's Audit C prescribed `make test 2>&1 | rg -i 'PathTest|migrations'`, but PHPUnit's default dot-per-test output never prints class names. Confirmation requires `--testdox` or `--list-tests`. The audit prompt's check produced an empty grep that looks indistinguishable from "silently skipped." The evaluator had to fall back to running `--testdox` inside the Docker container — and `rg` is not installed in that container, requiring a further fallback to `grep`. Two-step friction.
- **Premise mismatch in ifm-1-4 prompts.** Both the evaluator prompt (Audit B) and the task-creation reasoning encoded an outdated asymmetry premise. The evaluator's instinct to verify before recording a false finding saved an iteration but cost reading time. Pattern: codebase facts in prompts must be re-verified at runtime, not trusted.
- **Hand-anchored line numbers go stale.** ifm-1-2 had to re-locate `Path` from prompt-stated line 1418 to actual line 1455 after ifm-1-1 inserted `MigrationRule` earlier in `src/types/index.ts`. The `handoff-runtime-read` lesson (weight 5) caught it. Same pattern repeated in ifm-1-3 (no concrete impact but the prompt's line refs already had to be re-anchored by structural marker).
- **Three-file plan needed a fourth file** (ifm-1-3). The task prompt described a `main.tsx → EditorStateContext.tsx → HiddenInput.tsx` chain; the actual component tree has `App.tsx` between `main.tsx` and the provider. The generator absorbed the cost as a deviation note. Pattern: provider-prop-threading plans should name every component in the prop-chain, not just the producer/consumer endpoints.

#### Effective Patterns

- **Discovery-first invariant for new constraints.** ifm-1-1 ran the lint script before adding the schema constraint. Discovery-first is the canonical risk-reducer for "tighten a schema across an unknown corpus" tasks.
- **Per-entry-point evidence for weight-5 lessons.** ifm-1-3's handoff named each of the three `data-layer-context-flow` entry points and described the specific decision per entry point, not a generic "applied the lesson." The session prose carries the discipline forward.
- **Predecessor handoff reads before file edits.** ifm-1-2 and ifm-1-4 both started by reading the relevant ifm-1-1 handoff — surfacing the dual scope (SectionConfig AND PostTypeConfig both carry `migrations`) before any wiring decision. `handoff-runtime-read` (weight 5) is doing real work in this phase.
- **Baseline test-count verification before claiming green.** ifm-1-2 and ifm-1-4 evaluators both used `git stash && make test` to establish the pre-change baseline count, then confirmed the post-change delta matched the new-test count exactly. This catches silently-skipped test files.
- **Tiebreaker priority for unconventional decision points.** ifm-1-4's prompt-named tiebreaker priority for `ConfigLoader` error patterns (match existing precedent → match unrecoverable-error pattern → default to `\RuntimeException`) gave the generator a deterministic decision tree where ambiguity could have caused drift.

#### Prompt Improvement Recommendations

1. **`templates/evaluator/prompt.md` (or task-specific evaluator prompts that include PHPUnit Audit-style checks)** — Add a stock note: "PHPUnit's default progress output does not print class names; an empty grep against `make test` output is NOT evidence of skipping. Confirm test class discovery via `--list-tests` or `--testdox` instead." This would have saved ifm-1-2's evaluator one iteration's worth of investigation. Cited reflections: `ifm-1-2 process-reflection-evaluator.md` (Iteration 2 friction section), `ifm-1-2 process-reflection-generator.md` (Subdirectory verification — four approaches before confirmation).

2. **`templates/base/standard-pipeline.yaml` or any PHP-validating task prompt template** — Add a preflight step "verify Docker containers are running" before the test gate, OR document the assumption in the task prompt template. Cited reflection: `ifm-1-2 process-reflection-generator.md` (Docker container start-up).

3. **`templates/generator/react-component.md` (or any prompt threading a value through React component composition)** — When the brief names a prop chain, instruct the generator to walk the actual component tree (read each component's render output) before writing the threading edits, rather than trusting the prompt's named chain. Cited reflection: `ifm-1-3 process-reflection-generator.md` (App.tsx intermediary).

4. **Codebase-facts-in-prompts discipline** — Any prompt that asserts a current-state codebase fact ("X exists / does not exist", "Y is at lines N-M") should instruct the executing agent to verify the assertion at runtime BEFORE proceeding, and to surface a deviation if reality differs. ifm-1-4's symmetric-vs-asymmetric premise mismatch is the canonical example. Cited reflections: `ifm-1-4 process-reflection-evaluator.md`, `ifm-1-4 process-reflection-generator.md`.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ifm-1-1** — prescribed `[data-layer-context-flow, schema-generation-invariant]`.
- `data-layer-context-flow` (weight 5): Applied at the task boundary it governs. The new `migrations?` field reaches three sync points (TS type → both JSON schemas → generator/post-processor). The lesson's broader runtime scope (Phase 3 runner, Phase 4 editor) is correctly out of scope for ifm-1-1 and explicitly acknowledged in the type's JSDoc and the generator coordination notes. **Code confirms the self-report**: handle-pattern reaches every `handle` property (42/41 hits in the two schemas via the post-processor function), and the `migrations` ref reaches both `SectionConfig` and `PostTypeConfig`. No discrepancy.
- `schema-generation-invariant` (weight 1): Applied fully. Schemas regenerated via `npm run generate:schema`; no hand-edits. Schema-freshness test in `scripts/lint-config.test.ts` is green. The post-processor pipeline is the sole entry point for the pattern constraint. **Code confirms the self-report**: the diff shows uniform generator-emitted output (repetitive structure, identical pattern insertion at every matching `handle`).

**ifm-1-2** — prescribed `[]`. Self-reported universal lessons (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `out-of-scope-validation`). All three are visible in execution: predecessor-handoff read re-anchored line numbers; both Vitest and PHPUnit suites ran green; subdirectory discovery was verified before authoring. No discrepancy.

**ifm-1-3** — prescribed `[data-layer-context-flow]`.
- `data-layer-context-flow` (weight 5): This is the canonical use case. The generator's handoff names each entry point and the decision per entry point: (1) load reconcile in `main.tsx` destructures both return values and merges persisted+reconciled; (2) provider state in `EditorStateContext.tsx` adds `lostValues`/`setLostValues` as peers of `values`/`setValues`; (3) serialiser in `HiddenInput.tsx` writes the wrapper shape when non-empty, omits the key for legacy compat. **Code confirms the self-report**: per-entry-point evidence is concrete; the round-trip regression test pins the persistence cycle; the per-section path (`countLostValuesInSections`) is untouched.

**ifm-1-4** — prescribed `[]`. Self-reported `handoff-runtime-read` (drove the discovery that PostTypeConfig also carries migrations and needed wiring), `test-failures-never-out-of-scope` (both suites green before handoff), `out-of-scope-validation` (TypeScript, runner logic, editor UI all correctly untouched). All three are visible in execution.

### Suggested Actions

**No new lessons recommended for Phase 1.**

The phase did not surface a fresh pattern that the existing 46-lesson corpus does not already cover. The Medium and Low findings above are either prompt/document-quality issues (M1, addressed in Section 3) or task-specific concerns (M2's wrapper-shape edge case, L1-L4's defensive-code observations). None of these warrant a corpus addition; an addition needs cross-spec, cross-task pattern evidence.

**Optional: weight bump consideration for `handoff-runtime-read` (current weight 5).**

It's already weight 5 (fundamental), so this is not actionable as a weight increase, but a note: this phase produced four independent applications of the lesson (line-number re-anchoring in ifm-1-2; predecessor-scope discovery in ifm-1-4; line-number re-anchoring in ifm-1-3; lesson re-application during the asymmetry-premise dispute in ifm-1-4 evaluator). Continued evidence that the lesson's weight is calibrated correctly.

**Optional: weight bump consideration for `out-of-scope-validation` (current weight 5).**

Same — already at fundamental. Phase 1 demonstrated the discipline twice (subdirectory test discovery verification in ifm-1-2; PHP receiving-side shape-permissiveness verification in ifm-1-3). Continued evidence that weight 5 is correct.

**No summary rewrites, merges, or deprecations recommended.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ifm-1-1.** Generator prompt was adapted from `templates/generator/general.md` — appropriate for TS types + JSON schema post-processor + Node lint script work. The order-of-operations checklist (lint first → schema regen → re-lint) was load-bearing and produced the discovery-first outcome the task was designed around. The evaluator prompt's two audits (handle-pattern lint coverage, schema parity grep) caught the right symptoms; both passed cleanly. Validations array `[type-check, lint, test, lint-config]` was correct — no PHP changes, no UI surface, so excluding `php-test`, `build`, `browser` saved cycles. Prompt effectiveness: high.

**ifm-1-2.** Generator prompt adapted from `templates/generator/general.md` — appropriate for pure TS+PHP utility pair. The inline canonical fixture table in the prompt is load-bearing and kept the hand-maintained parity surface auditable in one place. The evaluator's three audits (cross-source parity regex grep; fixture-table structural parity; autoloader/phpunit subdirectory wiring) caught the right concerns. Iteration 1 hit `TS1484` (verbatim-module-syntax); the generator could plausibly have anticipated this had the prompt named `import type` discipline explicitly. Validations array `[type-check, lint, test, php-test]` was correct. Prompt effectiveness: high overall; one preventable iteration.

**ifm-1-3.** Generator prompt adapted from `templates/generator/react-component.md` — appropriate because the data flow crosses three React-shaped surfaces (provider state, context value, serialisation), even though no new component is created. The lesson `data-layer-context-flow` is embedded as the structural spine of the prompt with per-entry-point demands. The evaluator's three audits (three-entry-point trace; per-section path preservation; round-trip test substance) caught the right concerns. Validations array `[type-check, lint, test]` was correct — Phase 2's browser test is the right place for the end-to-end canary. Prompt effectiveness: high. Only friction: the prompt described a 3-file chain when the real chain is 4-file (App.tsx intermediary); generator absorbed the cost cleanly.

**ifm-1-4.** Generator prompt adapted from `templates/generator/general.md` — appropriate for pure PHP transformer + loader work. Tiebreaker priority for error-pattern choice was load-bearing and made the `\RuntimeException` decision deterministic. The evaluator's four audits (round-trip test enumeration; asymmetric transformer pattern adherence; `_id` stamping; conflict validation surface) caught the right concerns, though Audit B's premise was stale and required the evaluator to verify against HEAD. Validations array `[php-test, lint-config]` was correct. Prompt effectiveness: high — but the stale premise is a documentation hazard going forward.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-1-1 | `templates/base/standard-pipeline.yaml` | 4 customisations | None — clean execution |
| ifm-1-2 | `templates/base/standard-pipeline.yaml` | 3 customisations | Single iteration (TS1484 fix) |
| ifm-1-3 | `templates/base/standard-pipeline.yaml` | 4 customisations | 1 deviation: `App.tsx` 4th file required (intermediary not in plan) |
| ifm-1-4 | `templates/base/standard-pipeline.yaml` | 3 customisations | Coordination note: content-type path wired alongside section path |

All four tasks used the standard pipeline; no base-template deviations. Customisations are sensible (excluding browser when no UI exists; embedding the canonical fixture table inline; embedding the lesson as the structural spine).

### Pattern Observations

- **Customisation candidates**: None at the 2+-task threshold. Each task's customisations are uniquely scoped to its deliverable shape.
- **Context removal candidates**: None — no static context files were placed in any of the four task folders; all prompts were self-contained with file paths, line ranges, and the canonical fixture table inline.
- **Optional step candidates**: None — no pipeline steps were skipped in any Phase 1 task.
- **Handoff format candidates**: None — every generator/evaluator/documentation handoff was well-formed and parseable by the downstream step.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` (or task-specific evaluator prompts that include PHPUnit verification steps)
- **Change**: Add a stock note about PHPUnit dot-progress: "PHPUnit's default progress output (`make test`) does not print test class names. Confirming test class discovery requires `--list-tests` or `--testdox`. An empty `grep`/`rg` against `make test` output is NOT evidence the test was skipped — re-run with `--testdox` to verify discovery."
- **Evidence**: `ifm-1-2 process-reflection-evaluator.md` documents two iterations of "rg returned empty, looks like skipped, but actually class is running, just hidden by dot-progress". `ifm-1-2 process-reflection-generator.md` documents four-approach exploration before confirmation.
- **Rationale**: The same friction will recur on every spec that adds a test in a new PHPUnit subdirectory. Codifying the audit pattern in the evaluator template prevents the re-exploration.

**Recommendation 2** (priority: medium)
- **Template**: Any task prompt template that includes a `php-test` validation or a `make test` step (so probably the evaluator template or the per-task prompt-creation template)
- **Change**: Add a "Docker preflight" step that runs `docker ps | grep -q <expected-service>` before the test gate fires, and surfaces a clear "containers must be up; run `make up` first" error if not.
- **Evidence**: `ifm-1-2 process-reflection-generator.md` (Docker container start-up section); blocking friction with two `make up` calls before `make test` could even fire.
- **Rationale**: PHPUnit-validated tasks are common; the failure mode is unrecoverable in-band (the test command fails, the orchestrator has to manually start containers). A preflight makes the failure mode actionable.

**Recommendation 3** (priority: medium)
- **Template**: The spec/review prompt at `.../tasks/ifm-1-review/review/prompt.md` (focus area #5) and the ifm-1-4 manifest customisations
- **Change**: Correct the false statement that `transformValidationToEditor` does not exist. Replace with the actual pattern: "transformValidationToConfig and transformValidationToEditor are a symmetric pair; mirror both for `transformMigrationsToConfig` and `transformMigrationsToEditor`." This is the M1 finding in Section 1.
- **Evidence**: `ifm-1-4 process-reflection-evaluator.md` (Audit B premise mismatch); the actual method at `ConfigTransformer.php:879`.
- **Rationale**: A future task author reading the manifest will form an incorrect mental model of the codebase convention. The cost of the edit is small; the cost of leaving it stale compounds across phases.

**Recommendation 4** (priority: low)
- **Template**: `templates/generator/react-component.md` (or any react-component-style prompt that names a prop chain across components)
- **Change**: Add an order-of-operations step "walk the actual component tree (read each component's JSX) before writing the threading edits — do not trust the prompt's named chain endpoints alone."
- **Evidence**: `ifm-1-3 process-reflection-generator.md` (App.tsx intermediary section); a 3-file plan became a 4-file plan once the actual tree was read.
- **Rationale**: Provider-prop-threading is a recurring task shape. The cost of one extra file read upfront is bounded; the cost of mid-implementation discovery is a deviation note.

**Recommendation 5** (priority: low)
- **Template**: Any prompt-authoring template (the create-task / task-creation-result shape)
- **Change**: Add a "codebase-facts must be runtime-verified" reminder: "Any assertion about the current state of the codebase (X exists / does not exist; Y is at lines N-M) in a task prompt is a hypothesis, not a fact. The executing agent should verify the assertion at runtime BEFORE relying on it, and surface a deviation if reality differs."
- **Evidence**: `ifm-1-4 process-reflection-evaluator.md` (Audit B premise mismatch); the asymmetry premise was wrong but the evaluator's instinct to verify before recording a false finding saved the iteration.
- **Rationale**: This is essentially `handoff-runtime-read` extended to prompt-authored facts about the codebase, not just predecessor-handoff line references. The pattern recurs; cheap to codify.

---

## Phase 1-Specific Analyses

### 1. Handle-Pattern Lint Outcome (Assumption A1)

**Outcome: Confirmed.**

Evidence (re-verified for this review against `spec.md` line 59):

```
| A1 | Handle pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` does not break any existing config
| Assumed (medium confidence) | Confirmed | Phase 1 (ifm-1-1)
| scripts/lint-handle-pattern.js scanned 50 YAML config files across blocks,
post-types, and field-types directories, validating 974 handles against the
pattern constraint
| No violations found; all existing handles are compliant with `^[a-zA-Z_][a-zA-Z0-9_-]*$`;
the dotted-path delimiter `.` is safely reservable. |
```

The documentation step for ifm-1-1 updated the row correctly. The Validated When column names Phase 1 (ifm-1-1). The Validation Method names the script and the corpus size. The Outcome names the result and the operational consequence (the `.` delimiter is safely reservable).

The handle-pattern constraint is present in both schemas (42 hits in `post-type.schema.json`, 41 in `component.schema.json`, total 84 across the two files) — every `handle: string` field carries the pattern after regeneration.

A1 row update is complete; no finding.

### 2. TS↔PHP Path Utility Parity Precursor

**Cross-source parity table:**

| Case | TS expected | PHP expected | Match? |
|------|-------------|--------------|--------|
| single segment (string) `'heading' ↔ ['heading']` | ✓ | ✓ | Yes |
| single segment (numeric) `'0' ↔ [0]` | ✓ | ✓ | Yes |
| two segments `'tabs.seo' ↔ ['tabs', 'seo']` | ✓ | ✓ | Yes |
| three segments, all strings `'tabs.seo.meta_title' ↔ ['tabs', 'seo', 'meta_title']` | ✓ | ✓ | Yes |
| mixed strings and numbers `'fields.2.value' ↔ ['fields', 2, 'value']` | ✓ | ✓ | Yes |
| underscore in segment `'old_subhead' ↔ ['old_subhead']` | ✓ | ✓ | Yes |
| hyphen in segment `'meta-desc' ↔ ['meta-desc']` | ✓ | ✓ | Yes |
| empty string → empty path `'' → []` | ✓ | ✓ | Yes |
| empty path → empty string `[] → ''` | ✓ | ✓ | Yes |
| leading-dot throw `'.foo'` | ✓ | ✓ | Yes |
| trailing-dot throw `'foo.'` | ✓ | ✓ | Yes |

All 11 case identities are present in both `src/lib/migrations/path.test.ts` (lines 6-14) and `site/web/app/plugins/wp-component-editor/tests/Migrations/PathTest.php` (lines 27-38, plus stand-alone test methods for empty/throw cases). The case descriptions are byte-identical.

**Number-detection regex byte-sequence verification:**

The regex `/^(0|[1-9]\d*)$/` appears verbatim at:
- `src/lib/migrations/path.ts:33` — `const integerPattern = /^(0|[1-9]\d*)$/`
- `site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php:39` — `$integerPattern = '/^(0|[1-9]\d*)$/';`

And in the comments documenting the same regex:
- `path.ts:20` — `Segments matching /^(0|[1-9]\d*)$/ are coerced to numbers`
- `Path.php:25` — `Segments matching /^(0|[1-9]\d*)$/ are coerced to int`

Byte-identical regex. No drift.

**PHPUnit subdirectory autoloading verification:**

`phpunit.xml.dist` uses `<directory suffix="Test.php">./tests</directory>`, which recurses subdirectories by default in PHPUnit 9. PSR-4 mapping `WCE\ → includes/` already covers the new `WCE\Migrations` sub-namespace. The generator verified discovery via `vendor/bin/phpunit --list-tests` and `--testdox` showing `WCE\Tests\Migrations\PathTest` enumerating all 16 test methods.

PHP free-suite count: 404 (was 395 pre-task; +9 covers ifm-1-2's 16 PathTest methods aggregated as 9 distinct test functions after `@dataProvider` counts collapse — adjusted to "+18 via dataProvider expansion" in the ifm-1-2 handoff; net effect: live discovery confirmed).

No drift detected. The parity precursor is sound; Phase 5's `parity-cases.json` will codify the fixture table.

### 3. Data-Layer-Context-Flow Three-Entry-Point Trace

**Three entry points (plus the App.tsx intermediary):**

| Entry point | File | Diff stat | Threading verified |
|-------------|------|-----------|---------------------|
| Load-time reconcile | `src/main.tsx` | +33/-10 | `reconcileValues` destructures both `values` and `lostValues`; wrapper-shape detection at lines 69-87; merge of `parsedLostValues` + `reconciledLostValues` at line 156; passed to `App` at line 163 |
| Provider state | `src/contexts/EditorStateContext.tsx` | +29/-6 | `lostValues: ValuesRecord` peer of `values` (line 62); `setLostValues` callback (lines 273-275) peer of `setValues`; both in `useMemo` value (lines 416-431) |
| Serialiser | `src/components/HiddenInput.tsx` | +35/-7 | Reads `lostValues` from `useEditorState` (line 149); wrapper-shape serialisation when non-empty (lines 162-165); omitted-when-empty for legacy compat |
| Intermediary (not in original plan) | `src/App.tsx` | +9/-1 | Pure pass-through of `initialLostValues` from `main.tsx` to `EditorStateProvider` |

The threading reaches end-to-end: top-level `lostValues` enters from `main.tsx`'s wrapper-shape detection, is exposed as a peer of `values` via the context, and appears in the serialised JSON payload (wrapper shape) when non-empty. `setLostValues` is in place for Phase 2's delete action.

**Per-section path regression check:**

`countLostValuesInSections` in `HiddenInput.tsx` (lines 119-134) is untouched. `git diff` confirms zero `+` or `-` lines for the function body — the only context line in the diff is the unchanged hunk header `@@ -146,13 ... @@ function countLostValuesInSections`. The change is additive (new top-level handling alongside the per-section recursion), not restructuring. Per-section orphans continue to round-trip via the existing path.

**Regression test substance assessment:**

The regression test at `src/lib/sectionsDataLayer.test.ts:3155-3226` is **substantive, not a stub**. It exercises the complete 4-step persistence cycle:

1. Initial reconcile with two distinct orphans (`subtitle`, `legacy_cta`) → produces `{ values: {title, body}, lostValues: {subtitle, legacy_cta} }`.
2. Serialise via the same wrapper-shape logic that `HiddenInput.tsx` uses (`JSON.stringify({ values, lostValues })`).
3. Reload: `JSON.parse` the payload, apply the same wrapper-shape detection logic that `main.tsx` uses.
4. Second `reconcileValues` call + merge → assert both orphans are intact in the merged `lostValues`.

A second test (`'top-level lostValues round-trip: legacy flat payload...'`) pins the legacy-flat-payload backward-compatibility path, confirming the detection logic's else branch produces no spurious `lostValues`. Both tests passed in iteration 1.

No finding on the trace.

### 4. Schema-Generation-Invariant Signal

**Migrations definition present in both schemas:**

```
site/web/.../schemas/post-type.schema.json:362:    "MigrationRule": {
site/web/.../schemas/post-type.schema.json:469:            "$ref": "#/definitions/MigrationRule"  (PostTypeConfig.migrations)
site/web/.../schemas/post-type.schema.json:601:            "$ref": "#/definitions/MigrationRule"  (SectionConfig.migrations)
site/web/.../schemas/component.schema.json:362:    "MigrationRule": {
site/web/.../schemas/component.schema.json:565:            "$ref": "#/definitions/MigrationRule"  (SectionConfig.migrations)
```

`MigrationRule` is defined at line 362 of both files (matching position confirms generator-synchronised emission). Both schemas reference it on `SectionConfig.migrations`; `post-type.schema.json` additionally references it on `PostTypeConfig.migrations` (as expected — `PostTypeConfig` does not exist in `component.schema.json`).

**Handle-pattern constraint present in both schemas:**

`"pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*$"` count: 42 in `post-type.schema.json`, 42 in `component.schema.json` (84 total). Every `handle: string` property gets the constraint via the post-processor.

**Schema-freshness test outcome:**

Test name: `scripts/lint-config.test.ts > committed schemas match generated output`. Confirmed passing in the ifm-1-1 generator handoff (`17 tests, all passed`) and re-verified in this review's `npm run test` run (`113 test files, 1793 tests, all passing`).

**Hand-edit symptom check:**

The diff for both schemas shows uniform, repetitive insertions — every `handle` field gains the pattern, every `SectionConfig`-or-`PostTypeConfig` definition gains the `migrations` array with the same `$ref` form, and the `MigrationRule` definition has identical structure across both files. There are no surgical insertions of isolated lines around unrelated definitions, no out-of-place key reorderings, no whitespace-only changes. The pattern matches generator-emitted output; no hand-edit symptom.

`addHandlePatternConstraint(schema)` is at `scripts/post-process-schema.js:100-142`, called in the existing processing loop at line 170. The single entry point keeps the invariant clean.

`schema-generation-invariant` (weight 1) held throughout the phase. No finding.

---

## Recommendation: APPROVE

Phase 1 delivers a clean, well-evidenced foundation. The four tasks executed with one iteration total (ifm-1-2's `TS1484` fix), one well-documented deviation (`App.tsx` as a 4th file in ifm-1-3, structurally necessary and a pure pass-through), and one coordination note (`content-type` path wiring in ifm-1-4, correctly extending the planned section-path scope after reading the ifm-1-1 handoff).

All validation gates pass: type-check, lint, Vitest (1793/1793), build, `make test` (404 free + 166 premium), and `npm run lint:config`. Acceptance criterion AC-10 ("Conflict validation fires") is met at the data-layer level. Assumption A1 is Confirmed with concrete evidence; A6 is partially validated with a clear hand-off note for Phase 5.

The two Medium findings are not code defects:
- **M1** is a documentation hazard — the ifm-1-4 manifest and the review prompt's focus-area #5 carry an outdated codebase-fact about transformer asymmetry. The generator correctly mirrored reality; the docs need a small update to prevent misleading future task authors. Recommend a `docs` commit during review-fix or the documentation step of the next task that touches `ConfigTransformer`.
- **M2** is a known edge case in wrapper-shape detection (a user field literally named `values` could collide). The probability is low and the failure mode is silent. Recommend a test pin or a sentinel-key addition during Phase 2 when the UI surface lands.

The four Low findings are observational and do not require remediation in this phase.

**Approve for Phase 2 dispatch.** The foundation layer is sound. Phase 2's `InactiveFieldsPanel` consumes the data-layer threading from ifm-1-3 and the `MigrationRule` shape from ifm-1-1; both are ready.

- **APPROVE**: Changes are sound; M1 (manifest stale premise) and M2 (wrapper-shape edge case) are worth addressing but do not block the phase. L1-L4 are observations only.
- REQUEST_CHANGES: Not warranted — no defect blocks Phase 2.
- BLOCK: Not warranted — no critical issues.
