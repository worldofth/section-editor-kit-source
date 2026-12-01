```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "ms-8-2"
    handoff: "handoffs/extraction-result-1.md"
    notes: "load-bearing: MONO_SHA, nested commit SHAs, file counts 128/74 and the no-remotes outcome were the expected values for every check"
  - task_id: "ms-8-2"
    handoff: "handoffs/extraction-runbook.md"
    notes: "load-bearing: block B/C behaviour explained the unstaged ' D netlify.toml' / ' M .gitignore' and the anchored ignore block asserted at the root"
  - task_id: "ms-8-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "context: ZIP sha256 82bf607e... and the 127/73 monorepo counts matched the post-extraction staged D counts"
  - task_id: "ms-8-2"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "context: rehearsal outputs were the baseline for the fresh-clone gates"
tool_friction:
  - pattern: "Multi-section cat chain with a bare ===== separator in zsh"
    detail: "Repeated the evaluator's earlier mistake: `echo ======` in a `;` chain after `cat` made zsh report `===== not found` and exit 1, truncating the call. The other reads in that call still returned, but the exit code was misleading. Re-read the templates in a later call."
    count: 1
  - pattern: "Scratch path across Bash calls"
    detail: "Each Bash call is a fresh shell, so the mktemp path had to be persisted to a file in the scratchpad dir and sourced in later calls (clone, gates, cleanup). Worked cleanly but is extra ceremony."
    count: 3
clean_runs:
  - "Monorepo-side checks (ls-files, two separate check-ignore calls, filtered status, gitignore tail) in a single call with explicit exit codes."
  - "Both fresh-clone sequences (npm ci via registry, then each gate script with its own EXIT) and the ZIP sha256 comparison passed first time; scratch directory removed with an outside-repo path guard."
  - "All seven in-place tokens run as separate calls, with `git -C <site> status --porcelain` checked afterwards."
suggestions:
  - "Prompt could say that the unstaged ' D netlify.toml' and ' M .gitignore' are the expected state after blocks B and C (they are listed under 'staged D entries ... root .gitignore and netlify.toml changes', which reads as if staged)."
  - "Prompt could suggest persisting the scratch path to the scratchpad directory up front, since each Bash call is a fresh shell (ties to the scratch-path entry)."
  - "Avoid bare `======` separators in zsh command chains; use `echo '--- x'` (ties to the cat chain entry)."
```
