# Task Creation Result — ifm-5-1

## Task overview

ifm-5-1 authors the canonical shared parity fixture for the inactive-fields-and-migrations spec's Phase 5: a JSON file at `tests/fixtures/migrations/parity-cases.json` carrying the 15 transform-case enumeration from ifm-3-1's TypeScript runner test, plus a parameterised extension to `src/lib/migrations/runner.test.ts` that reads the fixture and asserts each case via `it.each`. The fixture is the language-neutral contract the PHP runner in ifm-5-2 will be tested against — both languages read the same file; byte-identical agreement is the parity proof.

This task fills the seed-the-discipline gap in Phase 5. Without a single canonical fixture, ifm-5-2 would re-encode the cases in PHP and any drift between the two test enumerations would be silent. The shared file plus the canonical-source pin sentence (carried into both the fixture's `_meta` block and the TS test file's leading comment, and required to appear in the PHP test class in ifm-5-2) operationalises the `cross-source-schema-parity` lesson's three-layered defence: prompt directive enumerates the parity surfaces; static-context files quote the canonical text verbatim; evaluator confirmatory grep verifies the pin at three locations. The pattern is the canonical use case for this lesson at weight 5.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md` (the default backbone for non-React TypeScript work) and combines it with the cross-source-schema-parity discipline structure drawn from `templates/generator/cross-source-parity-table.md`. General is the structural backbone — the task is a TypeScript test extension plus a JSON file authored — and cross-source-parity-table contributes the directive table enumerating byte-identical surfaces and the canonical-source-pin discipline.

The evaluator prompt adapts `templates/evaluator/prompt.md` to a TS-only profile: mechanical checks are `type-check`, `lint`, `test`; PHP, browser, and build phases are stripped entirely (set to `not-applicable`). The qualitative review section is tuned to the fixture-shape gates (`jq` queries) and the canonical-source pin grep — the two load-bearing acceptance checks for the task.

