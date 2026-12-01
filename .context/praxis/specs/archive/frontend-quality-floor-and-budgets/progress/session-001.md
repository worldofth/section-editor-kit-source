## Session 1 - 2026-08-07T00:00:00Z DEVIATION SESSION

### Task: qfb-1-1 - Author generate:design-contract value-layer generator + freshness test
**Status**: passed
**Complexity**: 4hr

### What was done

The generator authored a deterministic `generate:design-contract` pipeline cloning the `generate-tokens` pattern: a pure `computeArtifacts({ tokensText })` function reads brand's committed `tokens.json`, resolves semantic light roles to literal hex, extracts typography scale and rounded values, and renders the three flat maps as YAML frontmatter followed by a prose placeholder body. The artefact emitted to `.context/frontend/subjects/wp-component-editor/design-contract.md` (23 resolved colours, 9 typography scale steps, 4 radii including pill at 9999px).

A synchronous checker (`scripts/check-design-contract-freshness.js`) recomputes the contract in memory and diffs against the committed file, using the exit-code contract: exit 0 (up-to-date), exit 1 (stale, file missing or mismatched), exit 2 (computation failed, e.g. malformed tokens.json). A vitest freshness test shells the checker and distinguishes the exit-code cases, plus two supplementary assertions: an in-process idempotence check (pure function called twice on unchanged input produces byte-identical output), and a direct `parseYamlSubset` round-trip proof using the real detector's parser against the generated frontmatter, verifying unknown-key inertness.

Wiring: `generate:design-contract` and `check:design-contract` added to `package.json` next to the tokens pipeline; `check-design-contract` added to `.context/praxis/config/commands.json` validation block.

Validations: type-check ✓, lint ✓, test ✓ (132 test files / 2080 tests passing, including the new 7/7 tests in `generate-design-contract.test.ts` and pre-existing `generate-tokens.test.ts` regression confirmation).

### Deviations from Plan

**Expected approach:**
The task called for reusing the token generator's colour alias-resolution logic (per both the task prompt and `frontmatter-contract.md`) and keeping the design-contract generator synchronous and dependency-free.

**Reality required:**
The approach remained intact: export `resolveAlias` as a public function from `generate-tokens.mjs` (previously module-private) so the design-contract generator can call it with an empty palettes object to hit the generic `getByPath` branch, which walks straight to the committed `tokens.json` primitive values. This avoids duplicating alias-walk logic across two files and avoids pulling in the async `@material/material-color-utilities` machinery (which exists solely to *regenerate* CAM16-certain values, a job this task has no need for).

**Why the deviation:**
The prompt's core instruction was "reuse its resolution" — not "clone its resolution" or "rewrite its resolution." The most direct reuse was to export an existing, correct, pure function; it was lower-risk than re-implementing the walk and lower-friction than importing the full MCU pipeline.

**What assumption was wrong:**
None — the assumption was correct (reuse is better than duplication). The deviation is a pre-planned implementation choice named in both `prompt.md` and `frontmatter-contract.md`, not a mid-task discovery.

**What this teaches us:**
Lesson `schema-generation-invariant` explicitly validates determinism at the design level — no timestamps, stable key order, pure-function idempotence — so the generator can focus on correctness rather than guards. The in-process idempotence test in `generate-design-contract.test.ts` caught the determinism commitment early and empirically.

### Disposition Shifts

**Reinforced patterns:**
- Generative artefacts benefit from determinism-first design (no embedded unstable surfaces). Timestamp-free + stable key order + pure function is simpler and less error-prone than conditional-rewrite guards.
- The `generate-tokens` pattern (side-effect-free recompute checker, exit-code contract, vitest freshness test) is sufficiently general to clone into new generators without modification.
- Lesson `test-failures-never-out-of-scope` holds: the full 2080-test green gate was run to confirm the `resolveAlias` export addition didn't regress the token pipeline (and didn't). Not just running the new test file in isolation.

**Challenged patterns:**
- None identified.

