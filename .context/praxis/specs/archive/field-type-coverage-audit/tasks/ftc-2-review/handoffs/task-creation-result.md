# Task Creation Result — ftc-2-review: Phase 2 review (Prevention Diagram + Template Update)

## Task overview

ftc-2-review is Phase 2's review task in the `field-type-coverage-audit` spec. It reviews the two Phase 2 implementation tasks — `ftc-2-1` (the new field-type-addition-surface.md prevention diagram) and `ftc-2-2` (the surgical edit to `templates/generator/react-component.md` that replaces the five-touchpoint inline checklist with a pointer at the diagram). The review pipeline is the canonical four-step shape: review → human-decision → review-fix (conditional) → documentation.

Phase 2 has two phase-specific concerns the review explicitly verifies:

1. **Cross-source schema parity between the diagram and its canonical sources.** The diagram is one of N≥3 sources describing the field-type touchpoint surface (the coverage table from ftc-1-1, react-component.md's inline checklist that ftc-2-2 replaced, and the diagram itself). `cross-source-schema-parity` (weight 5) was prescribed on ftc-2-1; the ftc-2-1 evaluator's Phase X is the first defence, the phase review is the second independent defence.

2. **Template-pointer-resolution + summary-fidelity audit.** ftc-2-2's Edit added a pointer at the diagram plus a ten-step summary paragraph in react-component.md. The pointer must resolve byte-identically to the actual diagram filename; the summary's ten clauses must align with the diagram's ten H2 section headings in the same order. A dangling pointer or drifted summary silently breaks Spec Acceptance Criterion #2.

Both concerns are operationalised in **Appendix A — Diagram + Template Pointer Coherence Audit** of the review prompt (eight sub-checks A1–A8). The three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) is preserved verbatim; Appendix A is appended after Section 3 and before the final Recommendation per the template's Phase-Specific Adaptation section.

## Template catalogue patterns referenced

**Review prompt**: adapts `templates/review/phase-review.md` with one Phase 2-specific appendix (Appendix A). The base template's three-section spine, pre-spine headers (Summary / Changes Overview / Validation Results / What's Good), severity-prefix-and-number scheme (C1/H1/M1/L1), and analysis-dimensions framing are preserved verbatim. The appendix follows the canonical "phase-specific extension as appendix after Section 3" pattern from the four-appendix worked example in the base template's "Phase-Specific Adaptation" section — Appendix A is the single appendix for this phase (Phase 2 does not need the not-git-tracked four-appendix pattern; both deliverables are git-tracked).

Strip-and-substitute decisions for phase-review.md:

