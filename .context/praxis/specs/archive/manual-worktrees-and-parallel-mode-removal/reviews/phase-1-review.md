# Code Review: manual-worktrees-and-parallel-mode-removal - Phase 1: Lint-leak fix

## Summary

Phase 1 closes an empirically observed ESLint tool-leak: `npm run lint` from the main worktree was walking into `.claude/parallel-worktrees/wt-discovery/` and reporting two errors and one warning from a sibling worktree. The phase adds defence-in-depth to tsc at the same time, since `tsconfig.app.json` and `tsconfig.node.json` previously relied on `include`-whitelist luck rather than an explicit `exclude`.

A single implementation task (`mwpr-1-1`) made three deterministic edits:

- `eslint.config.js:9` — extended `globalIgnores(['dist', 'site'])` to `globalIgnores(['dist', 'site', '.claude/parallel-worktrees/**'])`.
- `tsconfig.app.json:34` — added top-level `"exclude": [".claude/parallel-worktrees/**"]`.
- `tsconfig.node.json:27` — added top-level `"exclude": [".claude/parallel-worktrees/**"]`.

All three entries use the bare-glob form (no leading `./`) matching the project convention established at `vite.config.ts:128`. The task executed in a single iteration with no deviations.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| eslint.config.js | +1/-1 | PASS |
| tsconfig.app.json | +2/-1 | PASS |
| tsconfig.node.json | +2/-1 | PASS |
| .context/praxis/specs/manual-worktrees-and-parallel-mode-removal/spec.md | +1/-1 | PASS (A9 Assumption Log update) |
| spec bookkeeping (progress, handoffs, task index) | +228/-7 | PASS (orchestration artifacts) |

Source-file surface containment is clean: exactly the three named config files were touched, plus the expected spec-bookkeeping files. No collateral edits.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0; `rg parallel-worktrees` filter on output prints CLEAN |
| Lint | PASS | `npm run lint` exit 0; `rg parallel-worktrees` filter on output prints CLEAN |
| Tests | NOT APPLICABLE | Outside Phase 1 scope per task-creation rationale (no logic to test) |
| Build | NOT APPLICABLE | Outside Phase 1 scope per task-creation rationale (vite/esbuild use own pattern set) |

JSON structural validity for the tsconfig files is confirmed by `tsc -b`'s successful parse during type-check. `node -e JSON.parse` is not applicable because the tsconfig files are JSONC (the `compilerOptions` block already contains `/* Bundler mode */`, `/* Linting */`, etc. comments) — this was flagged in the evaluator process reflection and is addressed in Section 3 as a template-prompt issue.

## What's Good

- **Bare-glob discipline**: all three entries use `.claude/parallel-worktrees/**` with no leading `./`. The convention reference (`vite.config.ts:128`) was cited inline in the generator prompt rather than carried as a separate context file — efficient, and the generator followed it exactly.
- **Quote-style consistency**: the new ESLint entry is single-quoted (`'.claude/parallel-worktrees/**'`) matching the surrounding `'dist'` and `'site'` entries. The new JSON entries are double-quoted as required by JSON syntax.
- **Surface containment**: the diff touches exactly the three named source files plus expected spec bookkeeping. No reformatting, no whitespace churn, no incidental edits.
- **JSON well-formedness**: both tsconfig edits added the trailing comma on the `"include"` line correctly; `tsc -b` parses both files cleanly.
- **Defence-in-depth framing**: the tsconfig `exclude` additions are documented as defence-in-depth (tsc already avoids the leak via `include` whitelisting, so the `exclude` is belt-and-braces) — this framing is preserved in spec.md, session-001.md, and the generator-result handoff.
- **Assumption Log closed**: spec.md's A9 row was updated from "Pending" to "Confirmed" with validation method and outcome populated. The documentation step found the matching row and edited it correctly.
- **Single-iteration execution**: generator's first attempt produced clean output; evaluator's first sweep returned three matches; no retries; no deviations.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially.

### Critical (C)

None.

### High (H)

None. JSON validity confirmed via `tsc -b` parse; no type-check or lint regressions; no JSON parse failures; no broken bare-glob shapes.

### Medium (M)

None. Bare-glob shape correct in all three files; no leading `./` slip-up; surface containment held.

### Low (L)

None. Quote-style consistency held in `eslint.config.js`; JSON entries used the required double-quoted form; no incidental whitespace edits.

### Process Observations

#### Common Friction Points

One friction point flagged by the evaluator process reflection:

- **JSONC validation via `node -e JSON.parse`** (`process-reflection-evaluator.md`). The evaluator-prompt qualitative review step says to "confirm by running `node -e JSON.parse(...)`" for the tsconfig files. tsconfig files are JSONC — they permit `/* … */` comments inside `compilerOptions`. `JSON.parse` rejects JSONC with a `SyntaxError: Expected double-quoted property name`. The evaluator correctly recognised this as a false signal and treated tsc's clean type-check pass as the authoritative validator, but the reasoning step is wasted context. Generator and documentation reflections reported zero friction.

