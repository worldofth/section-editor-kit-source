# Review-Fix Result: e2e-5-review (Phase 5)

Iteration: 1
Status: complete

## Scope

Per `human-decision-result-1.md`:
- **Decision 1 (REQUEST_CHANGES)**: Fix all six code findings — M1, M2, M3, L1, L2, L3.
- **Decision 2 (ACCEPT)**: All four lesson recommendations.
- **Decision 3 (ACCEPT)**: All three template recommendations.

All scoped findings remediated; all approved lesson and template changes applied.

## Findings remediated

### M1 — recent_actions semantics drift between TS and SKILL.md / spec.md

**Disposition**: applied option (a) from the review — added a one-line clarification to SKILL.md and spec.md noting that for passing traces, the `recent_actions` field falls back to the last five actions overall (the contract is failure-focused; passing-trace summaries are diagnostic-only).

**Sites edited** (sweep table):

| File | Site | Change |
|------|------|--------|
| `.frameworks/praxis/routes/run-e2e/SKILL.md` | line 86 (Triage Summariser Report Shape — Recent actions) | Appended sentence: "For a passing trace (no failing step), this falls back to the last five actions of the test overall — the contract is failure-focused; passing-trace summaries are diagnostic-only." |
| `.context/praxis/specs/automated-e2e-tests/spec.md` | line 228 (Data Models — recent_actions) | Replaced parenthetical "(last five with timing)" with "(last five with timing — actions before the failing step on a failing trace, or the last five overall on a passing trace)". |

The TypeScript implementation already documents the passing-trace fallback in a comment (`// For a passing trace, recent_actions is the last 5 actions overall.` near line 349 in `triage-summariser.ts`); no TS edit needed.

### M2 — e2e-5-1 deviation bookkeeping

**Disposition**: added a single deviation entry to e2e-5-1's task index entry naming the `unzip -p` substitution for the prompt-suggested `adm-zip` parsing, with `pre_approved: false` and `budget_counted: true` (runtime-discovered substitution that diverged from the task plan's pattern). Updated meta-counter `deviation_tracking.current_count` from 5 → 6 and appended `e2e-5-1` to `tasks_with_deviations`.

**Sites edited**:

| File | Site | Change |
|------|------|--------|
| `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` | meta.deviation_tracking | `current_count: 5` → `6`; appended `e2e-5-1` to `tasks_with_deviations`. |
| `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` | e2e-5-1 entry | Replaced `deviations: []` with a single-entry array recording the `unzip -p` for `adm-zip` substitution (description, `pre_approved: false`, `budget_counted: true`). |

### M3 — Trace-output directory documentation drift

