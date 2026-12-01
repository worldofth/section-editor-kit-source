```yaml
agent_step: review
predecessor_reads:
  - task_id: "df2-1-review"
    handoff: ".context/praxis/specs/discovery-framework-v2/reviews/phase-1-review.md"
    notes: "canonical full report"
  - task_id: "df2-2-review"
    handoff: "tasks/df2-2-review/handoffs/review-result-1.md"
    notes: "full report at per-task handoff path; no canonical reviews/ file — this is the dual-write H1 surface"
  - task_id: "df2-3-review"
    handoff: ".context/praxis/specs/discovery-framework-v2/reviews/phase-3-review.md"
    notes: "canonical full report"
  - task_id: "df2-4-review"
    handoff: "tasks/df2-4-review/handoffs/review-result-1.md"
    notes: "full report at per-task handoff path; no canonical reviews/ file — H1 surface"
  - task_id: "df2-5-review"
    handoff: "tasks/df2-5-review/handoffs/review-result-1.md"
    notes: "full report at per-task handoff path; no canonical reviews/ file — H1 surface"
  - task_id: "df2-6-review"
    handoff: ".context/praxis/specs/discovery-framework-v2/reviews/phase-6-review.md"
    notes: "canonical full report"
  - task_id: "df2-6-1"
    handoff: "AVL rows + scenario evidence read directly from spec.md"
    notes: "scenario quotations and AVL grounding read from spec rather than the per-task handoff"
tool_friction:
  - pattern: "rg -E flag friction encountered when probing handoff directory contents"
    detail: "Attempted `ls handoffs/ | grep -E 'review-result'` to scan multiple review-task directories at once. The user's zsh aliases grep to rg; rg interprets -E as an encoding flag, not extended regex. Six parallel calls all failed with the same error. Recovered by switching to a for-loop with `ls handoffs/` and visual scan. This is the same pattern Phase 1 and Phase 2 reviews documented and recommended fixing in the templates — and which Section 3 Recommendation 1 of this review now re-recommends with five-phase evidence. Reviewer encountered it personally, which is itself evidence."
    count: 1
  - pattern: "Bash sandbox blocked rg -E in initial parallel batch"
    detail: "When running canonical sweep commands in parallel for Appendix C, the rg -F greps worked cleanly but a rg -E test against AVL Pending search failed. Switched to Grep tool for the structured pattern matches and Bash + rg -F for the literal-string sweep. The Grep tool's ripgrep handles regex via its own pattern interface and avoided the alias issue entirely."
    count: 1
  - pattern: "Per-task review handoff structural inconsistency required manual disambiguation"
    detail: "Phase 1 / 3 / 6 per-task handoffs are pointer-summaries that delegate to canonical reviews/ files; phase 2 / 4 / 5 per-task handoffs ARE the full reports. Confirming this required diff-ing each handoff against its canonical counterpart (where present) and reading the first 10 lines of each handoff to identify which shape it carried. Three handoffs (90 lines, summary) plus three handoffs (300+ lines, full report) — the same task type, two different structural conventions, no template signal distinguishing them. The dual-write retroactive sweep prescribed by the closure-time discipline is the right mechanism for closing this divergence, but the discipline does not yet name the per-task-handoff-shape question. Once the dual-write copies land, the per-task handoffs for phases 2/4/5 will still be the full reports (not the canonical reviews/ files) — review-fix could optionally re-shape them to pointer-summaries for consistency, but that is beyond Boundary 1 mechanical-fix scope."
    count: 1
clean_runs:
  - "Reading the spec, project-plan, all six phase reviews, and the AVL rows in parallel at startup — each Read call returned content first-attempt with no working-directory or path issues."
  - "Reading the base full-spec-review template and the discovery-framework-v2 review prompt to cross-reference the canonical three-section spine plus three closure-phase appendices — single Read for each, no friction."
  - "Running the canonical sweep verification (eight rg -F greps across four scope-directories) in a single Bash block. Six returned zero hits cleanly; two returned one hit each, both surfaced cleanly as H2 and H3."
  - "Running the dual-write retroactive sweep shell loop from the prompt's Appendix A — single Bash, six PRESENT/MISSING verdicts returned cleanly."
  - "Stat-precision audit by reading the Phase 6 review's recorded `stat --format='%y %n'` output directly rather than re-running."
suggestions:
  - "Drop the -E flag from any reviewer prompt's exemplar commands. This review's reviewer (in this turn) encountered the friction Phase 1 and Phase 2 already documented — the recurring evidence is now also in this reviewer's process reflection. Section 3 Recommendation 1 already names the fix; this reflection is supplementary evidence."
  - "Closure-phase Appendix A's dual-write sweep is well-codified but does not yet name the related per-task-handoff-shape question. Consider extending the Appendix A prescription to verify both (a) canonical file presence AND (b) per-task handoff structural convention (pointer-summary vs full-report). The current discipline catches (a); extending to (b) would surface the structural divergence as a finding rather than leaving it to incidental reviewer discovery."
  - "Closure-phase Appendix C's per-criterion walk would benefit from an explicit cross-spec sweep section. Acceptance Criterion 9 (sweep verification zero matches) was the criterion where the closure reviewer surfaced both H2 and H3 — both were missed by Phase 4's sweep and by Phase 6's narrower cross-spec residue check. The closure-time canonical sweep is the right defence-in-depth backstop; the prescription should foreground it as a load-bearing audit, not a defence-in-depth one. (At present the prompt's Appendix C says 'Re-run the canonical sweep from this review session as a defence-in-depth backstop'; with the closure-finding evidence this turn produced, 'load-bearing audit' would be more accurate.)"
  - "The full-spec-review template's Section 3 customisation-frequency table is well-structured but the closure reviewer found the table hard to populate cleanly when customisations span 8+ implementation tasks plus 6 phase-review tasks plus the closure task. Consider a sub-table for 'customisation patterns shared across 3+ tasks' (the recommendation-candidate row) separated from 'customisation observations on single tasks' (the audit-trail row). The current single-table conflates the two."
```
