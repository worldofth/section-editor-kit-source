agent_step: evaluator
predecessor_reads:
  - task_id: "cg-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1 — the generator handoff's Acceptance Reasoning section was load-bearing: it named exact line numbers and grep commands for nine claims, which let the two-pass audit re-verify directly against the deliverable rather than re-deriving structure from scratch."
tool_friction:
  - pattern: "One Acceptance Reasoning line-number citation was imprecise"
    detail: "The generator handoff's claim 6 cited the Running Validation section at 'line ~156'; the actual header is at line 164, an 8-line miss. The handoff's own '~' signalled imprecision, and the substantive claim (table shape, 'by design, not a gap' sentence) held fully on independent re-read, so this was noted in the audit trail rather than raised as a finding. No re-run was needed — a single Read-and-grep pass caught and resolved the discrepancy."
    count: 1
clean_runs:
  - "All Phase S/P/C grep and Read checks (heading-spine dump via `rg -n '^## |^### '`, spine-parity byte comparison against phase-review.md, the five-identifier `./content` artefact self-check across draft-de-ai.md/translate-to-angle.md, the catalogue registration cross-check at both composition-diagram.md surfaces) matched the generator handoff's claims exactly on first try."
  - "Reading both the new template (334 lines) and its base sibling (phase-review.md, ~425 lines) side by side in a single parallel Read batch made the spine/sub-header/severity-scheme parity comparison a direct visual diff rather than a multi-round-trip grep hunt."
  - "The portability grep (Phase Po) was run as instructed rather than default-skipped, per the prompt's explicit warning against silent-skip; it resolved cleanly with zero hits on the first call."
suggestions:
  - "None — no friction pattern here is significant enough to warrant a prompt or template change; the imprecise line-number citation is a one-off approximation in a generator handoff, not a systemic gap in the evaluator prompt."
