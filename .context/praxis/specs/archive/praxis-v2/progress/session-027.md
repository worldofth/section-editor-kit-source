## Session 27 - 2026-03-19T04:00:00Z

### Task: pv2-5-1 - Update create-spec with research subagent phase
**Status**: passed
**Complexity**: 2hr

### What was done

Added a new Phase 2 (Research - Optional Autonomous Investigation) to the create-spec skill in `.claude/skills/create-spec/SKILL.md`. This phase inserts between the existing Phase 1 (Wide Opening / contemplative rounds) and what was previously Phase 2 (Progressive Narrowing, now renumbered to Phase 3). The overall framework was renumbered from 4 phases to 5 phases, with all internal cross-references updated to match.

The research phase follows a 4-step flow: first, propose 3-5 contextual research agents based on what the contemplative rounds surfaced, categorized as Codebase Analysis (Explore subagent), Web Research (general-purpose with WebSearch), or Documentation Review (general-purpose with WebFetch). Second, wait for user selection of specific agents, all, or none. Third, launch selected agents in parallel as first-level Task tool calls. Fourth, present consolidated findings and wait for user confirmation before proceeding to narrowing.

The "none" path cleanly skips to Phase 3 with no disruption, preserving the conversational flow for users who do not need research.

The change was contained to a single file with 113 insertions and 22 deletions (the deletions being the renumbered phase headers and cross-references).

### Decisions Made

The central design decision was keeping create-spec itself as the conversational dialogue partner while making research agents autonomous first-level Task tool calls. This avoids creating an intermediary orchestrator agent that would add complexity without benefit. The orchestration logic is embedded directly in the skill, following the same pattern established in work-next where subagent type mapping uses Explore for codebase analysis and general-purpose agents for web and documentation tasks.

### Validations

No validations defined for this task (framework restructuring, not application code). Structural verification was through review of the modified skill file.

### Lessons Applied

`conversational-vs-autonomous` -- This was the central design concern for the task. The lesson directly shaped the architecture: create-spec remains conversational (it dialogues with the user, proposes agents, waits for selection, presents findings for confirmation) while the research agents themselves are autonomous Task tool calls. The skill avoids creating an intermediary orchestrator agent, embedding orchestration logic directly, which mirrors the pattern in work-next. The subagent type mapping (Explore for codebase, general-purpose for web/docs) also follows established conventions from the lesson's original context.

### Next action

Proceed to pv2-5-2 (Update create-spec for template library awareness), which builds on this research phase by giving the spec creation process awareness of the template library so it can suggest relevant templates during composition.
