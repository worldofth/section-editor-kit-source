agent_step: review-fix
predecessor_reads:
  - task_id: "mwpr-4-review"
    handoff: "tasks/mwpr-4-review/handoffs/review-result-1.md"
    notes: "Full review report; parsed all findings by severity (M1, M2, L1, L2) and the Section 3 template catalogue recommendations (R1-R5). The M1+M2 surface enumeration carried verbatim anchor-citing detail; applied directly without re-derivation."
  - task_id: "mwpr-4-review"
    handoff: "tasks/mwpr-4-review/handoffs/human-decision-result-1.md"
    notes: "Authoritative scope — followed verbatim. Decision 1 = fix M1+M2+L1, skip L2; Decision 2 = no lesson changes; Decision 3 = approve all 5 template recommendations. M2 option choice (a vs b) was left to generator; chose (a) — collapse exec_mode into task_selection — rationale documented in handoff."
  - task_id: "mwpr-4-1"
    handoff: "Cited indirectly via the review report's M1/M2 surface enumeration; not separately re-read"
    notes: "The review report's anchor citations (SKILL.md lines 130, 200; diagram lines 22, 76, 86-87, 130-131) were sufficient — no need to re-read the predecessor task's generator-result. The two-iteration audit trail already in session-007 was the source the review report quoted from."
tool_friction:
  - pattern: "R4 routing decision required disambiguation"
    detail: "Human-decision's verdict on R4 named lesson-deletion-checklist.md as the primary destination 'or consolidated under skill-implementation.md per R3 landing'. A glob check of .context/praxis/templates/generator/ confirmed lesson-deletion-checklist.md does not exist as a generator template — it has only ever existed as a static context file in mwpr-4-2's task folder. Decision: consolidate under skill-implementation.md alongside R3 (the explicit fallback in the human-decision verdict). Documented in handoff."
    count: 1
  - pattern: "M2 restructure surgery scope required careful diff planning"
    detail: "Option (a) — collapse exec_mode into task_selection — touches multiple Mermaid surfaces: subgraph title rename, two node hoists (IS_RETRY + SCAN_PHASE), three flow lift-ins (USE_NEXT_TASK→IS_RETRY, PICK_RETRY→IS_RETRY, PICK_PENDING→IS_RETRY), one internal flow keep (IS_RETRY→No→SCAN_PHASE), two outbound edge rewrites (replace GO_SEQUENTIAL hub with direct edges to LOAD_TASK_IDX), one class-assignment identifier removal, plus the comment header rename. Planned as a single Edit (large old_string → large new_string) covering the contiguous block, rather than multiple small Edits, to keep the anchor stable across the restructure. Worked cleanly on first attempt."
    count: 1
clean_runs:
  - "Two SKILL.md surgical edits (M1.1, M1.2) landed on first attempt with verbatim anchor matches"
  - "Diagram intro paragraph edit (M1.3) landed on first attempt"
  - "M2 restructure (large Edit replacing the task_selection + exec_mode region) landed on first attempt — the planned diff matched byte-for-byte"
  - "class…action assignment identifier removal landed on first attempt"
  - "L1 single-field YAML addition landed on first attempt"
  - "All five template subsection additions (R1, R2 x 2, R3, R4, R5) landed on first attempt via single Edit calls — each subsection's insertion anchor (the heading of the next existing subsection) matched verbatim"
  - "Type-check and lint both green on first run post-fix"
  - "All 15 verification commands re-passed on first re-run; cold-read returned 0 hits for sequential/parallel in SKILL.md body"
suggestions:
  - "When a review report's recommendation cites a non-existent template path (e.g., lesson-deletion-checklist.md), the human-decision template should explicitly require a routing fallback. The current human-decision-result-1.md got this right by saying 'or consolidated under skill-implementation.md per R3 landing'. Recommend codifying this pattern in the human-decision template: for any template-target finding, name a fallback destination explicitly."
  - "M2-style structural-restructure findings (collapse a subgraph rather than surgically edit) benefit from naming the option-choice ground rules in the review report itself. The mwpr-4 review did this well (named Option (a) and Option (b), let the generator choose). Recommend the review-fix template explicitly carry: 'For structural-restructure findings with multiple resolution paths, the review report MUST name the paths; the generator chooses and documents rationale.'"
  - "The Cold-Read Pre-Flight subsection added under R1 directly addresses the gap that triggered this review-fix cycle (the iteration-2 acceptance verified specific surfaces but did not generalise). If a future praxis-route-update generator runs the pre-flight, the M1+M2 class of finding would be caught at generator time. Worth a follow-up audit: does R1's wording give the generator enough hook-points to actually run the pre-flight, or should the cut-list template scaffold include a pre-flight checklist row by default?"
