# Coding Result: pv3-5-1

## What was implemented

Built the v3 work-next orchestrator skill at `.claude-v3/skills/work-next/SKILL.md`. This is a full rewrite of the v2 orchestrator (`.claude/skills/work-next/SKILL.md`) incorporating all praxis v3 changes. The v2 skill was used as the structural base, with all v3 requirements applied as replacements rather than additions.

Key changes from v2:

- **Pipeline steps renamed**: `coding` -> `generator`, `validation` -> `evaluator`. All references use the new names exclusively.
- **Generator/evaluator feedback loop**: New "Control Flow" subsection documents the iterative loop where the evaluator can signal `next_step: generator` up to 3 times (4 total generator calls). On the 3rd evaluator call, verdict must be `pass` or `fail`.
- **Stale worktree detection removed**: Session Start no longer has a "step 0" for checking stale worktrees. The section begins directly at step 1 (determine next task).
- **Worktree lifecycle simplified**: Uses `isolation: "worktree"` on Task tool calls. Removed references to `worktree-setup.sh`, `worktree-cleanup.sh`, `worktree-cleanup-all.sh`, `worktree-registry.sh`. Cleanup section only handles browser site teardown via retained scripts.
- **Browser testing integrated into evaluator**: Removed the separate "Browser Testing (Post-Merge)" section. Browser testing is now part of the evaluator step.
- **Model assignment added**: New step D in pipeline execution resolves model from step definition -> task default_model -> omit (inherit).
- **Context monitoring token-based**: All percentage-based thresholds replaced with absolute token counts (250k advisory, 300k strong recommendation). No `window_percentage` field in handoff entries.
- **Continuation logic updated**: Phase boundary proceeds naturally to next task (no `/review` suggestion). All-complete states completion without suggesting `/review`.
- **Script paths updated**: All script references use `.claude-v3/scripts/` prefix.
- **Error recovery simplified**: Removed "worktree creation fails" scenario (Claude manages worktree creation) and "session interrupted" scenario (no registry to clean up). Retained subagent crash, post-merge validation failure, and merge conflict scenarios.

## Files changed

- `.claude-v3/skills/work-next/SKILL.md` (created) -- Complete v3 orchestrator skill, ~565 lines

## Deviations

- Removed the v2 "Worktree creation fails mid-batch" error recovery scenario since worktree creation is now handled by Claude's `isolation: "worktree"` parameter, not custom scripts. If Claude fails to create a worktree, the Task tool itself would error.
- Removed the v2 "Session interrupted" error recovery scenario since there is no longer a worktree registry to detect stale state from. Claude's auto-cleanup handles this.
- Did not include a separate "Browser Testing (Post-Merge)" section since browser testing is now integrated into the evaluator step per the spec. The evaluator handles browser tests within its assessment flow.

## Lessons applied

- **refactors-replace**: Applied throughout. The v2 orchestrator's old worktree lifecycle (setup/registry/cleanup scripts), stale worktree detection, percentage-based context monitoring, separate browser-testing pipeline step, and `/review` suggestions at phase boundaries were all removed rather than kept alongside v3 replacements. No dual-path fallback code remains.

## Context stats

```yaml
context_stats:
  tokens_used: 85000
  window_percentage: 8
```
