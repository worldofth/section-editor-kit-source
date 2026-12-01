agent_step: generator
tool_friction:
  - pattern: "Parallel reads of many source files in one batch"
    detail: "Five files were read in the first call (prompt, predecessor-output, acceptance-reasoning-spec, lessons index, progress index), then three more pairs in subsequent calls. No individual reads failed, but the volume of source material required careful organisation before drafting — the init File 4 content, the praxis gate conventions, and the Phase 6 sibling H2 shape all needed to be cross-referenced before writing a single line of the SKILL.md. This is inherent to a first-of-kind cross-source synthesis skill and not a prompt or tooling issue."
    count: 1
clean_runs:
  - "All seven predecessor-artefact existence checks passed in a single Bash ls call — no missing files, no path corrections needed."
  - "The portability grep returned zero hits on the first run against the completed SKILL.md — no post-hoc edits needed to remove project identifiers."
  - "H2 and H3 structure verification via rg confirmed exact counts on first check — eight H2s, six H3s in the right sections, no ninth H2 trap."
  - "Write calls for both the SKILL.md and the two handoff files succeeded on first attempt — no Read-before-Edit errors, no path confusion."
suggestions:
  - "The predecessor-output.md static context file worked well as a single-source verbatim quote aggregator for init File 4 and the praxis gate convention — this pattern (pre-aggregate canonical quotes into a static context file rather than requiring the generator to locate and quote them at runtime) saved at least two additional Read calls and eliminated re-derivation risk. Worth noting in the task prompt template for future first-of-kind cross-source skills."
