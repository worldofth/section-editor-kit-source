agent_step: evaluator
predecessor_reads:
  - task_id: "sba-2-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "single-iteration task; this is the generator's only handoff, load-bearing for the entire evaluation (sweep table, files-changed list, ledger-row claims)"
tool_friction:
  - pattern: "Sweep-methodology ambiguity produced a false-positive table mismatch on first pass"
    detail: "The evaluator prompt's Phase 2a literally shows the per-form commands as a directory-walk `rg -i -c 'wce' --glob '!.context' ...` invocation. Running that verbatim form undercounted `wp-component-editor` by one file/one hit (5/9 vs. the generator's claimed 6/10) because rg's default hidden-path skip silently drops `.vscode/` from a `.`-rooted walk when no glob names it explicitly. The generator's actual Duty 2 methodology (per its own Sweep Record entry) built an explicit 668-file list via `git ls-files | rg -v <exclusions>` and ran `rg <pattern> $(cat included_files)` — passing paths explicitly bypasses rg's hidden-path skip, so that form does catch `.vscode/settings.json`. Re-running with the git-ls-files-explicit-list form reproduced the generator's table exactly. Had to build the 668-file list and re-run all six forms a second time to resolve this."
    count: 1
  - pattern: "Multi-page ledger read"
    detail: "rename-ledger.md is 331 lines and the initial Read call truncated at line 92 (25000-token cap); had to Grep for section headers (`^## `) and use targeted sed/offset reads to reach the Sweep Record, Task assignment summary, and Keep-forever sections."
    count: 1
clean_runs:
  - "npm run lint and npm run test -- both completed cleanly on the first invocation with simple exit-code capture (`; echo exit=$?`) — no retries needed."
  - "All git-status/git-diff scope-containment and live-tree spot-verification commands (container names, filter names, mount classes, CLI usage strings, Traefik labels) matched the generator's claims on the first query — no back-and-forth needed."
suggestions:
  - "The evaluator prompt's Phase 2a command list and the ledger's Sweep Record describe two non-equivalent sweep methodologies (glob-walk from `.` vs. explicit git-ls-files file list) without flagging that they diverge on hidden dot-paths (e.g. `.vscode/`). Either the evaluator prompt should specify the git-ls-files-explicit-list form explicitly (matching what generators actually use for Duty 2 closure), or the canonical glob list should add `--hidden` so the directory-walk form is safe to use standalone."