#### Effective Patterns

- **Inlining the literal edits in the generator prompt**: rather than asking the generator to discover `old_string` / `new_string` shapes from the plan, the prompt named them exactly. All three Edit calls succeeded first attempt. The generator reflection explicitly cites this as a clean-runs item.
- **Convention reference by line cite, not context file**: the bare-glob convention was anchored to `vite.config.ts:128` inline in the prompt. The generator read the cite, matched the form, and moved on — no separate context file was needed.
- **Acceptance-gate self-checks in the prompt**: the generator prompt instructed running `rg` sweep, `npm run lint | rg parallel-worktrees`, and `npm run type-check | rg parallel-worktrees` before declaring done. Each returned the expected output on the first run.

#### Prompt Improvement Recommendations

- **Evaluator prompt: clarify JSONC vs JSON for tsconfig files**. The evaluator instructions should explicitly state that tsconfig files are JSONC and that `node -e "JSON.parse(...)"` is not the right validator for them — tsc's clean type-check pass during the mechanical phase is the authoritative JSON-validity gate. The single suggestion in `process-reflection-evaluator.md` carries the exact wording proposal. This applies whenever a task touches `tsconfig.*.json`. Recommended template change is described in Section 3.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

No prescribed lessons for Phase 1 — no application audit possible. `tasks/index.yaml` shows `lessons: []` for `mwpr-1-1`, and the task-creation reasoning correctly judged this as a config-edit task with no lesson dependency. The progress session's `lessons_applied: []` is consistent with the prescription.

### Suggested Actions

No new lessons recommended — Phase 1 is too narrow to surface a recurring pattern. The bare-glob discipline, the inline-literal-edits pattern, and the JSONC-vs-JSON nuance are all interesting, but none has been observed across multiple specs in a way that would justify a lesson; they belong as template improvements (see Section 3) rather than lessons. Weight adjustments, summary rewrites, deprecations, and merges are likewise not warranted on this evidence.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment

`mwpr-1-1` is the only implementation task in Phase 1. Per `task-creation-result.md`:

- **Prompt effectiveness**: the generator produced exactly the three edits the task author described, in the exact literal shapes prescribed. All three Edit calls succeeded first attempt (per `process-reflection-generator.md`). No deviation from the intended output. Strong evidence that the inline-literal-edits adaptation of `generator/general.md` was the right call for this task shape.
- **Prompt issues**: zero generator struggles reported in `process-reflection-generator.md`. One evaluator friction point (the JSONC vs JSON.parse mismatch) is traceable to the source `evaluator/prompt.md` template's qualitative-review wording, not to the task-specific adaptation. The friction did not cause a wrong verdict — the evaluator recognised the false signal and reasoned around it — but it did cost a reasoning step.
- **Template catalogue usage**: `generator/general.md` was the correct backbone for a config-file edit task. `evaluator/prompt.md` was correctly trimmed (Phase 2 Browser, Subprocess-Injection, Fixture-Redaction, Scope-Containment, and the test/build/php-test mechanical checks were all stripped). `documentation/standard.md` was correctly chosen over the deviation variant (no deviation expected, no deviation occurred).
- **Validations accuracy**: the `[type-check, lint]` array was the right scope. `test`, `build`, `php-test`, and `browser` were correctly excluded with documented rationale. The evaluator caught what it needed to catch. The one possible gap — an explicit JSONC-syntax validator — is not catastrophic because `tsc -b` is the de-facto validator and the type-check phase already runs it.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mwpr-1-1 | templates/base/standard-pipeline.yaml | 5 customisations across generator, evaluator, documentation | None — every customisation was anticipated by the manifest and the execution matched the anticipated shape |

The five customisations recorded in `manifest.yaml`:

1. Generator: inlined the three literal edits (instead of letting the agent discover them).
2. Generator: cited `vite.config.ts:128` as bare-glob convention reference inline.
3. Evaluator: stripped Browser, Subprocess-Injection, Fixture-Redaction, Scope-Containment audits; reduced mechanical checks to `[type-check, lint]`.
4. Evaluator: tuned qualitative-review dimensions to config-file conventions.
5. Documentation: standard variant chosen (no deviation expected).

Each customisation held under execution. None warrants reversion; all are candidates for first-class template variants per the recommendations below.

### Pattern Observations

