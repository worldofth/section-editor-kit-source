## Session 12 - 2026-03-16T17:10:00Z

### Task: rfl-5-1 - Create review-fix SKILL.md
**Status**: passed
**Complexity**: 2hr

### What was done

Created the `/review-fix` skill at `.claude/skills/review-fix/SKILL.md` (172 lines). This is the primary deliverable of Phase 5, establishing a new conversational orchestration skill that owns the complete review remediation cycle from report parsing through fix execution and documentation.

The skill follows the conversational-with-agents pattern, the same architecture used by `/work-next`, where orchestration logic lives directly in the skill markdown and specialist agents are spawned as first-level Task tool calls rather than being embedded as sub-orchestrators.

The skill defines nine major sections covering the full workflow:

1. **Context Loading** reads `commands.json` and the lessons index at startup to provide agents with validation commands and lesson awareness.
2. **Finding the Review Report** implements a three-step fallback: check unstaged files for a review report, look up the active spec's reviews directory, or ask the human directly.
3. **Presenting Findings** parses findings by severity prefix (`C`/`H`/`M`/`L`) and separately surfaces lesson recommendations from the review.
4. **Getting Human Decisions** accepts flexible scope directives including "fix all", specific finding IDs, exclusions via "all except", and per-finding implementation instructions.
5. **Complexity Assessment** decides between inline execution (small fixes) and task creation (substantial work requiring phased implementation).
6. **Inline Execution Path** spawns coding-agent, validation-agent, and documentation-agent in sequence with a retry loop capped at 3 attempts.
7. **Task Creation Path** generates task `.md` files and updates `tasks/index.yaml` for fixes that should be deferred to the normal work-next pipeline.
8. **Communication Style** references the shared `communication-style.md` file.
9. **What You Do NOT Do** establishes clear boundaries, delegating all implementation and validation to specialist agents.

### Decisions Made

The conversational-with-agents pattern was chosen over alternatives (standalone agent, embedded orchestrator) because it matches the established `/work-next` architecture and keeps the human in the loop for scope decisions. This consistency means the two primary orchestration skills share the same structural patterns, reducing cognitive overhead when maintaining or extending either one.

The three-step fallback for finding review reports avoids requiring the user to always specify a path while still handling edge cases like reports that have already been staged or committed.

### Validations

No validations defined for this task. This is a praxis framework update modifying only markdown skill files, with no application code, types, tests, or build artifacts to check.

### Lessons Applied

No lessons were prescribed for this task. The coding agent noted that two existing lessons were naturally incorporated: `review-fix-all-scope` influenced the "Getting Human Decisions" section's support for flexible scope directives, and `conversational-vs-autonomous` was reflected in the choice of the conversational-with-agents design pattern. Neither was formally prescribed, so this is organic lesson uptake rather than directed application.

### Next action

Proceed to rfl-5-2, which updates the review-agent and review skill to remove capabilities that have been moved into the new review-fix skill, completing Phase 5.

---
