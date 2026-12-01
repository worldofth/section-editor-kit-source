Create the `/review-fix` skill — a conversational skill that owns the full review remediation cycle. This is the largest and most important task in the spec. The skill must use the conversational-with-agents pattern: orchestration logic embedded directly in the skill, agents spawned as first-level Task calls via the Task tool. This is the same pattern as `/work-next` (see `.claude/skills/work-next/SKILL.md`), NOT the forked-agent pattern used by `/review`.

### Files to create

`.claude/skills/review-fix/SKILL.md`

### Structure

**YAML frontmatter:**
```yaml
---
name: review-fix
description: Fix issues from a code review. Finds the review report, presents findings and lesson recommendations, gets human decisions on scope, assesses complexity, executes fixes inline or creates tasks, applies lesson changes, records progress. Use when the user says "fix review issues", "review fix", "fix the findings", "address review", "fix review", or wants to act on a review report's findings.
argument-hint: <spec-path>
---
```

No `context: fork` or `agent:` fields — this is conversational, not forked.

**Section 1 — Context Loading:**
Read `.claude/config/commands.json` for validation commands. Read `.claude/lessons/index.yaml` for lesson context when handling lesson recommendations.

**Section 2 — Finding the Review Report:**
Step 1: Run `git diff --name-only` to check for unstaged files. Look for any file matching `reviews/phase-*-review.md`. If found, that's the review report — read it.
Step 2 (fallback): If no unstaged review file, read `.claude/specs/active.yaml` to get the active spec path. Read `<spec-path>/tasks/index.yaml` to get `current_phase`. Look for `<spec-path>/reviews/phase-{N}-review.md`. Read it if found.
Step 3 (last resort): If neither approach finds a report, ask the user to provide the path.

**Section 3 — Presenting Findings:**
Parse the review report for all findings identified by severity prefix (C1, H1, M1, L1, etc.). Also parse the "Lesson Recommendations" section if present. Present both code findings and lesson recommendations to the user. Ask: "What would you like to fix?"

**Section 4 — Getting Human Decisions:**
Accept scope in any of these forms: "fix all" (all findings including lesson recommendations), specific finding IDs ("fix H1 and M2"), exclusions ("fix all except L3"), or per-finding instructions ("H1 — fix but use approach X instead"). For lesson recommendations, accept "apply all lesson changes", specific recommendations, or "skip lesson changes". Record the human's decisions as the work scope.

**Section 5 — Complexity Assessment:**
Assess whether the scoped code fixes are small enough to execute inline or complex enough to warrant creating tasks for `/work-next`. Consider: number of files likely affected, whether tests need rewriting, whether the fix requires architectural changes. Present the assessment with rationale to the human. The human makes the final decision: "do it now" or "create tasks."

Lesson recommendation changes (weight adjustments, summary rewrites, new lessons) are always applied inline — they're metadata edits, not code changes.

**Section 6a — Inline Execution Path:**
For code fixes the human chose to do inline:

1. Spawn coding-agent via Task tool (`subagent_type: coding-agent`). Pass as prompt: the review report content, the human's specific decisions per finding, the spec-path, and which findings to address. The coding-agent implements the fixes.

2. Spawn validation-agent via Task tool (`subagent_type: validation-agent`). Pass the validation commands from `.claude/config/commands.json` relevant to the spec (typically type-check, lint, test). If validation fails, re-spawn the coding-agent with error context (up to 3 total attempts, same retry pattern as work-next Step 4).

3. If validation passes, spawn documentation-agent via Task tool (`subagent_type: documentation-agent`). Pass: the spec-path, a task context describing this as a review-fix session (use the review's phase identifier as context), what the coding-agent changed, validation results, status: passed, and the current `last_session` number from `<spec-path>/progress/index.yaml`. The documentation-agent writes a progress session with `type: review-fix`.

4. Apply approved lesson index changes:
   - Weight adjustments: Edit `.claude/lessons/index.yaml` to update the `weight` field on the relevant entry
   - Summary rewrites: Edit `.claude/lessons/index.yaml` to update the `summary` field, and Edit the corresponding `.claude/lessons/{id}.md` detail file if the summary section needs updating
   - Deprecation: Remove the entry from `.claude/lessons/index.yaml` via Edit, delete the `.claude/lessons/{id}.md` file via Bash, decrement `total_lessons`
   - New lessons: Write `.claude/lessons/{id}.md` first, then Edit `.claude/lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern)

   All lesson changes require explicit human approval before applying. Present each proposed change and wait for confirmation.

5. Commit all changes: `git add -A && git commit` with a message like `[review-fix] Fix Phase N review findings - brief summary`

6. End by recommending: "Review fixes applied and committed. Run `/review` to verify the fixes."

**Section 6b — Task Creation Path:**
For code fixes the human chose to defer to tasks:

1. For each fix, write a `tasks/{id}.md` file with the fix context: what finding it addresses, the review report's description of the issue, and any human instructions for the approach
2. Edit `<spec-path>/tasks/index.yaml` to append each fix task with `status: pending`, `dependencies: []`, appropriate `validations`, and `complexity` based on assessment
3. Increment `meta.total_tasks` for each added task
4. Narrate what tasks were created and suggest running `/work-next` to execute them

Lesson recommendation changes are still applied inline (step 4 from Section 6a) even when code fixes are deferred to tasks.

**Section 7 — Communication Style:**
Reference `.claude/references/communication-style.md`.

**Section 8 — What You Do NOT Do:**
You do not modify source code directly — the coding-agent handles that. You do not run tests — the validation-agent handles that. You do not write progress entries — the documentation-agent handles that. Your role is orchestration: find the report, present findings, get decisions, spawn agents, apply lesson changes, and narrate each step.

### Patterns to follow

Model the orchestration flow on `.claude/skills/work-next/SKILL.md` — specifically the pattern of reading state, building context, spawning coding-agent → validation-agent → documentation-agent as first-level Task calls. The review-fix skill is simpler than work-next because it doesn't need parallel worktrees, the parallel batch identification logic, browser testing pre-checks, or the continuation logic. It's a single-pass flow: find report → get decisions → fix → validate → document → apply lessons → commit → suggest re-review.

The two-step lesson creation pattern is documented at `.claude/agents/review-agent.md:126-130` — write the detail `.md` file first, then edit `index.yaml` to append the entry.

The YAML frontmatter pattern for conversational skills is at `.claude/skills/work-next/SKILL.md:1-5` — name, description, argument-hint, no context/agent fields.

### Testing considerations

Read the created file. Verify YAML frontmatter has no `context: fork` or `agent:` fields (conversational pattern). Verify all agent spawning uses Task tool with `subagent_type` parameter (first-level Task calls). Verify the two-step lesson creation pattern (write .md then edit index.yaml). Verify the review report finding strategy checks unstaged git first, then falls back to spec-based lookup. Verify the skill ends by recommending `/review`.
