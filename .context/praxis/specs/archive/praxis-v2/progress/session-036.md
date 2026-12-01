## Session 36 - 2026-03-19T10:30:00Z

### Task: pv2-7-2 - Create template composition flow diagram
**Status**: passed
**Complexity**: 1hr

### What was done

Created the template composition flow diagram at `.claude/diagrams/praxis/template-composition-flow.md`. The diagram visualises the decision logic from `create-tasks` that determines how templates are selected and composed into task folders. Rather than a single monolithic flowchart, the implementation splits the flow into six interconnected Mermaid sub-diagrams, each covering a distinct phase of the composition process:

1. Pipeline base selection, which routes tasks to either `base/standard-pipeline.yaml` or `base/review-pipeline.yaml` depending on whether the task is a review task at a phase boundary.
2. Scout step decision, showing the criteria for including or omitting the optional scout agent step based on context file count, task complexity, and cross-domain considerations.
3. Coding template selection, implemented as a first-match-wins decision tree that checks skill-implementation, then react-component (with a refactor override), then general as the fallback.
4. Validation template selection, where a primary template (full-suite or lightweight) is always chosen and browser testing is optionally added as an additive step.
5. Documentation template selection, which always defaults to standard with a note that the orchestrator switches to deviation at runtime based on the coding handoff.
6. Human dialogue checkpoint and task folder instantiation, covering the confirmation dialogue, folder structure creation with manifests, and review task auto-creation at phase boundaries.

Each sub-diagram uses colour-coded node classes to distinguish starts, decisions, processes, templates, and outputs. A Key Points section at the end summarises the most important design constraints: first-match-wins ordering for coding templates, the additive nature of browser validation, documentation deferral to runtime, the human dialogue checkpoint, manifest provenance tracking, and automatic review task creation.

### Decisions Made

The source material for this diagram is the composition prose reference at `.claude/templates/composition-diagram.md` and the `create-tasks` SKILL.md. The six-chart decomposition was chosen over a single flowchart because the full decision tree would be too wide and deep to render legibly in a single Mermaid diagram. Each sub-chart is self-contained but linked conceptually through shared terminal/start node labels.

### Validations

No validations defined for this task. Diagram creation is verified through structural review only.

### Next action

Continue with remaining Phase 7 diagram tasks (pv2-7-1, pv2-7-3, pv2-7-4, pv2-7-5).

---
