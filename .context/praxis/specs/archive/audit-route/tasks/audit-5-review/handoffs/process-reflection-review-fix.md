```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "audit-5-review (review step)"
    handoff: "handoffs/review-result-1.md"
    notes: "Recommendation verdict + findings summary + Section 2/3 carry-forward state. Read first as the scoping precursor."
  - task_id: "audit-5-review (human-decision step)"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Authoritative scope record per the review-fix prompt's Semantic Drift Note. Decision 1 = REQUEST_CHANGES scoped to M1 only; Decision 2 = APPROVE ALL lesson recommendations; Decision 3 = APPROVE ALL template recommendations."
  - task_id: "audit-5-review (canonical review report)"
    handoff: "../reviews/phase-5-review.md"
    notes: "Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations) quoted verbatim for the refinement language; M1 finding's Remediation discussion paragraph quoted verbatim for the reality-test-protocol.md fix language. Three reads (offset 1-230, 230-447) for full coverage."
tool_friction:
  - pattern: "Templates path discrepancy between prompt and actual repo"
    detail: "The review-fix prompt and the human-decision handoff both reference '.frameworks/praxis/templates/' as the templates root. The actual repo layout has templates at '.context/praxis/templates/' (the '.frameworks/praxis/' tree contains routes, diagrams, docs, references, scripts but not templates). Resolved by an early ls of both paths in parallel; '.context/praxis/templates/' is canonical and aligns with composition-diagram.md's own internal references. No retry cost beyond the disambiguation round."
    count: 1
  - pattern: "Review report exceeds single-Read token limit"
    detail: "reviews/phase-5-review.md is 447 lines and exceeds the 25k token cap for a single Read. Resolved by reading in two slices (lines 1-230 and 230-447). One additional offset+limit Read; no retries."
    count: 1
clean_runs:
  - "All template Edits landed on first attempt with byte-for-byte old_string matches — the templates' section boundaries were stable and the new section locations (immediately after named existing sections) were unambiguous in each case."
  - "Lesson detail file Edits landed on first attempt — each lesson detail file has a well-bounded section structure and the new paragraphs slotted in next to named existing paragraphs without old_string collision."
  - "Reality-test-protocol.md fix landed on first attempt — the in-generator-execution fallback path's anti-pattern paragraph is a unique anchor that the new H3 checklist section could attach to immediately after without conflicting with surrounding content."
  - "Composition-diagram.md Edits (four template-description amendments + four Template Reference list amendments) landed on first attempt — each modification touched a single distinct line range; replace_all was not needed because the template names are unique within their respective sections."
  - "Lint baseline reproduces identically to the review report's documented baseline — no review-fix-introduced lint failures emerged; scope-containment check confirmed via git status."
suggestions:
  - "The review-fix.md prompt template (the parent the audit-5-review/review/review-fix.md adaptation cites at line 5) names '.frameworks/praxis/templates/' as the templates location, but this project's templates live at '.context/praxis/templates/'. The base template's path assumption is project-specific; either the base template should parameterise the templates root, or this project's adaptation should override the path explicitly. Light-touch fix at the base review-fix.md template level."
  - "When the review report exceeds 25k tokens (Phase 5's report was 447 lines), the review-fix prompt could note an explicit two-slice read strategy in its Context Loading Procedure (currently the prompt assumes a single Read). The friction is minor (one extra offset call) but flagging the pattern at template level would pre-empt the discovery."
  - "Composition-diagram.md drift fixes were straightforward (four template descriptions + four Template Reference list entries amended in parallel with the underlying template changes). The review-fix.md's 'consistency rules' reference at line 86-87 is load-bearing; making the rule more explicit at the per-template-description level ('when a template Edit adds a named feature, the per-template subsection AND the Template Reference list entry must both be amended') would reduce the per-recommendation overhead."
```
