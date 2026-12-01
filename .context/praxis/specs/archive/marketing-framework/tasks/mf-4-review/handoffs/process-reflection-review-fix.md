agent_step: review-fix
predecessor_reads:
  - task_id: "mf-4-review"
    handoff: "handoffs/review-result-1.md"
    notes: "review verdict + four Low findings + Appendix A/B/C verification anchors"
  - task_id: "mf-4-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "load-bearing scope record — code: fix all; templates: approve (T1/T2); A1 ratified to documentation step"
tool_friction:
  - pattern: "T1 target file did not contain the artefact named in the recommendation"
    detail: "T1 said to swap the bare grammar parity-grep in templates/evaluator/prompt-markdown-only.md, but that base template carries no literal grammar grep. Had to rg across templates/ and the spec tasks to discover the grep actually lives in the two spec-local evaluator prompts (mf-4-1, mf-4-2); resolved by fixing those and adding durable bracketed-form guidance to the base template instead of a literal swap."
    count: 1
clean_runs:
  - "Wave-close verification suite (zero-branching, gate-sentence, Appendix A parity, anti-greps, portability) ran first-attempt in one batched Bash call with all expected results."
  - "All six Edit calls landed first attempt with unique old_string matches; no Read-before-Edit failures."
  - "Two-wave commit with narrow git add per wave; no accidental staging of unrelated working-tree files."
suggestions:
  - "For the T1 friction: template-catalogue recommendations that name a base template as the fix target should verify the base actually carries the artefact before scoping the fix; when the pattern lives only in spec-local adaptations, the rec should say so and the base-template action is 'add forward guidance', not 'swap literal'."
