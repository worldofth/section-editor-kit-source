# Review — ifm-1-review: Phase 1 review

You are conducting a phase review of Phase 1 (Foundation & schema) of the `inactive-fields-and-migrations` spec. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Follow that template's full procedure — context loading, analysis dimensions, severity categorisation, re-review verification (if a previous report exists). This task-specific prompt adds Phase 1 focus areas and a phase-specific appendix.

## Pipeline position

You are the FIRST step of a four-step review pipeline:

1. **review** (this step) — produce the review report at `reviews/phase-1-review.md`.
2. **human-decision** — the orchestrator pauses, presents your three sections to the human across three sequential decision gates, and writes the decisions to `handoffs/human-decision-result-*.md`. This step runs in the orchestrator's main conversation thread, not as a subagent.
3. **review-fix** — conditional: runs only if the human chose `REQUEST_CHANGES` or `BLOCK` at Decision 1, and applies the scope the human approved.
4. **documentation** — records the review outcome and updates `tasks/index.yaml`.

Your job is to produce the report. You do NOT make the APPROVE/REQUEST_CHANGES/BLOCK decision yourself — your Recommendation at the bottom of the report is advisory; the human-decision step is where the verdict is locked in. You do NOT remediate findings — review-fix does that, and only on findings the human approved.

This separation matters because the three-section spine (Section 1 / 2 / 3) drives the three-gate human-decision step. A report missing Section 2 or Section 3 reduces the human-decision step to a single code-findings vote, silently dropping the lesson and template catalogue decision points.

## The three-section spine — non-negotiable

The review report has three equally prominent sections, in this exact order, followed by a final decision. The template's three-section discipline is non-negotiable; preserve it verbatim:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations**
3. **Section 3 — Template Catalogue Recommendations**

Then a `## Phase 1-Specific Analyses` appendix (named below), then `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not collapse any section. Do not subordinate Section 2 or Section 3 under Section 1. "No new lessons recommended" is a valid Section 2 outcome but Section 2 must still appear with that statement. Same for Section 3.

## Phase 1 tasks under review

- **ifm-1-1** — MigrationRule type + handle pattern + schema regen + handle-pattern lint
- **ifm-1-2** — Path ↔ dotted-string utility (TS + PHP)
- **ifm-1-3** — Top-level lostValues persistence
- **ifm-1-4** — ConfigTransformer migrations round-trip + ConfigLoader conflict validation

Read each task's folder content per the template's context loading procedure (tasks/index.yaml, progress sessions for the phase, task-creation-result handoffs, prior review check, git history, lessons index).

## Phase 1-specific focus areas

Inject these focus areas into the analysis dimensions. They are layered on top of the template's standard dimensions (security, type safety, logic correctness, pattern consistency, performance, test coverage, assumption validation log) — not replacements.

### Focus 1: Handle-pattern lint outcome (assumption A1)

ifm-1-1's `scripts/lint-handle-pattern.js` is the canonical validator for spec assumption **A1** ("Handle pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` does not break any existing config"). Check whether the documentation step updated the Assumption Validation Log in `spec.md` with A1's outcome:

- **All handles compliant** → A1 should be `Confirmed`, with concrete evidence (file count scanned, total handles validated).
- **Violations found** → A1 should be `Challenged`, with each violating file named and the operator-decision path documented.
- **Log not updated** → finding (the spec is the contract; assumption rows must reflect reality).

Read `spec.md`'s Assumption Validation Log section (after Phase 1 has produced clean evidence) and verify the row was updated by the documentation step.

### Focus 2: TS↔PHP path utility parity precursor

ifm-1-2 shipped the `pathToDotted` / `dottedToPath` utility pair in both TypeScript and PHP, with hand-mirrored fixture tables in both test suites. This is the first cross-source-parity surface in the spec; Phase 5's `parity-cases.json` fixture file will codify it. Verify:

