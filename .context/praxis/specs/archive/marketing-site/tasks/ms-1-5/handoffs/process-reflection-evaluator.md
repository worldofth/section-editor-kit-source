agent_step: evaluator
predecessor_reads:
  - task_id: "ms-1-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for the banned-term reconcile table and the recorded mutation-self-test transcript, both required reading per the evaluator prompt before Phase 1."
tool_friction:
  - pattern: "None — straight run"
    detail: "node_modules was already present so no install step was needed; the marketing-test token from config/commands.json ran clean on the first invocation."
    count: 0
clean_runs:
  - "cd marketing-site && npm run test ran green on the first try, no flag discovery needed."
  - "Raw-byte em-dash plant via a Python one-liner (chr(0x2014), UTF-8 write) worked first time; verified with xxd/repr() before trusting it, avoiding the editor-normalization trap the generator's handoff flagged."
  - "rg -n $'—' <file> sweep for the self-trip check worked exactly as specified in the prompt, on both the marketing-site file and the docs-site baseline for comparison."
  - "Programmatic extraction of BANNED_TERM_PATTERNS keys via a small Node script gave an exact, non-sampled count (19) to cross-check against the independently-read voice.yaml array, rather than eyeballing the object literal."
suggestions: []
