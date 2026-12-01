agent_step: review
predecessor_reads:
  - task_id: "lpl-3-1"
    handoff: "handoffs/generator-result-2.md, evaluator-result-2.md, documentation-result-1.md, all three process-reflection-*.md"
    notes: "Load-bearing for the shipped lifecycle semantics, the iter-1→iter-2 amendment narrative, the AVL edit conditions, and the browser-evidence audit (Appendix A corroboration + Appendix F E2E dispatch audit)."
  - task_id: "lpl-3-2"
    handoff: "handoffs/generator-result-1.md, evaluator-result-1.md, documentation-result-1.md, all three process-reflection-*.md + a8-global-wrapper-findings.md"
    notes: "Load-bearing for Appendix B (A8 outcome verification, dual-recording heading, fixture cleanup, no-fix discipline) and findings M1/M2."
tool_friction:
  - pattern: "agent-browser viewport flag passed to `open` was mis-parsed as a URL"
    detail: "`agent-browser open --viewport 1280x900 <url>` navigated to `https://--viewport/`; corrected by running `agent-browser --help`, then using `open <url>` followed by a separate `set viewport 1280 900`."
    count: 1
  - pattern: "agent-browser has no `url` subcommand"
    detail: "`agent-browser url` failed with 'Unknown command'; the correct form is `agent-browser get url`."
    count: 1
  - pattern: "Section removal in the editor requires a two-step confirm"
    detail: "Clicking 'Remove Call to Action' surfaced a 'Confirm remove' / 'Cancel remove' pair rather than removing immediately; the first destroy-path observation showed an empty lifecycle log until the confirm button (a shifted @ref) was clicked. Resolved by re-snapshotting and clicking the confirm ref."
    count: 1
  - pattern: "wp post meta get returns double-encoded JSON"
    detail: "`wp post meta get 5 _sek_data --format=json` returns a JSON string containing the JSON payload; a single json.loads yielded a str and indexing failed. Resolved by decoding twice (json.loads of the outer string, then of the inner)."
    count: 1
clean_runs:
  - "The JS validation gate (type-check, lint, test, build:free, build:premium) and the PHP gate (make test) were launched as background jobs with exit codes redirected to logfiles and read back directly — all six green on first run, no re-runs needed."
  - "The five must-be-zero sweeps all returned exit=1 (no match) on first invocation."
  - "The `sek-preview-payload-capture` fetch-patch + iframe-realm lifecycle instrumentation via a single `eval` worked first try and survived across edit/insert/remove without re-instrumentation."
  - "Fixture-discovery (wp post list + _sek_data probe → page 5) and container resolution via make ps resolved cleanly on first call; no hardcoded post ids."
suggestions:
  - "commands.json's browser-testing section could note that agent-browser's viewport is set via `set viewport <w> <h>` (not an `open` flag) and that current URL is read via `get url` — mirrors the wp-cli-TLS fallback recommendation (Section 3 Recommendation 1) as a config-level note that saves per-session rediscovery."
  - "The review prompt could note that the editor's Remove control is a two-step confirm, so a destroy-path browser check must click through the confirm button (a re-snapshot is needed because the ref shifts) — saves one empty-log round-trip when instrumenting the remove lifecycle."
