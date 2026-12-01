# cg-1-2 — Sections-To-TOUCH and Sections-NOT-To-TOUCH

This file scopes the surgical edits for cg-1-2 across three files. Locate every section by its heading text or node identifier, NOT by the line numbers below — the line numbers are authoring-time approximations and will have drifted. Read each live file and confirm the anchor before editing.

## File 1 — `.frameworks/praxis/routes/work-next/SKILL.md`

### Sections to TOUCH

- **`#### E. Launch the subagent`** (~L89-111) — this is the autonomous-dispatch branch. Add (do not replace) the main-thread branch: when the step about to run is a co-authoring/pause step (identified by the flag/step-type cg-1-1 defined — read it at runtime, see the generator prompt's Predecessor Output section), the orchestrator does NOT spawn a subagent. Instead it runs the step in the main conversation thread: present the step's surface to the human, wait for the human's typed response, and record the outcome from the transcript. Model the mechanics on `audit/SKILL.md` (the `## Phase 2: Step-2 Human-Decision Gate` section, subsection "Main-thread dispatch (no subagent)" and "Recording the decision") and the loop-on-decision shape on `create-next-tasks/SKILL.md` R1-R5. The autonomous branch for every unflagged step is unchanged.
- **`## Control Flow`** and/or a new subsection under it — describe how a co-authoring/pause step loops on the human's decision (present → wait → act → repeat until the human is satisfied) and then resumes the normal step march. This is a richer sibling of the review-pipeline `human-decision` step's one-shot gate.
- **`## Continuation Logic`** → **`### Rule 4 means proceed, not pause`** (~L277-289) — this section currently names the only in-pipeline stopper as "reaching an in-pipeline `human-decision` step during a later task's pipeline." Extend it so a co-authoring/pause step is recognised as an equivalent in-pipeline main-thread stopper (the orchestrator pauses main-thread for the human at such a step, then resumes). Do NOT weaken the "never pause between tasks" or "requires_human_review is post-hoc, not a pre-dispatch gate" disciplines — the co-authoring pause is IN-pipeline, not a pre-dispatch confirmation.
- **`#### D. Resolve model`** / **`#### E`** intro — if a co-authoring/pause step runs main-thread (no subagent), note that model resolution / subagent dispatch is bypassed for it (the orchestrator itself is the runtime), mirroring how `type: human` steps carry no `model`.

### Sections NOT to TOUCH (verbatim)

- YAML frontmatter (name, description, argument-hint, user-invocable).
- `## Session Start: Task Selection` and its subsections (1. Determine the next task, 2. Load the task folder index, 3. Narrate).
- `#### A. Collect static context`, `#### B. Resolve dynamic context`, `#### C. Pre-dispatch permission registration`.
- `#### F. Post-step bookkeeping`.
- `### Generator/evaluator feedback loop`, `### Three-failures guardrail`, `### Optional steps`.
- `## Task Status Intent`, `## Task Completion` (all subsections including Rogue-commit recovery and Commit), `## Failure Handling`, `## What You Do NOT Do`.
- `### requires_human_review is a post-hoc flag, not a pre-dispatch gate` — this discipline stays intact; the co-authoring pause is in-pipeline, not a pre-dispatch gate, so this section is not contradicted and must not be edited.

Any `git diff` hunk against a Sections-NOT-To-TOUCH heading is a scope-containment finding.

## File 2 — `.frameworks/praxis/diagrams/orchestrator-control-flow.md`

The `LAUNCH_AGENT` node (in the `step_loop` subgraph) currently reads "Launch subagent via Task tool (subagent reads its own prompt file)". Add a branch: a decision on whether the current step is a co-authoring/pause step; if yes, a main-thread execution node (present surface → wait for human → loop on decision → resume) that rejoins the flow at `VERIFY_HANDOFF`; if no, the existing `LAUNCH_AGENT` autonomous path. Follow the Cut-List Discipline for Mermaid Diagrams: annotate each new/changed identifier with its subgraph source, and do not remove or restyle any node that lives in a NOT-to-touch subgraph. Add the new node(s) to the appropriate `classDef` class assignment. Update the diagram's `changelog:` frontmatter with a cg-1-2 entry and refresh `updated:`.

Do NOT touch the `session_start`, `task_selection`, `seq_complete`, or `continuation` subgraphs beyond what is strictly required to connect the new branch, and do NOT alter the styling classDefs themselves (only append the new node id to the correct existing `class ...` line).

## File 3 — `.frameworks/praxis/diagrams/task-execution-pipeline.md`

This is a `sequenceDiagram`. The pipeline currently shows Step 1 Generator / Step 2 Evaluator / Step 3 Documentation as subagent dispatches. Add a path showing that a co-authoring/pause step executes main-thread (the Orchestrator drives it directly with the human, no `Gen`/`Eval`/`Doc` subagent participant), rendered as its own `rect`/`Note`/`alt` block or an added note that a flagged step runs on the main-thread path alongside the subagent-dispatch path. Keep the existing happy-path and feedback-loop blocks intact. Update the `changelog:` frontmatter with a cg-1-2 entry and refresh `updated:`.

## Diagram parse self-check

After editing either Mermaid diagram, run a parse self-check before declaring done — `npx --yes @mermaid-js/mermaid-cli -i <path> -o /tmp/<name>.svg` — and watch for lexer-breakers that read as valid prose (literal `;`, raw `<` / `>` / `/` inside node labels and `Note` blocks). A broken fence that ships unrendered is a finding.
