# Task Creation Result — mf-1-review

## Task overview

mf-1-review closes Phase 1 (Foundations & init) with the review-pipeline shape: an opus review step producing the three-section report, the main-thread human-decision gate with its three sequential decisions, a conditional opus review-fix, and the always-run haiku documentation step that owns the status write and advances `current_phase` to 2 on a pass. The phase it reviews authored the framework's entire addressable surface — dispatch, catalogue, category substrate, and both bootstrap routes including the canonical-schema init SKILL — so this gate is the last cheap moment to catch schema drift or a bad registry seed id before Phases 2–7 build parity anchors on top of them.

## Template catalogue patterns referenced

All four prompts adapt their review-pipeline templates. `review/prompt.md` follows the adaptation contract precisely: the base `phase-review.md` is runtime-read and its spine, pre-spine headers, and severity scheme are explicitly not restated; the authored prompt adds phase context, five focus areas (requirements coverage at the authored-prose level, cross-deliverable identifier coherence, spec-fidelity of not-yet-authored route descriptions, an independent portability re-grep, and AVL disposition checks), a Validation Results adaptation (N/A for the product suite on a markdown-only phase), and two appendices in the canonical after-Section-3 position. Appendix A re-runs mf-1-3's parity surface independently — the reviewer does not trust the task evaluator's pass, mirroring the three-layer defence the cross-source-schema-parity lesson prescribes at review level. Appendix B is phase-specific: the 17 seed ids reviewed against the spec's category descriptions, because the backport contract makes pre-Phase-2 the cheapest correction point.

`review/human-decision.md` is near-verbatim from the template with the three gates intact, a presenter note surfacing appendix findings inside Decision 1, and the closure-phase sidebar omitted with rationale. `review/review-fix.md` is the minimal adaptation the skill prescribes, carrying the semantic-drift compensation as its lead section: scoping is already decided in the human-decision handoff, honour it verbatim, never re-ask. It adds phase-specific remediation notes (spec-canonical side wins on parity fixes; grep-evidence validation in place of npm/PHP gates; the lesson two-step and catalogue authoring conventions for Decision 2/3 items). `documentation/prompt.md` adapts the `review.md` variant with the phase-boundary mechanics (current_phase → 2, next_task → mf-2-1) and the review-session content requirements including the appendix outcomes, which Phase 2's task-creation reads.

## Validations rationale

`validations: []` — review tasks carry no mechanical validations; the review's own verification surface is the grep-and-reconcile work its prompt prescribes. Confirmed consistent with the plan.

## Prompt design choices

The design centre is layering-without-competing: every Phase-1 addition is either a focus area feeding Section 1, or an appendix after Section 3 — nothing touches the Output Format's spine, per the structural-integrity rules and the pa-4-review failure precedent. The second design centre is independence: both appendices instruct the reviewer to re-run verification rather than trust the per-task evaluators, because the phase's risk (schema drift, id churn) is exactly the kind that survives a same-context evaluator pass and compounds downstream.

No static context files: the base template's own context-loading procedure enumerates everything the reviewer needs (task index, sessions, task-creation handoffs, manifests, reflections, git history), and all four task-creation-result handoffs exist in the phase's task folders.

## Concerns and risks

The review runs against whatever Phase 1 actually lands, including any mf-1-3 deviations (file-count changes, id backports); the prompt's parity greps name expected values from the spec, which is correct (spec is canonical), but a legitimately-recorded deviation could make a grep read as a finding — the reviewer must cross-check the deviation records in the task index before flagging, which the base template's context-loading covers but the appendix instructions do not restate. If this friction materialises, the human-decision gate is positioned to absorb it.

The review-fix scoping compensation depends on the orchestrator actually passing the human-decision handoff at dispatch time (the task index declares only `from:review` per the historical-precedent convention); the prompt's stop-and-surface rule on ambiguity is the fallback if only the review handoff arrives. Following the phase-authoring review (finding 5), the index.yaml now carries an inline comment above the review-fix step making this runtime dependency visible at the declaration site, so an orchestrator reading the index does not need the manifest to discover it.
