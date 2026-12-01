```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: ifm-7.7-1
    handoff: handoffs/generator-result-1.md
    notes: "Load-bearing: read to understand architectural decision (Outcome C), deviations, and the evaluator checklist items the generator surfaced (especially the php-test gate gap)"
tool_friction:
  - pattern: "Evaluator prompt file not found at specified path"
    detail: "The user asked to read the prompt at handoffs/prompts/evaluator.md but the actual location is evaluator/prompt.md. Required a Glob to find the correct path before proceeding."
    count: 1
  - pattern: "Docker containers not running at evaluation start"
    detail: "Premium containers were stopped. make up SITE=premium was required before permalink check. Then a second friction point: the Playwright globalSetup requires BOTH free AND premium sites to be accessible — the first dispatch failed with '[globalSetup] Free Docker site is not accessible'. Had to run make up SITE=free as a second step before re-dispatching."
    count: 2
  - pattern: "Test output saved to file (large output truncation)"
    detail: "npm run test output exceeded inline preview limit (44.3 KB). Had to Read the persisted temp file to get the test summary. Used tail-equivalent Read with offset near end-of-file to locate the pass/fail summary block."
    count: 1
  - pattern: "git diff misses untracked new file"
    detail: "ScopeHandleSelect.tsx is a new untracked file so git diff --stat does not include it. Noticed via git status that it was listed as untracked; needed a direct Read to inspect the file. Standard expected behaviour but worth noting as a recurring pattern in first-iteration evaluations."
    count: 1
clean_runs:
  - "Playwright project-name verification via rg -F on playwright.config.ts worked first time — correctly identified spot-check-premium"
  - "Bundle freshness check with stat -c worked first time (no ls/eza alias issue)"
  - "Four-sweep SectionHandleSelect audit: all four rg commands ran without friction; results were immediately categorisable"
  - "Portal-container audit via direct file reads: all three files read first attempt; contract verified without retries"
  - "type-check, lint, build all returned clean results first attempt with no retries"
suggestions:
  - "Add both 'make up SITE=premium' and 'make up SITE=free' to the pre-dispatch checklist (currently only make up SITE=premium is listed). The globalSetup requirement for both sites is implicit — surfacing it explicitly would save one failed dispatch per evaluation that starts with containers down."
  - "The evaluator prompt file path in the user-facing invocation ('prompts/evaluator.md') does not match the actual location ('evaluator/prompt.md'). Align the path in the task-creation output or add a redirect note in the task folder to avoid the initial Glob discovery step."
```
