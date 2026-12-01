agent_step: evaluator
predecessor_reads:
  - task_id: "cg-6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read in full before beginning any phase, per the task prompt's instruction to treat it as the artefact under evaluation rather than a trusted source of passing checks — every grep and cross-source claim it recorded was independently re-run rather than accepted."
tool_friction:
  - pattern: "None of note"
    detail: "The prompt's backtick-aware grep guidance (`rg -c '^### .generator/log-emit'` rather than a bare `^### generator/…` pattern) was called out explicitly in the prompt and worked correctly first try — avoided a false-zero that a naive grep would have produced against this catalogue file's convention."
    count: 0
clean_runs:
  - "Reading calendar-piece.md, log.md, both marketing route SKILL.md files, and research-findings.md §5 in one parallel batch gave a complete cross-source picture before touching the deliverable, matching the same batching pattern the generator's reflection reported."
  - "All rg -F literal-brace/hyphen greps (race_stage|derivative_of|post_class, the backtick-aware H3 anchor, the SEK/tom-hopkins/sek.dev portability check) ran clean on the first attempt with the -F/-e flags the prompt specified, no grep syntax retries needed."
  - "git status and git diff --stat against composition-diagram.md gave an unambiguous, single-command confirmation of scope containment (18-line pure addition) without needing to hand-inspect the full 1279-line file."
suggestions:
  - "None — the task prompt's phase structure (S/P/C/Q/Po) and pre-specified grep commands made every check a direct, single-pass verification with no discovery loops."
