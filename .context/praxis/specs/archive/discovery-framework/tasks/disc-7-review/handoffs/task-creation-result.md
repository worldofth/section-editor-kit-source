# Task Creation Result: disc-7-review

## Task overview

disc-7-review reviews Phase 7's two implementation tasks (disc-7-1 — synthesise-foundation SKILL.md authoring; disc-7-2 — routes.md Status update) and produces the phase-review report, runs the human-decision step in the main thread, applies any approved remediation in the review-fix step, and records the outcome in the documentation step.

The task is 1hr complexity, sonnet default model, requires_human_review true (the review pipeline always runs the human-decision step). It is the third phase-boundary review in the discovery-framework spec; the phase 5 and 6 reviews are precedents for the structure and depth.

## Template catalogue patterns referenced

Review template: **adapting** `review/phase-review.md`. The adaptation prioritises Phase 7's particular shape — nine review priorities anchored on the phase's risks (regeneration-preservation discipline, cross-source schema parity against init File 4, provenance-link walkability, downstream-consumability, routes.md Status accuracy, three-vs-four-phase structure, insufficient-syntheses refusal, lesson alignment, eight-H2 contract carry-forward). The standard `phase-review.md` analysis dimensions (Security, Type Safety, Logic Correctness, Pattern Consistency, Performance, Test Coverage, Assumption Validation Log) run alongside the priorities; the prompt names assumption A6 (foundation regeneration as proposal-with-acceptance preserves phrasing) as the spec's first-reality-test for Phase 7.

Human-decision template: **adapting** `review/human-decision.md`. Three decision points (code findings, lessons, template catalogue). Phase 7-specific lesson signal names cross-source-schema-parity weight 4 → 5 promotion candidacy and three-layered-portability-discipline weight 3 → 4 promotion candidacy as explicit recommendations the human may approve, modify, or skip.

Review-fix template: **adapting** `review/review-fix.md`. The Phase 7 remediation patterns target the seven likely-finding categories from the review (regeneration-preservation weakening, schema parity drift against init File 4, insufficient-syntheses refusal absence, eight-H2 drift, three-vs-four-phase contamination, provenance walkability absence, downstream-consumability absence, routes.md drift, portability hits) plus the lesson and template catalogue update mechanisms.

Documentation template: **adapting** `documentation/review.md`. The phase-boundary documentation step advances `current_phase` to 8 and `next_task` to disc-8-1 on APPROVE. Three commit message variants documented (APPROVE clean, REQUEST_CHANGES with remediation, BLOCK).

Template approach: **adapting** all four review-pipeline templates with phase-specific priority enumerations, finding severity guidance, and remediation patterns. No combination needed — the review pipeline shape is well-established and Phase 7 follows the Phase 6 precedent closely.

## Validations rationale

`validations: []` — review tasks do not run mechanical validations. The review task's deliverable is a markdown report (the review report at `.context/praxis/specs/discovery-framework/reviews/phase-7-review.md`) plus optional remediation edits applied by review-fix. The review's own Priority checks (greps, structural counts, parity checks) are the verification mechanism.

## Prompt design choices

- **Nine review priorities anchored on phase-specific risks.** The standard `phase-review.md` analysis dimensions run alongside, but the priorities concentrate the reviewer's attention on Phase 7's load-bearing risks (regeneration-preservation discipline, cross-source schema parity against init File 4, provenance walkability, downstream-consumability). Each priority carries explicit greps and structural checks the reviewer runs; the severity guidance maps findings to severity prefixes for the report's Code Findings section.

- **Cross-source schema parity discipline elevated as Priority 2.** The lesson is at weight 4 after Phase 6. Phase 7 is the third independent application axis (init File 4 — distinct from File 2/3 retrospective and File 6/7/8 review-questions axes). The review explicitly flags weight 5 promotion candidacy in the Lesson Recommendations section if the parity holds clean.

- **Regeneration-preservation discipline as Priority 1.** This is a first-of-kind discipline in the discovery framework — assumption A6 from the spec's Epistemic Humility section names it as a medium-confidence assumption to validate. The review treats discipline weakening as HIGH severity (spec-authority requirement); anti-pattern prose ("automatically merge", "auto-reconcile", "smooth conflicts") is HIGH because the discipline contradicts itself if Element 2 says "pause" while later prose says "reconcile".

- **Insufficient-syntheses refusal Branch B as Priority 7.** Branch B is a structural pattern not present in the Phase 6 siblings (which have only the standard pre-init refusal). A SKILL.md that omits Branch B would either silently produce a thin foundation when fewer than four syntheses exist, or fail confusingly at runtime. The review treats absence as HIGH severity (runtime behaviour failure mode).

- **Eight-H2 contract carry-forward as Priority 9.** disc-6-1 iteration 1 carried a ninth standalone H2 (History-Field Mandate); iteration 2 folded it back. The review checks for the same drift in disc-7-1 and treats a ninth H2 as MEDIUM severity (mechanical drift, same severity as the Phase 6 precedent).

