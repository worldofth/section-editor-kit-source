---
task_id: ftc-8-1
authored_by: opus
authored_at: 2026-05-27
phase: 8
---

# Task Creation Result — ftc-8-1

## Task overview

- **ID**: ftc-8-1
- **Title**: Extend free-tier kitchen-sink with all currently-absent free-tier field types
- **Phase**: 8 — Extend Kitchen-Sink
- **What it accomplishes**: Closes the kitchen-sink-coverage gap in the field-type-coverage-audit spec for free-tier field types. Adds 26 (or 27, including the Phase 7.5 reclassifications of block-padding/link/icon) field types to `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`, extends `tests/e2e/free/kitchen-sink.spec.ts` Chain 4 + Chain 4.3 with per-field Layer 1 / 2 / 3 assertions, and (optionally) extends Chain 1 with a fixture-coverage check or a UI-driver round-trip. The deliverable proves that every free-tier field type's data round-trips intact through the React → REST → fragments-render pipeline, pinning the coverage at Layer 2 (the load-bearing layer per `playwright-spec-multi-layer-assertion-shape`).

## Template catalogue patterns referenced

### Generator: `playwright-kitchen-sink.md` (combined with `generator/general.md`)

The kitchen-sink template's Serial-Chain Discipline, per-chain afterAll cleanup, timestamp-suffixed-handle rule, 60s chain-split heuristic, and multi-layer assertion shape apply verbatim to this chain-extension. The general.md template is pulled in for the fixture YAML edit (the fixture is structural input to the spec, not a spec itself — different concerns).

**Adaptations from `playwright-kitchen-sink.md`**:
- Added explicit "Extension Scope" section enumerating the 26-27 field types in scope (vs `generator/scope.md`'s canonical list).
- Added "Predecessor Output" section briefing ftc-1-1's coverage-table claim + ftc-5-1/7.5-1's free-tier YAML topology.
- Added "Reachability Check" section operationalising `regression-net-chain-pair-and-reachability` per field — React component exists, YAML file exists in free dir, Blade data-dump surfaces value.
- Added "Helper Discipline" section pointing at `tests/e2e/utils/parseHiddenInputWrapper.ts` per `cross-spec-test-helper-duplication-silent-drift`.
- Added "Bundle Rebuild Precondition" section per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5).
- The latitudinal-decision-points discipline from the template applies verbatim: Chain 1 shape (read-only fixture-coverage check vs UI-driver round-trip), chain-split heuristic, environmental-omit-vs-skip per chain.

**Rationale for combining**: The fixture YAML edit is the structural prerequisite for the spec extension to land; treating them as one deliverable from one prompt prevents the schema-parity gap that would otherwise emerge from authoring them in two pipelines.

### Evaluator: `evaluator/prompt.md` with Playwright-Dispatch Variant

- Full TypeScript mechanical suite (type-check / lint / test / build) applies.
- PHP test gate stripped (no PHP edits).
- Browser phase uses Playwright-Dispatch Variant per `evaluator/prompt.md` Phase 2 — the deliverable IS a Playwright spec, so the validation runs the spec against the free Docker site.
- Added Phase 3 task-specific audits: Extension Scope Coverage (A.1), Cross-Source Schema Parity (A.2), Helper Discipline (A.3), Reachability Annotation (A.4), Validations-Array Correctness (A.5), Layer-2-as-bug-surfacer (A.6).
- Pre-dispatch Docker preflight, bundle-freshness check, and post-dispatch cleanup-invariant verification are mandatory.

### Documentation: `documentation/standard.md`

- Standard variant (no significant deviation expected from the planned approach).
- Task-specific adaptations: A-row audit notes that A5 is the load-bearing claim this task consumes; deviation meta-counter rules for the three potential deviation surfaces (Layer-2 production bug, reachability gap, latitudinal decisions); commit type default `test` with `fix` escalation if a production bug was fixed in scope.

## Validations rationale

`validations: [type-check, lint, test, build, browser]`

