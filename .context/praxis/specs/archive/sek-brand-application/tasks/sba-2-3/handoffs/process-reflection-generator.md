agent_step: generator
predecessor_reads:
  - task_id: "sba-2-1"
    handoff: "tasks/sba-2-1/handoffs/generator-result-3.md"
    notes: "Read alongside evaluator-result-3.md; the evaluator's Finding F2 (ungoverned 'WP Component Editor: ' error-message-prefix convention) was the direct source of one of the two new ledger rows added this task."
  - task_id: "sba-2-1"
    handoff: "tasks/sba-2-1/handoffs/evaluator-result-3.md"
    notes: "Load-bearing for F2 file/line evidence, which was re-verified live rather than trusted."
  - task_id: "sba-2-2"
    handoff: "tasks/sba-2-2/handoffs/generator-result-3.md"
    notes: "Confirmed final domains/container names/CLI identity used throughout the docker/README.md rewrite."
  - task_id: "sba-2-2"
    handoff: "tasks/sba-2-2/handoffs/evaluator-result-3.md"
    notes: "Its Qualitative Feedback section named the Plugin-URI-header finding and the specific kitchen-sink/migrations-recursive-descent spec-file stragglers verbatim, including line numbers — this was the single most load-bearing predecessor artefact for Duty 2, since it pre-identified most of the six straggler fixes before I ran my own sweep."
tool_friction:
  - pattern: "Edit tool requires Read before first write, even mid-session"
    detail: "Attempted an Edit against tests/e2e/free/kitchen-sink.spec.ts and site/web/app/plugins/section-editor-kit/section-editor-kit.php after only viewing them via `sed -n` in Bash (not the Read tool) — the Edit call failed with 'File has not been read yet.' Had to Read the specific line range first, then retry the Edit. Happened twice (kitchen-sink.spec.ts, and once more implicitly avoided after learning the pattern)."
    count: 2
  - pattern: "Self-inflicted near-miss: Edit fuzzy-anchor accidentally targeted the wrong occurrence"
    detail: "When appending the sba-2-3 changelog entry, my first Edit call used an old_string anchored on the start of the sba-2-2 changelog entry's text intending to append after it, but the replacement I supplied only modified that same line (inserting a placeholder) instead of appending a new list item after the entry's closing quote. Caught immediately by re-reading the diff context before proceeding, and reverted with a second Edit before any further edits compounded the mistake."
    count: 1
  - pattern: "eval + nested double-quotes for awk one-liners breaks under bash string escaping"
    detail: "Tried to compute file/hit totals for the sweep table via `eval \"rg ... $GLOBS\" | awk -v t=... '...'` with escaped inner quotes; the backslash-escaping collided and awk errored on every invocation. Abandoned the eval+GLOBS-variable approach and switched to iterating over the already-built included_files.txt list directly per search term, which was simpler and did not require shell-escaping gymnastics."
    count: 1
clean_runs:
  - "The included-path file list (git ls-files filtered by the ten canonical exclusion globs) reproduced the exact same 668-file count as sba-1-review's iter-5 enumeration on first try — good signal that the exclusion-set definition is stable and unambiguous across sessions."
  - "docker exec sek_free_php_cli php -l ... for PHP syntax-checking the four hand-edited PHP files worked first time with no container/path discovery needed, once I recalled the docker-exec-container-name pattern from the predecessor handoffs."
  - "sed -based global literal-string substitution across the six PHP files for the 'WP Component Editor: ' prefix rename was exact and complete on the first pass — verified via a follow-up rg sweep returning zero residual hits with no manual touch-up needed."
  - "npm run build:cli regenerated the bundled cli/sek.js cleanly on first invocation and produced the expected single-file diff with no other collateral changes."
suggestions:
  - "For the Edit fuzzy-anchor near-miss: when appending to a long multi-entry YAML-in-frontmatter changelog block, anchor the old_string on the LAST few characters of the entry to append after (e.g. the closing quote + preceding sentence fragment) rather than the entry's opening words — opening-word anchors are ambiguous about insertion intent and invite exactly this kind of accidental mid-entry edit."
  - "For the eval+awk friction: when computing aggregate counts from an rg sweep with a long canonical glob list, build the included-file list once (git ls-files | rg -v ...) and pass it as $(cat file) to every subsequent rg invocation rather than re-typing the --glob flags per command — faster, avoids repeated shell-escaping of the exclusion globs, and is what the ledger's own Sweep Record already recommends for the 'a repo-root rg walk times out' case."
