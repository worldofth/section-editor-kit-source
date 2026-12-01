agent_step: evaluator
predecessor_reads:
  - task_id: "mf-1-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read per the orchestrator's instruction to establish generator context before evaluation; not a cross-task predecessor read (mf-1-4 is a leaf task within its own phase for evaluation purposes)."
tool_friction:
  - pattern: "Phase P.3 heading-spine ambiguity required a three-way cross-file grep to resolve"
    detail: "The prompt's Phase P.3 phrasing ('Philosophy → Context Loading → refusal → flow → Boundaries → NOT-Do') describes the conversational-route heading convention, but init-subject (a deterministic bootstrap route) correctly uses plain '## Lifecycle Role' instead of '## Philosophy and Lifecycle Role'. Resolving whether this was a deviation or correct sibling-parity required grepping '^## Philosophy' across the whole .frameworks/ tree and reading the heading spines of all three project init routes (marketing, discovery, brand) to confirm the bootstrap-route family uniformly omits 'Philosophy and'. A stray first attempt at rg -n '^## ' against .frameworks/brand/routes/init/SKILL.md with 2>/dev/null returned no output (inconsistent with a re-run of the identical command with 2>&1, which returned full content) — cause not diagnosed, worked around by re-running with stderr merged."
    count: 1
clean_runs:
  - "All three Phase Po greps ran clean on first attempt with the exact commands prescribed in the task prompt, zero matches on all three."
  - "Phase S structural checks (ls, frontmatter rg, heading-spine rg, git status) all ran clean on first attempt."
  - "Verbatim path-shape grep (rg -F) for the Gate 2 discovery-foundation path and the brand-artefact navigation grep (rg -in 'brand') both ran clean and gave unambiguous results for Phase Q."
suggestions:
  - "The task-authored evaluator prompt's Phase P.3 description ('Philosophy → Context Loading → refusal → flow → Boundaries → NOT-Do') should note explicitly that deterministic bootstrap routes (init, init-subject) substitute plain 'Lifecycle Role' for 'Philosophy and Lifecycle Role', since this convention split is not otherwise documented anywhere the evaluator can look it up without a cross-file grep sweep."
