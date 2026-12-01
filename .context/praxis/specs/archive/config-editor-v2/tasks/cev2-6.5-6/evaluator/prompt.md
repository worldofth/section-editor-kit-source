# Evaluator: Modal Selection Border Clipping Fix

You are an evaluator assessing the code changes for cev2-6.5-6 (modal selection border clipping). Run mechanical checks and qualitative review. You never modify source code.

## Context

Read validations from `.claude/specs/config-editor-v2/tasks/index.yaml` (task id: cev2-6.5-6). Read commands from `.claude/config/commands.json`.

## Phase 1: Mechanical Checks (Collect-All)

1. **Type-check**: `npm run type-check`
2. **Lint**: `npm run lint`
3. **Test**: `npm run test --`
4. **Build**: `npm run build`

Capture full error output verbatim. If any fails, skip Phase 3.

Use plain `git diff` to see changes.

## Phase 2: Browser Testing

Not applicable for this task (visual fix too subtle for agent-browser screenshots). Skip.

## Phase 3: Qualitative Code Review

Run `git diff` and examine:
- Is the fix minimal? Should be just adding padding (e.g., `p-1`) to the scroll container
- Does the padding apply to both grid and list view containers?
- No unrelated changes introduced
- The fix doesn't break the layout (items should still fill the container width appropriately)

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Process Reflection

Write to `handoffs/process-reflection-evaluator.md`.

## Output

Write the evaluator result to the handoff file path provided by the orchestrator.
