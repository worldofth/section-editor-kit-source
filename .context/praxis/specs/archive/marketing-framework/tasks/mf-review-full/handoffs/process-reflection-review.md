agent_step: evaluator
predecessor_reads:
  - task_id: "mf-8-1"
    handoff: "generator/validation-evidence.md"
    notes: "Load-bearing for Appendix C (AC10 re-affirmation) and Appendix E (AVL row grounding) — re-affirmed from this file without re-running scenarios."
  - task_id: "mf-8-review"
    handoff: "reviews/phase-8-review.md"
    notes: "Source for the two governance items routed to this closure review (out-of-scope-validation weight drift → Section 2; eza/spec.md template notes → Section 3)."
tool_friction:
  - pattern: "Prompt-named context path does not exist on disk (by design), forcing a source-substitution decision"
    detail: "The prompt's context-loading step 10 and Appendix B.1 direct reading `.context/marketing/frameworks/index.yaml` (the registry surface). That tree does not exist — `init` is runtime-scaffolded and was never committed (Phase 8 used throwaway fixtures removed at close). Had to Read-fail, then re-derive that the canonical registry/schema surface is the init route's inline File-1..File-14 blocks plus the portable templates, and re-run every Appendix B count against those instead."
    count: 1
  - pattern: "Phase-review verdict surface insufficient to re-affirm at closure scale without deeper source reading"
    detail: "The prompt's characterisation (phases 1,3,4,5,6,8 = REQUEST_CHANGES; 2,7 = clean) did not match the literal `## Recommendation:` lines (APPROVE for 1,2,3,4,7,8; REQUEST_CHANGES only 5,6). Reconciling required cross-referencing the progress index session types (review-fix sessions ran in-phase for 1-7 despite APPROVE verdicts) — the verdict line alone was not enough to confirm each remediation actually landed."
    count: 1
clean_runs:
  - "Appendix A dual-write sweep, Appendix B.4 zero-branching grep, and Appendix D portability greps all ran clean first-try with the entry-scoped / leading-dash `rg -F` disciplines the spec's own review-fixes had codified into prompt-markdown-only.md."
  - "Appendix B.1 entry-scoped registry counts (`rg -c '^  - id:'` vs entry-scoped `repeatable: true`) resolved cleanly once pointed at the init File-1 block — the codified entry-scoped-count discipline prevented the unscoped-inflation trap the prompt warned about."
  - "Fan-out to five read-only subagents (progress sessions, phase reviews, task-creation/manifests, reader-route parity, framework audit) kept the 566-file surface digestible; each returned a structured digest I could cross-check against my own primary reads of the runner/orchestrator/init SKILLs."
suggestions:
  - "The full-spec-review prompt should state up front that `.context/marketing/` is runtime-scaffolded and NOT committed, and name the init route's inline File-1..File-14 blocks as the canonical registry/schema surface Appendix B audits — rather than directing reads at `.context/marketing/frameworks/index.yaml`, which does not exist. This mirrors the brand-review-vs-marketing-review distinction the prompt already makes for subject deliverables, but the context-loading step 10 and Appendix B.1 still point at the non-existent runtime path."
  - "The prompt's dimension-2 gate-polarity checklist and its phase-verdict characterisation should be reconciled against the actual routes/reviews before dispatch: `synthesise-plan` (and `category-retrospective`, `review-questions`) are gated-by-design and correctly carry the verbatim gate, but the checklist lists synthesise-plan among non-gated routes; and the REQUEST_CHANGES/clean phase split is inaccurate. Both are prompt-authoring imprecisions, not spec defects, but they cost a reconciliation pass each."
