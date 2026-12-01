# Phase 1 Review: Pipeline Cleanup

**Spec:** praxis-v3.1
**Phase:** 1 — Pipeline Cleanup
**Reviewer model:** opus
**Date:** 2026-04-03
**Tasks reviewed:** pv31-1-1 (passed), pv31-1-2 (passed), pv31-1-3 (passed)

## Summary

Phase 1 removed two deprecated pipeline concepts: the scout step and token/context tracking. The work was split across three tasks. pv31-1-1 deleted scout-specific files and stripped scout references from templates, skills, and reference schemas. pv31-1-2 removed all token tracking infrastructure (context_stats, tokens_used, threshold monitoring) from templates, skills, references, and diagrams. pv31-1-3 verified that pipeline YAML and schema examples already reflected the 3-step pipeline -- it found no changes were needed since pv31-1-1 had already updated them.

The phase achieves its goal of simplifying the pipeline from a complex four-step with monitoring to a clean three-step (generator, evaluator, documentation) with no tracking overhead. However, one significant gap was identified.

## Validation Results

| Check | Result |
|-------|--------|
| Type-check | PASS -- clean, no errors |
| Lint | PASS -- 2 pre-existing warnings in `src/hooks/usePreview.ts` (unused eslint-disable directives), unrelated to this spec |
| Tests | PASS -- 89 files, 1473 tests, all passing |
| Build | PASS -- 2882 modules, built in 2.50s |

No regressions introduced. All pre-existing issues are confirmed unrelated to Phase 1 changes.

## Findings

### F1: Scout references remain in all four praxis diagrams [MEDIUM]

**What:** The pv31-1-1 generator prompt explicitly states the goal is to "remove every reference to it across all active templates, skills, pipelines, reference schemas, **and diagrams**." The diagrams directory was listed in the goal scope. However, the validation command in the prompt only checks `.claude/templates/`, `.claude/skills/`, and `.claude/references/` -- it does not include `.claude/diagrams/praxis/`. As a result, the generator cleaned templates/skills/references thoroughly but left scout references in diagrams untouched (except for deleting `scout-agent-flow.md`).

**Surviving scout references by file:**
- `template-composition-flow.md` — 18 occurrences (entire "Scout Step Decision" section, scout in pipeline step list, scout folder creation in worked example, scout model selection prose)
- `task-execution-pipeline.md` — 14 occurrences (scout participant, scout step sequence, scout-approved dynamic context, scout exception design decision, scout in handoff index example)
- `orchestrator-control-flow.md` — 9 occurrences (IS_SCOUT decision node, FILTER_SCOUT action node, scout in classDef lists, "scout" in wave description, scout in Key Design Decisions)
- `feedback-loop.md` — 2 occurrences (scout approvals/rejections in HANDOFFS label, scout rejection candidates in pattern analysis)

Total: 43 scout references across the four diagram files.

**Why it happened:** The task prompt's validation command (`rg -i "scout" .claude/templates/ .claude/skills/ .claude/references/`) was narrower than its stated goal. The generator passed the validation as written but missed the goal as stated. The evaluator also ran only the specified validation command without cross-checking against the goal statement.

**Note:** pv31-1-2 (token tracking) correctly included `.claude/diagrams/praxis/` in its scope and validation, so diagrams were cleaned for token tracking but not for scout references.

**Recommendation:** This needs to be fixed before Phase 1 can be approved. The fix is straightforward -- apply the same scout removal pattern from pv31-1-1 to the four diagram files. The `template-composition-flow.md` needs the most work (the entire "Scout Step Decision" section should be removed and the pipeline step list updated to 3 steps).

### F2: pv31-1-2 required 3 generator iterations [LOW]

**What:** The token tracking removal task required 3 iterations before passing evaluation. Iteration 1 missed references in `handoff-index-schema.md` and broader semantic variants in `orchestrator-control-flow.md`. The primary validation pattern caught field names (`context_stats`, `tokens_used`) but missed semantic variants (`250k`, `300k`, `context window statistics`).

**Impact:** Low -- the task eventually passed and all references were cleaned. The generator's process reflection correctly identified the root cause and proposed the fix (run secondary semantic pattern checks before declaring completion).

**Recommendation:** No action needed. The lesson is already captured in the session-002 progress notes.

### F3: pv31-1-3 was a no-op task [LOW / INFORMATIONAL]

**What:** Task pv31-1-3 ("Update standard pipeline YAML and task-folder schema examples") found all three target files were already in the correct state. pv31-1-1 had already updated them. The task served as a verification checkpoint rather than making changes.

**Impact:** None negative. The verification confirmed pv31-1-1's completeness for those specific files. However, this represents a task planning gap -- the dependency between pv31-1-1 and pv31-1-3's scope was not recognized during task creation.

**Recommendation:** No action needed. Future task planning should check for scope overlap between tasks in the same phase.

## Task-Specific Validation

### Scout reference check (post-Phase 1)

```
rg -i "scout" .claude/templates/ .claude/skills/ .claude/references/
```
Result: **Zero matches.** Templates, skills, and references are clean.

```
rg -i "scout" .claude/diagrams/praxis/
```
Result: **43 matches across 4 files.** Diagrams are NOT clean. See F1.

### Token tracking reference check (post-Phase 1)

```
rg -i "context_stats|tokens_used|token.threshold" .claude/templates/ .claude/skills/ .claude/references/ .claude/diagrams/praxis/
```
Result: **Zero real matches.** Two false positives in `create-spec/SKILL.md` (filesystem path references to `.claude/context/research/`). Token tracking is fully removed.

```
rg -i "250k|300k|context window stat|token-based" .claude/templates/ .claude/skills/ .claude/references/ .claude/diagrams/praxis/
```
Result: **Zero matches.** Semantic variants also removed.

## Lessons Applied

- **refactors-replace** (weight 3): Applied correctly across pv31-1-1 and pv31-1-2. No commented-out alternatives, no "deprecated" labels, no conditional fallbacks preserved. Pipeline terminology changed cleanly from "four-step" to "three-step." The only gap is the diagram files for scout (F1).

## Deviations

None recorded by any task. Zero deviations in the phase.

## Process Observations

1. **Validation command scope must match goal scope.** F1 demonstrates that when the goal says "and diagrams" but the validation command omits diagrams, the gap will not be caught. Both the generator and evaluator relied on the validation command as the source of truth rather than the goal statement.

2. **pv31-1-2's iterative approach was appropriate.** The 3-iteration pattern shows the evaluator correctly catching survivors. The secondary semantic pattern check (250k, 300k, etc.) was a good addition that future refactor-remove tasks should adopt from the start.

3. **No source code changes in the entire phase.** All 54 files in the diff are within `.claude/`. The validation suite (type-check, lint, tests, build) confirms zero regressions to the application.

## Verdict

**CONDITIONAL PASS** -- F1 (scout references in diagrams) must be fixed before Phase 1 approval. The fix is a focused cleanup of 4 diagram files following the same pattern as pv31-1-1. F2 and F3 are informational only and require no action.
