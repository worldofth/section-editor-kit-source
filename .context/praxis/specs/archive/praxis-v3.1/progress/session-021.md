## Session 21 - 2026-04-07T00:00:00Z

### Task: pv31-7-1 - Expand human-decision template to three sequential decisions
**Status**: passed
**Complexity**: 1hr

### What was done

The human-decision template was restructured to clarify review decision routing and prevent findings from being buried or lost. The previous single-decision gate presented code findings, lesson recommendations, and template catalogue recommendations all in one decision point, making it difficult to ensure each category received proper human attention. The new structure introduces three sequential numbered decision sections, each with its own option set and response format. Decision 1 presents code findings; Decision 2 surfaces lesson recommendations; Decision 3 covers template catalogue recommendations. A consolidation note at the end explains that all three decisions feed into a single review-fix step, preventing duplicate work.

The feedback-loop diagram was updated to reflect this new human gate layer. Four new nodes were added to show the distinct decision points (HUMAN_GATE, DECISION1, DECISION2, DECISION3) plus a REVIEW_FIX node that consolidates all three decisions before routing to evolution steps. New CSS class definitions style the human gate distinctly in pink/rose to visually separate it from review steps (orange) and evolution steps (yellow). The Key Points section received a new bullet explaining the role of the three-decision gate. The diagram's layer numbering was adjusted from Layer 5 to Layer 6 for the evolution phase to accommodate the new human gate layer.

Files changed:
- `.claude/templates/review/human-decision.md` — Rewritten from approximately 42 lines to three sequential decision sections with comprehensive routing documentation
- `.claude/diagrams/praxis/feedback-loop.md` — Updated to add human gate layer with four new nodes and supporting visual styling

### Decisions Made

The restructuring prioritized transparency and completeness over simplicity. Rather than bundling three decision categories into one prompt, the three-sequential-decisions pattern makes it explicit that the orchestrator must pause three separate times, giving each category its own chance to surface and be addressed. This aligns with the principle that findings should not be lost in a single gate, and it clarifies routing expectations for downstream review-fix steps.

### Validations

No mechanical validations apply. The task touched only markdown documentation and diagram files; no source code was modified.

### Lessons Applied

`review-fix-all-scope` (weight: 5, prescribed) — Applied directly in the template. The REQUEST_CHANGES option in Decision 1 now includes an explicit note: "Note: 'Fix all' means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address." This embeds the lesson at the moment of decision, ensuring human reviewers and downstream agents see it before choosing to skip any findings. The lesson ensures that "fix all" requests do not silently drop low-severity items.

### Next action

Proceed to pv31-7-2 to update the phase-review template with task-creation context and prominent lesson/template sections.
