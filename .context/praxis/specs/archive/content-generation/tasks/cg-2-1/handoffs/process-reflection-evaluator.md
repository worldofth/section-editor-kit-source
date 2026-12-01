agent_step: evaluator
predecessor_reads:
  - task_id: "cg-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 evaluator pass — read to identify this iteration's declared fix scope (Finding 1: Boundaries section, Finding 2: process-reflection-generator.md) so verification could target exactly those two claims plus a re-run of the relevant parity greps, per the evaluator prompt's iteration-N>1 instruction."
  - task_id: "cg-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "read for unchanged-content context — the iter-2 handoff explicitly defers to this file for every section the iter-1 evaluator did not flag (Acceptance Reasoning, design choices), so re-verifying scope containment required knowing what iter-1 already established."
  - task_id: "cg-2-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "read to re-use the exact grep commands and sibling-template line citations from the iter-1 findings, so the iter-2 verification could confirm the fix against the same evidence bar rather than inventing new criteria."
tool_friction:
  - pattern: "Initial Read calls used redundant absolute path prefixes that collided with an already-nested cwd"
    detail: "The first four Read calls prefixed paths with the full repo-root absolute path as written in the task instructions; this failed because the working directory was already `.../cg-2-1/handoffs`, three levels deeper than the paths assumed. The tool's error message named the actual cwd directly, so the second attempt (re-issuing the same four reads with correct absolute paths from repo root) succeeded immediately."
    count: 1
clean_runs:
  - "Re-batched the four context-reading Read calls (prompt.md, generator-result-2.md, generator-result-1.md, evaluator-result-1.md) in a single message once the correct absolute paths were known — no further retries after the one path correction."
  - "All verification Bash commands this iteration (validations grep, git status, heading list, boundary-content grep, corpus-path test loop, Sources grep, sibling-template Boundaries-section comparison) ran correctly on the first attempt with the mandated `cd /data/projects/wp-component-editor/ &&` prefix."
  - "Reading the two sibling templates' Boundaries sections and the process-reflection.md schema template directly at the line numbers cited in the generator's and prior evaluator's handoffs resolved on the first attempt — no discovery loop needed to relocate them."
suggestions:
  - "For iteration-2+ evaluator runs, state explicitly that Read-tool paths should also be full absolute paths from repo root (the prompt's Working-Directory section only mandates this for Bash command prefixes) — the ambiguity between a prompt's relative handoff filenames and an already-nested cwd caused this run's one retry and would recur for any evaluator agent that infers Read paths from the prompt's relative filenames."