- Both test files (`src/lib/migrations/path.test.ts`, `site/web/app/plugins/wp-component-editor/tests/Migrations/PathTest.php`) enumerate the **same canonical fixture cases** with identical inputs and identical expected outputs. Read both files; build a side-by-side table of cases.
- Both implementations encode the **same number-detection regex** (`/^(0|[1-9]\d*)$/`). Sweep with `rg -F '^(0|[1-9]\d*)$' src/lib/migrations/ site/web/app/plugins/wp-component-editor/includes/Migrations/`.
- The PHP test under `tests/Migrations/PathTest.php` actually ran during `make test`. If `phpunit.xml.dist` needed a subdirectory addition for autoloading, confirm the addition exists.

Drift between TS and PHP at Phase 1 is a Medium finding — it widens the Phase 5 parity surface beyond what `cross-source-schema-parity` (weight 5) anticipates.

### Focus 3: Data-layer-context-flow three-entry-point trace

ifm-1-3 applied the `data-layer-context-flow` lesson (weight 5) by threading top-level `lostValues` through three data-layer entry points: load reconcile in `src/main.tsx`, provider state in `src/contexts/EditorStateContext.tsx`, and serialisation in `src/components/HiddenInput.tsx`. Verify:

- All three files were touched by the task (run `git diff --stat` scoped to the phase commit range).
- The threading reaches end-to-end: top-level `lostValues` enters the provider from `main.tsx`, is exposed as a peer of `values` via the context, and appears in the serialised JSON payload. Read each file's diff to confirm.
- The per-section path (`countLostValuesInSections` recursion in `HiddenInput.tsx` lines ~108–134) was NOT regressed. Diff that function specifically; the change should be additive, not restructuring.
- The Vitest-level regression test in `sectionsDataLayer.test.ts` is **meaningful** — it actually pins the persistence round-trip (serialise + deserialise + re-reconcile = orphans intact), not just the reconciler-return shape. Read the test body and assess whether it is substantive or a stub.

A missing entry point is a High finding per the lesson's weight-5 standing. A stub regression test is a Medium finding.

### Focus 4: Schema-generation-invariant signal

ifm-1-1 ran `npm run generate:schema` to regenerate both `component.schema.json` and `post-type.schema.json` in sync. The canonical signal is the `scripts/lint-config.test.ts > schema freshness` test passing. Verify:

