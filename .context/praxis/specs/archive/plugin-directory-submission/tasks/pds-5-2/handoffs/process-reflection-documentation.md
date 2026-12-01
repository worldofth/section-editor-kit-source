agent_step: documentation
predecessor_reads:
  - task_id: "pds-5-2"
    handoff: "handoffs/evaluator-result-2.md"
    notes: "Verification pass: gate block, per-pass counts, BYPASSED list and the agreement with the generator's AVL and coordination-note proposals were quoted from it."
  - task_id: "pds-5-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "AVL evidence block, proposed notes and the stale commands.json sentence."
  - task_id: "pds-5-2"
    handoff: "handoffs/decision-1.md"
    notes: "Recorded verbatim in the session."
tool_friction:
  - pattern: "Backgrounded shell command from a bare rg"
    detail: "A compound command ending in an rg with no path and no stdin redirect hung past the timeout; later rg calls got </dev/null."
    count: 1
  - pattern: "Prompt versus template conflict on deviation flags"
    detail: "The prompt asked for pre_approved: true with budget_counted: true; the template says pre_approved implies uncounted. Followed the prompt, wrote the conflict into the entry notes and the session."
    count: 1
  - pattern: "Note copies spread over ten sessions"
    detail: "Closing four notes meant 24 in-place flips (two backticked numbered re-carries); a small script with line-start versus backticked branches did it in one pass."
    count: 1
clean_runs:
  - "AVL edits applied by an assert-once replace; git diff showed exactly the three rows."
  - "mermaid-cli parsed the edited release-pipeline diagram first time."
  - "Self-grep of the session returned 5 open tokens, matching the 5 emitted."
suggestions:
  - "Documentation prompt: state whether budget_counted should follow the template (pre_approved implies uncounted) or the prompt, for a post-decision packaging change."
  - "Documentation prompt: give the pds-1-4 / A6 note's sweep pattern as '-F [pds-1-4 → pds-5-2' since the '→ pds-5-2]' pattern misses the ' / A6]' tag."
  - "Evaluator and generator both quoted the main bundle line count differently (20,525 versus 20,524); ask for one `wc -l` figure."