**New patterns emerged:**
- The `parseYamlSubset` round-trip test in `generate-design-contract.test.ts` demonstrates how to prove assumption A4 (detector's YAML-subset parser coexists with unknown-key inertness) early and mechanically, without waiting for Phase 2's live-detector integration. This pattern can be borrowed for other multi-audience generated files.

### Assumption Validation Log Audit

Reviewed `spec.md` for the Assumption Validation Log section — confirmed present at lines 46-55 with rows A1-A6.

**A4 evaluation (the row most relevant to this task):**
A4 asserts "The single-file dual-audience contract coexists with the detector's YAML-subset parser — unknown keys ignored."

The evaluator's Phase T4 exercised the real detector's `parseFrontmatter` and `normalizeDesignSystem` against the emitted contract's frontmatter and confirmed:
- `parseFrontmatter` OK, top-level keys `['colors', 'typography', 'rounded']` parsed.
- `normalizeDesignSystem` OK, allowedColorKeys size 20 (dedup from 23 emitted due to identical resolved hex values).
- Unknown sibling key test: appending a `"meta"` key did not throw or affect the parser's state.
- No unresolved DTCG aliases (`{sek.*}`) reached the file (sweep clean).
- No spacing key present (sweep clean).

**Disposition: Partial evidence recorded at Pending status.**
This is the first exercise of A4 (the detector coexistence). The evidence is genuine but scoped to the contract's frontmatter alone: the detector was fed the emitted file, parsed it successfully, and remained inert to unknown keys. However, A4 is only *fully* validated when Phase 2 (qfb-2-1, "Detector floor integration") feeds the detector real rendered DOM from variants and confirms unknown-key inertness and all five detector fundamentals (contrast, gradient-text, tiny-text, cramped padding, glow, bounce easing, palette) on a known-bad fixture. Phase 1 proves the frontmatter shape coexists; Phase 2 proves it survives the live detector pipeline end-to-end.

**Updated `spec.md` row A4:**
- Validated When: Phase 1 (qfb-1-1) — partial
- Validation Method: Evaluator T4 round-trip: `parseFrontmatter` + `normalizeDesignSystem` against emitted contract frontmatter; unknown-key inertness confirmed via synthetic appended key test
- Outcome: The frontmatter shape parses correctly and the detector's parser remains inert to unknown top-level keys (`"meta"` test proved this); five frontmatter keys emit (`colors`, `typography`, `rounded`); awaits Phase 2 live-detector integration against rendered variants for full validation

**A1, A2, A3, A5, A6 disposition:**
These rows are not exercised by Phase 1. A1 (flatten step reliability) and A2 (five expressive axes orthogonality) depend on Phase 2+. A3 (leveled budget values producibility) depends on Phase 2+ and Phase 3. A5 (out-of-box expressibility) depends on Phase 2+. A6 (delight budgetability) depends on Phase 4+. No status changes recorded for these rows this phase.

### Deviation Recording

**Task-level deviation entry** (qfb-1-1 → deviations array):
- description: "Exported `resolveAlias` from `generate-tokens.mjs` (previously module-private) to enable design-contract generator to reuse colour alias-resolution without duplicating logic or importing async MCU machinery."
- pre_approved: true
- budget_counted: false
- rationale: "The task prompt explicitly instructs reusing the token generator's resolution (prompt.md + frontmatter-contract.md). Exporting an existing pure function is the minimal, lowest-risk reuse mechanism that avoids drift-prone duplication while keeping the design-contract generator synchronous and dependency-free. Verified via full test suite green (2080 tests including pre-existing generate-tokens.test.ts) that the export addition caused no regression."

**Meta-level deviation tracking:**
current_count remains 0 (this deviation is pre_approved + budget_counted: false, so does not increment).
tasks_with_deviations remains [] (no budget-counted deviations recorded).

### Diagram Evaluation

The task index names `diagrams: [architecture/frontend-quality-floor-flow.md]`. Attempted to read this file — it does not yet exist in the repo. This diagram is listed as a reference artifact for the phase (prescribed in the spec's Architecture Overview) but has not yet been created. The spec describes the flow prescriptively (Phase 1 realises the "contract" node); once the diagram file is created, Phase 1's delivery (the generated contract) should align with the contract node of that flow. No immediate action required — the diagram is out-of-scope for Phase 1 documentation, but will be reviewed when created.

### Lessons Applied

**`schema-generation-invariant` (weight 3)** — Evidence: the generator is deterministic by construction (no embedded timestamp, stable key order via fixed-order `LIGHT_COLOR_ROLES` / `TYPOGRAPHY_SCALE_KEYS` / `ROUNDED_KEYS` arrays, pure-function idempotence via `computeArtifacts` called twice with identical output). Proof: (1) shell double-run checksum match (T1 idempotence in evaluator); (2) in-process vitest idempotence assertion in `generate-design-contract.test.ts` (line 72 approx: `computeArtifacts` called twice, output `toBe` identical); (3) no timestamp anywhere in the contract (unlike token pipeline's `notes[0]` handling).

**`test-failures-never-out-of-scope` (weight 5)** — Evidence: full validation gate run at the end (`npm run type-check`, `npm run lint`, `npm run test -- --run`): 132 test files / 2080 tests all passing. The tree was green at HEAD before the generator started, and remains green after. Specifically: `scripts/generate-tokens.test.ts` regression-checked (export addition caused no regression); new `scripts/generate-design-contract.test.ts` 7/7 passing; all other suites unaffected. The discipline manifested as a confirming gate run (no pre-existing red to fix), but the run was full-suite rather than cherry-picked to catch any hidden regression from the `generate-tokens.mjs` edit.

### Next action

Task qfb-1-1 passed. The design-contract generator/checker/test trio is ready, Phase 1 value-layer is emitted, and assumption A4 has partial evidence (frontmatter coexistence confirmed; awaits Phase 2 live-detector integration for full validation). Next task: qfb-1-2 (Transclude prose craft-floor into the design-contract generator).

---