**Disposition**: replaced `tests/e2e/test-results/` with `test-results/` (Playwright's default `outputDir` at the project root) at all four documentation references in SKILL.md, plus the two narrative references in spec.md. The `.gitignore` already covers both paths (`test-results/` line 34, `tests/e2e/test-results/` line 35) — no `.gitignore` change needed.

**Sites edited** (sweep table):

| File | Line | Change |
|------|------|--------|
| `.frameworks/praxis/routes/run-e2e/SKILL.md` | 78 (Triage Summariser Report Shape) | Replaced trace-dir reference with "`test-results/` (Playwright's default `outputDir` at the project root)" |
| `.frameworks/praxis/routes/run-e2e/SKILL.md` | 124 (Process Step 3) | Replaced trace-dir + path-template references with `test-results/` plus the explicit note that `playwright.config.ts` does not set an explicit `outputDir`. |
| `.frameworks/praxis/routes/run-e2e/SKILL.md` | 297 (Crash-cleanup branch) | Replaced trace-dir reference with `test-results/`. |
| `.context/praxis/specs/automated-e2e-tests/spec.md` | 109 (Phase 1 directory tree note) | Added `test-results/` as gitignored alongside the existing `tests/e2e/test-results/` reference (preserving the existing reference for defensive completeness). |
| `.context/praxis/specs/automated-e2e-tests/spec.md` | 226 (Data Models — Playwright outputDir) | Reframed to call out `test-results/` (project root) as the actual default with `tests/e2e/test-results/` retained as defensive gitignore coverage. |

The single SKILL.md reference at the *previous* line 281 (Cleanup Contract — Post-run verification commands) does NOT mention `tests/e2e/test-results/` — it lists `git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, and `ls site/web/app/mu-plugins/`. The phase-5 review's M3 reference to "lines 281, 297" was approximate; only the line 297 reference required an edit, which is the third SKILL.md edit captured above.

### L1 — Status enum drift docstring

**Disposition**: added a status-enum drift coverage paragraph to the noise-fixture describe block preamble in `triage-summariser.test.ts`. The note explains that both fixtures fail with `'failed'`, the other three enum values (`'passed'` | `'skipped'` | `'timedOut'`) are covered at compile time by the TypeScript interface union literal, and the structural enum drift discriminator at line 48 covers the failing-status value at runtime.

**Site edited**:

| File | Line | Change |
|------|------|--------|
| `tests/e2e/shared/triage-summariser.test.ts` | 156-166 (now ~156-178 after edit) | Appended a paragraph naming the enum drift coverage limitation and the discriminator at line 48. |

### L2 — screenshots assertion under `if (length > 0)` guard

**Disposition**: replaced the `if (screenshots.length > 0)` guard with an unconditional `for` loop, plus an `expect(screenshots.length).toBeGreaterThanOrEqual(1)` precondition. The about:blank fixture always produces at least one screenshot (the failure-moment screenshot — pwtrace screenshot --list reports a non-empty array for any failed step). The change brings the screenshots assertion in line with the iter-2 console/network unconditional-loop pattern.

**Site edited**:

| File | Line | Change |
|------|------|--------|
| `tests/e2e/shared/triage-summariser.test.ts` | 120-134 | Renamed test from "...when non-empty" to remove the conditionality, added `expect(screenshots.length).toBeGreaterThanOrEqual(1)`, replaced `if` guard with `for (const entry of screenshots)`. |

### L3 — `dom_snippet` length unbounded by structure

**Disposition**: switched `serialiseElements()` from a character-count cap (`slice(0, 200 * 80)`) to a line-count cap (split-on-newline, slice first 200 lines, join). The new shape is structurally honest — it caps at 200 lines regardless of per-line length. Updated the inline comment to explain the change.

**Site edited**:

| File | Line | Change |
|------|------|--------|
| `tests/e2e/shared/triage-summariser.ts` | 203-212 | Replaced `return JSON.stringify(elements, null, 2).slice(0, 200 * 80); // ~200 lines` with a split-by-line + slice(0, 200) + join shape, plus an explanatory comment naming the heuristic that prompted the change. |

## Lessons updated (Section 2)

### Suggestion 1 — Promote `handoff-runtime-read` weight 3 → 4

**Sites edited**:

| File | Site | Change |
|------|------|--------|
| `.context/praxis/lessons/index.yaml` | `handoff-runtime-read` entry | `weight: 3` → `weight: 4`. |
| `.context/praxis/lessons/handoff-runtime-read.md` | Validation paragraph | Appended Phase 4 (e2e-4-1) and Phase 5 (e2e-5-2) cross-spec applications with the "live files win if the briefing has drifted" override clause framing. |

### Suggestion 2 — New lesson `subprocess-injection-via-args-array`

**Sites edited**:

| File | Change |
|------|--------|
| `.context/praxis/lessons/subprocess-injection-via-args-array.md` | NEW. Captures the four-pattern subprocess discipline (execFile only / args as array / no shell / no Sync), maxBuffer consideration, version-pin inline-comment convention, evaluator audit pattern, validation framing (weight 1, emerging). |
| `.context/praxis/lessons/index.yaml` | Appended entry under `docker-runner-env-var-propagation-is-three-layers`; weight 1, category `architecture`. |
| `.context/praxis/lessons/index.yaml` | `total_lessons: 40` → `42` (combined with Suggestion 3 below). |

### Suggestion 3 — New lesson `committed-binary-fixture-redaction-discipline`

**Sites edited**:

| File | Change |
|------|--------|
| `.context/praxis/lessons/committed-binary-fixture-redaction-discipline.md` | NEW. Captures the four-step record-and-redact protocol (record once from throwaway spec / redaction grep with seven keywords / size cap / git-history one-creation-commit), structural false-positive disambiguation (HAR `"cookies":[]`), inline-doc convention, evaluator audit pattern, validation framing (weight 1, emerging). |
| `.context/praxis/lessons/index.yaml` | Appended entry under the new `subprocess-injection-via-args-array`; weight 1, category `testing`. |

### Suggestion 4 — Sharpen `cross-source-schema-parity` summary with N-source framing

**Sites edited**:

| File | Site | Change |
|------|------|--------|
| `.context/praxis/lessons/index.yaml` | `cross-source-schema-parity` summary | Replaced the previous summary with an N-source framing summary explicitly naming the operational shape (predecessor-output static-context briefing + Cross-Source Schema Parity directive table + per-source confirmatory grep) and citing Phase 5 of automated-e2e-tests as the N=4 demonstration (28 parity points). |
| `.context/praxis/lessons/cross-source-schema-parity.md` | Validation paragraph | Appended the Phase-5-of-automated-e2e-tests N=4 paragraph naming the seven section keys, four sources, 28 parity points, and the discipline's scaling clause. No weight change (already weight 5). |

## Templates updated (Section 3)

### Recommendation 1 — New `generator/node-subprocess-wrapper.md`

**Sites edited**:

| File | Change |
|------|--------|
| `.context/praxis/templates/generator/node-subprocess-wrapper.md` | NEW. Captures the four-pattern subprocess discipline + maxBuffer consideration + inline-comment convention + version-pin inline-comment convention + binary fixture recording protocol + Date.now()-delta wall-clock budget pattern + cross-source schema parity discipline + Acceptance Reasoning enumeration spec + companion evaluator audit guidance. |
| `.context/praxis/templates/composition-diagram.md` | Inserted a new `### generator/node-subprocess-wrapper.md` section in the Generator Templates section between the existing entries (placed before `general.md` as a more-specific sibling). Updated the Template Reference list (Generator Templates) to add the entry. |

### Recommendation 2 — New `generator/praxis-route-update.md`

**Sites edited**:

| File | Change |
|------|--------|
| `.context/praxis/templates/generator/praxis-route-update.md` | NEW. Captures Sections-To-TOUCH / Sections-NOT-To-TOUCH discipline + predecessor-output runtime-read for cross-skill identifier consumption + trigger-phrase / frontmatter no-change discipline + Phase Po skip rationale (project-bound praxis content five-clause framing) + surgical-diff scope-containment evaluator phase + cross-source schema parity for schema-mirroring identifiers + Acceptance Reasoning enumeration spec. |
| `.context/praxis/templates/composition-diagram.md` | Inserted a new `### generator/praxis-route-update.md` section in the Generator Templates section between the existing entries. Updated the Template Reference list (Generator Templates) to add the entry. |

### Recommendation 3 — Evaluator template tightening

**Sites edited**:

| File | Site | Change |
|------|------|--------|
| `.context/praxis/templates/evaluator/prompt.md` | After "## Phase 3: Qualitative Code Review" / before "### Scope-Containment Check (Audit / Spike Tasks)" | Inserted two new sub-sections: "### Subprocess-Injection Audit (Node-Subprocess-Wrapper Tasks)" with the bundled-Bash-with-`;`-chaining rg sweep + structural read of subprocess-invoking function bodies; "### Fixture Redaction Audit (Committed Binary Fixtures)" with the bundled-Bash redaction-and-history-and-size sweep + an explicit "HAR `"cookies":[]` Structural False-Positive Disambiguation" sub-sub-section documenting the disambiguation step. |

## Validations re-run

All re-runs were performed after every code-affecting edit and again after the lesson + template edits. The lesson and template edits are markdown-only and do not require runtime validation, but I confirmed the runtime gates were unaffected by the broader change set.

```
$ npm run type-check
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
(clean)

$ npm run lint
> wp-component-editor@0.0.0 lint
> eslint .
(clean)

$ npm run test -- tests/e2e/shared/triage-summariser.test.ts
✓ tests/e2e/shared/triage-summariser.test.ts (14 tests) 11167ms
  Test Files  1 passed (1)
       Tests  14 passed (14)

$ npm run test
  Test Files  111 passed (111)
       Tests  1775 passed (1775)
   Duration  20.49s

$ npm run build
✓ built in 2.62s
```

The 5-second budget assertion measured 730ms on the post-fix run (run 2 of the targeted-test re-run). No marginality concern.

## Out-of-scope observations

None new. The phase-5 review's M3 finding referenced lines 281 and 297 of SKILL.md as Cleanup Contract sites; only line 297 (Crash-cleanup branch) actually contained a `tests/e2e/test-results/` reference. The line 281 reference was approximate (the actual Cleanup Contract content at that line is the post-run verification commands, which do not include a trace-dir path). I noted this in the M3 sweep table for transparency but did not expand the scope.

## Files modified

### Code
- `tests/e2e/shared/triage-summariser.ts` — L3 (line-count cap for dom_snippet)
- `tests/e2e/shared/triage-summariser.test.ts` — L1 (status enum drift docstring), L2 (screenshots unconditional-loop assertion)

### Documentation
- `.frameworks/praxis/routes/run-e2e/SKILL.md` — M1 (recent_actions clarification), M3 (three trace-dir-reference rewrites)
- `.context/praxis/specs/automated-e2e-tests/spec.md` — M1 (recent_actions clarification), M3 (two trace-dir-reference rewrites)
- `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` — M2 (deviation entry + meta-counter update)

### Lessons
- `.context/praxis/lessons/index.yaml` — Suggestion 1 (handoff-runtime-read weight bump), Suggestion 4 (cross-source-schema-parity summary rewrite), total_lessons 40 → 42, two new entries
- `.context/praxis/lessons/handoff-runtime-read.md` — Validation paragraph extension (Suggestion 1)
- `.context/praxis/lessons/cross-source-schema-parity.md` — Validation paragraph extension (Suggestion 4)
- `.context/praxis/lessons/subprocess-injection-via-args-array.md` — NEW (Suggestion 2)
- `.context/praxis/lessons/committed-binary-fixture-redaction-discipline.md` — NEW (Suggestion 3)

### Templates
- `.context/praxis/templates/generator/node-subprocess-wrapper.md` — NEW (Recommendation 1)
- `.context/praxis/templates/generator/praxis-route-update.md` — NEW (Recommendation 2)
- `.context/praxis/templates/composition-diagram.md` — Two new sub-sections (Recommendation 1 + 2 catalogue entries) + Template Reference list extensions
- `.context/praxis/templates/evaluator/prompt.md` — Two new sub-sections in Phase 3 (Recommendation 3: Subprocess-Injection Audit + Fixture Redaction Audit with HAR disambiguation)

### Bookkeeping
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-5-review/handoffs/review-fix-plan.md` — written before applying remediation (per the prompt's Step 2)

## Notes for the orchestrator

- All edits were applied surgically; no unrelated refactors were introduced.
- No git operations performed by this subagent (git is reserved for the orchestrator).
- The two new lesson detail files and two new template files are written; their corresponding index entries were added in the same edits. No dangling references.
- The `composition-diagram.md` entries for the two new generator templates were added per the base review-fix template directive ("if you skip it, the new template is dead — create-next-task will never select it").
