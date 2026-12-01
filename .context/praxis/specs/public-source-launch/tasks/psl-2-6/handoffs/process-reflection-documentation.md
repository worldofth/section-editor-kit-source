agent_step: documentation
predecessor_reads:
  - task_id: "psl-2-6"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: residue counts, confounders, ZIP proof, notes the generator carried"
  - task_id: "psl-2-6"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "pass; the one Low feedback (commands.json:173) became a review-addressed note"
  - task_id: "psl-2-5"
    handoff: "progress/session-012.md"
    notes: "source of the open notes addressed to psl-2-6 and the five re-carried copies"
tool_friction:
  - pattern: "Skill tool cannot invoke /mermaid-diagram"
    detail: "The prompt says to invoke `/mermaid-diagram update`; the Skill tool returned Unknown skill. Found the route file with a file search under .frameworks/praxis/routes/mermaid-diagram/SKILL.md, read it and applied its update steps by hand (updated date, one changelog entry). Status flips for the two outdated diagrams were made in the same edit."
    count: 1
  - pattern: "Edit needs a Read of the exact range"
    detail: "The four diagram frontmatters and the two session files were inspected with rg/sed first, then Read before Edit. No Edit failed."
    count: 0
clean_runs:
  - "Shell-hazards file read with the Read tool before the first Bash call; no separator or alias problems."
  - "Register sweep with the anchored per-owner pattern found all four copies addressed to psl-2-6; the state-prefix count matched the flips (3 in session-013 plus 4 in source sessions)."
  - "Self-grep of session-013 returned 8 line-start open tokens, equal to the 5 re-carried plus 3 new."
suggestions:
  - "Name the route file path (`.frameworks/praxis/routes/mermaid-diagram/SKILL.md`) in prompts that say `/mermaid-diagram update`, since the Skill tool does not list it in a dispatched step."
