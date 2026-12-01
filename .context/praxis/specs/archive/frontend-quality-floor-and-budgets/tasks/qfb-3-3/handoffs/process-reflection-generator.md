agent_step: generator
predecessor_reads:
  - task_id: "qfb-3-1"
    handoff: "n/a — read the live generated artefact directly"
    notes: "Task instructed reading the live .context/frontend/subjects/wp-component-editor/design-contract.md (qfb-3-1's generated output) rather than its handoff, to get the current axis names + level vocabulary at the byte level. Read the live file directly per that instruction; did not open qfb-3-1's own handoffs/generator-result files, since the canonical-sources.md briefing and the task prompt both pointed at the live generated artefact as the authoritative producer, not the task's handoff."
  - task_id: "qfb-3-2"
    handoff: "n/a — read the live design/SKILL.md Phase 2 section directly"
    notes: "Same shape: the task pointed at qfb-3-2's live edit to design/SKILL.md Phase 2 (the direction-contract prose) as the second producer to mirror, not qfb-3-2's own handoff file. Read the live SKILL.md section directly; confirmed it already named the identical five axes and pointed at the same budget-axes: block, so no drift existed between the two producers."
tool_friction:
  - pattern: "Edit tool old_string sourced from canonical-sources.md instead of the live file"
    detail: "One Edit call attempted to replace a parity-note sentence using the exact wording quoted in canonical-sources.md (the static-context briefing), which described the design SKILL Element 4 text as if verbatim, but the live SKILL.md file's actual text differed slightly in surrounding context (canonical-sources.md quotes/paraphrases the load-bearing sentence rather than reproducing the file byte-for-byte). The Edit failed with a not-found error. Recovered immediately with an rg -n grep against the live file to find the actual surrounding text, then re-issued the Edit against the live wording."
    count: 1
clean_runs:
  - "All five source files read in one parallel batch at the start (pin-meta.yaml, pin-rationale.md, design/SKILL.md, library/SKILL.md, spec.md, plus the two producer files design-contract.md — read alongside them) worked cleanly and gave enough context to draft every edit without further exploratory reads."
  - "The final rg -F parity-grep sweep across all five sources (budget-profile, five axis names, and the underscored-variant zero-hit check) ran cleanly once the shell's word-splitting quirk (zsh does not word-split an unquoted variable the way bash does) was worked around by listing files as separate positional variables instead of one space-joined string."
  - "npm run test ran clean on the first attempt with no flakiness, confirming the markdown/YAML-only change was a true no-op for the test suite."
suggestions:
  - "For canonical-sources.md briefings that quote a live SKILL/template sentence for an Edit target, consider marking clearly which quotes are exact byte-for-byte extracts versus paraphrased summaries (canonical-sources.md already states 'live files win' as a general principle, but a per-quote fidelity marker would let the generator skip the failed-Edit-then-grep recovery step entirely for paraphrased quotes)."