- Both schemas show the new `migrations` definition (`rg -F 'migrations' site/web/app/plugins/wp-component-editor/schemas/`).
- Both schemas show the new handle-pattern constraint (`rg -F '"pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*$"' site/web/app/plugins/wp-component-editor/schemas/`).
- The schema-freshness test passes in the test run (check the progress session's evaluator outcome).
- The diff of both schemas looks generator-emitted (added definitions, no surgical hand-edits to surrounding entries).

A hand-edit symptom is a High finding (the lesson's canonical regression).

### Focus 5: Symmetric transformer pattern adherence

ifm-1-4's `transformMigrationsToConfig` / `transformMigrationsToEditor` pair must mirror the existing `transformValidationToConfig` / `transformValidationToEditor` symmetric pair (at `ConfigTransformer.php` lines 297–327 and line 879 respectively). The editor-side method stamps `_id` UUIDs on each entry, which Phase 4's drag-reorder repeater consumes. Verify:

- `transformMigrationsToConfig` exists and mirrors `transformValidationToConfig`'s structure.
- `transformMigrationsToEditor` exists and mirrors `transformValidationToEditor`'s structure (line 879 in HEAD as of Phase 1 dispatch — re-verify against the current file before relying on the line number).
- The editor-side direction stamps `_id` UUIDs on each migration entry (needed for Phase 4's drag-reorder repeater).
- The conflict-validation step in `ConfigLoader.php` raises a clear named exception, names both the config handle AND the conflicting `to` path in the message.

Missing `transformMigrationsToEditor` (asymmetric implementation) is a High finding — Phase 4's repeater expects `_id`-stamped editor-side entries and will not receive them. Missing `_id` stamping inside `transformMigrationsToEditor` is also a High finding for the same reason. Vague error in conflict validation is a Medium finding.

> Historical note: an earlier draft of this prompt asserted "`transformValidationToEditor` does NOT exist" and described the pair as intentionally asymmetric. That assertion was wrong — `transformValidationToEditor` exists at `ConfigTransformer.php:879` as a paired symmetric method. The premise was corrected during ifm-1-review (M1 finding); this section now reflects the actual codebase state. Treat every codebase-fact claim in any prompt as a hypothesis to verify at runtime, not a fact to rely on. See the `handoff-runtime-read` lesson.

## Phase 1-Specific Analyses appendix

After Section 3 (Template Catalogue Recommendations) and before the final Recommendation, add an appendix titled exactly `## Phase 1-Specific Analyses`. The appendix contains the four named verifications above as H3 subsections, each presenting its outcome with concrete evidence (file paths, grep output excerpts, test names). Use this shape:

```markdown
## Phase 1-Specific Analyses

### 1. Handle-Pattern Lint Outcome (Assumption A1)
[Outcome: Confirmed / Challenged / log-not-updated. Evidence: file count, violations enumerated, A1 row state in spec.md.]

### 2. TS↔PHP Path Utility Parity Precursor
[Cross-source parity table: case | TS expected | PHP expected | match? Regex byte-sequence verification. PHPUnit subdirectory autoloading verification.]

### 3. Data-Layer-Context-Flow Three-Entry-Point Trace
[Three entry points enumerated with diff stat / line citations. Per-section path regression check. Regression test substance assessment.]

### 4. Schema-Generation-Invariant Signal
[Schema grep results for migrations + handle-pattern in both schemas. Schema-freshness test outcome. Hand-edit symptom check.]
```

The appendix layers Phase 1's specific verifications without competing with the three-section spine. Section 1 already holds code findings (including those that surface in the appendix); the appendix is the verifier's worked output, not a parallel findings catalogue. If a verification in the appendix produces a finding, that finding ALSO appears in Section 1 — the appendix and Section 1 are not parallel; the appendix is the audit, Section 1 is the finding ledger.

## Lesson alignment verification

Per the template's standard lesson-alignment dimension, for each Phase 1 task with a non-empty `lessons` field in `tasks/index.yaml`:

- **ifm-1-1**: prescribed `[data-layer-context-flow, schema-generation-invariant]`. Check both were genuinely applied and the code evidence confirms it.
- **ifm-1-2**: prescribed `[]`. No specific lesson verification needed beyond universal lessons.
- **ifm-1-3**: prescribed `[data-layer-context-flow]`. The canonical use case — verify per-entry-point evidence in the generator's handoff.
- **ifm-1-4**: prescribed `[]`. No specific lesson verification needed.

If `data-layer-context-flow` was prescribed but the generator's lessons-applied section says "applied" without per-entry-point evidence, flag as a finding even if the code looks clean — the lesson's weight-5 standing demands specific evidence.

## Process observations

Read all `process-reflection-*.md` files in each Phase 1 task's `handoffs/` directory. Aggregate common friction (Bash errors, schema-generator surprises, PHPUnit autoload issues, agent-browser confusion) and effective patterns. Surface in Section 1's "Process Observations" subsection per the template.

## Output

Save the report to `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-1-review.md`. If a previous report exists at the same path, save to `phase-1-re-review.md` instead (re-review pass).

Follow the canonical report shape from `.context/praxis/templates/review/phase-review.md` (Summary, Re-Review Status if applicable, Changes Overview, Validation Results, What's Good, Section 1, Section 2, Section 3, Phase 1-Specific Analyses appendix, Recommendation).

Validation commands to run (from `.context/praxis/config/commands.json`): `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`, `make test`, `npm run lint:config`. Capture pass/fail per command in the Validation Results table.

## What you do NOT do

You do not modify source code, schemas, or any of the four implementation files. You do not run `git commit` or any state-changing git command. You do not fix findings — your output is the review report; remediation happens in the review-fix step (only if the human chooses REQUEST_CHANGES at the human-decision gate).
