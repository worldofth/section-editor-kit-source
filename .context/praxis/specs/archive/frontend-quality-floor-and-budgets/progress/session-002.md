## Session 2 - 2026-08-07T00:00:00Z

### Task: qfb-1-2 - Transclude prose craft-floor into the design-contract generator
**Status**: passed
**Complexity**: 4hr

### What was done

The generator extended `scripts/generate-design-contract.mjs` to append a prose craft-floor body below the detector-readable frontmatter value layer. The implementation read the predecessor task qfb-1-1's handoff to understand the contract shape and value-layer decisions, then located the append point via structural markers (the `computeArtifacts` function and the `BODY` constant comment) rather than line numbers.

Three prose blocks were transcluded verbatim from brand sources using a deterministic read-fresh-every-call pattern (default parameters in `computeArtifacts` read the files from disk on each invocation):

1. **Brand rules** (`.context/brand/subjects/wp-component-editor/system/rules.json`) — 24 rule-bearing components including `_global`, each rendered as a `### {id} — brandWeight: {brandWeight}[, tier: {tier}]` heading followed by `**Do:**`/`**Don't:**` bullets with statement and example text copied unmodified from the parsed JSON.

2. **Banned vocabulary** (`.context/brand/subjects/wp-component-editor/system/voice.yaml`, `terminology-bank.banned` list) — all 19 terms rendered as a flat bullet list in source array order, no reordering or truncation.

3. **Distilled principles** (`.context/brand/subjects/wp-component-editor/sessions/distilled-principles-v1.md`) — literal byte-for-byte substring extraction from the preamble through the four principles with their full `*Junior-designer test*`/`*Pass*`/`*Fail*`/`*Rationale*` sub-blocks, with trim-only post-processing. Extraction markers throw descriptive errors if not found, preventing silent truncation on future source edits.

Each block sits under a `## <heading>` section with a `_Source: \`<path>\`_` attribution line per the requirement that transcluded blocks be attributable to their source file. The `BODY` constant was replaced by `BODY_HEADER` (the fixed opening prose) and a `renderBody` function orchestrating the three block-renderers.

The frontmatter value layer (colors as hex, typography scale, rounded set) is byte-identical to qfb-1-1's output — the append is additive, not a rewrite. The generator's `resolveLightColors`, `buildTypographyScale`, `buildRounded`, `renderFrontmatter`, `main()` functions and the is-main guard remain unchanged.

### Files changed (git-tracked)

- `scripts/generate-design-contract.mjs` — added `RULES_PATH`/`VOICE_PATH`/`PRINCIPLES_PATH` constants, a `js-yaml` import, four new functions (`renderRulesBlock`/`renderBannedTermsBlock`/`extractPrincipleSetBlock`/`renderBody`), and extended `computeArtifacts`'s signature to accept three new optional params with file-read defaults; `BODY_HEADER` replaces the static `BODY` constant.
- `.context/frontend/subjects/wp-component-editor/design-contract.md` — regenerated via `npm run generate:design-contract`; frontmatter (23 color keys, 9 typography.scale keys, 4 rounded keys) byte-identical to qfb-1-1's output; body now carries the three transcluded sections (24 components with rules, 19 banned terms, preamble + four principles with full sub-blocks).

### Assumption Validation Log audit

Checked the Assumption Validation Log in `spec.md` against the task scope. A4 ("The single-file dual-audience contract coexists with the detector's YAML-subset parser") was partially exercised by qfb-1-1 and remains in that state (Pending/partial, validated when Phase 1 qfb-1-1). The prose body transclusion does not touch the frontmatter value layer, so A4's state is unaffected. A1 (flatten step), A2 (five-axis orthogonality), A3 (budget values), A5 (out-of-box expression), and A6 (delight budgeting) are Phase-2+ or out-of-scope for Phase 1 and were not revisited. No rows required updating.

### Lessons Applied

**`schema-generation-invariant` (weight 3)** — The generator was run twice and the outputs diffed byte-for-byte to prove idempotence. No timestamps, no input-dependent-but-unstable code paths (JSON/YAML parsing preserves source key order, string-slice extraction is pure). Evidence: idempotence assertion confirmed at the shell and verified independently by the evaluator (checksums match, exit code 0 on re-run).

**`handoff-runtime-read` (weight 5)** — Read `qfb-1-1/handoffs/generator-result-1.md` (the sole iteration of qfb-1-1, confirmed by progress/index.yaml) before editing, to understand the contract trio and value-layer decisions. Re-read the live `scripts/generate-design-contract.mjs` and located the append point via structural markers (the `computeArtifacts` function, the BODY constant comment) named by the task prompt, not by line number. Evidence: the live file's `BODY` constant carried an inline comment placed there by qfb-1-1 anticipating this task's edit, confirming marker-based location was exact.

**`test-failures-never-out-of-scope` (weight 5)** — Ran the full validation gate after implementing: `npm run type-check` (clean), `npm run lint` (clean), `npm run check:design-contract` (exit 0, "up to date"), `npm run test -- --run` (132 test files, 2080 tests, all passing, including the freshness test and A4-inertness assertions in `generate-design-contract.test.ts`). Evidence: green-gate confirmation at the shell; the evaluator independently re-ran all checks and confirmed no regression.

### Validations

- Type-check: PASS
- Lint: PASS
- Tests: PASS (2080/2080 tests, including 7/7 on the generator test)
- Check design-contract: PASS (exit 0, "design-contract.md is up to date")

### Diagrams

The task's diagram array references `architecture/frontend-quality-floor-flow.md`, but this file does not exist in the repo. Per the task prompt, this diagram is expected to show Phase 1's contract node now fully realised (value layer + prose body). Since the diagram file is not present, no evaluation or update can be performed at this time. The diagram may be created in a future task or the reference may need to be resolved.

### Next action

All Phase 1 implementation tasks are now complete (qfb-1-1 and qfb-1-2 both passed). The next pending task with satisfied dependencies is `qfb-1-review` (Phase 1 review task).