- **Three-vs-four-phase contamination as Priority 6.** synthesise-foundation has three phases by design (Load → Draft Proposal → Human Acceptance and Write). A spurious fourth phase (e.g., "Phase 4 — Validation", "Phase 0 — Pre-flight") is session-skill contamination; the review treats it as MEDIUM (not HIGH because the discipline is not load-bearing in the same way the regeneration-preservation rules are).

- **Routes.md Status accuracy as Priority 5.** disc-7-2 rewrites the Status paragraph; the review verifies the rewrite is accurate (only the discovery orchestrator remains target-only) and trigger-phrase parity holds across the seven authored routes. Drift is treated as LOW unless contradictory (in which case MEDIUM — the routing protocol could be misled).

- **Lesson promotion recommendations explicitly enumerated.** The human-decision template's Phase 7-specific lesson signal section names two promotion candidates (cross-source-schema-parity 4 → 5, three-layered-portability-discipline 3 → 4) so the human can evaluate the recommendations against the review evidence rather than receiving a generic "promote where evidence supports".

- **Template catalogue entry as Priority observation, not prescription.** synthesise-foundation is the third departure from `generator/session-skill.md` (after retrospective and review-questions in Phase 6). The review observes that a `generator/synthesis-skill.md` template entry might save re-derivation if future framework phases add convergent-artefact routes, but flags the recommendation as an observation rather than a prescription unless the review surfaces a clear forward use case. Single-instance template entries are usually premature.

- **Opus reviewer model.** Phase reviews are opus-tier work — the breadth of analysis (nine priorities + standard dimensions + lesson alignment + template catalogue + process observations + assumption validation log) plus the severity-weighting judgment plus the cross-task pattern detection (process reflection aggregation) warrants opus's depth. Sonnet would likely produce a competent review but miss subtler cross-task patterns. Opus is right-sized.

- **Opus review-fix model.** Review-fix remediation requires nuanced judgment about which remediation patterns apply to which findings, plus the lesson-index and template-catalogue edits. Opus's discriminator capacity matches the work; sonnet would likely require more iteration to resolve ambiguous findings.

- **Haiku documentation model.** The review documentation step is mechanical once the prior handoffs (review report, human-decision handoff, optional review-fix handoff) are written. Haiku is right-sized for parsing the handoffs and writing the session, index updates, and commit message.

## Concerns and risks

The review's reliance on Element 2's three-rule presence is the dominant verification risk. A reviewer that reads the SKILL.md skim-fashion might miss subtle paraphrase ("preserves human edits" instead of "preserves any section the user has edited unless the source category synthesis has demonstrably moved"). The Priority 1 grep is calibrated for known weakening patterns; a generator that introduces a novel weakening form not covered by the grep would slip past. Mitigation: the human-decision step's Phase 7-specific lesson signal section names the Element 2 three-rule check as a non-negotiable pre-APPROVE criterion; the human is the final layer.

Cross-source schema parity against init File 4 is mechanically verifiable. The Priority 2 greps catch section name drift, missing H3, and IS-vs-SOUNDS collapse. The risk is a generator that uses a description shape (prose paragraph naming the schema rather than enumerating section names) that passes the greps but loses fidelity to File 4. The reviewer's qualitative re-read of Element 1 is the backstop.

Insufficient-syntheses refusal Branch B is a HIGH-severity finding because the runtime behaviour failure mode is non-trivial. The review's grep (Priority 7) is the layer-3 confirmatory check; the human-decision step's lesson signal section names Branch B as a non-negotiable presence requirement.

Lesson promotion candidacy is a judgment call. The review flags weight 5 for cross-source-schema-parity and weight 4 for three-layered-portability-discipline as candidate recommendations; the human-decision step's Phase 7-specific lesson signal section explains the evidence base (third independent canonical-source axis for cross-source-schema-parity; third independent application across discovery-framework for three-layered-portability-discipline). The human evaluates whether the evidence is strong enough; the review-fix template applies the change only if the human approves.

Template catalogue addition (`generator/synthesis-skill.md`) is single-instance — the review explicitly flags this as observation rather than prescription. If the human approves the addition despite the single-instance warning, review-fix authors the template; otherwise the recommendation is deferred until a second instance emerges.

Generator model choice: review uses opus, review-fix uses opus, documentation uses haiku. The review pipeline's two opus steps (review + review-fix) are the highest-cost subagent invocations in the framework; the budget is justified by the load-bearing nature of the phase-boundary review and the difficulty of nuanced remediation work.

No blocking concerns. The review priorities are calibrated for Phase 7's risks; the human-decision step gates progress past any HIGH or unresolved finding; the review-fix template covers the seven likely-finding categories with explicit remediation patterns; the documentation step has clear phase-boundary advancement logic.
