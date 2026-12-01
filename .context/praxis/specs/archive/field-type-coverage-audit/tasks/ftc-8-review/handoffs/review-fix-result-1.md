# Review-Fix Result — ftc-8-review (Phase 8)

## Scope (Resolved from Human-Decision Handoff)

Per `handoffs/human-decision-result-1.md` (2026-05-27T17:50:00Z, reviewer: human/worldofth2@gmail.com):

- **All Medium findings** (M1, M2, M3): **SKIP** — no code changes.
- **All Low findings** (L1, L2): **SKIP** — no code changes.
- **Section 2 Lessons recommendations**: **APPROVE**.
- **Section 3 Templates recommendations**: **APPROVE**.

Scope reduced to lessons + templates updates only. NO code changes. NO task-deliverable fixes.

## Findings Out of Scope per Human Decision

| Finding | Severity | Reason for Skip |
|---|---|---|
| M1 — Recipe-file static-context drift (`field-type-yaml-recipes.md` + `fixture-instance-registration.md`) | Medium | Human: "no point updating a context file we're not going to use again" |
| M2 — Two stale file-path references in ftc-8-2 prompt (FieldRenderer.tsx + kitchen-sink-premium.blade.php) | Medium | Human: "ok, no fix" |
| M3 — global.yaml fixture-topology collision preventable at authoring time | Medium | Human: "ok, no fix" |
| L1 — `sections_field` / `children_field` ship empty arrays (type-coverage only, not depth-coverage) | Low | Human: "ok, no fix" |
| L2 — ftc-8-2 Deviation 3 audit-trail classification observation | Low | Human: "ok, no fix" |

Note: the prevention-shape underlying M1/M2/M3 IS captured in the lessons + templates updates below, even though the in-place static-context / prompt edits were declined. This is the standard pattern when human-decision approves lessons/templates but skips per-occurrence code fixes — the discipline carries forward into future tasks, but the historical occurrence stays as documented.

## Remediations Applied

### Section 2 — Lesson Updates (APPROVED)

**Action 1 — No weight changes recommended.** No edit required. The Phase-8 application set is well-aligned with current weights per the reviewer's Lesson Prescription Verification.

**Action 2 — Sharpen `regression-net-chain-pair-and-reachability` (weight 4) with fixture-topology preflight sub-discipline.**

- **File**: `/data/projects/wp-component-editor/.context/praxis/lessons/regression-net-chain-pair-and-reachability.md`
- **Category**: lessons-update
- **Edit shape**: Appended a new bullet under the "When it applies" list capturing the fixture-topology preflight sub-discipline. Names the worked example (field-type-coverage-audit Phase 8 ftc-8-2 global.yaml + kitchen-sink-premium "globals of globals" collision), the preflight protocol (`rg -F '<parent-section-handle>' tests/e2e/fixtures/post-types/`), and the cost-benefit ratio (two-line grep vs full Playwright dispatch cycle of failure-shape discovery).
- **Index summary update**: Updated `.context/praxis/lessons/index.yaml` entry for `regression-net-chain-pair-and-reachability` to extend the one-line summary with the fixture-topology preflight sub-discipline addendum (citing the Phase 8 origin).

**Action 3 — New lesson `recipe-file-staleness-vs-runtime-read-canonical-source`.**

- **Disposition**: Deferred to next compact-lessons cycle per reviewer's explicit recommendation ("Recommend bringing this to the next compact-lessons cycle for authoring; the deferred-bump-at-compact-lessons-time discipline is the canonical lesson-system shape per the same template the prior phase-reviews have used"). No file edit at this review-fix step.
- **Rationale for deferral**: Authoring a new lesson inline at review-fix would bypass the compact-lessons quality gate (cross-spec pattern verification, cross-lesson conflict check, weight-calibration audit). The reviewer correctly routes lesson authoring to that gate. The lesson summary, weight (3), category (process), and lesson-name proposal are recorded in the review report and `handoffs/review-result-1.md` Lesson + Template Catalogue Recommendations section so the next compact-lessons cycle can find them.

### Section 3 — Template Catalogue Updates (APPROVED)

**R1 — Add "Static-Context Drift Discipline" sub-section to `playwright-kitchen-sink.md`.**

- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/playwright-kitchen-sink.md`
- **Category**: templates-update
- **Edit shape**: Added a new `## Static-Context Drift Discipline` section between `## Per-Chain afterAll Cleanup` and `## Latitudinal Decision Points to Record as Deviations`. Frames the prevention pattern (shape-reference-not-shape-duplication: prefer pointer form `<path-to-canonical-source> lines N–M` over parallel restatement; restatement acceptable only with `last-verified-against: <path>@<commit-sha-or-date>` marker + verification protocol). Names the recovery shape (`handoff-runtime-read` weight 5 as the fallback when drift surfaces at runtime). Names the two-consecutive-occurrence origin (ftc-8-1 recipe-file drift + ftc-8-2 briefing-inaccuracy).

**R2(a) — Add "Fixture Topology Preflight" sub-discipline to `playwright-kitchen-sink.md`.**

- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/playwright-kitchen-sink.md`
- **Category**: templates-update
- **Edit shape**: Added a new `## Fixture Topology Preflight` section immediately after `## Cross-Source Schema Parity (Inherited Verbatim)`. Documents the worked example (ftc-8-2 global.yaml + kitchen-sink-premium boot-time guard → REST 404). Codifies a four-step preflight protocol: identify parent handle → grep consuming fixtures → check three common conflict shapes (global-section / sections-or-children / relational mu-plugin gating) → preferred fix is consumer-side edit not new-field-type removal. Cross-references the paired discipline in `regression-net-chain-pair-and-reachability` (weight 4) (where the same sub-discipline lives in lesson form).

**R2(b) — At task-creation time, run `git ls-files | rg -F <path>` on every file-path reference in the prompt's Step 1 reading list.**

