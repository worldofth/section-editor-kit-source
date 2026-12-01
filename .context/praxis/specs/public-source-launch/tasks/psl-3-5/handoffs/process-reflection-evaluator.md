agent_step: evaluator
predecessor_reads:
  - task_id: "psl-3-4"
    handoff: "scripts/build-update-json.mjs header (Determinism)"
    notes: "read to settle the update.json last_updated dispute; the generator's claim was wrong"
  - task_id: "psl-3-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing"
tool_friction:
  - pattern: "Extracting a bash fence from the chapter by awk fence counting"
    detail: "Three attempts: the first two picked the wrong fence (the `make test` fence, which actually ran the whole suite twice), the third bounded to lines 63-121 and the first fence. Block B has two fences and the counting was off by one."
    count: 3
clean_runs:
  - "release:free, plugin-check.sh, check-pot, docs-site build and test ran first time"
  - "The determinism question resolved by reading the script header and one git log command"
suggestions:
  - "Name the fence in the prompt (Block B's first bash fence, the check) or have the chapter label fences so extraction is a one-line sed range."
