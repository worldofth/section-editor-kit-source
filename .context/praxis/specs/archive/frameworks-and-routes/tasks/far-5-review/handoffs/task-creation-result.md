# Task Creation Result — far-5-review

## Task overview

far-5-review ("Phase 5 review — init validation") is the closing task of Phase 5 and the fifth review task of the `frameworks-and-routes` spec (following far-1-review, far-2-review, far-3-review, far-4-review). It runs the standard four-step review pipeline (review → human-decision → review-fix conditional on REQUEST_CHANGES → documentation) over Phase 5's deliverables: the scaffolded `context/praxis/` tree (the primary artefact), possibly edits to `frameworks/praxis/routes/init/SKILL.md` (only if far-5-1's generator ran), and the standard handoff/progress documentation.

The task exists to gate Phase 6 entry. Phase 6 populates `context/praxis/` with the real project content — 30 lessons, eight project diagrams, the live spec indexes, scaffold templates, project-bleed templates, browser-testing templates, and `config/commands.json`. It builds directly on top of the scaffold Phase 5 produced. If init has bugs that survive Phase 5's evaluator-first assessment AND survive this review, they surface during Phase 6 as "Phase 6 populated on top of a wrong shape" rather than as direct init findings — harder to diagnose, more expensive to fix. This review is the last cheap gate before that cost cliff.

far-5-review's novelty compared to prior reviews in this spec is that the deliverable under review is a filesystem artefact, not a prose document. The F-areas in the review prompt are tuned accordingly: F1 re-audits the tree against the seed-set manifest independently of the evaluator's own Phase C audit (defence in depth); F2 and F3 trace evidence for idempotence and wipe-regen claims back to the handoff rather than re-executing init; F4 re-runs the project-agnostic grep (three-layered portability discipline lesson); F5 applies two-pass acceptance audit at review level, one layer up from the evaluator's self-application; F6 confirms scope containment; F7 cross-references the scaffold shape against Phase 6's planned population to catch mismatches that would block the next phase.

## Template catalogue patterns referenced

Base pipeline: `templates/base/review-pipeline.yaml` — the canonical four-step review pipeline matching far-4-review's shape.

The four step prompts adapt their respective templates:

- **review/prompt.md** adapts `templates/review/phase-review.md`. The base template carries the full review methodology — context loading procedure, analysis dimensions, task design assessment, process observations, template evolution analysis, severity categories, re-review verification, lesson alignment verification, validation, recommendation decision, and the three-section output format. The adaptation injects the Phase 5-specific F1–F7 focus areas, the pipeline-shape note explaining the evaluator-first handoff pattern (generator handoff may be absent on a clean pass — this is expected, not a gap), the predecessor-deviation note about the 12-vs-13 manifest discrepancy, and the explicit Assumption Validation Log instruction around row A5. The adaptation preserves the base methodology entirely and appends Phase 5 specifics.

- **review/human-decision.md** adapts `templates/review/human-decision.md`. Wording is near-verbatim with specialisations in each option's rationale: APPROVE notes Phase 6 entry is gated on this pass; REQUEST_CHANGES notes init bugs caught here are cheaper than at Phase 6; BLOCK names project-specific bleed in the scaffold as a candidate architectural concern. Decision 2 and Decision 3 include Phase 5-specific watchpoints: Decision 2 flags potential lessons around two-pass audit one-level-up and evaluator-first pipeline signals; Decision 3 flags a potential `generator/filesystem-scaffold-assessment.md` catalogue entry capturing the six-phase audit shape. The three-gate structure is preserved verbatim.

- **review/review-fix.md** adapts `templates/review/review-fix.md` with the same semantic-drift compensation far-4-review used (human-decision step has already scoped, review-fix reads the handoff and does NOT re-ask) plus Phase 5-specific guardrails. The load-bearing guardrail: any fix to `context/praxis/` output goes through SKILL.md + re-run init, never via hand-edit of the produced tree. This preserves the "init is the source of truth" invariant through remediation. Re-audit checks after any fix: 13 file count, project-agnostic grep, parse validity. Scope-containment list named explicitly so inadvertent touches surface as deviations.

