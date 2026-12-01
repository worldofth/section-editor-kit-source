## Session 13 - 2026-04-03T20:45:00Z RETRY (Attempt 2/3)

### Task: pv31-4-2 - Author the create-next-task skill — core prompt authoring flow
**Status**: passed
**Previous attempts**: 1
**Last failure**: Evaluator found that the Core Flow in create-next-task SKILL.md was missing steps to author the evaluator and documentation prompts. While Step 3 covered the generator prompt, there was no instruction for agents to write evaluator/prompt.md or documentation/prompt.md.

### What was different this time

The previous iteration authoring the skill had correctly structured the Core Flow with steps covering the generator prompt (Step 3), but failed to include corresponding steps for the evaluator and documentation prompts. The evaluator identified this gap: the "Output Files Per Task" section listed all three prompts as required outputs, but agents following the Core Flow would not know what to put in the evaluator and documentation prompt files.

This retry added **Step 3b — Write the Evaluator and Documentation Prompts** immediately after Step 3, providing clear instructions for both required prompt files. The evaluator and documentation prompt authoring was previously left implicit; this makes it explicit with concrete guidance.

### Root cause analysis

The initial implementation missed that the Core Flow needed to be granular enough to instruct agents on all required outputs. The evaluation revealed that while the skill carefully detailed how to author the generator prompt, it left a silent gap: an agent completing Step 3 would move directly to Step 4 with no instruction on how to author the two remaining required prompts. This is a common pattern — when there are multiple similar outputs to create, it's easy to detail one path and assume the others are obvious.

The fix adds a dedicated step that explicitly instructs:
- **Evaluator prompt**: Copy the canonical template verbatim (no task-specific modification)
- **Documentation prompt**: Read both template variants (standard.md and deviation.md), then choose based on task nature and generator latitude

### Implementation details

Step 3b was inserted between the generator prompt step (Step 3) and the validation step (Step 4). This placement preserves the existing flow structure while filling the gap with procedural clarity. The step includes decision guidance for the documentation prompt template choice: well-specified tasks with clear constraints use standard.md; tasks involving authoring, design decisions, or significant adaptation use deviation.md.

The original Steps 1–6 structure and all surrounding prose remained untouched. The fix is surgical and focused on closing the identified gap without restructuring the skill.

### Validations

- Type-check: not-applicable (praxis infrastructure task; SKILL.md is markdown)
- Lint: not-applicable
- Tests: not-applicable
- Build: not-applicable
- Browser: not-applicable
- Overall: passed (no validations configured for this infrastructure task)

### Lessons Applied

**yaml-frontmatter** (weight 3) — Not directly applicable to this retry fix. The YAML frontmatter was already correct in the previous iteration and was not modified in the retry.

**conversational-vs-autonomous** (weight 4) — Not directly applicable to this retry fix. The conversational nature of the skill and its reliance on direct instructions (not subagents) was established in the previous iteration. The new Step 3b follows the same pattern as Steps 1 and 3: a direct instruction to write files. The human feedback checkpoint remains in Step 2 where the agent presents the proposed structure for dialogue.

### Next action

Task pv31-4-2 is now complete. Phase 4 continues with pv31-4-3 (Add subagent review and human decision gate to create-next-task).
