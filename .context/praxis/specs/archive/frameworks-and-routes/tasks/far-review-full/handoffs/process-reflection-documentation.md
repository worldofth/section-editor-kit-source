---
agent_step: documentation
tool_friction:
  - pattern: "Multiple sequential Reads to gather review context before writing"
    detail: "Documentation step required reading prompt file, progress index, handoff index, then all prior handoff artifacts (review, human-decision) in sequence before proceeding. Each Read was necessary context, but the waterfall pattern meant 5 separate tool calls before any writing began."
    count: 5
clean_runs:
  - "Progress session file write — once context was gathered, writing session-022.md proceeded cleanly without retry or re-read."
  - "Review report file authoring from handoff content — direct synthesis from review-result-1.md to full-spec-review.md worked first attempt without edit friction."
  - "YAML index edits (progress/index.yaml, tasks/index.yaml) — targeted Edit calls with precise old_string matching; zero retries or failed edits."
suggestions:
  - "For future documentation steps in review tasks: consider front-loading a single Read of a 'context bundle' file (e.g., `.claude/review-context/{task-id}.yaml`) that consolidates prompt paths, prior handoff file paths, and session numbering conventions. This would collapse the 5 initial Reads into 1 plus a direct handoff Read."
  - "Alternatively, provide the orchestrator's task parameters inline with file paths (review_handoff, human_decision_handoff, etc.) in the task context at invocation, reducing the handoff index Read entirely."
