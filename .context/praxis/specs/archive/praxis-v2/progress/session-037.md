## Session 37 - 2026-03-19T00:00:00Z

### Task: pv2-7-3 - Create scout agent flow diagram
**Status**: passed
**Complexity**: 30min

### What was done

Created the scout agent flow diagram at `.claude/diagrams/praxis/scout-agent-flow.md`. The diagram is a Mermaid sequence diagram that visualises the full lifecycle of how the scout agent filters context for downstream pipeline steps. It is structured into four colour-coded phases using `rect` regions: Phase 1 covers the orchestrator assembling proposed context paths from the task folder, lessons index, progress index, and handoff index. Phase 2 shows the scout agent iterating over each proposed file, reading its content, evaluating relevance against the task goal, and writing a YAML handoff artifact with approve/reject decisions and token savings estimates. Phase 3 highlights the orchestrator's exception -- the sole case where it reads handoff content rather than just verifying existence -- to extract the approved file list. Phase 4 shows downstream agents (the coding agent) receiving only the filtered, approved context paths.

The diagram file includes YAML frontmatter with metadata linking it to the `pv2-7-3` task and the `praxis-v2` spec. A prose description precedes the Mermaid block, explaining why the scout exists (noise reduction across accumulated static and dynamic context). A Key Points section after the diagram covers six design principles: the separation of assembly from evaluation, the requirement to read content not just filenames, the explicit and singular nature of the handoff-reading exception, the lean-toward-approval policy for borderline files, the `scout-approved` fallback when the scout step is skipped, and the rough heuristic for token savings estimation.

### Decisions Made

The diagram uses `autonumber` for step numbering and breaks participants into eight swimlanes to clearly separate the orchestrator, the various index files, the scout agent, the on-disk context files, the handoff artifact, and the downstream coding agent. The pink `rect` region for the handoff-reading exception uses a visual `Note` annotation to make this architectural exception immediately conspicuous. This matters because the exception is a key design detail that future maintainers need to understand -- without it, one might assume the orchestrator never reads handoff content.

### Validations

No validations were required for this task. It produces a diagram file only, with no code, tests, or build artifacts to verify.

### Next action

Continue with remaining Phase 7 diagram tasks (pv2-7-1, pv2-7-2, pv2-7-4, pv2-7-5).

---
