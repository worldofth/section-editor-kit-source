agent_step: evaluator
predecessor_reads:
  - task_id: "cg-3-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1 — the generator handoff's Acceptance Reasoning section was load-bearing: it named exact line numbers and grep commands to independently re-verify rather than re-deriving the checks from scratch."
tool_friction:
  - pattern: "Evaluator prompt's Phase P.4 suggested grep pattern doesn't match this catalogue's actual H3 convention"
    detail: "The prompt says to use `rg -c '^### .draft-de-ai'` expecting >=1, but every generator-template H3 in composition-diagram.md is written as `### \`generator/<file>.md\`` (full relative path inside the backticks, confirmed identically on the pre-existing translate-to-angle.md entry). The literal pattern returns 0 hits (exit code 1); the correct pattern needs a `generator/` prefix (`^### .generator/draft-de-ai`), which returns the expected 1 hit at line 766. Cost one extra command round-trip to diagnose that this was a prompt-pattern gap, not a deliverable defect."
    count: 1
clean_runs:
  - "All other Phase P/C grep checks (angle six-section parity, angle.md path/status:immutable, checklist existence, voice.yaml path resolution, Template Reference list entry, pipeline decisions map) matched the generator handoff's Acceptance Reasoning claims exactly on first try."
  - "Full Read of the untracked draft-de-ai.md worked cleanly and surfaced all six required conversational-skill-validation-discipline citations at the exact line numbers the generator handoff claimed."
  - "git status cleanly enumerated the full changed-file set in one call, confirming scope containment without needing a follow-up diff per file."
suggestions:
  - "Update the Phase P.4 instruction in evaluator/prompt.md (or cg-3-2's prompt template) to use `rg -c '^### .generator/draft-de-ai'` instead of `rg -c '^### .draft-de-ai'` — the catalogue's H3 headings always include the `generator/` path segment inside the backticks, and the current pattern will 0-hit on every future task that reuses this evaluator-prompt shape."
