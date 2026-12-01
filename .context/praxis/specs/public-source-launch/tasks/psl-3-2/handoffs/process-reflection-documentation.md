agent_step: documentation
predecessor_reads:
  - task_id: "psl-3-2"
    handoff: "handoffs/generator-result-1.md, generator-result-2.md, evaluator-result-1.md, evaluator-result-2.md, process-reflection-generator.md, process-reflection-evaluator.md, index.yaml"
    notes: "load-bearing: generator-result-2 gave D2 (the union with D1 sent the step to deviation.md); evaluator-result-1 F1 and the index.yaml orchestrator-override next_step explained why the task ran two iterations with failure_count 0"
  - task_id: "psl-3-1"
    handoff: "progress/session-016.md"
    notes: "load-bearing: the 18 open notes to re-carry, the inbound [psl-3-1 → psl-3-2] note, and the diagram front-matter state"
tool_friction:
  - pattern: "Splicing a generated carry block into the session through perl with an unexported shell variable"
    detail: "I wrote the session with a marker line and replaced it with the 17 re-carried notes via `perl -0pi` reading the path from `$ENV{C}`, but `C` was a plain shell variable, so the substitution matched the marker and inserted an empty string; the self-grep count (3, expected 20) caught it at once. I re-ran with `export C=…` and an anchor on the surrounding text instead of the (now gone) marker. One extra Bash call and one extra Read-free check."
    count: 1
  - pattern: "Re-carry bodies copied by script rather than retyped"
    detail: "The 17 re-carried tokens are long (some over 1,500 characters). I generated them with sed and perl from session-016 line numbers, rewriting only the tag and the newest-token pointer, and checked the count and the pointer substitutions by eye in the output. This kept origin fidelity without retyping, at the cost of one scratch file."
    count: 1
  - pattern: "Session-file Read not needed after Write, but the harness reported an on-disk change"
    detail: "After the perl edit the harness reported session-017.md as changed on disk; I used rg checks to confirm its state instead of a full re-Read."
    count: 1
clean_runs:
  - "Reading both templates with ranged Reads (deviation.md at offset 1 limit 301, then offset 302) cost no truncated cat."
  - "Index edits (progress and tasks) each landed first time; the python `yaml.safe_load` derivation of tasks_with_deviations matched the hand edit and both indexes parse."
  - "The inbound sweep returned the single expected copy, and the flip plus closure clause landed in two Edits with the line numbers unchanged."
suggestions:
  - "The documentation prompt could say that a task with a large open-note register re-carries by script: the carry block is mechanical (tag rewrite plus a newest-token pointer), and a template line giving the exact rewrite rule would remove the judgement calls for notes that were first tagged plainly."
  - "deviation.md could state the rewrite for a note originated in the immediately preceding session (the 'original token' and 'newest token' are the same line), which is the case for every psl-3-1 note here."