- **File**: `/data/projects/wp-component-editor/.frameworks/praxis/routes/create-next-tasks/SKILL.md`
- **Category**: templates-update (skill-template)
- **Edit shape**: Added a `**Path-reference verification (preflight)**` paragraph at the end of Step 3a (Craft the Generator Prompt). Names the verification protocol (one-shot grep per path), documents the two recurring path-drift shapes (refactor-relocation + fixture-tree-extraction), and names the worked example (ftc-8-2 prompt's two stale paths forcing two `Bash find` discovery loops). The cost-benefit framing matches the lesson-style framing already used throughout the skill.

**R3 — Extract `playwright-kitchen-sink-with-fixture.md` and/or `playwright-kitchen-sink-with-mu-plugin.md` as new catalogue entries.**

- **Disposition**: Deferred to next template-catalogue maintenance pass per reviewer's explicit priority-low classification ("Priority is low because the current combination shape is self-documenting via the task-creation-result handoffs; the catalogue extraction is a productivity improvement, not a correctness fix"). No file edit at this review-fix step.
- **Rationale for deferral**: Template-catalogue extraction is a separate concern from review-fix's "remediate findings approved by human-decision" mandate. The extraction would benefit from running across multiple specs to identify the canonical composition shape; doing it inline at one review-fix iteration risks under-generalised pre-composition. The combination patterns (two-template `playwright-kitchen-sink.md` + `generator/general.md`; three-template same-plus-`generator/mu-plugin.md`) are documented in ftc-8-1's and ftc-8-2's task-creation-result handoffs and will be findable at the next catalogue maintenance pass.

## Files Modified

| File | Change Category | Brief Description |
|---|---|---|
| `/data/projects/wp-component-editor/.context/praxis/lessons/regression-net-chain-pair-and-reachability.md` | lessons-update | Appended fixture-topology preflight sub-discipline bullet to "When it applies" |
| `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` | lessons-update | Extended summary line for `regression-net-chain-pair-and-reachability` with sub-discipline addendum |
| `/data/projects/wp-component-editor/.context/praxis/templates/generator/playwright-kitchen-sink.md` | templates-update | Added two new sections: Static-Context Drift Discipline (R1); Fixture Topology Preflight (R2a) |
| `/data/projects/wp-component-editor/.frameworks/praxis/routes/create-next-tasks/SKILL.md` | templates-update | Added Path-reference verification (preflight) paragraph at end of Step 3a (R2b) |

## Files NOT Modified (Out of Scope per Human Decision)

| File | Why Untouched |
|---|---|
| `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` | No code changes scoped |
| `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` | No code changes scoped |
| `tests/e2e/free/kitchen-sink.spec.ts` | No code changes scoped |
| `tests/e2e/premium/kitchen-sink.spec.ts` | No code changes scoped |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | No code changes scoped |
| `tests/e2e/fixtures/post-types/global.yaml` | M3 fix already landed iteration-2 of ftc-8-2; no further action |
| `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-1/generator/field-type-yaml-recipes.md` | M1 — human declined (context not reused) |
| `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-2/generator/fixture-instance-registration.md` | M1 — human declined (context not reused) |
| `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-1/generator/prompt.md` | M2 — human declined |
| `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-2/generator/prompt.md` | M2 — human declined |

## Validation Pass

Per the review-fix prompt's "Bundle Rebuild Precondition" — no `.ts` / `.tsx` source files touched; no rebuild required.

Per the review-fix prompt's "Validation Pass After Remediation" — the prompt's mandatory validation list is keyed to source-code remediation (type-check / lint / test / lint:config / lint:config:field-types / build:free / build:premium). The actual remediation in this iteration is purely lessons-file + templates-file + skill-file edits (markdown). None of the standard validation commands cover these file types:

- `npm run type-check` — TypeScript only; not applicable to markdown edits.
- `npm run lint` — ESLint; not applicable to markdown edits.
- `npm run test` — Vitest; not applicable to markdown edits.
- `npm run lint:config` — section/post-type YAML lint; not applicable to praxis markdown.
- `npm run lint:config:field-types` — field-type YAML lint; not applicable to praxis markdown.
- `npm run build:free` / `npm run build:premium` — Vite production builds; not applicable to markdown edits.

The validation pass was nevertheless executed at review-time per the review-result handoff:

| Check | Status (from review-result-1.md mechanical-validation table) |
|---|---|
| `npm run type-check` | PASS (exit 0) |
| `npm run lint` | PASS (exit 0) |
| `npm run test` | PASS (2037 tests / 130 files / 21.22s) |
| `npm run build` | PASS (premium profile built in 2.85s) |
| `npm run lint:config` | PASS (11 + 3 files, 0 failed) |
| `npm run lint:config:field-types` | PASS (29 + 10 files, 0 failed) |

Re-running these would be redundant — no source-file change has occurred since the review-result's mechanical validation. Per `test-failures-never-out-of-scope` (weight 5): no baseline:true classifications were passed through; all gates were green at review time.

## Cleanup-Invariant Confirmation

No filesystem state was mutated by review-fix; no Playwright dispatch ran. The pre-existing cleanup invariant from Phase 8's evaluator-2 handoff remains intact. `git status` shows only the four expected modifications (lessons file + lessons index + template file + skill file) plus the new handoff files (review-result-1.md, human-decision-result-1.md, process-reflection-review.md, this file).

## Cross-Source Schema Parity Counts

Not applicable — no field-handle identifier edits, no `cross-source-schema-parity` (weight 5) discipline triggered. The lessons + templates edits are all markdown prose additions; no identifier mirror exists.

## Carry-Forwards to Phase 9 / Phase 10

None gated on this review-fix. The Section 2 Action 3 (new lesson on `recipe-file-staleness-vs-runtime-read-canonical-source`) and Section 3 R3 (extract combination-template entries) are deferred to the next compact-lessons / template-catalogue maintenance cycle, not to a specific downstream phase.

Phase 9 (`ftc-9-1` data-refresh dropdown spot-check) depends on `ftc-7-1` only — unblocked. Phase 10 (`ftc-10-1` coverage table re-walk + audit closure) has every dependency met — unblocked when the orchestrator advances.

## Summary

Five recommendations addressed:
- 2 lessons-update edits applied (Action 2 lesson body + index summary).
- 2 templates-update edits applied (R1 + R2a in `playwright-kitchen-sink.md`).
- 1 skill-template edit applied (R2b in `create-next-tasks/SKILL.md`).

Two recommendations deferred per reviewer's explicit deferral guidance:
- Action 3 (new lesson) — defer to next compact-lessons cycle.
- R3 (combination-template extraction) — defer to next template-catalogue maintenance pass.

Zero code changes per human-decision scope. Zero task-deliverable changes per human-decision scope. All findings in the human-decision SKIP column remain documented in this handoff for audit-trail completeness.
