agent_step: evaluator
predecessor_reads:
  - task_id: "qfb-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "value-layer design decisions, resolveAlias-export deviation rationale, checker exit-code control flow"
  - task_id: "qfb-1-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Phase T0-T5 record cross-checked against reviewer's independent re-runs (Appendix A)"
  - task_id: "qfb-1-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "transclusion source claims; found the 23-vs-24 component miscount (L1)"
  - task_id: "qfb-1-2"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "verbatim-transclusion T4 audit + the evaluator's own note of the 23/24 miscount"
tool_friction:
  - pattern: "grep alias hazard pre-empted"
    detail: "Per CLAUDE.md, grep is aliased to rp in the user's zsh; used the Grep tool and direct `rg` throughout, and `rg -F` for literal-brace `{sek.` sweeps. No failures — the discipline is now reflexive from the template's Search-Tool Discipline note."
    count: 0
clean_runs:
  - "Independent appendix re-runs (idempotence checksum, exit-1/exit-2 tripwire, missing-source edge, real-detector parseFrontmatter round-trip, three verbatim spot-checks) all executed first-try; cp-free approach used git checkout for the tracked contract and mv-restore for brand sources, each restored cleanly."
  - "Importing the real Impeccable detector (parseFrontmatter/normalizeDesignSystem) from cli/engine/design-system.mjs via an absolute-path ESM scratch script worked on the first import — no shimming, matching the qfb-1-1 evaluator's experience."
  - "Redirect-to-logfile + `echo exit=$?` pattern (per the template's Running Validation note) gave clean exit codes for type-check/lint/test without PIPESTATUS friction."
suggestions:
  - "The template's Search-Tool Discipline + Running Validation notes are load-bearing and were followed verbatim; no new suggestion. The one substantive finding (M1) came from testing a MISSING source separately from a MALFORMED source — worth adding to the generative-artefact overlay's T3 that BOTH the corrupt-source and the deleted-source cases should be exercised, since only the corrupt case exits 2 while the deleted case can leak to exit 1."
