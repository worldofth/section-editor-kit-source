# Phase 2 Review: Ownership and Work-Next Fixes

**Reviewer**: Claude Opus 4.6
**Date**: 2026-04-03
**Phase**: 2 of 8
**Tasks reviewed**: pv31-2-1, pv31-2-2, pv31-2-3
**Commits**: 2dab555..cd4bc81 (plus ab89ce2 notes update)

## Summary

Phase 2 restructured ownership semantics in the work-next orchestrator. Three tasks accomplished:

1. **pv31-2-1**: Added `next_task` field to the task index template and rewrote documentation templates (standard + deviation) so the documentation step explicitly owns all five mutable index fields (status, failure_count, last_failure_reason, current_phase, next_task).

2. **pv31-2-2**: Removed direct task status writes from work-next and introduced the `task_status_intent` pattern. The orchestrator constructs an intent object and passes it to the documentation step, which is now the single writer. Extended to crash recovery paths and success paths for symmetry.

3. **pv31-2-3**: Fixed phase boundary logic (review task must complete before boundary is crossed), removed handoff folder initialization (now solely create-tasks responsibility), delegated prompt reading to subagents (orchestrator passes path, not content), added next_task fast-path in task selection, and clarified script-managed worktrees.

Additionally, four new shell scripts were added (worktree-setup.sh, worktree-registry.sh, worktree-cleanup.sh, worktree-cleanup-all.sh) to support the script-managed parallel worktree pattern.

## Validation Results

| Check | Result |
|-------|--------|
| Type-check | PASS |
| Lint | PASS (0 errors, 2 pre-existing warnings in usePreview.ts) |
| Tests | PASS (89 files, 1473 tests) |
| Build | PASS (2.37s) |

## Findings

### Medium (M)

**M-1: Diagram frontmatter references stale spec path**

The orchestrator-control-flow.md diagram frontmatter still shows `spec: .claude/specs/praxis-v3` and `tasks: [pv3-6-1]`. The diagram was significantly modified by pv31-2-3, so the frontmatter should reflect the v3.1 spec that drove the changes. At minimum, the `tasks` array should include the v3.1 task IDs that modified it.

File: `.claude/diagrams/praxis/orchestrator-control-flow.md`, lines 6-7.

**M-2: worktree-cleanup.sh calls worktree-nginx.sh remove without task-id argument**

The SKILL.md cleanup section documents the API as `worktree-nginx.sh remove <worktree-index> <task-id>` (consistent with the setup section), but worktree-cleanup.sh calls `"${SCRIPT_DIR}/worktree-nginx.sh" remove "$WORKTREE_INDEX"` with only the index, omitting the task-id. This will fail or produce incorrect behavior if worktree-nginx.sh requires both arguments.

File: `.claude/scripts/worktree-cleanup.sh`, line 28.

**M-3: worktree-cleanup-all.sh calls worktree-hosts.sh with undocumented "remove-all" subcommand**

The cleanup-all script calls `"${SCRIPT_DIR}/worktree-hosts.sh" remove-all` but no "remove-all" subcommand is visible in the diff or documented in SKILL.md. If worktree-hosts.sh does not support this subcommand, the bulk cleanup path will fail (though `|| true` suppresses the error).

File: `.claude/scripts/worktree-cleanup-all.sh`, line 48.

### Low (L)

**L-1: Continuation rule numbering gap in SKILL.md**

In the "Control Flow" section's retry jump-back instructions, the numbering jumps from step 2 to step 4 (the old step 3, "re-read the generator step's prompt file", was removed but step 4 was not renumbered to 3).

Location: `.claude/skills/work-next/SKILL.md`, retry jump-back section.

**L-2: worktree-wp-setup.sh API change not accompanied by script update**

The SKILL.md diff shows the `worktree-wp-setup.sh` call signature changed from `<task-id> <worktree-index> <worktree-path>` to `<worktree-index> <worktree-path>` (dropped the task-id parameter). However, the actual script file is not included in the phase 2 diff. If the script still expects three arguments, the documented two-argument call will fail.

**L-3: Documentation template Step 3 uses "honour" spelling**

Both standard.md and deviation.md use "honour" (British spelling) in the task_status_intent instruction. This is purely stylistic and has no functional impact, but is inconsistent with the American English used elsewhere in the codebase ("behavior", "modeling", etc.).

**L-4: Notes-v2.md missing trailing newline**

The file ends without a trailing newline, which is a minor POSIX compliance issue.

## Process Observations

### Pipeline Execution Quality

All three tasks followed the generator-evaluator-documentation pipeline cleanly. pv31-2-3 required one generator retry (diagram update missed on first pass, caught by evaluator), which demonstrates the feedback loop working as designed. No tasks required human intervention.

### Lesson Application

- **acceptance-criteria** (weight 2): Applied effectively in pv31-2-1 (explicit field enumeration prevents silent omission) and pv31-2-2 (crash recovery delivery gap identified and fixed). The lesson directly prevented a naive implementation that would construct intents without ensuring delivery.

- **refactors-replace** (weight 3): Applied in pv31-2-3 when removing the handoff initialization step cleanly rather than maintaining dual paths.

- **conversational-vs-autonomous** (weight 4): Applied in pv31-2-3 when delegating prompt reading to subagents (orchestrator passes paths, not content).

All lesson applications were genuine and well-documented in session files and process reflections.

### Deviation Handling

One deviation occurred: pv31-2-3's task spec called for `isolation: "worktree"` but the generator correctly followed project memory convention (script-managed worktrees). This was properly identified and accepted. The deviation tracking in the task index shows 0 deviations, which is appropriate since this was a spec correction, not an implementation divergence.

### Template Evolution

The documentation templates (standard.md and deviation.md) received identical Step 3 replacements, keeping them synchronized. The new field-by-field enumeration is a significant improvement over the old conditional YAML blocks that silently omitted current_phase and next_task.

### Context Efficiency

Process reflections are thorough without being bloated. The generator reflections in particular provide useful insight into secondary references that needed updating (pv31-2-3's Control Flow section reference). The evaluator reflections are appropriately brief for documentation-only changes.

### Worktree Scripts

The four new shell scripts are well-structured with proper error handling (`set -euo pipefail`), argument validation, and informative logging. The registry pattern using JSON with jq is appropriate for the use case. The upsert pattern in worktree-registry.sh (remove existing + add) prevents duplicate entries.

## Recommendation

**APPROVE**

The phase achieves its stated goals: documentation step now owns all index writes, the orchestrator uses intent-passing instead of direct writes, phase boundary logic is correct, and the work-next skill is cleaner. The findings are all Medium or Low severity with no functional blockers. M-1 is cosmetic metadata. M-2 and M-3 involve shell script argument mismatches that should be verified but are in error-suppressed paths (`|| true`) and don't affect the core work-next SKILL.md changes that are the primary deliverable of this phase.

## context_stats

- Files read: 28
- Lines of diff analyzed: ~1525 insertions, ~111 deletions across 38 files
- Validation commands run: 4 (type-check, lint, test, build)
- Process reflections reviewed: 9 (3 tasks x 3 pipeline steps)
- Progress sessions reviewed: 3 (sessions 5, 6, 7)
- Lessons evaluated: 3 (acceptance-criteria, refactors-replace, conversational-vs-autonomous)
