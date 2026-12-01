# Review-Fix Plan: e2e-5-review (Phase 5)

## Scoped findings

Per `human-decision-result-1.md`:
- **Decision 1 (REQUEST_CHANGES)**: Fix all six code findings — M1, M2, M3, L1, L2, L3.
- **Decision 2 (ACCEPT)**: All four lesson recommendations.
- **Decision 3 (ACCEPT)**: All three template recommendations.

## Findings remediation plan

### M1 — recent_actions semantics drift between TS and SKILL.md / spec.md
- **Files**: `tests/e2e/shared/triage-summariser.ts` (inline comment near recent_actions composition, ~line 348-353).
- **Change**: The contract is failure-focused; the TS implementation already documents the passing-trace fallback in a comment ("For a passing trace, recent_actions is the last 5 actions overall.") near line 349. The mismatch is between TS prose ("last 5 actions") and SKILL.md / spec.md prose ("last five recorded before failure"). Cheapest reconciliation per the review's option (a): add a one-line clarification to SKILL.md and spec.md noting that for passing traces, the field falls back to the last five actions overall.
- **Sweep sites**: 
  - `.frameworks/praxis/routes/run-e2e/SKILL.md` line 86 (Triage Summariser Report Shape — Recent actions).
  - `.context/praxis/specs/automated-e2e-tests/spec.md` line 228 (Data Models — recent_actions).

### M2 — e2e-5-1 deviation bookkeeping
- **File**: `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` (e2e-5-1 task entry, `deviations` array currently `[]`).
- **Change**: Add a single deviation entry recording the `unzip -p` substitution for the prompt-suggested `adm-zip` parsing. `pre_approved: false`, `budget_counted: true` (runtime-discovered substitution that diverges from the task plan's pattern). Update meta-counter `deviation_tracking.current_count` from 5 → 6 and append `e2e-5-1` to `tasks_with_deviations`.

### M3 — Trace-output directory documentation drift
- **Files**: `.frameworks/praxis/routes/run-e2e/SKILL.md` lines 78, 124, 281, 297 (Triage Summariser Report Shape, Process Step 3, Cleanup Contract, Crash-cleanup branch). Pre-existing references to `tests/e2e/test-results/` that diverge from Playwright's actual default `<project-root>/test-results/`.
- **Change**: Replace `tests/e2e/test-results/` with `test-results/` (the Playwright default) at all four sites in SKILL.md.
- **Sweep**: also check `spec.md` and `gitignore` for parallel references and adjust if present.

### L1 — Status enum drift docstring
- **File**: `tests/e2e/shared/triage-summariser.test.ts` lines 156-166 (noise-fixture describe block preamble comment).
- **Change**: Add a brief note about the status enum drift coverage limitation to the existing comment block.

### L2 — screenshots assertion under `if (length > 0)` guard
- **File**: `tests/e2e/shared/triage-summariser.test.ts` lines 120-134.
- **Change**: Convert the `if (screenshots.length > 0)` guard into an unconditional `for` loop over `screenshots` for symmetry with the iteration-2 console/network unconditional loops, plus keep the existing first-element single check or remove it. The about:blank fixture has 2 screenshots; noise fixture has 1 — both have non-empty arrays. Keep using FIXTURE_PATH (the about:blank fixture) per the existing structure, asserting `length >= 1` and iterating unconditionally.

### L3 — `dom_snippet` length unbounded by structure
- **File**: `tests/e2e/shared/triage-summariser.ts` line 206 (`return JSON.stringify(elements, null, 2).slice(0, 200 * 80); // ~200 lines`).
- **Change**: Update the inline comment to clarify that the cap is char-count (16,000 chars ≈ 200 lines × 80 chars/line, a heuristic). Cheapest correctness move: switch to a line-count-based cap so the comment reads truthfully. Take the line-count approach: split on `\n`, slice first 200 lines, join.

## Lessons updates (Section 2)

### Suggestion 1 — Promote handoff-runtime-read 3 → 4
- Edit `lessons/index.yaml`: change `weight: 3` to `weight: 4` for `handoff-runtime-read`.
- Edit `lessons/handoff-runtime-read.md`: append Phase 4 / Phase 5 promotion validation paragraph noting cef-4-x (Phase 4), cef-5-3 (Phase 5), cef-6-2 (Phase 6) and the new e2e-5-2 application.

### Suggestion 2 — New lesson `subprocess-injection-via-args-array`
- Write `lessons/subprocess-injection-via-args-array.md`.
- Append entry to `lessons/index.yaml`, increment `total_lessons` from 40 to 41.

### Suggestion 3 — New lesson `committed-binary-fixture-redaction-discipline`
- Write `lessons/committed-binary-fixture-redaction-discipline.md`.
- Append entry to `lessons/index.yaml`, increment `total_lessons` from 41 to 42.

### Suggestion 4 — Sharpen `cross-source-schema-parity` with N-source framing
- Edit `lessons/cross-source-schema-parity.md` Validation section to append a Phase 5 of automated-e2e-tests N=4 framing paragraph.
- Edit `lessons/index.yaml` summary line to mention N-source parity audit framing.

## Templates updates (Section 3)

### Recommendation 1 — New `generator/node-subprocess-wrapper.md`
- Write `.context/praxis/templates/generator/node-subprocess-wrapper.md` with: subprocess discipline section (4 forbidden patterns + canonical compliant pattern + maxBuffer + version-pin inline comment), binary fixture recording protocol, acceptance criterion with Date.now() pattern, evaluator subprocess-injection audit phase guidance.
- Update `composition-diagram.md`: add a section describing the new template, plus an entry in the Template Reference list.

### Recommendation 2 — New `generator/praxis-route-update.md`
- Write `.context/praxis/templates/generator/praxis-route-update.md` with: sections-touch / sections-not-touch directive, predecessor-runtime-read for cross-skill identifier consumption, Phase Po skip rationale, trigger-phrase / frontmatter no-change discipline, surgical-diff scope-containment evaluator guidance.
- Update `composition-diagram.md`: add a section describing the new template, plus an entry in the Template Reference list.

### Recommendation 3 — Evaluator template tightening
- Edit `.context/praxis/templates/evaluator/prompt.md` to bundle the five subprocess-injection rg checks into a single Bash invocation with `;` chaining, and document the `"cookies":[]` HAR false-positive disambiguation explicitly. (Both within Phase 1 / mechanical-checks territory; specifically as Phase Subprocess-Injection Audit and Phase Fixture Redaction Audit guidance — but since these phases are not currently first-class in `prompt.md`, the cleanest insertion point is a new "Subprocess-Injection Audit" subsection plus a "Fixture Redaction Audit" subsection in the qualitative review or post-checks portion.)

## Complexity assessment

- **Simple edits (single file, single change)**: L1, L2, L3, M2 (single-file YAML edit), Suggestion 1 (lesson weight bump + paragraph).
- **Coordinated changes**: M1 (sweep across SKILL.md, spec.md), M3 (sweep across SKILL.md, spec.md), Suggestions 2 and 3 (write detail file + index entry + total_lessons bump), Recommendations 1 and 2 (write template + composition-diagram update + Template Reference list update).
- **Recommendation 3 (evaluator template tightening)**: single file but content-rich.

## Validation re-runs after edits

- Type-check, lint, full Vitest run, targeted Vitest run on `tests/e2e/shared/triage-summariser.test.ts`, build.
- Markdown-only changes (SKILL.md, spec.md, lessons, templates, composition-diagram, task index): no runtime validation required.

## Out-of-scope items

None inferred outside the human-decision scope.