- **Customisation candidates**: with only one implementation task in Phase 1, "recurrence across 2+ tasks" is not yet established. However, both the generator inlining-literal-edits pattern and the evaluator config-file dimension retune are clearly identifiable as a config-file-edit template variant. See Recommendation 1 below.
- **Context removal candidates**: none. The manifest correctly notes that no static context files were placed in the task folder. The vite.config.ts:128 cite was inlined, not externalised — that's the right call for a one-line reference.
- **Optional step candidates**: none. All three pipeline steps (generator, evaluator, documentation) ran and produced useful output.
- **Handoff format candidates**: none. All three handoffs (`generator-result-1.md`, `evaluator-result-1.md`, `documentation-result-1.md`) were parsed by downstream agents without issue.
- **No Assumption Log gaps** — spec.md's A9 row was updated by the documentation step from "Pending" to "Confirmed" with validation method and outcome populated; the documentation step owned the edit correctly. Pattern Observation: no other Assumption Log rows were touched by Phase 1 evidence (A1–A8 are scoped to Phases 2-4 — script reshape, line-range deletions, etc.), so no further log work is needed.

### Specific Recommendations

**Recommendation 1** (priority: medium)

- **Template**: `templates/generator/config-file-edit.md` (NEW variant) — derived from `generator/general.md` with the inlining-literal-edits and convention-reference-by-line-cite patterns baked in.
- **Change**: create a new generator template variant for config-file edits (eslint, tsconfig, vite, babel, prettier, etc.) that codifies: (a) literal `old_string` / `new_string` shapes named in the prompt rather than discovered, (b) convention references cited inline by file:line rather than carried as separate context files, (c) acceptance-gate self-checks (`rg` sweep + tool-specific `npm run <validation> | rg <pattern>`), (d) explicit bare-glob discipline guidance (no leading `./`, with the project's vite.config.ts as the canonical reference).
- **Evidence**: `mwpr-1-1` is the single data point. The manifest's five customisations all point at the same underlying shape (config-file edit with deterministic literal targets and convention discipline). A second observation in a future spec would consolidate this from a hypothesis to a confirmed pattern; until then, this is a low-confidence Section 3 candidate, not a must-do. Surface it now so the next config-file-edit task in any spec can pull from it.
- **Rationale**: the manifest customisations are a clear signal that `generator/general.md` does not natively fit config-file edits; instead of accumulating customisations every time a config-file-edit task is created, a first-class variant would absorb them.

**Recommendation 2** (priority: medium)

- **Template**: `templates/evaluator/prompt.md` (existing) — qualitative-review wording around JSON validity.
- **Change**: amend the qualitative-review step's JSON-validity guidance to read: "For tsconfig files (which are JSONC and permit `/* … */` comments inside `compilerOptions`), do NOT validate with `node -e \"JSON.parse(...)\"` — `JSON.parse` rejects JSONC with a `SyntaxError`. Instead, treat `tsc -b`'s successful exit during the type-check mechanical phase as the authoritative JSON-validity gate. For non-tsconfig JSON files (e.g., `package.json`, `tsconfig.base.json` if comment-free), `node -e JSON.parse` remains correct."
- **Evidence**: `process-reflection-evaluator.md` for `mwpr-1-1` explicitly cites this friction point and proposes the wording. The evaluator reasoned around it correctly but wasted a context step. The fix is template-wording-only.
- **Rationale**: this is a low-cost, high-clarity template edit that prevents a recurring reasoning step every time a future task touches `tsconfig.*.json`. The wording recommendation comes directly from the evaluator's own reflection — no further synthesis required.

**Recommendation 3** (priority: low)

- **Template**: `templates/generator/general.md` (existing) — selection guidance.
- **Change**: add a selection-guidance note clarifying that `general.md` is appropriate for one-off config-file edits provided the prompt inlines literal `old_string` / `new_string` shapes; otherwise, prefer a more specific variant. (Once Recommendation 1's new variant exists, the selection note should point at it.)
- **Evidence**: the task author's reasoning in `task-creation-result.md` explicitly justified choosing `general.md` over a more specific template ("not React component work, not a refactor with old code to remove, and not praxis skill authoring"). Future task authors would benefit from this reasoning being captured in the template selection guidance rather than rediscovered each time.
- **Rationale**: low priority because the customisation pattern is small enough to rediscover; recording it in the selection guidance would just shave a reasoning step.

---

## Recommendation: APPROVE

Phase 1 is mechanically clean. All three edits use the correct bare-glob form, the right quote style for their respective syntaxes, and land on exactly the three named files. `npm run type-check` and `npm run lint` both exit 0, and neither output mentions `.claude/parallel-worktrees/` — the empirically observed leak is closed and the tsc defence-in-depth is in place. Surface containment is clean; the diff is single-purpose; the spec's A9 assumption row is updated from Pending to Confirmed. No code findings at any severity.

The two Section 3 recommendations (config-file-edit generator variant, JSONC-aware evaluator wording) are template-evolution improvements, not blockers for this phase. They can be acted on in a future template-maintenance cycle.

Phase 1 is approved. Next gate is `mwpr-2-1` (Phase 2: scripts re-home and reshape), which depends on `mwpr-1-review` and is now unblocked.
