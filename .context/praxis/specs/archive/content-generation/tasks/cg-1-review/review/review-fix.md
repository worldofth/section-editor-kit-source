# Review Fix — cg-1-review: Phase 1 (Enablement)

You remediate the approved findings from the Phase 1 review. Follow `.context/praxis/templates/review/review-fix.md` in full — it is already generic and needs no structural adaptation. This prompt adds only the Phase-1 specifics below.

- **Review report**: `.context/praxis/specs/content-generation/reviews/phase-1-review.md`. Spec path: `.context/praxis/specs/content-generation`.
- **Scope already decided.** The human-decision step has already recorded the scoping decisions (which code findings, which lesson recommendations, which template catalogue updates to apply, and the A1 reality-test resolution). Read the human-decision handoff and honour those recorded decisions — do NOT re-ask the human to scope the work. (This compensates for the known template drift where review-fix.md assumes it handles scoping itself; here the human-decision step owns scoping.)
- **Deliverable surface**: Phase 1 deliverables are markdown/YAML praxis infrastructure — the task-folder schema doc, `co-authoring-pipeline.yaml`, `work-next/SKILL.md`, and the two framework diagrams. Fixes here are almost always inline (edit the deliverable, don't create follow-up tasks) unless a finding genuinely decomposes into interdependent work warranting a sub-phase. For any markdown/YAML fix there is no runtime test suite to run; verify by re-reading the deliverable and, for Mermaid edits, a parse self-check (`npx --yes @mermaid-js/mermaid-cli -i <path> -o /tmp/<name>.svg`).
- **Cross-source parity on fixes**: if a fix renames or re-specifies the flag/step-type, propagate the change across all five Phase-1 surfaces in the same pass (the flag name must stay byte-identical everywhere) and re-run the parity grep.
- **A1 breakage is Critical**: if the review found inert-by-default breakage, the fix must restore the flag-absence-routes-to-autonomous-path invariant and be re-checked against the A1 reality-test procedure.
- **Lesson and template catalogue changes** are applied inline regardless of the code-fix path, per the base template.
- Do NOT run `git add`/`git commit` — the orchestrator commits after the documentation step.
