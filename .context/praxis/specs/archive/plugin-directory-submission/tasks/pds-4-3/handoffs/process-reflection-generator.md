```yaml
agent_step: generator
predecessor_reads:
  - task_id: "pds-4-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "## For pds-4-3 block was the shot list (captions, routes, required states); cross-checked against readme lines 102-105, identical."
  - task_id: "pds-4-2"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "verdict pass; no deviation changed the shot list."
tool_friction:
  - pattern: "npm install ERESOLVE on the known @types/node peer conflict"
    detail: "First `npm install --save-dev sharp@^0.35.5` failed on @wordpress/e2e-test-utils-playwright's @types/node peer; retried with --legacy-peer-deps per general.md. The task prompt's install line omitted the flag."
    count: 1
  - pattern: "XML comment with `--` in hand-authored SVG"
    detail: "First build failed: librsvg rejects `--sek-color-*` token names inside <!-- --> comments (double hyphen). Rewrote as `token sek-color-*`."
    count: 1
  - pattern: "zsh `=====` separator"
    detail: "One early Bash call used `echo =====`, which zsh read as =cmd expansion and truncated the rest of the call; switched to `echo '--- name'`."
    count: 1
  - pattern: "Full-page capture artifacts on tall WP admin screens"
    detail: "`screenshot --full` at 1440x900 painted the fixed admin bar mid-page when the page was scrolled, and the admin-menu background stopped at ~1020px; needed window.scrollTo(0,0) before capture plus a selector-box crop."
    count: 3
  - pattern: "rg not available inside the php-cli container"
    detail: "A piped `rg` inside `docker exec sh -c` failed (`rg: not found`); the diff that mattered still ran."
    count: 1
clean_runs:
  - "agent-browser probe, login via snapshot -i/@ref, reduced-motion + set viewport, and an isolated --session for the logged-out front-end shot all worked first time."
  - "State dump via docker cp + wp eval-file ($wpdb) and the before/after diff (STATE-IDENTICAL) worked first time."
  - "Exported renderAssets/checkAssets made the dimension-gate, exit-2 and alternative-icon renders one-liners with no repo perturbation."
  - "Docs gates and the manifest two-way reconcile script passed first run."
suggestions:
  - "In the task prompt's sharp install line, add `--legacy-peer-deps` (or point at general.md's known-conflict entry) so the first install attempt succeeds."
  - "Note in the SVG-authoring guidance that XML comments cannot contain `--`, so token names must be written without the leading dashes inside comments."
  - "Add to RECIPE.md / commands.json screenshot notes: for tall WP admin pages, `window.scrollTo(0,0)` before `--full`, and expect the admin-menu background to stop at the viewport height (crop to a content selector box)."
```

## Revise round (generator-result-2)

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "pds-4-3a"
    handoff: "handoffs/generator-result-1.md"
    notes: "importer fix (commit 6346cd85) that unblocks the retake; fresh-install requirement, @e73 vs @e74 hazard, and its superset state-dump script (handoffs/live-state-dump.php) reused in the bracket."
  - task_id: "pds-4-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "own iteration-1 bracket, preview scroll (290 px) and crop method (#titlediv top to .sek-editor bottom) reused so the retake framing matches."
  - task_id: "pds-4-3"
    handoff: "handoffs/visual-approval-result-1.md"
    notes: "maker decision revise; scope = retake screenshot-1 only."
tool_friction:
  - pattern: "zsh `=====` separator (recurring from iteration 1)"
    detail: "One Bash call used `echo ======` as a separator; zsh expanded it as =cmd and the call exited 1 after the useful output. Switched to `echo '--- name'`."
    count: 1
  - pattern: "agent-browser `get text '.notice'` strict-mode violation"
    detail: "The success notice and the Bedrock dev notice both match `.notice`; re-ran with `.notice-success`."
    count: 1
clean_runs:
  - "Browser probe, login via snapshot -i/@ref, install, expand, iframe scroll, --full capture and get box crop all worked first time by replaying iteration 1's recorded commands."
  - "Before/after dumps (both scripts) and theme-dir listing diff gave STATE-IDENTICAL on the first bracket."
  - "Whole-tree sha256 before/after diff proved the single-file change in one command."
suggestions:
  - "general.md § Shell (zsh) hazards: name `echo =====` explicitly as a banned separator (it has now bitten twice in this task)."
  - "commands.json browser-testing notes: on WP admin screens with the Bedrock dev notice, scope notice reads to `.notice-success` / `.notice-error`, since `.notice` matches two elements."
```
