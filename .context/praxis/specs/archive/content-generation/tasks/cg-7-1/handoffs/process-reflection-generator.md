agent_step: generator
predecessor_reads:
  - task_id: "cg-5-1"
    handoff: "N/A — read the live deliverable directly, not a generator-result handoff"
    notes: "Task prompt named derivative-generation.md as the predecessor artefact to verify at runtime; read the live template file directly (it is itself the artefact, not a handoff-mediated output) to confirm the derivative working-file shape (underscored post_class/derivative_of, one-file-per-channel convention)."
  - task_id: "cg-6-1"
    handoff: "N/A — read the live deliverable directly, not a generator-result handoff"
    notes: "Read log-emit.md live to draw the sibling boundary sharply (log-emit emits into the marketing tree; cross-posting does not) and to mirror its subject/cycle target-resolution procedure."
tool_friction:
  - pattern: "composition-diagram.md exceeds the Read tool's 256KB size cap"
    detail: "A bare Read of the full file failed with a file-size error. Used the pre-cited rg -n anchors from the task prompt (^## Generator Templates, ^## Template Reference, ^## How to add a new entry) to locate the two registration surfaces, then read scoped offset/limit windows around each anchor instead of the whole file."
    count: 1
clean_runs:
  - "The task prompt's pre-cited rg anchors for the composition-diagram.md registration surfaces (Generator Templates H3 block, Template Reference list) resolved in one Bash call each with no retries — the two-anchor pre-citation the skill-implementation.md lesson describes worked exactly as documented."
  - "All predecessor and reference reads (editorial-calendar-v1.md, derivative-generation.md, log-emit.md, skill-implementation.md, spec.md Requirements/Architecture/Data-Models/Acceptance-Criteria, both handoff format templates) resolved on the first Read call with correct paths, no path-guessing needed."
  - "The two composition-diagram.md Edits (H3 subsection insertion, Template Reference line insertion) both matched their old_string anchors on the first attempt with no retry."
suggestions: []
