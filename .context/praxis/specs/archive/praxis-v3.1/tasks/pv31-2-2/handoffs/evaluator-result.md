# Evaluator Result

## Iteration
1

## Mechanical Checks

| Check | Result |
|-------|--------|
| type-check | pass |
| lint | pass (2 pre-existing warnings in `usePreview.ts`, unrelated to this task) |
| test | pass (89 test files, 1473 tests) |
| build | pass |

## Browser Testing
not-applicable

## Qualitative Code Review

### Files Changed
- `.claude/skills/work-next/SKILL.md`
- `.claude/templates/handoff/documentation-result.md`

### Assessment

The changes are documentation-only (Markdown files in `.claude/`). No TypeScript source was touched, which is consistent with the task's stated goal: refactoring the skill instruction pattern so the orchestrator passes `task_status_intent` to the documentation step rather than writing task status directly.

**Correctness**: The three change sites in `SKILL.md` are coherent and internally consistent:
1. Three-failures guardrail — correctly replaces a bare "Mark the task as failed" with intent construction + intent delivery pattern.
2. Crash recovery — correctly addresses the previously broken flow: crashed tasks were being excluded from ALL subsequent waves, meaning failure intent could never be recorded. The fix threads them through to the documentation wave. This is a necessary functional fix, not just wording.
3. Failure Handling section — mirrors the same pattern; orchestrator constructs intent, documentation step writes.

**Schema section** (`## Task Status Intent`) is clear, well-structured, provides concrete examples for all three cases (pass, three-failures, crash), and explicitly states the "single writer" invariant. The instruction to pass as a YAML block under a specific heading is actionable.

**Task Completion section** — the happy-path change from "Update task status" to "Pass success intent to documentation step" is accurate and closes the gap: previously only failure intents were described as passed, leaving a reader to assume success was handled implicitly.

**Template update** (`documentation-result.md`) — `task_status_intent_received` is placed before `task_status_change`, which is logical (intent precedes action). The field descriptions match the schema in SKILL.md. The example YAML block is consistent.

**Merge-time behaviour** for crashed tasks was updated (`At merge time, include the failed task's worktree commit`) — this is a consequential clarification: previously the instruction said "skip the failed task's worktree entirely", which would have discarded the documentation commit. The corrected text is correct for the new flow.

No issues found.

## Verdict
pass
