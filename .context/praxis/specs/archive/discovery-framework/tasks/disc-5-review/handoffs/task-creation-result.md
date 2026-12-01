# Task Creation Result: disc-5-review

## Task overview

disc-5-review is the Phase 5 review task — the gate between the three sibling-replication implementation tasks (disc-5-1, disc-5-2, disc-5-3) plus disc-5-4 (routes.md update) and Phase 6 (category-retrospective and review-questions). The phase's primary risk is replication-debt, and the review prompt is tuned specifically to that risk: cross-source schema parity across the four sibling SKILL.md files, stale-identity-reference grep across the three new files, per-framework facilitator-note quality, IS-vs-SOUNDS-split discipline in discovery-messaging, trigger-phrase discrimination per category, and routes.md alignment.

The task is 1hr complexity, sonnet default model (opus for the review and review-fix steps because the qualitative reasoning load is heavy), requires_human_review true.

## Template catalogue patterns referenced

Pipeline base: `templates/base/review-pipeline.yaml` (review → human-decision → review-fix → documentation).

Review template: **adapting** `review/phase-review.md`. The adaptation injects Phase 5-specific priorities (the seven priorities documented in the review prompt) and seven-priority severity guidance (cross-source schema parity is HIGH per Phase 4 precedent; stale-identity-reference leaks in load-bearing sections are HIGH; generic facilitator notes are MEDIUM; trigger-phrase discrimination issues are LOW unless they cause routing collision). The standard analysis dimensions (security, type safety, etc.) still apply but are weighted lower because the deliverables are markdown-only.

Human-decision template: **adapting** `review/human-decision.md` with Phase 5-specific decision-context guidance. The adaptation includes explicit cross-source schema parity guidance (HIGH per Phase 4 precedent), IS-vs-SOUNDS-split severity (MEDIUM-HIGH because it is the operational expression of the Phase 2 framework-count decision), and lesson-recommendation hints (cross-source-schema-parity is a weight 2 → 3 promotion candidate that Phase 5 may have earned).

Review-fix template: **adapting** `review/review-fix.md` with Phase 5-specific remediation patterns (canonical-source-realignment for schema drift, stale-identity-reference substitution, definition-file-grounded rewriting for facilitator-note genericism, IS-vs-SOUNDS-split rewriting if missing). Notes that discovery-identity is the canonical source and should not be changed unless the human explicitly directs.

Documentation template: **adapting** `documentation/review.md`. The adaptation captures Phase 5's lessons (acceptance-criteria, two-pass-acceptance-audit, three-layered-portability-discipline, cross-source-schema-parity, cross-category-schema-parity-via-predecessor-read), the phase-boundary advancement logic (current_phase → 6 if APPROVE; next_task → disc-6-1), and the commit message variants for APPROVE / REQUEST_CHANGES with remediation / BLOCK.

## Validations rationale

`validations: []` — review tasks do not run mechanical validation. The review-fix step's post-fix grep set (cross-source schema parity, divergent-key, portability) is the validation analogue.

## Prompt design choices

- **Replication-debt risk weighted explicitly.** The review prompt names replication-debt as the phase's primary risk and structures the seven priorities around that risk. Standard `phase-review.md` would weight all dimensions equally; for Phase 5 specifically that would under-weight the load-bearing risks and over-weight non-applicable dimensions like type safety.

- **Cross-source schema parity grep set spelled out.** The review prompt names the exact rg commands to run across all four sibling files. This is the single most load-bearing check in the review (Phase 4 precedent) and a vague "verify schema parity" instruction would let it slip.

- **Stale-identity-reference grep includes cross-sibling cases.** discovery-audience's grep includes positioning-sibling identifiers; discovery-messaging's includes both positioning-sibling and audience-sibling identifiers, with the IS-vs-SOUNDS-split exception. This catches second-order leaks (a sibling leaking from a prior sibling, not just from the canonical).

- **IS-vs-SOUNDS-split discipline is a named priority.** Without a named priority, the review might catch the IS-vs-SOUNDS-split miss only at qualitative re-read; making it Priority 3.b ensures it is explicitly checked.

- **Trigger-phrase discrimination has its own priority.** The four category names (identity, positioning, audience, messaging) are borderline-generic and the routing-protocol depends on the trigger-phrase set being discriminating. A separate priority forces the review to look at this specifically.

- **routes.md trigger-phrase alignment as a verification step.** disc-5-4's evaluator already checks this, but the phase review re-checks it as a backstop — alignment between routes.md and the four SKILL.md frontmatters is the routing-protocol's reliability surface.

- **Process observations and template catalogue analysis sharpened.** Phase 5 was the validating run for `generator/session-skill.md` and the predecessor-output / category-context static-context pattern. The review's template-catalogue section explicitly considers whether to fold the static-context pattern into `composition-diagram.md`.

- **Documentation template handles phase-boundary advancement.** documentation/review.md is the single writer of `current_phase` and `next_task` for review tasks; the prompt names the advancement logic explicitly (current_phase → 6 on APPROVE, next_task → disc-6-1).

## Concerns and risks

The cross-source schema parity grep set requires the evaluator to actually run the rg commands rather than reason about them. A review subagent that reads the SKILL.md files in full and concludes "schemas look aligned" without running the greps would miss the kind of subtle drift Phase 4 surfaced (hyphens vs underscores, field-rename drift). The prompt is explicit; the parity-grep commands are spelled out. Risk: low.

The IS-vs-SOUNDS-split discipline is qualitative — the review subagent has to read the three-word-brief-voice paragraph and judge whether it surfaces all four required elements. A subagent might pass a paragraph that names the split without treating consistency-or-tension as diagnostic. The prompt names all four required elements explicitly; the human-decision step provides a second judgement layer.

The human-decision step's load: the human reads the review report and makes three decisions (code findings, lessons, template catalogue). For Phase 5 specifically, the lesson recommendations are likely to include weight changes for cross-source-schema-parity and possibly cross-category-schema-parity-via-predecessor-read; the template recommendations may include folding the predecessor-output / category-context pattern into `composition-diagram.md`. The human-decision prompt surfaces these as hints so the human can pre-think them.

The review-fix discipline preserves discovery-identity as canonical. A review-fix subagent that interprets a schema-drift finding as "align discovery-identity to the new sibling" would propagate the drift rather than fix it. The prompt is explicit that discovery-identity is canonical and must not be changed unless the human explicitly directs.

Generator (review subagent) model choice: `opus`. The review's qualitative reasoning load is heavy — reading four sibling SKILL.md files end-to-end, running parity greps, reading framework definition files for facilitator-note ground-truthing, judging IS-vs-SOUNDS-split discipline, evaluating template-catalogue evolution. Opus is right-sized.

Review-fix model: `opus`. Same reasoning — the remediation work is qualitative (schema realignment, prose rewriting against framework definition files, IS-vs-SOUNDS-split discipline application).

Documentation model: `haiku`. Mechanical task — read three handoffs, write a session, update the index, advance the phase boundary, craft commit message.

No blocking concerns. The prompt is calibrated for Phase 5's specific risk profile, the human-decision step provides the qualitative-judgement layer, and the review-fix step preserves the canonical-source discipline.
