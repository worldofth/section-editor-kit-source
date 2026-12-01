# Generator Result

## What was implemented

This is a retry iteration. The evaluator found that the Core Flow in `.claude/skills/create-next-task/SKILL.md` was missing steps to author the evaluator and documentation prompts. Step 3 covered the generator prompt in detail, but there was no corresponding step instructing the executing agent to write `evaluator/prompt.md` or `documentation/prompt.md`. The "Output Files Per Task" section listed both as required outputs, but an agent following the Core Flow would have no instruction on what to put in them.

Added **Step 3b — Write the Evaluator and Documentation Prompts** immediately after the existing Step 3, covering:

- **Evaluator prompt**: Instructs the agent to copy `.claude/templates/evaluator/prompt.md` verbatim into `evaluator/prompt.md`. The evaluator template is canonical and task-agnostic — no task-specific modification is appropriate.
- **Documentation prompt**: Instructs the agent to read both `.claude/templates/documentation/standard.md` and `.claude/templates/documentation/deviation.md`, then choose the appropriate variant based on whether the generator prompt gives the executing agent significant latitude to deviate from the plan. Provides concrete decision guidance: well-specified tasks with clear constraints use `standard.md`; tasks involving authoring, design decisions, or significant adaptation use `deviation.md`. Instructs the agent to record the choice in `manifest.yaml`.

The original Step 1–6 structure, all other prose, and the full "Output Files Per Task" section were left unchanged.

## Files changed

- `/data/projects/wp-component-editor/.claude/skills/create-next-task/SKILL.md` — Added Step 3b covering evaluator and documentation prompt authoring between Step 3 and Step 4.

## Deviations

None. The change is exactly what the evaluator's suggestion described: add a step (Step 3b) instructing the agent to write the evaluator prompt (verbatim copy of canonical template) and the documentation prompt (choose standard vs deviation variant based on task nature).

## Lessons applied

**yaml-frontmatter** (weight 3): Not directly applicable to this retry fix — the frontmatter was already correct in the previous iteration and was not touched.

**conversational-vs-autonomous** (weight 4): Not directly applicable to this retry fix — the conversational nature of the skill was already established in the previous iteration. The new Step 3b follows the same non-dialogic pattern as Steps 1 and 3: it is a direct instruction to write files, not a place to pause for human feedback (the human feedback checkpoint is already handled in Step 2's "present proposed structure" dialogue).

```yaml
context_stats:
  tokens_used: 22000
```
