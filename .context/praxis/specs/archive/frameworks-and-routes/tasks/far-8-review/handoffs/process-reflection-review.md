```yaml
agent_step: review
tool_friction:
  - pattern: "Handoff-index and directory listing both needed to confirm the full iteration-1 handoff surface"
    detail: "The review prompt names at least the generator-result, evaluator-result, documentation-result, and per-step process-reflection files. The handoffs directory listing plus the handoffs/index.yaml were both needed: the index confirmed generator+evaluator iterations and types, while the directory listing surfaced the process-reflection files (which are not all individually enumerated in the index entries). No retries, but two reads to get a complete picture."
    count: 1
  - pattern: "Assumption Validation Log row update requires prose composition in a spec-wide table"
    detail: "The review prompt explicitly requires updating A1. The edit had to preserve the existing pipe-delimited row structure, match A2/A4/A5's Outcome-column prose style (long sentence, evidence-first, limitation-noted), and survive markdown table rendering. Single Edit succeeded first attempt because the old A1 row was unique in the file, but required careful prose construction rather than mechanical text substitution."
    count: 1
clean_runs:
  - "All four validation commands (type-check, lint, tests, build) ran successfully first attempt with no permission prompts"
  - "git status and git log ran cleanly; git diff 16831078..HEAD showed exactly the expected spec-internal footprint"
  - "Reads of all prescribed files (generator-result, evaluator-result, documentation-result, three process reflections, task-creation-result, manifest, session-018, progress index, tasks index, spec.md A1 row, two prescribed lesson detail files, phase-review template) all succeeded first attempt with correct paths"
  - "Review report and handoff artifact Writes were single-call first-attempt"
  - "mkdir -p for the handoffs directory worked first attempt without permission friction"
suggestions:
  - "The review prompt's context-loading procedure step 4 (Previous review check) is a clear, deterministic Glob — no friction. The step 6 (git diff scoping) was straightforward because only one substantive phase-8 commit exists (c5c24676) between the phase-start commit (16831078) and HEAD. If a future phase has multiple intermediate commits, the diff-scoping instruction could benefit from a one-line example of `git log --oneline [phase-start]..HEAD -- .claude/specs/<spec-name>/` to quickly identify which commits are phase-scoped."
  - "The Assumption Validation Log update is a high-value review action and the prompt correctly surfaces it. Consider adding a line in the phase-review template's mandatory output-format block explicitly naming 'Assumption Validation Log updates applied during review' as a required section when the phase's signature assumption row was updated — this would prevent future reviewers from forgetting to record the spec.md edit in their handoff."
```
