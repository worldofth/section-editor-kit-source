agent_step: evaluator
predecessor_reads:
  - task_id: "ifm-final"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for Pass 1 of Two-Pass Acceptance Audit — read to verify substantive Acceptance Reasoning for all 6 criteria"
  - task_id: "ifm-review-full"
    handoff: "reviews/full-spec-review.md"
    notes: "Read to verify predecessor-handoff coherence: confirmed APPROVE recommendation and post-amendment summary alignment"
tool_friction:
  - pattern: "Scope-containment ambiguity — handoffs/index.yaml as third modified file"
    detail: "git diff --stat HEAD showed 3 files, not 2. Required investigation: read the diff for the third file, compared against other tasks' handoff indexes (ifm-7.5-review, ifm-review-full) to confirm the pattern is standard pipeline bookkeeping. Required git show HEAD to confirm the file existed at HEAD as entries: []. Total: 3 extra reads to resolve the ambiguity."
    count: 3
clean_runs:
  - "YAML parse verification — both python3 safe_load commands ran first-try with clean output"
  - "Pass 2 rg checks all ran first-try; active.yaml zero-hits, completed.yaml name-match, date-I comparison all returned expected results immediately"
  - "Schema parity comparison against modern precedents — single rg -B2 -A8 command returned all 6 precedent entries for side-by-side comparison"
  - "Three-claim grep verification (rg -c) against completed.yaml ran first-try with positive hit counts for all three patterns"
suggestions:
  - "The evaluator prompt's scope-containment check ('exactly two files modified') could add an explicit carve-out for the task's own `handoffs/index.yaml` to avoid investigation friction. A note like: 'The task's own `handoffs/index.yaml` is pipeline bookkeeping — exclude it from the count; flag any other third file as a violation' would eliminate the 3-read investigation loop."
  - "The Pass 2 scope-containment command in the prompt (`git diff --stat HEAD | rg -v 'active\\.yaml|completed\\.yaml'`) does not match the handoffs/index.yaml path — it would still surface as a non-excluded hit. The prompt could add `| rg -v 'handoffs/index\\.yaml'` to the filter, or update the expected count to 'two functional files plus the task's own handoffs index'."
