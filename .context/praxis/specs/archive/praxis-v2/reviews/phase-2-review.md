# Code Review: praxis-v2 - Phase 2: Generic Subagent and Thin Orchestrator

## Summary

Phase 2 delivers the core orchestration layer and adapts existing skills for the new system. Five tasks produced: the work-next SKILL.md rewritten as a thin orchestrator with both sequential and parallel execution paths (576 lines), a folder-aware manage-tasks skill (160 lines), eight carried-over skills with path updates and minor enhancements, and a hand-composed test task folder that serves as an integration proof for the Phase 1 schemas. The total changeset is approximately 2,700 lines of new content across 33 files, all within `.claude/`.

This phase is the most architecturally significant of the spec so far. The work-next skill is the central nervous system of the new pipeline architecture -- it defines how every task will be executed going forward. The quality of this skill directly determines whether the task-folder architecture achieves its goal of moving workflow decisions from execution time to authoring time.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/work-next/SKILL.md` | +576 (206 base + 370 parallel) | PASS |
| `.claude/skills/manage-tasks/SKILL.md` | +160 new | PASS |
| `.claude/skills/manage-progress/SKILL.md` | carried over, 1 path update | PASS |
| `.claude/skills/review-progress/SKILL.md` | carried over, path updates + task detail view | PASS |
| `.claude/skills/pause/SKILL.md` | carried over, 2 path updates | PASS |
| `.claude/skills/review-spec/SKILL.md` | carried over, 3 path updates | PASS |
| `.claude/skills/compact-lessons/SKILL.md` | carried over, 9 path updates | PASS |
| `.claude/skills/generate-diagram/SKILL.md` | carried over, 3 path updates | PASS |
| `.claude/skills/mermaid-diagram/SKILL.md` | carried over, 5 path updates | PASS |
| `.claude/skills/agent-browser/SKILL.md` | carried over, trailing newline fix | PASS |
| `.claude/skills/agent-browser/references/*` (6 files) | carried over | PASS |
| `.claude/skills/agent-browser/templates/*` (3 files) | carried over | PASS |
| `.claude/skills/mermaid-diagram/reference/*` (5 files) | carried over | PASS |
| `.claude/specs/praxis-v2-test/tasks/index.yaml` | +34 new | PASS |
| `.claude/specs/praxis-v2-test/progress/index.yaml` | +5 new | PASS |
| `.claude/specs/praxis-v2-test/tasks/test-1-1/index.yaml` | +41 new | PASS |
| `.claude/specs/praxis-v2-test/tasks/test-1-1/manifest.yaml` | +9 new | PASS |
| `.claude/specs/praxis-v2-test/tasks/test-1-1/scout/prompt.md` | +102 new | PASS |
| `.claude/specs/praxis-v2-test/tasks/test-1-1/coding/prompt.md` | +78 new | PASS |
| `.claude/specs/praxis-v2-test/tasks/test-1-1/validation/prompt.md` | +83 new | PASS |
| `.claude/specs/praxis-v2-test/tasks/test-1-1/documentation/prompt.md` | +131 new | PASS |
| `.claude/specs/praxis-v2-test/tasks/test-1-1/handoffs/index.yaml` | +1 new | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Parallel mode delegates full pipeline to subagent, conflicting with first-level depth constraint**

In the Parallel Dispatch section of work-next SKILL.md (approximately line 259-265), each parallel task is dispatched as a single subagent that "executes its task's full pipeline (scout, coding, validation, documentation) independently." This means the subagent itself would need to spawn further sub-agents for each pipeline step -- creating the exact two-level depth problem that the `conversational-vs-autonomous` lesson warns against. In sequential mode, the orchestrator correctly spawns each step as a first-level Task call. But in parallel mode, the subagent becomes an intermediary orchestrator that itself needs to spawn coding, validation, and documentation agents.

The architecture has two possible interpretations: (a) each parallel subagent runs the full pipeline sequentially within a single agent context (no nesting), or (b) each subagent spawns its own sub-agents for each step. Interpretation (a) would work from a depth perspective but contradicts the spec's own statement that subagents handle "the full pipeline flow, including control flow (out-of-order signals, retries) and the three-failures guardrail" -- which implies they behave as mini-orchestrators. Interpretation (b) violates the depth constraint.

This needs clarification. If interpretation (a) is intended, the parallel dispatch section should explicitly state that each subagent executes all steps directly within its own context (no sub-agent spawning) and receives the prompts for all pipeline steps as part of its initial prompt. If interpretation (b) is intended, the architecture contradicts a weight-4 lesson.

**M2: Failure count tracking inconsistency between sequential and parallel modes**

In sequential mode, the three-failures guardrail section (line 145) counts failures "per task" and increments when an out-of-order signal loops back. This is clear. In parallel mode, the Parallel Dispatch section delegates the guardrail to the subagent ("the subagent handles... the three-failures guardrail"), but the handoff format does not include a mechanism for the subagent to communicate the failure count back to the orchestrator. After a parallel task completes, the orchestrator needs to update `failure_count` in `tasks/index.yaml`, but it has no structured way to know how many retries occurred within the subagent's execution.

The documentation step running inside the parallel subagent updates `tasks/index.yaml` in the worktree, so the failure count would be recorded there and merged. But if the subagent crashes (error recovery scenario 2), the failure count is never recorded. The orchestrator marks the task as "failed" but does not increment `failure_count`, meaning the task might be retried indefinitely without hitting the three-failure guardrail.

**M3: `git add -A` in sequential commit (line 527-528) risks staging unrelated files**

The sequential mode commit uses `git add -A`, which stages all modified files in the working tree. If there are any untracked or modified files from previous work, manual exploration, or other processes, they get swept into the commit. This conflicts with the MEMORY.md guidance to "prefer adding specific files by name rather than using `git add -A`." While the parallel mode's worktree-based commits are inherently isolated (only task changes exist in the worktree), sequential mode operates in the main worktree where other files might exist.

### Low

**L1: manage-progress `lessons_applied` field missing from session entry template**

The manage-progress skill's "Add New Session" section (line 53-63) shows the session entry template without a `lessons_applied` field. The progress index format used throughout the spec includes `lessons_applied: [...]` on every session entry (visible in the documentation step template and all existing progress sessions). The manage-progress skill should include this field for completeness, even if empty.

**L2: Em-dash to double-dash normalization inconsistent**

Some carried-over skills had em-dashes (`--`) replaced with double-dashes (`--`) in the `.claude-new` versions (visible in review-progress line 133 where `--` changed to `--`, generate-diagram description where `--` changed to `--`), while others retained the original formatting. This is cosmetic and does not affect functionality.

**L3: review-progress references `.claude/specs/[feature-name]/spec.md` in context loading**

Line 22 of review-progress references `.claude/specs/[feature-name]/spec.md` with a hardcoded `.claude/` prefix. The spec path is supposed to be passed as an argument (`<spec-path>`), so this instruction is inconsistent -- the skill takes a spec-path argument but then tells the agent to read from a hardcoded location. The same issue exists in the old `.claude/` version (it says `.claude/specs/[feature-name]/spec.md`), so this is a pre-existing inconsistency that was carried over faithfully.

**L4: Test task folder documentation prompt references `handoff/documentation-result.md` template**

The test-1-1 documentation prompt (line 132) tells the agent to return results "using the documentation result handoff format defined in `.claude/templates/handoff/documentation-result.md`." This template exists (confirmed via glob), so the reference is valid. However, the prompt does not include this template path in its `context` or `dynamic` arrays in the task folder `index.yaml`. The agent would need to independently discover and read this file. Either the prompt should be self-contained (include the format inline) or the template should be listed as static context.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 warnings (pre-existing, unrelated -- `usePreview.ts` unused eslint-disable directives) |
| Tests | PASS | 1441/1441 passing |
| Build | N/A | Not run -- no application code was modified |

All validations pass. Expected, since Phase 2 modifies only markdown and YAML files within `.claude/`.

## What's Good

The work-next SKILL.md is genuinely well-structured. The sequential execution path is clear, self-contained, and demonstrates the thin-orchestrator philosophy effectively. The orchestrator does exactly what it should -- read pipeline definitions, resolve context, spawn agents, handle errors -- without overstepping into implementation concerns. The separation between "orchestrator passes paths" and "subagent reads content" is crisp and consistently applied.

The scout step exception is well-documented. Rather than creating a general "orchestrator reads handoffs" pattern that would inevitably expand, it is explicitly called out as the one exception, with a clear rationale for why and a clear boundary on what it means.

The error recovery scenarios for parallel mode are thorough and conservatively designed. Each scenario follows the same pattern: detect, narrate, preserve state for human inspection, do not attempt automatic recovery. This is the right default for a system that is still being validated.

The carried-over skills were adapted with appropriate restraint. Path references were updated mechanically, and the only substantive enhancement (review-progress task detail view) was well-motivated by the new folder structure. No skill was rewritten or gratuitously modernized.

The test task folder is a clever validation strategy. By choosing a deliberately trivial code change (a JSDoc comment), it isolates the test surface to the task-folder schema and pipeline mechanics rather than conflating it with implementation complexity. The hand-composition also serves as a concrete proof that the schemas are complete enough to instantiate without gaps.

The parallel mode's stale worktree detection (step 0 in Task Selection) addresses a real operational concern -- interrupted sessions leaving worktrees behind. Making this automatic and running it before every task selection is defensive in the right way.

## Recommendations

1. **Clarify parallel dispatch architecture** (M1): Add an explicit statement to the Parallel Dispatch section specifying whether parallel subagents execute pipeline steps directly within their own context (no sub-spawning) or spawn their own sub-agents. If the former, describe how all pipeline prompts are provided to the single subagent. If the latter, explain how this avoids the two-level depth constraint documented in the `conversational-vs-autonomous` lesson.

2. **Add failure count propagation for crashed subagents** (M2): In error recovery scenario 2 (subagent crash), add a step where the orchestrator increments `failure_count` in `tasks/index.yaml` for the crashed task. Without this, a task whose subagent crashes three times would never trigger the three-failures guardrail.

3. **Consider scoping `git add` in sequential mode** (M3): Replace `git add -A` in the sequential commit section with a more targeted staging approach. The documentation step's handoff already lists which files were changed -- the orchestrator could use that list to stage only the relevant files.

4. **Add `lessons_applied` to manage-progress template** (L1): Add the field to the session entry template shown in the skill, with a note that it should be an empty array `[]` when not applicable.

5. **Add documentation template to task context** (L4): Either inline the documentation-result format into the documentation prompt template, or add the template path to the documentation step's `context` array in the task folder schema.

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv2-2-1** (prescribed: `conversational-vs-autonomous`, `out-of-scope-validation`, `yaml-frontmatter`):
- `conversational-vs-autonomous`: Session 10 reports this was applied. The code confirms it -- the orchestration logic is embedded directly in SKILL.md with first-level Task tool calls. Applied effectively. However, M1 notes that the parallel dispatch section may inadvertently violate this lesson by delegating full pipeline execution to subagents.
- `out-of-scope-validation`: Session 10 reports this was applied via the strict three-failures guardrail. The code confirms the no-pass-with-caveat design. Applied effectively.
- `yaml-frontmatter`: Session 10 reports this was applied. Confirmed -- the skill has proper YAML frontmatter with all required fields. Applied effectively.

**pv2-2-2** (prescribed: `conversational-vs-autonomous`):
- Session 13 reports this was applied and directly shaped the parallel dispatch architecture. The code shows first-level Task calls for worktree tasks. However, M1 raises a question about whether the subagent itself spawns sub-agents, which would violate the lesson. Partially applied -- the intent is correct but the implementation details need clarification.

**pv2-2-3** (prescribed: `acceptance-criteria`, `out-of-scope-validation`):
- `acceptance-criteria`: Session 14 reports systematic field-by-field verification against schemas. Confirmed -- the test folder instantiates every schema field and the session describes walking through the orchestrator's algorithm. Applied effectively.
- `out-of-scope-validation`: Session 14 reports no blockers were encountered. No validation was needed for this lesson. Inapplicable but correctly noted.

**pv2-2-4** (no prescribed lessons): No lessons prescribed. Session 11 reports applying `yaml-frontmatter`, `conversational-vs-autonomous`, `premature-abstraction`, and `refactors-replace` proactively. This is fine -- proactive application is acceptable.

**pv2-2-5** (no prescribed lessons): No lessons prescribed. Session 12 reports applying `yaml-frontmatter`, `conversational-vs-autonomous`, `refactors-replace`, and `premature-abstraction` proactively. Same pattern as pv2-2-4.

### Suggested Actions

- **No weight changes recommended.** The prescribed lessons were applied appropriately and the proactive applications were sensible. The `conversational-vs-autonomous` lesson at weight 4 continues to earn its weight -- it directly shaped the most significant architectural decision in this phase.

- **Consider adding a new lesson** about parallel dispatch depth constraints if M1 leads to a design clarification. The current `conversational-vs-autonomous` lesson covers the general principle but does not address the specific tension between "parallel tasks need independent execution" and "no two-level depth." If the resolution involves a novel pattern (e.g., providing all pipeline prompts to a single parallel subagent), it may warrant documenting as a distinct pattern.

## Recommendation: REQUEST_CHANGES

The phase is structurally sound and the core design decisions are good. However, M1 (parallel dispatch depth ambiguity) touches a weight-4 lesson and is the kind of architectural question that should be resolved in the design document before Phase 3's execution testing rather than discovered during live execution. M2 (failure count propagation for crashed subagents) is a correctness gap in the guardrail system. M3 (`git add -A`) is a minor hygiene issue.

None of these are blocking -- the sequential execution path is clean and correct, and the parallel path will not be exercised until later phases. But clarifying M1 now avoids propagating an ambiguity into the execution infrastructure that every future task will run through.
