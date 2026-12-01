# Documentation — fr-1-2: Registration + host dispatch skill

You are the documentation step for this task. Follow `.context/praxis/templates/documentation/standard.md` in full — this task uses the **standard** variant because the deliverables mirror existing sibling registry + dispatch-skill files with no design latitude the generator resolved.

Key points for this task:

- **Working directory / spec path**: the spec is `.context/praxis/specs/frontend-framework`. Write the progress session to `.context/praxis/specs/frontend-framework/progress/session-{NNN}.md` and register it in that spec's `progress/index.yaml` (write the `.md` first, then edit the index).
- **Assumption Validation Log**: read `.context/praxis/specs/frontend-framework/spec.md` and confirm the AVL is present (rows A1–A7). This task registers the framework and wires the dispatch skill; it closes no assumption row. Record the explicit disposition: all rows reviewed, none change this task (they are later-phase instruments). Do not mark any row Confirmed on registration alone.
- **Diagrams**: this task's `diagrams` array is empty — skip the diagram-evaluation step.
- **Commit type**: `chore` (framework registration + host dispatch-skill scaffold). Use the `[fr-1-2]: chore - ...` first line, under 72 characters, and leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.
- **Lessons applied**: record `deterministic-dispatch-vs-dynamic-execution` if the generator applied it (the dispatcher resolves-and-hands-off without inference/preload; the deterministic empty-arg and unknown-route behaviours), plus any universal lessons visibly present (`agent-git-discipline`).

Do NOT run `git add`, `git commit`, or any state-changing git command — the orchestrator commits after you return. Write a process reflection to `handoffs/process-reflection-documentation.md`, and return your results in the documentation-result handoff format (`.context/praxis/templates/handoff/documentation-result.md`).
