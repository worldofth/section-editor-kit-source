agent_step: evaluator
predecessor_reads:
  - task_id: "ipd-review-full"
    handoff: "reviews/full-spec-review.md (Appendix A)"
    notes: "load-bearing ground truth for Phase Q's grounding spot-check; read directly rather than via a task handoff path since the prompt named it explicitly"
tool_friction: []
clean_runs:
  - "All prescribed rg/git/python probes ran clean on first attempt: presence/absence sweeps, git diff hunk isolation, git status scope check, and a python yaml.safe_load() structural parse of both index files."
  - "Reading the evaluator/prompt-markdown-only.md template (644 lines, paginated) and cross-referencing the task-specific prompt's Phase S/P/Q instructions against it required no retries — the task prompt's phase numbering and content matched the template's always-on-phase contract directly."
suggestions:
  - "Phase P's stated tolerance ('within roughly ±50% of the reference entry's length') and its worked-example list ('a summary an order of magnitude thinner... is a finding') are asymmetric: the tolerance band is two-sided but the only named violation is one-sided (thinner). This task's summary landed ~2.3x the reference's word count (thicker), which is plausibly a reasonable move given the extra content this task's own Phase Q mandates (per-row AVL disposition + open trigger), but the prompt gives no explicit guidance on whether a thicker-than-band summary should block. Recommend the task-authoring prompt template clarify whether the ±50% band is meant to gate in both directions or only guard against under-explanation."