- **Kept**: the three-section spine non-negotiability; pre-spine headers (Summary / Changes Overview / Validation Results / What's Good); severity-prefix-and-number scheme; sub-header enforcement inside Sections 2 and 3 (`### Prescribed vs Applied Analysis`, `### Suggested Actions`, `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`); the re-review verification table when a previous review exists; the recommendation decision options (APPROVE / REQUEST_CHANGES / BLOCK).

- **Stripped**: the four-appendix not-git-tracked pattern (Phase 2's deliverables are git-tracked); the Trust-Model-Decisions Appendix (no render-time security gate is touched in Phase 2); the Dual-Write Retroactive Sweep sub-step (full-spec review feature, not phase review); the Closure-Phase Sidebar from human-decision.md (Phase 2 is not a closure phase).

- **Substituted**: the prompt's "Phase-Specific Focus Areas" section names this phase's two concerns; the "Context Loading Procedure" enumerates the Phase 2 task paths and the predecessor coverage table for the cross-source-parity audit; the "Analysis Dimensions" guidance notes that markdown-only surfaces don't surface security/type-safety/runtime findings (do not invent them); Appendix A operationalises the cross-source-parity re-walk + template-pointer + summary fidelity + KEEP-regions audit.

**Human-decision prompt**: adapts `templates/review/human-decision.md` verbatim. Three sequential decisions (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) with Phase 2-specific finding categories noted under Decision 1's option-selection guidance. Closure-Phase Sidebar omitted (Phase 2 is not a closure phase). The post-decision routing section ties to the orchestrator's conditional review-fix step dispatch.

**Review-fix prompt**: adapts `templates/review/review-fix.md` with minimal customisation. Phase 2-specific addition: names the two scoped surfaces (the diagram file, the template file) so the review-fix agent knows the legitimate edit targets. The KEEP-regions constraint is named explicitly so a re-do of ftc-2-2's edit preserves the four sections. The `cross-source-schema-parity` discipline is named as applicable when review-fix touches diagram identifiers. The "Step 1 (Present): SKIP" override directs the agent to read the human-decision handoff rather than re-asking the human (per the semantic-drift note in `create-next-tasks/SKILL.md`).

**Documentation prompt**: adapts `templates/documentation/review.md`. This is the canonical review-task documentation template — its context contract (`review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent`, `review_type`, `phase_number`) matches the review pipeline's shape. Phase 2-specific adaptations: the commit message templates name Phase 2's advancement (current_phase 2 → 3, next_task ftc-3-1); the diagram-evaluation step is gated on whether review-fix touched architectural code (Phase 2's review-fix only touches markdown surfaces, so the step is typically skipped).

## Validations rationale

The task's `validations` array is `[]` (recorded in `tasks/index.yaml`). This is correct: review tasks have no validations of their own. The Phase 2 implementation tasks' validations were `[]` (markdown deliverables); the review's `rg -F` audits in Appendix A are the validation surface, and they run via Bash, not via automated runtime commands.

## Prompt design choices

The review prompt is optimised for **a markdown-only phase review where the load-bearing concerns are cross-source schema parity and template-pointer coherence**. Key instructions:

- **Three-section spine non-negotiability preserved** — the base template's spine-protection language is copied verbatim into the prompt body so a future re-author cannot accidentally collapse the spine.

- **Appendix A's eight sub-checks (A1–A8) are specific and runnable** — each names a concrete `rg -F` or `ls` or `Read` invocation with expected output. A1 verifies diagram structural integrity (file exists, H2 count ≥ 10, frontmatter shape). A2 walks the cross-source-parity identifier list (type-layer, registry, feature-flag, plugin-active-guard, validation commands, coverage-table column names) and confirms each has ≥1 `rg -F` hit in the diagram. A3 confirms the two load-bearing rules verbatim. A4 confirms the five conditional branches are rendered as forks IN the mermaid chart, not just described in prose. A5 confirms the template pointer resolves. A6 confirms the ten-step summary aligns with the diagram's ten H2 section headings. A7 confirms the four KEEP regions in react-component.md survived. A8 confirms Spec AC #2 closure with sub-clause MET/UNMET status.

- **Severity-mapping guidance for Phase 2** — the prompt names plausible findings per severity (Critical: missing diagram file, missing load-bearing rule, dangling pointer; High: cross-source-parity drift, summary missing 3+ steps, KEEP region removed; Medium: frontmatter drift, branches prose-only; Low: stylistic phrasing). This bounds the severity space to what's plausible for markdown deliverables and discourages security/runtime-correctness findings that don't apply.

- **Working-directory literal substitution** — `/data/projects/wp-component-editor/` substituted verbatim.

- **Task design assessment expanded for both ftc-2-1 and ftc-2-2** — per-task framing of prompt effectiveness, prompt issues, template catalogue usage, validations accuracy. The cross-task patterns surface Section 3 recommendations (e.g., a potential new evaluator variant for cross-source-parity audits if the customisation recurs in future phases).

- **Process observations across both tasks** — common friction points, effective patterns, prompt improvement recommendations aggregated across both Phase 2 process reflections.

The human-decision prompt is optimised for **three sequential decisions with Phase 2-specific finding categories named explicitly** so the orchestrator-as-presenter has the right framing for each Decision's option guidance.

The review-fix prompt is optimised for **read-the-human-decision-handoff-rather-than-re-ask** (the semantic-drift note in `create-next-tasks/SKILL.md` calls this out as the post-handoff-step expected behaviour). The two scoped surfaces and the KEEP-regions constraint are named explicitly.

The documentation prompt is optimised for **review-task progress-recording with explicit current_phase advancement to 3 and next_task advancement to ftc-3-1**. The commit message templates handle the three outcome paths (clean APPROVE, REQUEST_CHANGES with remediation, BLOCK).

Context files staged in the task folder: **none**. All sources (review report, prior handoffs, predecessor deliverables, lesson detail files, spec, project plan) are read at runtime by the agents at their respective pipeline steps.

## Concerns and risks

The review's Appendix A is the second-independent defence after the ftc-2-1 evaluator's Phase X. The two audits cover the same identifier surface (cross-source schema parity), so a drift that survives both is implausible — but the third-pass `documentation/review.md` records the verdict for posterity, and Phase 10's audit closure re-walks the diagram from scratch. The structural defence is four-deep (generator self-check + evaluator Phase X + review Appendix A + Phase 10 re-walk); a drift would have to survive all four to land in the spec's final state.

The KEEP-regions constraint on react-component.md is enforced at three layers: the ftc-2-2 generator prompt's Pre-Publish Verification, the ftc-2-2 evaluator's Phase S5, and the review's Appendix A7. An accidental removal would have to survive all three. The cost of catching this at the review level is small (one `rg -F` per region); the cost of missing it is high (the template loses load-bearing guidance the rest of the spec depends on).

Phase 2 is not a closure phase. The Closure-Phase Sidebar from the base human-decision template is appropriately omitted. The full-spec review (`ftc-review-full`) at phase 999 will perform the closure-phase audit when all phases are done.

ftc-2-review's `lessons` array is empty — no lessons are prescribed on the review task itself. The review verifies that ftc-2-1's prescribed lesson `cross-source-schema-parity` was applied correctly via the three-layer defence; the review does not introduce new lesson disciplines on this phase. Decision 2 of the human-decision step may surface a new lesson candidate (the prompt names "mermaid-chart-conditional-fork-rendering" as a plausible candidate if conditional branches consistently degraded to prose-only across multiple tasks), but this would be a forward-looking recommendation, not a prescribed lesson for this review.

The complexity estimate is 1hr per the project-plan. The review's heaviest workload is Appendix A's eight sub-checks; each is a single `rg -F` or `ls` or short Read. The narrative writing (Sections 1/2/3 + the appendix verdicts) is the bulk of the wall-clock; the audit itself is fast. The 1hr estimate is realistic.
