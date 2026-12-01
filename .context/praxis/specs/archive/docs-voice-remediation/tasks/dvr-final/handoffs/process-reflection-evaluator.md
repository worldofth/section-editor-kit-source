agent_step: evaluator
predecessor_reads:
  - task_id: "dvr-final"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for claimed edits and Acceptance Reasoning, then independently re-ran every grep/diff rather than trusting the handoff's reported output — per the prompt's explicit instruction."
tool_friction:
  - pattern: "git diff --name-only surfaced a fourth changed file the task prompt didn't anticipate"
    detail: "The task-specific prompt asserted 'exactly three files changed' and named them explicitly, but git diff --name-only also showed handoffs/index.yaml (the task folder's own handoff-registration ledger). Had to cross-check against the general prompt-markdown-only.md template's Phase S #4 (which explicitly carves out task-folder bookkeeping artefacts) to confirm this wasn't a real scope violation before concluding PASS-with-observation rather than iterate."
    count: 1
clean_runs:
  - "All rg greps (active.yaml absence, completed.yaml entry, docs-voice-rewrite absence, docs-voice-remediation six-site presence) matched the generator's claimed output exactly on first run."
  - "python3 -c 'import yaml; yaml.safe_load(...)' cleanly parsed both active.yaml and completed.yaml in one call each, giving a stronger well-formedness signal than eyeballing indentation."
  - "git diff on in-plugin-docs/spec.md rendered the full six-hunk diff in one call, confirming byte-identical surrounding prose without needing a paginated Read."
suggestions:
  - "Task-specific evaluator prompts that assert an exact file-changed count for a close-out/bookkeeping task should explicitly exclude the task folder's own handoffs/index.yaml and handoff files from that count, the way the general markdown-only template already does in Phase S #4 — this would avoid the cross-check against the general template that this run needed to perform manually."