The documentation prompt adapts `templates/documentation/standard.md` directly (not the deviation variant). The task is well-specified: the fixture case enumeration is mechanical (mirror ifm-3-1's 15 cases), the JSON shape is fully pinned by the static context, and the TS test extension is parameterised loader + deep-equality. Standard.md handles the no-deviation closure cleanly; the rare deviation here would be a JSON-encoding asymmetry surfacing in the test extension, which the documentation prompt acknowledges and asks to be quoted verbatim into the progress session.

## Validations rationale

Validations array is `[type-check, lint, test]`.

- **type-check** is included because `src/lib/migrations/runner.test.ts` is modified (TypeScript source). The fixture import + parameterised describe block must compile cleanly with the project's strict + verbatimModuleSyntax tsconfig. Config: `tsconfig.app.json` (confirmed present).
- **lint** is included because the modified test file is in the lint scope (`src/**/*.ts` glob). Config: ESLint (confirmed present at `eslint.config.js` or equivalent).
- **test** is the load-bearing gate. The fixture-driven describe block must pass for all 15 cases — this is the canonical acceptance criterion for the task. Config: Vitest (confirmed present via `npm run test` in `package.json`).
- **build** is excluded — no `.tsx` is modified, no `dist` impact. The fixture is a test artefact, not a runtime artefact.
- **build:free / build:premium** are excluded — same reason.
- **browser** is excluded — no UI changes; no Playwright spec authored or modified.
- **php-test** is excluded — this task does NOT touch PHP. The PHP test that consumes the same fixture is ifm-5-2's deliverable; the `php-test` gate runs there.
- **lint-config** is excluded — no YAML config is modified.

## Prompt design choices

The generator prompt is optimised for **faithful byte-identical reproduction**: the fixture must reproduce ifm-3-1's 15 test cases exactly, without paraphrasing. The prompt instructs the generator to read `runner.test.ts` directly (not the static-context summary) for each case's exact input/expected, and forbids JS-specific values (undefined, Symbol) in the JSON. The three-layered defence is the structural spine: the prompt's "Lessons applied" section explicitly names the cross-source-schema-parity discipline; the three static-context files quote every load-bearing surface verbatim; the evaluator runs confirmatory `jq` and `rg` queries against both the fixture file and the test extension.

Static context files chosen:

- **`generator/predecessor-output.md`** — quotes ifm-3-1's `migrateAfterReconcile` signature, the `MigrationFailure` type, the canonical 15-case enumeration with each case's description, the runner's algorithmic invariants (ARRAY_FIELD_TYPES set, source lookup order, tabs traversal rule), and ifm-3-1's verbatim deviation history (test 11/11b split, iter-2's `return match` fix for case 7d). Without this file the generator would re-derive these contracts from the source files, with predictable drift on case 7d's exact expected failure shape.
- **`generator/fixture-schema.md`** — the JSON shape specification, per-case schema, field-config minimal shapes (JSON-encoded equivalents of `runner.test.ts`'s `textField`/`repeaterField`/`tabsField` helpers), validation gates (the `jq` queries the evaluator runs). Without this file the fixture would likely diverge in shape (per-case object schemas, _meta block omitted, failure-record key order inconsistent).
- **`generator/cross-source-parity-table.md`** — the canonical-source pin sentence (the exact text to copy into both the fixture and the test file), the byte-identical surface enumeration (rule shape, path-segment encoding, transform-effect shape, failure-record shape, sentinel reason strings, ARRAY_FIELD_TYPES, source lookup order, tabs traversal), and the evaluator's confirmatory grep checklist. Without this file the canonical-source pin would likely be paraphrased rather than copied verbatim, and the three-layered defence's grep dimension would silently break in ifm-5-2 when its evaluator searches for the same sentence.

Context files considered but excluded:

- The full `runner.ts` source — the generator reads it directly at runtime via the prompt's instruction to do so; including it as static context would duplicate the canonical source and risk drift if the source file moves. The same applies to `runner.test.ts` and `failures.ts`.
- A separate `integration-sites.md` — the task has only two integration sites (the new fixture file and the extension to `runner.test.ts`); both are specified in the prompt. A separate file would dilute signal.

## Concerns and risks

- **Fixture-case ordering drift**: the 15 cases must appear in the exact order 1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b. The prompt and the static context both name the order, but the generator may reasonably sort alphabetically (placing 11b after 11 lexically is the same; placing 7a/b/c/d before 8 is correct; the risk is the 11/11b position relative to 10). The evaluator's case-name enumeration `jq` check catches this, so the risk is iteration cost not silent drift.
- **Field-config minimal shape divergence**: the fixture's `fieldConfigs` must exactly match the JSON-encoding of `runner.test.ts`'s helper-produced field configs. If the generator paraphrases (e.g., omitting the `label` field), the runner's `resolveFieldConfig` doesn't care (it keys on `handle`), so the TS test passes — but the PHP runner in ifm-5-2 may rely on `label` being present, or its own `json_decode` may surface a different field ordering. The static-context schema pins this exactly; the risk is the generator deciding to "simplify" the shape.
- **Canonical-source pin verbatim discipline**: the pin sentence contains a `↔` character (U+2194 LEFT RIGHT ARROW). If the generator types it as `<->` or `<=>` or any other approximation, the evaluator's `rg -F` grep fails. The static-context file quotes the sentence verbatim and the prompt emphasises "copy from `cross-source-parity-table.md`" — the risk is non-zero but addressable in the iterate loop.
- **JSON validity edge case**: the fixture's `expected.lostValues: {}` must encode as a JSON object (not an array). PHP's `json_encode([])` emits `[]`; if the fixture had a PHP author this would be a gotcha. Since the fixture is hand-authored in TS, the gotcha is reversed: any TS author copying `JSON.stringify({})` directly yields `{}`. The static-context file flags this dimension; risk is low.
- **TS test loader pattern committed to `readFileSync + JSON.parse`**: the prompt commits the generator to the `readFileSync + JSON.parse` pattern as the default, and only allows switching to the `import ... with { type: 'json' }` pattern if BOTH existing-precedent and `resolveJsonModule: true` are explicitly verified at runtime. The codebase appears not to use the JSON import pattern in tests, so the default path is overwhelmingly likely. Risk of type-check iteration cost is therefore minimal — the prompt's strengthened wording (Phase 5 review L1 fix) closes the choice-not-commitment defect the original draft carried.

No predecessor task is missing — ifm-3-1 (TS runner) and ifm-1-2 (path utility) are both complete and their handoffs are read by the generator. The validation suite is adequate for the task's complexity (~1hr).
