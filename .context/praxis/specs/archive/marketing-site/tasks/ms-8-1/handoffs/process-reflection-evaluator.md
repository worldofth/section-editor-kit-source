agent_step: evaluator
predecessor_reads:
  - task_id: "ms-8-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Own-task generator handoff audited; sweep table, diffs and isolated-copy claims were re-run independently rather than trusted. No other predecessor handoffs were load-bearing."
tool_friction:
  - pattern: "Handoff template read in two calls"
    detail: "Read the evaluator-result and process-reflection templates after the gates ran, as the prompt only names them at the end; no failures."
    count: 1
clean_runs:
  - "Gates run with logfile redirects and $? read directly, in one loop."
  - "Isolated-copy sequence, both probes, restore and cleanup ran as one scratch script with SCRATCH defined throughout; worked first time."
  - "rg sweep was classified by aggregating `-o` prefixes, which reproduced the generator's 38/47/7 split quickly."
suggestions:
  - "Prompt could name the template paths at the top so they are read before the verdict phase."
