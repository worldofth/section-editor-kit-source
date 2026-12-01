# Task Creation Result: disc-4-review

## Task overview

disc-4-review is the phase-boundary gate for Phase 4 (Category session skill prototype). It reviews the two Phase 4 tasks (disc-4-1 authored `.frameworks/discovery/routes/discovery-identity/SKILL.md`; disc-4-2 audited it end-to-end) and decides whether Phase 5 may proceed to replicate the session-skill pattern to three more category skills (positioning, audience, messaging). The review's Phase 5 replication readiness verdict is the load-bearing output this task produces — a flaw approved here would become three flaws in Phase 5.

The task uses the review-pipeline shape (review + human-decision + optional review-fix + documentation) following the disc-3-review precedent. Models: review = opus, human-decision = none (runs in the main conversation thread), review-fix = opus, documentation = haiku.

## Template catalogue patterns referenced

Review template: `review/phase-review.md` — single-phase end-of-phase code review, adapted to Phase 4's specific focus areas (F1 conversational-skill fidelity; F2 portability; F3 four-element contract completeness; F4 audit no-fix discipline against disc-4-2; F5 two-pass acceptance audit quality against disc-4-1; F6 Phase 5 replication readiness).

Human-decision template: `review/human-decision.md` — three-gate shape (code findings, lessons, template-catalogue) per disc-3-review's precedent. Gate 1 explicitly names the "cannot proceed to Phase 5 replication" condition for load-bearing HIGH findings, tying the decision to F6's pattern-validity verdict.

Review-fix template: `review/review-fix.md` — adapted disc-3-review's shape with Phase 4-specific inline-fix examples: missing Boundaries statement → add paragraph (pattern from `.frameworks/praxis/routes/create-spec/SKILL.md`'s Boundaries); phase-gate collapse → re-insert gate language at the missing transition; contract-element gap → add the missing structural section with schema documented; schema inconsistency with init output → align SKILL.md to init's actual output (do NOT patch init); v1-coverage-rule missing future-direction marker → add single sentence to Element 3; facilitator-notes contradiction → reconcile against framework-detail file; portability leak → strip identifier; no-fix-discipline violation → `rm -rf .context/discovery/` and `git restore`; audit fabrication → task-creation path to re-author sections of findings.md.

Documentation template: `documentation/review.md` — review variant. Same shape as disc-3-review's documentation: writes session, updates task index, advances `current_phase` to 5 and `next_task` to `disc-5-1` on APPROVE/successful-remediation.

Template approach: **adapting** — disc-3-review's shape is the template; Phase 4-specific focus-area substitution and one new focus area (F6 Phase 5 replication readiness) are the customisations. No catalogue departure.

## Validations rationale

`validations: []` — review-pipeline tasks do not run mechanical validations. The review's analysis and the review-fix's re-validation (portability grep, phase-gate count, main-thread check, inline YAML parseability, working-tree cleanliness) provide the assurance mechanical tests normally supply.

## Prompt design choices

The review prompt is optimised for producing a Phase 5 replication-readiness decision. Key design decisions:

- **F6 Phase 5 replication readiness is a first-class focus area.** The spec and plan both frame Phase 4 as a pattern prototype for Phase 5. The review prompt makes this load-bearing question explicit rather than leaving it implicit: at the close of each focus area, the review asks whether the finding propagates to Phase 5 replication. The overall Recommendation makes the F6 verdict explicit.

- **F1 conversational-skill fidelity with structural grep checks.** The prescribed lesson `conversational-vs-autonomous` is embedded in the prompt as three distinct grep checks: gate-language count (expect ≥4), main-thread/no-sub-agent statement count (expect ≥1), autonomous-pipeline phrasing count in phase descriptions (expect 0). Each check is measurable and produces a specific finding if it fails. This mirrors disc-3-review's Phase 3-specific grep pattern.

- **F4 audit no-fix discipline with scope-containment check.** disc-4-2 audits discovery-identity, but init and the Phase 2 templates are disc-3-review's territory. F4 checks both the `.context/discovery/` cleanup (same as disc-3-review's F4) and that init findings were routed to out-of-scope in findings.md rather than catalogued as new findings (new scope-containment discipline for Phase 4).

