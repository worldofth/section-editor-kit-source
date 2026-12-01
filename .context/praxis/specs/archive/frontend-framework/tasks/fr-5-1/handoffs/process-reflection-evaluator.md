agent_step: evaluator
predecessor_reads:
  - task_id: "fr-4-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "read as the closest-precedent evaluator (task-specific prompt names it explicitly) to confirm house style, section shape, and Phase Behavioural-S depth for a markdown-only conversational-SKILL evaluation; also read fr-4-1's SKILL.md and generator-result-1.md as the Pattern-Parity comparison target."
tool_friction: []
clean_runs:
  - "All rg greps (frontmatter, gate-sentence verbatim check, Phase Po three-check portability sweep, banned/preferred vocabulary spot-checks) ran clean on the first attempt with the -i/-F conventions from the task prompt; no grep syntax retries."
  - "Reading all seven independent source files (voice.yaml, both marketing sessions, foundation.md, both fr-1-3 templates, spec.md Data Models, context-consumption.md, init SKILL.md) in parallel batches worked without any path-resolution errors."
  - "git status / git diff --stat / git diff against the handoffs/index.yaml bookkeeping file all returned exactly the expected shape on the first call."
suggestions:
  - "The task-specific evaluator prompt's Behavioural-S1 binding names 'any sitemap.md page-entry excerpt against the throwaway sitemap.md (if the sitemap-grounded path was exercised)' as a verification target, but Behavioural-S5's cleanup discipline necessarily removes that same fixture before the evaluator runs — the two sub-checks are in structural tension whenever a scenario's fixture setup includes a fixture sibling artefact (not just the target/wireframes/library scaffold) that gets quoted from. Future task-specific evaluator prompts for routes that read a fixture sibling artefact (a fixture sitemap.md, in this case) should direct the generator to inline the fixture's literal content in the evidence file's Fixture Setup section, closing the gap before it recurs rather than leaving each evaluator to discover and document it independently."
