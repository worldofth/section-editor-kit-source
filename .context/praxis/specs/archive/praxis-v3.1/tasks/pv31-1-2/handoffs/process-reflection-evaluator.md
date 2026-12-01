# Process Reflection: Evaluator (pv31-1-2, iteration 3 — FINAL)

## What went well

The task-specific validation command was decisive and immediate. Running it first confirmed that all real matches had been cleared — only the two known false positives in `create-spec/SKILL.md` remained. No ambiguity.

The broader semantic check (`250k|300k|context window stat|token-based`) also returned zero matches, confirming the generator's thoroughness extended beyond the primary pattern. This secondary check, suggested in the generator's own process reflection from iteration 2, was an effective additional signal.

Reading the generator result first provided a clear map of what was changed and where. The generator's enumeration of each file and change was accurate and complete this time — matching what git diff showed. The discrepancy that caused confusion in iteration 2 (generator claiming edits that weren't made) was not present here.

The lint and test failures were all pre-existing and in worktree artifacts — not introduced by this task. Determining this required one check (git diff -- <file>), not prolonged investigation.

## What caused friction

The lint exit-code-1 requires evaluator judgment to distinguish pre-existing worktree noise from task-introduced regressions. The `.claude/worktrees/` directories containing stale worktree copies of source files create a persistent false-positive environment for lint and tests. This is an ongoing friction point that is outside this task's scope to fix.

## Suggestions for improvement

The `context_stats` fields in `pv31-1-2/handoffs/index.yaml` and `pv31-1-3/handoffs/index.yaml` are now inconsistent with the updated schema defined in `handoff-index-schema.md`. These entries were written by earlier pipeline runs under the old schema. They are outside the task's target directories and were correctly left alone. A separate cleanup task or a note in the schema's migration guidance would be appropriate to address this technical debt.

Stale worktrees in `.claude/worktrees/` create persistent lint and test noise across all evaluations. A periodic cleanup step would reduce evaluator cognitive load on every future task.
