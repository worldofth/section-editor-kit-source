agent_step: review-fix
predecessor_reads:
  - task_id: "fr-review-full"
    handoff: "handoffs/review-result-1.md"
    notes: "review handoff — enumerated the three Low findings and Appendix D/Section-3 pointers"
  - task_id: "fr-review-full"
    handoff: "handoffs/human-decision-result.md"
    notes: "authoritative settled scope (Decision 1/2/3); read first, treated as verbatim — no re-ask"
tool_friction:
  - pattern: "Recommendation-target resolution required cross-referencing review Section 3 against live template state"
    detail: "Three of the six Decision-3 sub-items (Rec 1, Rec 3c, Rec 3d) turned out to be already-present in the live templates/MEMORY — the recommendations named them by descriptive intent, so confirming already-satisfied vs genuinely-missing required opening each target file and grepping for the specific clause rather than trusting the recommendation text. Resolved by reading session-skill.md/deviation.md/general.md/MEMORY.md in full before editing. This is exactly the friction Rec 3a (require file.md + ## Heading citation) is designed to remove."
    count: 3
clean_runs:
  - "L1/L2/L3 portability scrubs: enumerated exact edit sites from the review's Appendix D + one confirming rg sweep, then applied all Edits in batched parallel calls with unique old_string matches — every Edit landed first try, zero re-reads."
  - "Post-edit re-grep verification (zero-match sweeps for Blade/SEK and (Phase N) refs) passed first run and confirmed each fix landed."
  - "Two-step progress registration (write session-018.md, then Edit progress/index.yaml meta + append entry) landed clean."
suggestions:
  - "Rec 3a (file.md + ## Heading citation for Section-3 recommendations) is the right structural fix for the count-3 friction above — this review-fix experienced the exact re-resolution overhead the recommendation names, so applying it inline is self-justifying."
  - "For closure-time review-fix steps, the review report's Section 3 could flag which recommendations the reviewer confirmed are NOT-yet-present vs already-landed-by-a-phase-doc-step, so the review-fix agent knows up front which are no-ops rather than re-deriving already-satisfied status per item."
