```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "df2-review-full"
    handoff: "handoffs/review-result-1.md"
    notes: "full-spec review report pointer summary plus mechanical fix prescriptions for H1-H4"
  - task_id: "df2-review-full"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "authoritative scoping — fix all High/Medium/Low; apply all Section 2 + Section 3 recommendations as written"
  - task_id: "df2-review-full"
    handoff: "reviews/full-spec-review.md"
    notes: "full review report with severity-categorised findings, three-section spine, and Closure-Phase Appendices A/B/C"
  - task_id: "df2-5-review"
    handoff: "handoffs/review-result-1.md"
    notes: "needed to extract verbatim H4 deviation rationale per Phase 5 review's Section 2 record"
tool_friction:
  - pattern: "Large file Read refused (>25k tokens)"
    detail: "Initial Read against .context/praxis/specs/discovery-framework-v2/reviews/full-spec-review.md returned token-limit error; needed offset/limit chunked reads across three calls to cover ~630 lines"
    count: 1
  - pattern: "Composition-diagram.md Read refused (>25k tokens)"
    detail: "Tried initial Read of templates/composition-diagram.md (~1103 lines) without offset/limit; refused. Pivoted to Grep for H3 anchors first, then targeted Read of the three relevant template description blocks. Cheaper than chunking the whole file."
    count: 1
  - pattern: "Long Grep output truncation with persistence file"
    detail: "Grep for `.claude/skills/discovery` across the spec directory exceeded inline output budget and persisted to a tool-results path. Recovered by pivoting to a narrower file-scoped Grep against project-plan.md alone, which returned the actionable 4 hits without persistence."
    count: 1
clean_runs:
  - "H1 byte-identical copies via single Bash heredoc with cp + verification for-loop in one tool call"
  - "H2 single Edit hit byte-for-byte on first attempt (anchor was distinctive enough that the prompt's prescribed substring was unique)"
  - "H3 single Edit hit byte-for-byte on first attempt"
  - "H4 two Edits (meta block + df2-5-2 deviations array) both landed first-attempt"
  - "Canonical sweep verification ran in one Bash batch across eight terms with clean before/after output"
  - "Post-fix six-phase canonical reviews/ presence walk returned PRESENT for all six in a single Bash call"
suggestions:
  - "For long review-fix work where the review report exceeds 25k tokens, the review-fix prompt could pre-summarise the actionable findings (per-finding file:line + fix shape) in a parallel handoff that's bounded in size, so review-fix doesn't need to chunk-read the full report. The current handoff structure (review-result-1.md + human-decision-result-1.md + reviews/full-spec-review.md as separate files) is already close to this — the human-decision handoff was bounded; only the full review needed chunking. Worth codifying in the review prompt template's output-format guidance."
  - "For the composition-diagram.md sync sub-step, the base template could suggest Grep-first-then-targeted-Read as the canonical pattern when only N specific H3 anchors need updating (vs whole-file Read). This is the Read-refusal-recovery shape I converged on; documenting it pre-empts the friction for future review-fix runs."
```
