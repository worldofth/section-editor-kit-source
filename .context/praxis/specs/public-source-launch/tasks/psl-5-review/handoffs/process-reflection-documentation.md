```yaml
agent_step: documentation
predecessor_reads:
  - task_id: psl-5-review
    handoff: "handoffs/review-result-1.md"
    notes: "verdict, L1 to L3, sign-off points"
  - task_id: psl-5-review
    handoff: "handoffs/human-decision-result-1.md"
    notes: "verbatim sign-off answers"
  - task_id: psl-5-review
    handoff: "handoffs/review-fix-result-1.md"
    notes: "what was applied, which notes were already flipped"
tool_friction:
  - pattern: "Unbounded register sweep"
    detail: "The first sweep of every open COORDINATION-NOTE token across progress/ returned about 200 lines of superseded copies in sessions 006 to 033. The prompt said to sweep only the newest session; the -o form over the whole directory was the wasted call. Rec 5's bounded form is the right shape but the sweep root should have been the newest session plus an explicit inbound sweep."
    count: 1
  - pattern: "Long-line note flips and re-carry"
    detail: "Flipping and re-carrying 300-character note lines went through line-addressed sed and awk with a state guard instead of Edit, which kept bodies verbatim. The first line numbers came from the sweep output, so they had to be trusted without re-reading each file."
    count: 2
clean_runs:
  - "Read-with-Read-tool of shell-hazards before the first Bash call; no zsh separator or alias failures."
  - "Self-grep of open tokens equals the carried count (13), and the anchored inbound sweep for psl-5-review returns 0."
  - "tasks/index.yaml and progress/index.yaml edits applied with sed on exact anchored lines and verified with git diff --stat (4 and 4)."
suggestions:
  - "documentation/review.md Step 4 could say that when a review-fix flipped some copies of a note, the documentation step should run the anchored inbound sweep over progress/ with -o first, so the remaining open copies are named by file and line without a full-register dump."
  - "The prompt's task-specific notes could state the expected carried count (the review's confirmed open total) so the self-grep has a target."
```