- **F5 two-pass acceptance audit with specific spot-checks named.** Rather than a generic "spot-check the handoff against the file", the prompt names three specific claims to verify: the gate count claim, the contract-element-as-structural-section claim, the main-thread Boundaries claim. This tightens the review-level re-verification so it catches handoff drift the disc-4-1 evaluator might have missed.

- **Human-decision template preserves the three-gate shape.** disc-3-review's three-gate structure is reused (code findings, lessons, template-catalogue) because it is well-validated and the human's cognitive model maps onto it cleanly. Phase 4's adaptation is gate-specific wording: Gate 1's option text explicitly names the F6 condition; Gate 3's example recommendations reference a likely Phase 4 candidate (new `generator/session-skill.md` template capturing the create-spec+pause combined shape so Phase 5 can use it directly).

- **Review-fix template carries Phase 4-specific inline-fix recipes.** Rather than generic "fix the finding" language, the prompt names concrete fix patterns for each likely finding class (missing Boundaries, phase-gate collapse, contract-element gap, schema inconsistency, v1-coverage-rule gap, facilitator-notes contradiction, portability leak, no-fix-discipline violation, audit fabrication). The recipes are drawn from the focus areas so review-fix's execution aligns with review's analysis.

- **Semantic drift compensation preserved.** Same note as disc-3-review: the review-fix template catalogue describes a "Step 1: Present findings / Step 2: Get Human Scoping" flow that assumes review-fix handles scoping itself. In this task's pipeline, the human-decision step owns scoping. The prompt states this explicitly so review-fix doesn't re-ask the human at runtime.

- **Documentation prompt advances current_phase to 5 on pass.** Phase-boundary advancement lands in the documentation step; the commit message mentions the advancement explicitly so the progression is visible in git history.

## Concerns and risks

F6 Phase 5 replication readiness is the novel focus area. disc-3-review had no analogue — Phase 3 produced init (a single-use scaffold), not a pattern to replicate. Phase 4 is deliberately a prototype-before-replication phase. Risk: the review produces a clean APPROVE verdict without explicitly addressing F6 because the findings themselves land low-severity, missing the pattern-validity signal. The prompt mitigates by (a) making F6 a first-class focus area not a sub-check, (b) requiring the overall Recommendation to surface the F6 verdict explicitly, and (c) having the human-decision template's Gate 1 name the F6 condition explicitly. Despite mitigation, F6 is the focus area most sensitive to reviewer judgement rather than mechanical check; the human-decision gate is the backstop.

The human-decision step runs in the main conversation thread (model: none, no agent). This matches praxis convention and disc-3-review's precedent. The orchestrator is responsible for pausing correctly; if it mis-routes and skips the gate, Phase 4 advances with an uncalibrated verdict. Risk is low given the praxis pipeline's handling of human-decision steps.

The review-fix inline-fix recipes assume the reviewer names findings with enough specificity that the recipe applies. A finding like "the SKILL.md feels off" would produce a vague recipe match. Mitigation: the review prompt's severity rubric is specific (C/H/M/L definitions tied to concrete symptoms), and the F1–F6 focus areas each demand specific evidence. Vague findings from the review would themselves be process findings the review's own evaluator (if one existed) would catch; in the current pipeline, they surface in the human-decision gate where the human can push back.

The audit-fabrication critical-finding path (Decision 1 BLOCK or REQUEST_CHANGES with large scope) leads to task-creation rather than inline fix in the review-fix prompt. If the disc-4-2 findings.md fabricated live-facilitation coverage, reviewing the deliverable is substantial; a fresh audit task may be warranted. The review-fix prompt flags this path but defers the decision to the review-fix executor's complexity assessment (Step 2). Risk: a borderline case where the fabrication is subtle (one paragraph out of ten) might be mis-classified as inline-fixable. The evaluator is the backstop; if the re-authored findings.md still contains fabrication, the evaluator's Phase Q autonomous-vs-live check fires.

No blocking concerns. The disc-3-review shape is well-validated; Phase 4 adaptations are disciplined focus-area substitutions plus the F6 additions. The review-fix recipes are specific enough for typical Phase 4 findings, and the human-decision gate anchors judgement at the pattern-validity decision point.