- `type-check`: the spec file is `.ts`; type-check enforces correctness.
- `lint`: ESLint catches stylistic regressions in the spec file.
- `test`: Vitest suite runs (unit tests; unrelated to this task but required to remain green per `test-failures-never-out-of-scope`).
- `build`: production bundle must build (required for the Playwright dispatch's React rendering — per `bundle-rebuild-precondition-for-typescript-regressions`).
- `browser`: the Playwright dispatch validates the kitchen-sink scenario against the free Docker site. The "browser" key here means the evaluator runs a browser-driven check; the Playwright-Dispatch Variant of `evaluator/prompt.md` Phase 2 codifies the dispatch shape.

Confirmed `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`, and the Playwright dispatch commands are present in `.context/praxis/config/commands.json`.

## Prompt design choices

- **`scope.md` static context file**: The 26-27 field-type list is mechanical and easy to drift if the generator re-derives from the coverage table cell-by-cell. Pinning the list in a static-context file prevents drift and gives the evaluator a stable reference for the Extension Scope Coverage Audit.
- **`field-type-yaml-recipes.md` static context file**: Each field type has a minimum-shape recipe (label / handle / type + any options block). Without recipes, the generator would re-derive shapes from `field-type.schema.json` plus the live YAML exemplars on every field — wasteful and error-prone. The recipes pre-codify the per-field shape with the canonical fallback rule ("read the live YAML if a recipe is ambiguous").
- **No predecessor handoffs as static context files**: The generator reads them at runtime via `Glob` per `handoff-runtime-read` (weight 5) — pinning a snapshot would invite drift.
- **No working-directory token in any prompt**: The literal absolute path `/data/projects/wp-component-editor/` is substituted in every prompt per the create-next-tasks skill's working-directory-substitution rule.

## Concerns and risks

1. **Chain 1 shape decision is genuinely ambiguous**. The kitchen-sink Chain 1 currently writes a brand-new throwaway YAML and asserts on the saved file. Extending it to drive the field-builder UI for every field type is non-trivial (the UI's accessible-name discipline per field is uncertain). The lower-friction alternative — a Chain 1.0 fixture-coverage check that reads the committed `kitchen-sink-free.yaml` and asserts the `type:` markers — is structural but loses the UI-round-trip property that distinguishes Chain 1 from a pure YAML lint. Either choice is legitimate; the generator is asked to pick and record the rationale.

2. **Blade template data-dump completeness is unverified**. The Chain 4 Layer-3 assertion depends on `kitchen-sink-free.blade.php` including the `_test-data-dump.blade.php` partial AND that partial emitting every top-level key. If the Blade template only emits a hardcoded subset, the Chain 4 Layer-3 assertion for new fields will silently fail or require an annotation. The prompt's Reachability Check section names this explicitly; the generator is expected to verify before authoring.

3. **Wall-clock budget risk**. The kitchen-sink-free spec currently runs in well under 60s per chain (Phase 7 measurement: 5.1% utilisation, 19.5x headroom). Adding 26 field types could push Chain 4 toward the 60s split threshold. The generator is asked to measure per-chain wall-clock and record the split decision; this is a latitudinal-decision-points record, not a blocker.

4. **Coupling risk to ftc-8-2**. ftc-8-2 extends the premium-tier kitchen-sink and may discover a pattern (e.g., a shared helper, a mu-plugin extension) that ftc-8-1 should also adopt. ftc-8-2 explicitly notes that its dispatch may surface a re-write opportunity for ftc-8-1's spec; if so, that re-work is a follow-up review-fix iteration, not an in-task re-author.

5. **Thin validation coverage for layout fields**. Children / tabs / repeater nesting is exercised at "one level deep" per the field-type-yaml-recipes; this is sufficient for kitchen-sink coverage (we're asserting the field type exists and round-trips, not the depth of nesting). If a layout field exhibits a regression that requires deeper nesting to surface, that's grounds for a follow-up spot-check task, not a Phase 8 expansion.

## Lesson alignment

The task's prescribed lessons (from `tasks/index.yaml`):

- `playwright-spec-multi-layer-assertion-shape` (weight 4) — embedded in the prompt's Step 4 (extend Chain 4 with Layer 1 + Layer 2 + Layer 3 per new field) and the Reachability Check section (don't author dead assertions).
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — embedded as a dedicated section in the prompt; evaluator confirms freshness via `stat -c "%y %n"` against modified `.ts` files.
- `regression-net-chain-pair-and-reachability` (weight 4) — operationalised in the prompt's Reachability Check section with three concrete checks (React component, YAML file, Blade data-dump).
- `cross-spec-test-helper-duplication-silent-drift` (weight 4) — embedded as Helper Discipline section pointing at `tests/e2e/utils/parseHiddenInputWrapper.ts`; evaluator runs grep audits (`$wceWrapper`, `topLevelKeys`) to surface any new inline copies.

Additional lessons applied not in the prescribed list but enabling-discipline:

- `cross-source-schema-parity` (weight 5) — the three-source parity rule (fixture handle = Chain 4 sectionValues key = Chain 4 Layer-3 toMatchObject key) is encoded as the Step 2 Cross-Source Schema Parity section.
- `fixture-isolation-for-round-trip-tests` (weight 5) — Chain 1 timestamp-suffixed handles and Chain 4 REST cleanup are enforced verbatim per the kitchen-sink template's inherited discipline.
- `regression-net-layer-2-surfaces-real-production-bugs` (weight 4) — the prompt explicitly authorises fix-in-scope if a Layer-2 / Layer-3 assertion surfaces a real bug; the evaluator's Phase 3.6 audits the response.
- `test-failures-never-out-of-scope` (weight 5) — evaluator's Phase 1 explicitly invokes this in the type-check / lint / test failure-handling clause.

## Catalogue feedback

- The combination of `playwright-kitchen-sink.md` for the chain-extension shape + `generator/general.md` for the fixture YAML edit is the second time in this spec that two templates were combined for a single deliverable (the first was ftc-7.5-1's combination of `refactor.md` with implicit `config-file-edit.md` mechanics for the build-profile YAML edits). If this combination recurs for ftc-8-2, propose a new catalogue pattern `playwright-kitchen-sink-with-fixture.md` that codifies the two-source extension shape.
- The Reachability Check section's three-check shape (React component / YAML file / Blade data-dump) is the operationalisation of `regression-net-chain-pair-and-reachability` for kitchen-sink extensions. If a third kitchen-sink extension task in the future needs the same shape, propose extending `playwright-kitchen-sink.md` itself with a Reachability Check subsection.
