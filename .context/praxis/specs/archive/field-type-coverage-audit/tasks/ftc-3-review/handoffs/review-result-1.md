# Review Result — ftc-3-review (Iteration 1)

## Summary

Phase 3 review for `field-type-coverage-audit` complete. Phase 3 produced a single implementation task (`ftc-3-1`) that authored a new `FieldTypeConfig` TypeScript interface and threaded it through the schema-generation pipeline (`generate-schema.js`, `check-schema-freshness.js`, `post-process-schema.js`), the shared lint-config loader (`lint-config-core.js`), the lint-config CLI (`lint-config.js`), and the `package.json` npm-script invocation. A new generated artefact (`site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`) was emitted by `npm run generate:schema`, and `npm run lint:config:field-types` now validates all 37 existing field-type YAMLs and exits 0.

The full review report is at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-3-review.md`.

## Verdict

**APPROVE.**

## Key Findings

### Critical / High / Medium

None.

### Low

- **L1**: ftc-3-1's prompt cited "23 existing field-type YAMLs"; the actual directory contains 37. The generator surfaced the discrepancy in Acceptance Reasoning (d) and process-reflection. All 37 validated cleanly; no remediation required. Prevention shape (covered in Recommendations below): prefer non-numeric phrases or live-read counts at prompt-authoring time.
- **L2**: The ftc-3-1 evaluator's Phase X.1 parity-sweep row 6 (`'field-type'` CLI enum + help string in `scripts/lint-config.js`) used a quoted-pattern sweep (`rg -Fn "'field-type'"`) that under-counts when the help-string copy is in unquoted prose. The evaluator correctly identified the false-negative, confirmed both sub-edits via direct Read, and rated PASS. No code defect — purely a Phase-X sweep-pattern improvement codified in Recommendations.

### Process Observations

- **Friction**: ftc-3-1's task brief Deliverable Inventory listed six files but did not include `scripts/post-process-schema.js`. The post-process script's hardcoded `schemas` array is load-bearing for `extractValidFieldTypes` (it converts `allOf/if/then` to `oneOf` discriminators that the lint-config loader reads). Without the entry, `npm run lint:config:field-types` returned 37/0. The generator root-caused via schema inspection, applied a one-array-entry fix to `post-process-schema.js`, and recorded it as Deviation 1 (`pre_approved: true, budget_counted: false`). This is a canonical application of the discovery-first lesson — bounded, directly blocking, no architectural drift. Prevention shape: list `post-process-schema.js` as a potential edit target in future schema-pipeline-extension prompts (covered in Recommendations).
- **Friction**: stale "23 YAMLs" count in prompt (see L1).
- **Friction**: Phase X.1 row-6 sweep-pattern false-negative (see L2).
- **Effective pattern**: three-layer cross-source-schema-parity defence held byte-for-byte across all seven canonical surfaces — Layer 1 (six-row prompt directive table), Layer 2 (verbatim runtime reads + old_string/new_string verification), Layer 3 (Acceptance Reasoning enumeration with per-row `rg -Fn` counts). Independent-defence agreement held between the evaluator's Phase X.1 sweep and the reviewer's Appendix A.1 re-sweep (8/8 rows PASS in both tables).
- **Effective pattern**: schema-generation-invariant closure via two-step verify (`generate:schema` then `check:schema`) — the generated `field-type.schema.json` landed as an untracked NEW file in `git status` (never as a modification to a pre-existing file). The Vitest schema-freshness assertion (`scripts/lint-config.test.ts > committed schemas match generated output`) is the regression net and currently passes.
- **Effective pattern**: discovery-first override clause worked as designed. The post-process-schema.js fix was bounded (one array entry), directly required by the primary verification target, and resulted in zero failed lint runs once applied. No deferral; no fragmented audit trail.

### Lessons Applied (ftc-3-1)

- **`schema-generation-invariant` (weight 1)** — verified applied. `field-type.schema.json` is a NEW generated file; never hand-edited. Independent `generate:schema` + `check:schema` re-run produces "Schemas are up to date." with zero `git status` drift. The Vitest schema-freshness assertion passes.
- **`cross-source-schema-parity` (weight 5)** — verified applied. Three-layer defence held; eight canonical-surface parity rows all PASS in both the evaluator's Phase X.1 sweep and the reviewer's Appendix A.1 re-sweep. The post-process deviation was itself a parity gap; fixing it restored full pipeline parity. This is the second clean replication in this spec (after Phase 2's diagram + template work).
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)** — verified applied. The post-process-schema.js fix was a textbook application — bounded, directly blocking primary verification target, no architectural drift. Properly classified `pre_approved: true, budget_counted: false`; meta-counter `current_count: 0` correctly unchanged.

### Validation Results

| Check | Status | Notes |
|---|---|---|
| Type-check | PASS | `tsc -b --noEmit` exit 0 |
| Lint | PASS | `eslint .` exit 0 |
| Tests | PASS | 130 files / 2035 tests / exit 0; schema-freshness assertion green |
| `generate:schema` | PASS | All three schemas emitted; post-processing applied |
| `check:schema` | PASS | "Schemas are up to date." exit 0; no drift on independent re-run |
| `lint:config:field-types` | PASS | 37/37 pass; exit 0 |

### Appendix A — Schema Pipeline Parity Audit

All five sub-checks PASSED:

- **A.1** Cross-source identifier sweep: 8/8 rows PASS. Row 6 (CLI enum + help string + error message) carries a NOTE about the quoted-pattern false-negative; direct Read confirms all three sub-edits at lines 13, 17, 18 of `scripts/lint-config.js`. Independent-defence agreement with the evaluator's Phase X.1 table (identical PASS verdicts and identical NOTE).
- **A.2** Schema-freshness closure: `generate:schema` + `check:schema` both exit 0 on independent re-run; `git status` clean (no drift). Vitest `committed schemas match generated output` assertion passes.
- **A.3** Lint-config closure: `lint:config:field-types` 37/37 pass exit 0. Outcome A (no YAML fixes needed after the post-process deviation was applied).
- **A.4** Spec acceptance closure: AC #3 and AC #4 both MET (`field-type.schema.json` exists; freshness gate green; lint validation routed through `--schema=field-type`).
- **A.5** Assumption A6 status update: spec.md row A6 updated to `Confirmed` / `Phase 3 (ftc-3-1)` / cites freshness-run validation method / outcome describes friction-free integration. Documentation Step 3a discipline held.

## Recommendations (low priority follow-ons; do not block)

1. **`generator/general.md` (or new `generator/schema-pipeline-extension.md` variant if recurrence justifies).** Add a "Schema-pipeline checklist" note enumerating the six scripts/files that gate schema-target correctness: `generate-schema.js`, `check-schema-freshness.js`, `lint-config-core.js`, `lint-config.js`, `package.json`, `post-process-schema.js`. Evidence: ftc-3-1's post-process discovery cost one extra pipeline iteration.
2. **`evaluator/prompt.md` (Phase X sweep block).** Add a sweep-pattern guidance line: "For identifiers that appear in both code (quoted) and prose (unquoted), use the unquoted-form pattern with fallback Read confirmation. Align expected-hits annotations to the sweep pattern's actual matching shape." Evidence: ftc-3-1 evaluator row-6 false-negative.
3. **Task-author skills (`create-tasks`/`create-spec`).** Prefer non-numeric phrases for file-count references in prompts, or perform a live-read at prompt-authoring time. Evidence: ftc-3-1 prompt cited 23 YAMLs; actual was 37.
4. **Lesson `schema-generation-invariant`.** Promote weight from 1 to 2. Evidence: ftc-3-1 is the second independent successful application across distinct schema-pipeline tasks (origin: cef-5-2 iter-1; first re-application: ftc-3-1). Strict reading of the lesson's promotion criterion is "another task independently makes the same mistake" (which has not happened), but the softer reading — "successful application across a second distinct task validates the discipline as repeatable, warranting weight 2 (established)" — is the recommended interpretation here. Promoting to weight 2 strengthens its prescription on future schema-touching tasks.

## Files Reviewed

- `src/types/index.ts` (new `FieldTypeConfig` interface, lines 1253–1291)
- `scripts/generate-schema.js` (third `schemas` array entry)
- `scripts/check-schema-freshness.js` (third `schemaFiles` entry + third `execSync` block)
- `scripts/lint-config-core.js` (JSDoc union extension)
- `scripts/lint-config.js` (CLI enum + help string + error message)
- `scripts/post-process-schema.js` (third `schemas` array entry — Deviation 1)
- `package.json` (`lint:config:field-types` invocation)
- `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` (generated artefact — top ~20 lines for shape sanity)
- `.context/praxis/specs/field-type-coverage-audit/spec.md` (Acceptance Criteria + Assumption Validation Log row A6)
- `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` (ftc-3-1 + ftc-3-review entries)
- `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml` + `session-006.md`
- All eight handoff artefacts under `tasks/ftc-3-1/handoffs/` (task-creation, generator, evaluator, documentation, three process-reflections, index)
- `tasks/ftc-3-1/manifest.yaml`
- `.context/praxis/lessons/schema-generation-invariant.md`
- `.context/praxis/lessons/cross-source-schema-parity.md`
- `.context/praxis/lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md`
- `.context/praxis/lessons/index.yaml`

## Next Action

Mark `ftc-3-review` as `status: passed` in the task index; advance `next_task` to `ftc-4-1` (Phase 4: Loader Error Surfacing, which depends on the new committed `field-type.schema.json`). Commit Phase 3 closure.
