agent_step: evaluator
predecessor_reads:
  - task_id: "fr-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for locating cited line numbers and the Deviations rationale; independently re-verified each claim against live sources rather than trusting the handoff's citations."
tool_friction: []
clean_runs:
  - "Reading the full evaluator template (prompt-markdown-only.md) in one call surfaced all phase procedures needed; no follow-up reads required to understand Behavioural-S severity scheme or the Po two-branch rule."
  - "All rg greps (subject-id leak, tooling leak, bare-website, gate-sentence verbatim check) ran clean on first attempt using rg directly (no grep alias collision)."
  - "Cross-checking all three Behavioural-S1 quoted excerpts (discovery foundation, marketing conversion-hub, brand voice.yaml) against live sources succeeded on the first read of each file — no re-reads or path corrections needed."
  - "The Behavioural-S5 cleanup ls probes were run as standalone Bash calls (not &&-chained ahead of other checks), consistent with the template's Expected-Failure-Probes-Must-Be-Standalone guidance."
suggestions: []
