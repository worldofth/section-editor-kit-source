agent_step: review-fix
predecessor_reads:
  - task_id: "audit-4-review"
    handoff: "handoffs/review-result-1.md"
    notes: "Phase 4 review report findings (M1/M2/M3, L1/L2/L3) + Section 2 lesson refinements + Section 3 template recommendations."
  - task_id: "audit-4-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Authoritative selective-fix scope — Decision 1 (M2/M3 fix; M1/L1 defer; L2/L3 accept), Decision 2 (all three lesson refinements approved), Decision 3 (all five template recommendations approved)."
  - task_id: "audit-4-review"
    handoff: "reviews/phase-4-review.md"
    notes: "Full phase review with detail on each finding's evidence; read in conjunction with review-result-1.md for the Recommendation rationale."
tool_friction:
  - pattern: "Canonical template path ambiguity for reality-test-protocol.md"
    detail: "The prompt's Rec 1 named the template `reality-test-protocol.md` and the speculative hint said it might live under `templates/process/`. Neither path existed — the file is only present as per-task instances under `audit-3-3/generator/` and `audit-4-2/generator/`. Used Glob to confirm absence at `.context/praxis/templates/**/reality-test-protocol.md`; landed the M2 fix at the per-task instance level (both audit-3-3 and audit-4-2) and documented the path discrepancy in the handoff. No retries beyond the initial Glob check."
    count: 1
clean_runs:
  - "Parallel multi-file Read at session start: review-fix.md prompt + review-result-1.md + human-decision-result-1.md + phase-4-review.md in one batch — all succeeded without retries."
  - "Parallel Glob to locate canonical paths: reality-test-protocol.md + process-reflection*.md + cross-source-parity-table.md + handoff-runtime-read.md + cross-source-schema-parity.md + all templates — issued in a single message; all returned cleanly. The truncation warning on process-reflection*.md (archive paths dominating) did not impede the canonical-template-search (handoff/process-reflection.md was visible)."
  - "Targeted Read calls for the four canonical template/lesson files (handoff-runtime-read.md, cross-source-schema-parity.md, templates/handoff/process-reflection.md, audit-4-2/generator/reality-test-protocol.md) in one batch — all succeeded."
  - "Six Edit calls (M2 audit-4-2 ×3, M2 audit-3-3 ×1, M3 process-reflection template ×2, M3 audit-4-2 process-reflection-generator ×1, Refinement 1+3 handoff-runtime-read ×1, Refinement 2 cross-source-schema-parity ×1, Rec 5 generator-result ×1) — each landed on first attempt with byte-for-byte old_string boundaries; no uniqueness failures."
  - "Write for the new cross-source-parity-table.md canonical template (Rec 4) — single Write call to a non-existing path; no overwrite check needed (verified absence via Bash ls prior)."
  - "Final `npm run lint` re-run — produced byte-identical baseline output to the review-result-1.md's documented baseline (2 errors + 1 warning, all in `.claude/parallel-worktrees/wt-discovery/`)."
suggestions:
  - "When prompting a review-fix task to address a template-catalogue recommendation, name the expected canonical-template path explicitly (with a fallback Glob query if absent) so the agent does not need to interpret a speculative `templates/process/` vs `templates/generator/` choice. The prompt's instruction to 'verify each template/lesson exists at the expected path before editing' worked correctly here, but the speculative hint added a moment of interpretation."
  - "When a finding's fix has both a per-task remediation AND a template-level remediation (M2 + Rec 1 in this task), state the relationship explicitly in the scope decision so the review-fix agent knows whether to land the fix at both layers (this task: yes, both layers) or only at one. The current prompt resolved this in the handoff via the bracket-clause 'this also fixes M2', but a more explicit framing (e.g., 'M2 fix at file X; Rec 1 also requires template authoring at Y') would prevent the agent from spending interpretation cycles."
