```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "ftc-10-review"
    handoff: "handoffs/review-result-1.md"
    notes: "Primary scope source — reviewer findings (M1/M2 are M1/L1 here), Section 2 Actions 1-3, Section 3 R1-R2."
  - task_id: "ftc-10-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Scope-constraining artefact — Decision 1 SKIP_ALL (no code fixes), Decision 2 Approve all (L1 Action 1 applied, L2/L3 recorded), Decision 3 Approve all (T1/T2 recorded). Read this BEFORE doing any work to avoid drafting remediations the human declined."
  - task_id: "ftc-10-review"
    handoff: "reviews/phase-10-review.md"
    notes: "Full review report — read for the verbatim Action 1 lesson-sharpening recommendation paragraph (the proposed sharpened body text was lifted from Section 2 Action 1 of the review and adapted to the detail-file/index-summary insertion shape)."
  - task_id: "ftc-9-review"
    handoff: "handoffs/review-fix-result-1.md"
    notes: "Format reference — Phase 9 review-fix established the format-and-tone precedent for the SKIP-most-findings-+-approved-lessons scope shape. Read to align the handoff structure (Scope / Findings Out of Scope table / Remediations per action / Validation / Cleanup / Carry-Forward / Summary)."
  - task_id: "ftc-10-1"
    handoff: "(implicit) tasks/ftc-10-1/handoffs/generator-result-1.md"
    notes: "Not directly edited (M1 was skipped per Decision 1), but referenced via the review-result-1.md handoff to understand which Pass 1 subsections the M1 finding identified as missing (ftc-5-1, ftc-6-1, ftc-7.5-1, ftc-8-1, ftc-8-2 present; ftc-7-1 absent). This grounded the Pass 1 scope clarification paragraph's worked-example citation."
tool_friction:
  - pattern: "Lessons index summary contains pre-existing long entries (300+ words on one line) that require precise old_string disambiguation"
    detail: "When editing the two-pass-acceptance-audit entry's summary, the surrounding entries (cross-source-schema-parity, regression-net-chain-pair-and-reachability) have similar-shape multi-clause one-liners — the two-pass-acceptance-audit summary's anchor text `When acceptance-criteria is prescribed for a markdown/YAML deliverable` was unique enough to use as the old_string anchor without needing extended context. No ambiguity, no replace_all needed."
    count: 0
  - pattern: "Per-CLAUDE.md, grep is aliased to rp — must use Grep tool / rg"
    detail: "No friction occurred; the project pointer in CLAUDE.md flagged this up front and the Grep tool was used for the cross-file references in the review report walk-through. Recorded here as a friction-prevented case."
    count: 0
clean_runs:
  - "Lessons detail file edit for two-pass-acceptance-audit.md — Edit's unique-substring discipline worked cleanly because the `What we learned` paragraph's closing sentence is unique in the file; the new paragraph insertion landed cleanly between `What we learned` and `Origin story`."
  - "Lessons index.yaml summary update for two-pass-acceptance-audit — the anchor entry's first-line phrase `When acceptance-criteria is prescribed for a markdown/YAML deliverable` is unique across the entire index file; Edit landed cleanly without replace_all or extended-context disambiguation."
  - "Read calls for context loading — review prompt + review-result + human-decision + review report + lesson detail file + lessons index + Phase 9 review-fix precedent + process-reflection template all read in two parallel batches; no retries, no offset/limit pagination required (all files under the Read tool's default 2000-line limit)."
  - "Single-pass write of review-fix-result-1.md handoff — no pre-existing file to read, no conflicts, format aligned with the Phase 9 precedent without re-reading the template (the format-reference predecessor handoff provided the canonical shape)."
suggestions:
  - "Future review-fix prompts for SKIP_ALL-code-findings + approved-lessons scope: the ftc-10-review review-fix prompt already covers this shape well (the Scope section explicitly says 'follow what the handoff records' and 'Skip that step — the human-decision step has already scoped this'). No prompt change needed; this is a clean reference case."
  - "When a review's Action 1 prescribes a lesson-body sharpening with a specific worked-example, lifting the sharpening prose verbatim from the review report's Section 2 (rather than rephrasing) preserves the worked-example specificity and the dated-origin marker shape. This pattern recurred cleanly here AND in the Phase 9 review-fix; the review-fix template prompt could codify it explicitly as 'when applying a sharpening, lift the prescribed body verbatim with a dated-origin marker; only adapt the framing to fit the existing lesson's structure'."
  - "The L2 / L3 / T1 / T2 'recorded only, no file edit' disposition shape (4 of the 5 approved actions here) is a common Phase-review review-fix outcome — when the human approves a recommendation but the recommendation is a confirmation / deferral / carry-forward rather than an inline change. The review-fix template prompt could note this explicitly under 'Recorded vs Applied' to remove ambiguity about whether 'Approve' always means 'edit a file'."
```
