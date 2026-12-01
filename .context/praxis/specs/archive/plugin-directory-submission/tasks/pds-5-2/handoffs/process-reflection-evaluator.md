agent_step: evaluator
predecessor_reads:
  - task_id: "pds-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Harness design (passes A/V/K, gate definition, report shape); load-bearing for reading build/pcp-report.json and the Pass K stub artefacts."
  - task_id: "pds-5-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Read for the harness verification conventions; the generator result was truncated in output so key facts were taken from the live report JSON instead."
tool_friction:
  - pattern: "Prompt expectation contradicted by live data"
    detail: "Prompt said Pass V items outside vendor/ duplicate Pass A; live V had 64 own-code PrefixAllGlobals warnings absent from A. Needed a Prefix_Utils/Prefixing_Check source read to explain the mechanism."
    count: 1
  - pattern: "Failed live probe"
    detail: "Tried to run Prefix_Scanner standalone via wp eval-file in the dev php-cli; php-parser autoload missing, crashed. Cleaned up the temp paths and recorded the mechanism as source-derived, not probed."
    count: 1
  - pattern: "zsh word-splitting of a command held in a variable"
    detail: "dc=\"docker compose -f ...\"; $dc ... failed with 'no such file or directory'; switched to a shell function."
    count: 1
  - pattern: "Large handoff output truncated"
    detail: "cat of pds-5-1's generator result was truncated mid-way; relied on the report JSON instead."
    count: 1
clean_runs:
  - "package:free, check:package, make plugin-check, make test, make check-pot, both Playwright projects all ran first time, sequentially, with exact figures matching earlier tasks."
  - "Generating the inventory with a node script from build/pcp-report.json kept row counts reconcilable (62 rows covering all 560 V items)."
suggestions:
  - "Evaluator prompt: replace 'Items outside vendor/ duplicate Pass A' with 'compare V's non-vendor items against A; V-only items (prefixing context artefacts) get their own rows'."
  - "Evaluator prompt: say that Pass V-repo ERRORs under third-party packages are expected (490 items) so the assessor does not spend time questioning the gate."

# Call 2 (verification)
verification_notes:
  - pattern: "Stale IDE diagnostic vs canonical gate"
    detail: "Orchestrator-reported TS2352 was stale; `npm run type-check` and a `tsc -b --noEmit --force` control both exit 0. Running the canonical command (plus a cache-bypass control) settled it in one call."
    count: 1
  - pattern: "Colour/alias output corrupting paths"
    detail: "`ls`/`rg` colourised output when captured into a variable (aliases); re-ran with explicit paths."
    count: 1
  - pattern: "zsh word-splitting (repeat)"
    detail: "Same `dc=...; $dc` failure as call 1 on the live spot-check; used a function immediately."
    count: 2
suggestions:
  - "Evaluator prompt: state the report's annotation total (58, includes starter/) and that call-1's 46 excluded starter/, so verification does not chase the count."
  - "Evaluator prompt: give a ready-made one-liner for the blocked/positive render script, since the live spot-check dominated verification time."