- **documentation/prompt.md** adapts `templates/documentation/review.md` near-verbatim with this spec's paths and Phase 5 specifics: `task_id: far-5-review`, next_task advances to `far-6-1` on pass, current_phase advances to 5. Three commit-message shapes (APPROVE clean, REQUEST_CHANGES with review-fix waves, BLOCK) explicitly written out because each has distinct conventions.

No static context files are placed in the review/ or documentation/ folders. The review prompt directs runtime-reads of the spec, plan, Phase 4/5 task-creation-results, far-5-1's evaluator/generator handoffs, the actual `context/praxis/` tree, and the lessons index. Static context would duplicate what's discoverable at runtime and risk drift.

The pipeline shape includes the documentation step per the recent praxis update making it the single writer of task status for review tasks. Older review tasks pre-dating this update handled bookkeeping manually; this task follows the new shape, matching far-4-review.

## Validations rationale

The `validations` array is empty (`[]`). Review tasks generally do not need named validation commands because:

- The review step runs validation commands (type-check, lint, test, build) as part of its Validation Results section — these are read-only mechanical checks, not orchestrator gates.
- The review-fix step (if it runs) validates its own changes inline per the standard methodology, and the Phase 5-specific guardrails require re-running the seed-set audit checks after any SKILL.md edit.
- The documentation step does not need validation.

If review-fix happens to produce TypeScript or PHP changes (highly unlikely — Phase 5 is markdown-only), the standard validation commands from `.claude/config/commands.json` would run as part of review-fix's inline validation.

## Prompt design choices

The review prompt is the load-bearing artefact of this task. It optimises for reviewer effectiveness across the F1–F7 focus areas while layering defence-in-depth against the evaluator's own Phase C–F audits.

**F1's independent re-audit** is the most important design choice. The evaluator already ran Phase C (structural audit) and produced a detailed finding list. A naive review would trust the evaluator's handoff and skip F1 as "already done". The F1 framing makes clear this is not duplicate work — the reviewer re-runs the audit at a different level of authority (review-level independent check), which catches cases where the evaluator's handoff asserts something the filesystem doesn't support. This is the two-pass discipline applied one layer up.

**F2 and F3's evidence traces** differ from F1's re-audit approach because idempotence and wipe-and-regen tests are not easily re-runnable at review time — doing so would re-execute init, re-wipe, re-compare, and in doing so would perturb the phase 5 artefact. Instead, the reviewer traces the evaluator's handoff for concrete evidence (snapshot diffs, refusal-message quality notes, byte-identity confirmation) and flags evidentiary gaps as findings. A handoff that says "idempotence: pass" without showing the diff is itself a Medium finding.

**F4's re-run of the project-agnostic grep** IS a live check — it's cheap and side-effect-free. Three-layered portability discipline: prompt directive, static-context, evaluator grep — the reviewer runs a fourth layer at review time. Cost is low; value is high for a portability-critical route.

**F5 is acceptance-criteria two-pass applied on the evaluator**. The evaluator applied two-pass on itself (Pass 1: handoff Acceptance Reasoning maps prongs to checks; Pass 2: filesystem re-read confirms claims). The reviewer applies two-pass on the evaluator's own output (Pass 1: did the evaluator's Acceptance Reasoning section structurally cover each prong; Pass 2: do the evaluator's cited claims hold against independent re-verification). Catches the failure mode where the evaluator wrote plausible-sounding Acceptance Reasoning but the claims do not survive independent re-read.

**F6's scope containment** lists expected touch paths explicitly so drift is auditable. Phase 5's commit should be narrow — `context/praxis/` + maybe SKILL.md + documentation artefacts. Everything else is suspect.

