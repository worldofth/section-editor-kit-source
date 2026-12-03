agent_step: documentation
predecessor_reads:
  - task_id: "psl-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Deviations section (D1, D2) sent this step to documentation/deviation.md; its `## For psl-5-3` and coordination tokens fed the hand-over"
  - task_id: "psl-5-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "mutant table and carry-forward lines"
  - task_id: "psl-4-review"
    handoff: "progress/session-033.md"
    notes: "the register (last_session was 33); lines 117-131 re-carried"
tool_friction:
  - pattern: "Two large template Reads before the first state read"
    detail: "standard.md (about 60 KB) was read first only to learn that the deviation format applies, then deviation.md in two ranges. The standard file's first paragraph says the switch is mechanical, but the Read of the whole file was still needed because the prompt asked to follow its opening switch. No call failed."
    count: 1
  - pattern: "Flipping 104 note copies"
    detail: "A sed over progress/session-0*.md with an anchored regex flipped all copies in one call; the follow-up counts (0 open, 104 closed) confirmed it. The standard template's prose asks to flip each copy, but a single anchored sed was reliable and verifiable."
    count: 1
clean_runs:
  - "Read shell-hazards.md with the Read tool before the first Bash call; no `=====` or word-splitting problem."
  - "Edit of tasks/index.yaml by one python replace with assert count==1, then rg read-back showed status passed, next_task psl-5-2, and the derived tasks_with_deviations equals the written list."
  - "Verbatim re-carry of the ten notes by `sed -n 122,131p session-033.md >>`, so origin fidelity is byte-exact; the self-grep returned 14 for 14 carried."
suggestions:
  - "The prompt's statement 'five at authoring' for the inbound notes was accurate for distinct notes but the anchored sweep returns 104 copies; stating 'about 100 copies across 24 sessions, flip with one anchored sed' would save a re-derivation."
  - "The standard template's runtime switch could carry a one-line shortcut: when the generator-result's Deviations section lists a D line, read deviation.md first and skip the rest of standard.md, since deviation.md restates every step."
