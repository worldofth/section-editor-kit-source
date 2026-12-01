```yaml
agent_step: review
tool_friction:
  - pattern: "Review prompt / task-creation handoff carried stale assertions"
    detail: "Both the review prompt (review/prompt.md) and task-creation-result.md claimed 'actual is 2 deviations' and referenced src/dev/configs/showcase.yaml as an existing file. Both were wrong: cef-6-2's deviation is fully recorded in tasks/index.yaml (current_count: 3), and cef-2-2 deleted src/dev/ entirely. Had to reconcile the prompt against the actual repository state in real time. Not a tool failure, but a context-drift pattern that wasted verification effort."
    count: 2
  - pattern: "Large file offset-reads to navigate ConfigTransformer.php"
    detail: "ConfigTransformer.php is ~1100 lines; needed multiple targeted Read calls with offset+limit to inspect the post_type save/load arms, children save/load arms, and select case order. Would have been more efficient with a line-index or predecessor pointer file, but the spec's session files + phase review reports provided enough line anchors that no re-reads were needed."
    count: 3
  - pattern: "Background task notifications interleaved mid-response"
    detail: "System notifications for completed background commands (type-check, lint, test, build) arrived mid-response while I was already analysing subsequent reads. Did not break anything but required mental context-switching to acknowledge the notification without treating it as user input."
    count: 4
clean_runs:
  - "Parallel Read calls for spec.md + project-plan.md + tasks/index.yaml in a single tool-call batch — loaded all three at once without retries"
  - "Parallel Bash background-task launches for type-check, lint, test, build — ran concurrently with no contention"
  - "Grep queries for 'COMMON_OPTION_HANDLES' and '_inline' across src/ — returned exact match counts and locations on first attempt"
  - "Single Read of each phase review report without re-reads; the reports were well-structured and complete"
  - "Final two Write calls for the review report and handoff artifact executed cleanly"
suggestions:
  - "When authoring a full-spec review prompt, avoid baking specific count values (e.g., 'actual is N deviations') into the prompt body — the count can drift between task-creation and task-execution. Reference tasks/index.yaml deviation_tracking.current_count as the authoritative source instead. Prevents the stale-assertion pattern above."
  - "Similarly, avoid asserting 'file X exists' in a review prompt unless the file is spec-internal (review template, handoff template). For source-tree file references, point at a glob or use 'if present' language. Prevents the src/dev/configs/showcase.yaml stale-reference pattern."
  - "Consider adding to templates/review/full-spec-review.md a named 'Reconciliation Against Current State' step at the start of context loading: 'Verify the review prompt's assertions against the current repository state before proceeding. Note any prompt-vs-reality gaps in the review report.' This formalises the reconciliation work as a first-class step rather than an ad-hoc catch."
```
