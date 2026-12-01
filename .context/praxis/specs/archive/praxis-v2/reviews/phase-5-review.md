# Code Review: praxis-v2 - Phase 5: Create-Spec and Research Integration

## Summary

Phase 5 modifies a single file -- `.claude/skills/create-spec/SKILL.md` -- across two tasks. Task pv2-5-1 inserts a new Phase 2 (Research) into the contemplative framework, renumbering the existing phases from 4 to 5. Task pv2-5-2 adds template library awareness via a context-loading step and an advisory section in Phase 4 (Convergence). The combined diff is +130/-22, entirely contained within the one skill file. Progress tracking files (sessions, index) were updated accordingly.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/create-spec/SKILL.md` | +130/-22 | PASS |
| `.claude/specs/praxis-v2/progress/index.yaml` | +22/-2 | PASS |
| `.claude/specs/praxis-v2/progress/session-027.md` | +31 (new) | PASS |
| `.claude/specs/praxis-v2/progress/session-028.md` | +31 (new) | PASS |
| `.claude/specs/praxis-v2/tasks/index.yaml` | +2/-2 | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Phase 1 still contains inline research prompts that overlap with Phase 2**

Phase 1's "Within each round" section retains the lines "Prompt for research when needed: 'Should I research [X documentation/patterns/similar systems]?'" and "User can provide manual research or approve AI research via WebSearch" (lines 70-71 in the current file). These were appropriate when Phase 1 was followed immediately by Progressive Narrowing, but now that a dedicated Research phase exists, they create ambiguity about where research belongs. A user responding "yes, research X" during Phase 1 could trigger ad-hoc WebSearch calls that duplicate what Phase 2's structured research agents would do more effectively. Consider either removing these lines or adding a note that ad-hoc research prompts during Phase 1 should be deferred to Phase 2's structured agent-based approach.

**M2: Phase transition language at end of Phase 1 lost the "revisit" option**

The old Phase 1 ending included "Ready for Phase 2, or should we revisit any of these angles?" The new version replaced both closing lines with a single "What resonates? What did we miss? Anything you want to go deeper on before we move forward?" followed by "Wait for user to explicitly approve moving forward, then proceed to Phase 2 (Research)." While the new phrasing is cleaner, it drops the explicit option to revisit specific angles from earlier rounds, which was a useful escape hatch for the user. The question "What did we miss?" partially covers this, but the old version was more directly actionable. This is a minor regression in the conversational UX.

### Low

**L1: Context loading step numbering gap in the original file was inherited**

The original `.claude/` version of create-spec had steps numbered 1, 2, 4 (missing step 3). The new `.claude/` version correctly added step 3 (read composition diagram), which happened to fill the gap. However, this was coincidental rather than intentional, so it is worth noting that the numbering is now correct and consistent.

**L2: The "none" skip path narration could be slightly more informative**

Step 2 of the Research phase instructs: `Narrate: "Skipping research phase. Moving to Phase 3: Progressive Narrowing."` This narration is functional but could briefly acknowledge that the user can return to research if narrowing surfaces gaps, reinforcing that the skip is non-committal. This is purely advisory.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No runtime code changed (markdown only) |
| Lint | N/A | No runtime code changed (markdown only) |
| Tests | N/A | No runtime code changed (markdown only) |
| Build | N/A | No runtime code changed (markdown only) |
| Structural | PASS | YAML frontmatter intact, phase numbering internally consistent, all cross-references updated |

## What's Good

The research phase design is well-considered. Keeping create-spec as the conversational partner while spawning research agents as first-level Task tool calls is exactly the right architectural pattern -- it follows the `conversational-vs-autonomous` lesson precisely and avoids the 2nd-level agent depth pitfall that was discovered and resolved in v1.3.0 of the praxis system.

The three research categories (Codebase Analysis via Explore, Web Research via WebSearch, Documentation Review via WebFetch) map cleanly to the existing subagent type system. The examples given in each category are concrete and contextual, which will help the skill generate contextual proposals rather than generic ones at runtime.

The template awareness addition in Phase 4 strikes the right balance between being informative and being prescriptive. The explicit "do not force template references where they add no value" instruction, combined with the worked example and the clear statement that `create-tasks` retains final authority, prevents the advisory from calcifying into a mandatory checklist. The decision to embed template references as inline prose in phase descriptions rather than adding structural metadata fields is pragmatic -- it keeps the spec format stable and avoids creating a parsing obligation for downstream tools.

The "none" skip path is cleanly handled and preserves the conversational flow for simple specs that do not need research.

Phase renumbering was done thoroughly -- all internal cross-references ("Phase 2", "Phase 3", etc.), guard clauses ("Only begin when user confirms Phase N synthesis"), and extended thinking references were updated consistently. No stale phase numbers remain.

## Recommendations

1. Address M1 by either removing the Phase 1 inline research prompts (lines 70-71) or adding a brief note like "For targeted, structured research, defer to Phase 2 (Research). Use ad-hoc research here only for quick clarifications needed to complete the current round."

2. Consider restoring the explicit "revisit" option (M2) alongside the current phrasing, so the Phase 1 ending reads something like: "What resonates? What did we miss? Anything you want to go deeper on before we move forward? If you want to revisit specific angles from earlier rounds, we can do that before moving to research."

## Lesson Recommendations

### Prescribed vs Applied Analysis

Task pv2-5-1 had `conversational-vs-autonomous` prescribed. The session-027 self-report describes applying the lesson as "the central design concern," keeping create-spec conversational while making research agents autonomous first-level Task calls and avoiding an intermediary orchestrator agent. The actual code confirms this: the research phase is described as "conversational at the skill level but spawns autonomous subagents" (line 91), agents are launched "via the Task tool as first-level calls" (line 137), and there is an explicit instruction "Do not create an intermediary orchestrator agent; embed the orchestration logic here" (line 91). The lesson was genuinely and effectively applied -- the self-report matches the code.

Task pv2-5-2 had no prescribed lessons. No lessons were claimed as applied. The code does not exhibit any lesson violations.

### Suggested Actions

No weight adjustments or new lessons are warranted for this phase. The existing `conversational-vs-autonomous` lesson at weight 4 continues to perform well, and this phase represents another clean validation of it. No merges, deprecations, or summary rewrites are needed.

## Recommendation: APPROVE

Phase 5 is a focused, well-executed enhancement to the create-spec skill. The research phase and template awareness additions are architecturally sound, follow established lessons, and integrate cleanly with the existing contemplative framework. The two medium findings (M1 and M2) are genuine but non-blocking -- they represent refinements to the conversational UX rather than functional defects or architectural concerns. They can be addressed in a subsequent review-fix or left as-is at the human reviewer's discretion.
