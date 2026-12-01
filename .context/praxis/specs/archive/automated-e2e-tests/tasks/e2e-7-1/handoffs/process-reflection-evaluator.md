```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Large test output truncated by Bash tool"
    detail: "The `npm run test --` output exceeded the Bash tool's inline buffer (37.6 KB). Had to Read the persisted output file and also re-run `npm run test -- 2>&1 | tail -30` to get the final summary line. Two extra tool calls required."
    count: 2
  - pattern: "git diff showing only task-creation commit, not generator changes"
    detail: "The generator's deliverables are uncommitted working-tree changes; `git diff HEAD~1 --name-only` showed only the task-creation commit. Had to run `git status` to locate the generator's actual files (untracked + modified). Required reading the prompt more carefully — the evaluator must use `git diff` (working-tree diff), not a commit range."
    count: 1
clean_runs:
  - "All six mechanical checks (type-check, lint, test, build, build:free, build:premium) ran sequentially without friction — each command completed on first attempt with clear pass/fail output."
  - "Pre-dispatch environmental checks (permalink_structure, mu-plugin leftover) ran in a single batched Bash call and produced unambiguous results immediately."
  - "Both Playwright dispatches (kitchen-sink-free and kitchen-sink-premium) ran without timeout or infrastructure issues; wall-clock well within budget."
  - "Cross-source schema parity rg commands executed cleanly in a single batched Bash call."
  - "Scope-containment git diff commands for all five paths ran in a single Bash call with empty output confirming clean scope."
suggestions:
  - "For the large-test-output friction: the prompt could note that `npm run test --` output often exceeds the inline buffer and suggest piping through `| tail -20` to capture just the summary. Alternatively, note that the persisted output file path is logged and evaluators should Read it directly."
  - "For the git-diff / working-tree confusion: the prompt's Phase 3 section says `git diff` but generators work in uncommitted state. Explicitly state 'use `git diff` (which shows unstaged/staged changes vs HEAD) — generator changes may be uncommitted working-tree files; confirm with `git status` first.'"
```