**F7's Phase 6 readiness** cross-references the scaffold shape against what Phase 6 will populate. This is a forward-looking check: "is the tree Phase 5 produced the right shape for Phase 6 to populate into?" Structural mismatches (e.g., missing `templates/browser-testing/` directory) are High findings even if they don't violate Phase 5's contract, because they would block Phase 6.

The human-decision prompt's Phase 5-specific rationale wording on each option gives the human concrete framing without requiring them to re-read the entire methodology. The watchpoints for Decision 2 and Decision 3 guide the human's attention to Phase 5's novel territory (first evaluator-first use, first filesystem-scaffold review) — lessons or template patterns surfacing here should be evaluated carefully because they may become precedent for Phase 8's planned evaluator-first use.

The review-fix prompt's load-bearing guardrail is the "output fixes go via SKILL.md + re-run, not via hand-edit" rule. Without this, a well-meaning review-fix agent might patch `context/praxis/lessons/index.yaml` directly to address a finding — which would mask the init bug and leave Phase 6 building on top of an accidentally-correct tree whose init-derivation is broken. The rule preserves the Phase 5 invariant through remediation. The re-audit checks after any fix are belt-and-braces confirmation that the re-run produced a correct tree.

The documentation prompt covers the three commit-message shapes explicitly because each has distinct conventions, and because the Phase 5 documentation commit has a non-trivial size (possibly multiple modified directories plus the session file) that benefits from precise message templates.

## Concerns and risks

The primary risk is the reviewer conflating "the evaluator audited this so I don't need to" with the F1/F5 two-pass discipline. The prompt's F1 framing names this explicitly ("defence in depth"), but a time-pressed reviewer might skim F1 as redundant. Phase 5 is the first time this spec has tested the "reviewer re-audits what the evaluator already audited" pattern; if it feels redundant in practice, future specs' reviews may skip it. The mitigation is the explicit framing in the prompt; if it proves insufficient, the review-template catalogue may need a dedicated "review-after-evaluator-first" variant.

A secondary risk is the reviewer missing a subtle project-specific bleed in `commands.json`. The placeholder pattern (`<command to …, e.g. 'npm run type-check'>`) allows `npm run` to appear inside example strings. A subtle bleed (e.g., a reference to "WordPress" outside the placeholder pattern, or a real `wp-component-editor` domain accidentally left in) could be missed if the grep hits are dismissed en masse. The prompt's F4 framing distinguishes "inside placeholder string" from "bare value" but does not mechanise it — the reviewer must read each hit in context.

A tertiary risk is that F7 (Phase 6 readiness) over-flags legitimate scaffold choices as "wrong shape". The scaffold is intentionally a subset of what Phase 6 will populate — empty `lessons/index.yaml` is correct even though Phase 6 will replace it with a 31-lesson index. The prompt's F7 framing names the expected population pattern for each directory so the reviewer can distinguish "scaffold shape ready for Phase 6" from "scaffold shape would block Phase 6". If a reviewer misinterprets this, they may raise spurious High findings.

A less likely but consequential risk: the review-fix agent re-asks the human for scope despite the prompt's redirection. The prompt's "Do Not Re-Ask" section is direct; this is the same pattern far-4-review used and it worked there. If the orchestrator does not pass the human-decision handoff to review-fix at dispatch time (known semantic drift in the base pipeline), the fallback path kicks in. Low-likelihood, known-mitigation.

An Assumption Validation Log update around A5 is expected as a low-severity finding on a clean Phase 5 pass — not a bug, but the spec's contract requires the log to reflect validation outcomes. If the reviewer misses this, the spec's audit trail decays. The prompt surfaces the expected update pattern explicitly to make this hard to miss.

The 1-hour complexity estimate matches the prior phase reviews. The audit surface is bounded (one filesystem tree, seven focus areas) and the methodology is well-trodden by this point.
