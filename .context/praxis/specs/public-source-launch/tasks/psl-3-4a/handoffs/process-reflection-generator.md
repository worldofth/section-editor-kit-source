agent_step: generator
predecessor_reads:
  - task_id: "psl-2-review"
    handoff: "progress/session-015.md and reviews/phase-2-review.md O1 (via the task prompt)"
    notes: "context only; psl-2-5 generator-result was not needed"
tool_friction:
  - pattern: "Leaked MutationObserver sentinels across module re-imports in Vitest"
    detail: "First new-test run failed because earlier cases left a body-level sentinel (no .sek-editor), which fired a fetch from a stale module in a later case; fixed by mounting .sek-editor and post_ID in the describe's beforeEach."
    count: 1
  - pattern: "Oversized tool output"
    detail: "An rg over commands.json to find free-site keys printed whole multi-KB JSON string values; should have used node -e to read the keys."
    count: 1
  - pattern: "agent-browser network requests returned only admin-ajax"
    detail: "Fell back to performance.getEntriesByType('resource') as the prompt suggested."
    count: 1
clean_runs:
  - "Extracting bounded context from the minified Yoast bundle with rg -o to a scratch file worked first time."
  - "Mutant loop as one python script over a scratch directory under src/ (removed afterwards) gave all seven results in one call."
  - "make up SITE=free, wp plugin activate and agent-browser login all worked first time with --ignore-https-errors."
suggestions:
  - "Name the commands.json key for the free site's login values in the prompt (wordpress.free.credentials) and suggest node -e for reading it, to avoid dumping large note strings."
  - "For Vitest cases that import a module with a body-level sentinel observer, the prompt could remind to mount .sek-editor first so no sentinel leaks across cases."
