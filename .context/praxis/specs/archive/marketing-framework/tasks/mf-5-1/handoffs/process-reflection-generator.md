agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "rg flag parsing on a literal string starting with a hyphen-like token"
    detail: "`rg -F '- key: text' file` was misinterpreted as flag input by the shell/rg argument parser (rg reported 'unrecognized flag'); resolved by inserting `--` before the pattern: `rg -F -- '- key: text' file`."
    count: 1
clean_runs:
  - "All eight Step-1 context-reads (spec.md, brand check donor, marketing/init/marketing-framework SKILLs, routes.md, communication-style.md, both handoff templates, the lesson detail file) resolved in a single parallel batch of Read calls with no retries."
  - "Post-authoring rg -F re-grep sweep for all Cross-Source Schema Parity anchors (heading grammar, key form, four keys, closed-month comment, completed: discriminator, status: active, closing sentence, gate-sentence negation check, portability tokens) ran cleanly against the freshly written file on the first pass."
suggestions:
  - "For rg -F queries whose pattern begins with a leading hyphen (e.g. '- key: text'), the generator prompt's tooling guidance could note the `--` end-of-flags convention up front to avoid the one-shot retry observed here."
