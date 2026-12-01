agent_step: evaluator
predecessor_reads:
  - task_id: "qfb-1-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read the generator's own handoff to cross-check its per-block source claims (24 components, 19 banned terms, preamble+4 principles) against the independent T4 byte-identity audit; also read its process-reflection-generator.md to confirm the predecessor-read (qfb-1-1) requirement was satisfied."
tool_friction:
  - pattern: "Path-existence assumption check for the external detector repo"
    detail: "The prompt's T4 instruction gave a path with `cli/engine/design-system.mjs` (singular 'engine'); an initial `ls` on the impeccable root's top-level listed a sibling `engines/` directory during exploration, momentarily raising doubt about which was correct. A direct `find -iname design-system.mjs` resolved it immediately — the prompt's path was exact."
    count: 1
clean_runs:
  - "All three mechanical checks (type-check, lint, full vitest suite of 132 files / 2080 tests) passed on first invocation, no retries."
  - "T0/T1/T3 perturb-and-restore cycles (banned-term single-character edit, then voice.yaml YAML corruption) both executed cleanly on the first attempt with exact checksum restoration confirmed by cp-diff."
  - "Scripted node-based audits (component heading/rule-line presence+order, banned-term order, principles-slice substring match) were faster and more exhaustive than manual Read-based spot-checking would have been for a 24-component block — worth defaulting to for any future verbatim-transclusion T4 audit with more than a handful of entries."
  - "parseFrontmatter import from the external impeccable repo worked on first dynamic import() call, no shimming needed."
suggestions:
  - "For future T4 verbatim-transclusion tasks with many entries, the overlay template could explicitly suggest a scripted array-order/presence diff (source array vs. extracted-from-artefact array) rather than leaving the audit method open — this evaluator converged on it but it cost a moment of hesitation between 'spot-check a few, note the pattern' vs. 'script the whole set'; scripting was clearly better once tried."
