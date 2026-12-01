# Documentation — fr-1-1: `.frameworks/frontend/` tree (routes catalogue, communication-style, docs README)

You are the documentation step for this task. Follow `.context/praxis/templates/documentation/standard.md` in full — this task uses the **standard** variant because the deliverables are close mirrors of existing brand sibling files with no design latitude the generator resolved.

Key points for this task:

- **Working directory / spec path**: the spec is `.context/praxis/specs/frontend-framework`. Write the progress session to `.context/praxis/specs/frontend-framework/progress/session-{NNN}.md` and register it in that spec's `progress/index.yaml` (write the `.md` first, then edit the index).
- **Assumption Validation Log**: read `.context/praxis/specs/frontend-framework/spec.md` and confirm the AVL is present (rows A1–A7). This task authors the skeleton catalogue and references; it does not itself close any assumption row. Record the explicit disposition: all rows reviewed, none change this task — A5 (`templates/` holds design-artefact templates, not the question-corpus shape) is first exercised by fr-1-3 and is dispositioned at the Phase 1 review, and A1–A4/A6/A7 are later-phase instruments. Do not mark any row Confirmed on the basis of skeleton authoring alone.
- **Diagrams**: this task's `diagrams` array is empty — skip the diagram-evaluation step.
- **Commit type**: `chore` (new framework-tree markdown scaffold). Use the `[fr-1-1]: chore - ...` first line, under 72 characters, and leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.
- **Lessons applied**: record `three-layered-portability-discipline` if the generator applied it (the zero-hit `wp-component-editor` grep across the tree, the verbatim copy of the portable communication-style source), plus any universal lessons visibly present (`agent-git-discipline`).

Do NOT run `git add`, `git commit`, or any state-changing git command — the orchestrator commits after you return. Write a process reflection to `handoffs/process-reflection-documentation.md`, and return your results in the documentation-result handoff format (`.context/praxis/templates/handoff/documentation-result.md`).
