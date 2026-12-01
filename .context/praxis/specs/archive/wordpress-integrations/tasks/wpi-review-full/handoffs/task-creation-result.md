# Task Creation Result — wpi-review-full

## Task Overview

- **ID**: wpi-review-full
- **Title**: Full-spec review — wordpress-integrations
- **Phase**: 999 (closure phase)
- **Complexity**: 2hr
- **Dependencies**: `[wpi-1-review, wpi-2-review, wpi-3-review, wpi-4-review, wpi-5-review, wpi-6-review]`
- **Validations**: `[]` (review task; no mechanical gate of its own)

The closing full-spec review for the `wordpress-integrations` spec. Six implementation phases shipped (Phases 1–6, 24 implementation + review tasks); the closure phase (999) holds this task plus `wpi-final`. The review is holistic — it does not re-run individual phase reviews; it assesses how the six phases fit together as a coherent whole and produces a verdict that gates `wpi-final`.

This task is the gate before `wpi-final` (spec closure). If APPROVE, `wpi-final` runs and moves the spec from `active.yaml` to `completed.yaml`. If REQUEST_CHANGES, the review-fix step lands remediation and the spec then closes. If BLOCK, closure pauses and human intervention is required.

## Template Catalogue Patterns Referenced

- **Base pipeline**: `templates/base/review-pipeline.yaml` (four steps: review, human-decision, review-fix, documentation).
- **Review**: `templates/review/full-spec-review.md` (the full-spec variant, NOT the phase-review variant — confirmed by checking the template `selection` block in the base pipeline YAML and the `advisory_template` value in the spec's task index entry).
- **Human-decision**: `templates/review/human-decision.md` (the three-gate structure is preserved verbatim; Phase 999-specific decision context inlined per gate; Closure-Phase Sidebar explicitly marked N/A).
- **Review-fix**: `templates/review/review-fix.md` (minimally adapted; honour human-decision handoff scope per known semantic-drift note; calibrated for closure-phase shapes where inline-fix is the expected default and follow-on-spec recommendations replace sub-phase creation).
- **Documentation**: `templates/documentation/review.md` (the review variant, NOT `standard.md` / `deviation.md`; uses `review_type: full-spec-review` and `phase_number: 999`).

## Validations Rationale

Empty `validations` array. Review tasks don't run their own validations as a separate gate — the review prompt invokes validation commands as part of its analysis (per `full-spec-review.md` Output Format and the Phase 999-specific "Running Validations" section in the review prompt), but those results inform the report, not a separate task-level pass/fail. The review can surface validation failures as High findings (per `test-failures-never-out-of-scope`, weight 5) if any gate is red at HEAD.

## Prompt Design Choices

### Review prompt is optimised for…

1. **Three-section spine preserved verbatim.** Per `full-spec-review.md`'s top-of-template enforcement: Section 1 Code Findings + Section 2 Lesson Recommendations + Section 3 Template Catalogue Recommendations are non-negotiable and must not be subordinated to phase-specific content. The downstream `human-decision.md` step is built around these three sections (three sequential decision gates, one per section); a missing section silently reduces the gates.

2. **Phase 999-specific appendices (A–G) layer after Section 3.** Seven appendices cover:
   - A — Dual-Write Retroactive Sweep (per template Section 5a)
   - B — End-to-End Data Flow Trace (composer → service → REST → Yoast bridge → ShortcodeField → frontend `wce_text` / `wce_shortcode`)
   - C — Cross-Phase Remediation Audit (wpi-6-4 corrected wpi-3-1's `wp_kses_post` latent bug; verify the remediation is complete and audit-trail intact)
   - D — Assumption Validation Log Closure (A1–A7 each verified to `Confirmed` / `Invalidated` / `Refined`)
   - E — Cross-Phase Lesson Application (~14 unique lessons prescribed across phases; recurring lessons + new lessons + weight bumps)
   - F — Template Catalogue Evolution Sweep (~13+ template improvements landed across phase reviews; audit they actually persisted)
   - G — Deferred Findings Carryforward Audit (Phase 2 renderFragmentView, Phase 3 L2/L4, Phase 5 L1/L2/L3, Phase 6 L3/L4; each gets a verdict at closure: closed / accepted out-of-scope / escalated to follow-on spec)

   This appendix structure is the canonical pattern from Phase 4 and Phase 6 review prompts in this spec (and from the upstream `phase-review.md` template). Phase-specific concerns ride on top of the spine, never as competing peers.

3. **Cross-Phase Deviations Catalogue embedded as Briefing.** The review prompt embeds a "Cross-Phase Deviations Catalogue" section that quotes load-bearing deviations verbatim from each phase. This implements the predecessor-output discipline from `create-next-tasks` Step 3a — deviations are the spec's load-bearing exceptions to plan, and quoting them faithfully (not paraphrasing) preserves their auditability for the full-spec view. The catalogue is sourced from the Phase 1–6 review handoffs and progress sessions per the briefing Step 6 of `create-next-tasks`.

4. **Closure-Phase Sidebar marked N/A inline.** The canonical `human-decision.md` template includes a Closure-Phase Sidebar for specs that used `agent-browser` as the live-site browser-gate with a synthetic Playwright spec as the closure-time proxy. `wordpress-integrations` used agent-browser throughout (wpi-3-2, wpi-4-2, wpi-5-4, wpi-6-7 per the prescribed `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson, weight 4) but did NOT author a Playwright spec at all. There is no synthetic-vs-live deferral to resolve — live verification already happened at each task. The review prompt instructs the reviewer to record this fact in Section 1's Previous Review Integration subsection, and the human-decision prompt restates the N/A determination with rationale to avoid a silent gap.

5. **Working-directory substituted to literal absolute path** (`/data/projects/wp-component-editor/`) across all four prompts per `create-next-tasks` Step 3b discipline (the substitute-don't-template instruction). The literal path makes the `cd /data/projects/wp-component-editor/ && <command>` form auditable.

### Human-decision prompt is optimised for…

1. **Three sequential decision gates preserved per the canonical template structure.** Code findings → lessons → template catalogue, each with its own response format and per-item verdict scheme.

2. **Phase 999-specific decision context inlined per gate.** Decision 1 surfaces the cross-phase remediation precedent question, the dual-write sweep expected outcome (six `OK` lines), and the N/A Closure-Phase Sidebar determination. Decision 2 surfaces the new-lesson and weight-bump expectations (the spec already produced one new lesson and at least two weight bumps; closure may surface more). Decision 3 surfaces the meta-pattern expectation — Decision 3 at closure typically aggregates customisation-frequency patterns visible only across the full spec.

3. **"Fix all" semantics carried forward.** The canonical template's `review-fix-all-scope` (weight 5) rule applies — "fix all" means every severity, every section, including Low findings and lesson + template recommendations.

### Review-fix prompt is optimised for…

1. **Inline-fix as expected default at closure.** Calibration explicit: closure-phase findings tend toward documentation/spec.md edits, missing dual-write entries (copy per-task handoff into `reviews/phase-{N}-review.md`), assumption-log row updates, carryforward-item disposition notes, lesson + template catalogue edits. All inline-eligible. Task creation is rare; sub-phase creation is essentially never appropriate at closure.

2. **Follow-on-spec recommendations replace sub-phase creation.** When a closure-phase finding is too large to fix inline AND creating a task in this spec would distort the spec's scope, record it as a follow-on-spec recommendation in the review-fix handoff. This anchor prevents the review-fix from spawning out-of-scope work in a closure phase.

3. **Honour the human-decision handoff scope.** Per the known semantic-drift note between the canonical review-fix template (assumes it handles scoping itself) and the pipeline's current shape (human-decision step handles scoping separately), the prompt explicitly instructs the review-fix agent to skip the canonical Step 1 / Step 2 (Present Findings / Get Human Scoping Decisions) and proceed directly to Step 3 with the human's scope already in hand.

4. **Cross-phase remediation considerations.** When findings affect Phase 3 (`wce_text`), Phase 4 (Yoast bridge), or Phase 5 (relational fields) — the three phases most likely to have downstream consumers — the prompt notes that cross-phase remediation is in-scope per `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3), establishing the wpi-6-4 precedent as a usable pattern.

### Documentation prompt is optimised for…

1. **Three commit-message variants** (APPROVE clean, REQUEST_CHANGES remediated, BLOCK) so the documentation step has the right shape regardless of the human's path.

2. **`next_task` expectation** named (`wpi-final`) so the orchestrator's next-task computation has a sanity-check target.

3. **Assumption Validation Log audit anchor.** The spec has an A1–A7 log; the documentation prompt instructs the agent to walk it as an explicit checklist (per `templates/documentation/standard.md` Step 3a, also applicable to review-task documentation) and update any row that drifted into a stale state. This is the last opportunity in the spec to land assumption-row closure.

4. **Deviation Meta-Counter Update anchor.** The spec has `meta.deviation_tracking`; if review-fix produced a budget-counted cross-phase remediation deviation, increment `current_count` accordingly. The current state at last check was `current_count: 2`, `tasks_with_deviations: [wpi-6-4, wpi-6-5, wpi-6-7]`.

5. **Diagram evaluation skip-by-default.** Closure-phase review-fix changes typically don't touch architectural code; the diagram impact for this spec was already absorbed at Phase 2/4/5/6 documentation steps. The prompt instructs the agent to skip diagram evaluation unless review-fix DID modify architectural code (rare).

## Concerns and Risks

- **The review's scope is the entire spec** — 27 tasks across 7 phases, ~6 weeks of work, ~14 unique lessons prescribed, 13+ template improvements landed, ~7 assumption rows to verify, several deferred findings to triage. The reviewer must allocate time accordingly. The seven appendices provide structure but the holistic dimensions (end-to-end data flow trace, cross-phase consistency, component boundary analysis) take real care.

- **Cross-phase remediation precedent verdict is consequential.** wpi-6-4 established a precedent that future specs may follow. The full-spec review's verdict on this precedent (in Section 1 / Section 3) shapes whether subsequent specs treat cross-phase remediation as a first-class pattern or as a one-off exception.

- **Closure-Phase Sidebar N/A determination needs to land in the report explicitly.** If the reviewer omits the N/A note from Section 1 / Previous Review Integration, the human-decision step risks proceeding without confirming live verification is closed — and the deferral propagates silently into spec closure. The prompt embeds the determination explicitly to avoid this; the reviewer must surface it in the report.

- **Some deferred findings may genuinely warrant escalation to follow-on spec.** Phase 2's renderFragmentView observation, Phase 3's L4 frozen-inventory follow-on, and any Phase 5 / Phase 6 deferrals that haven't been silently closed could fit this shape. The review-fix prompt's follow-on-spec recommendation path absorbs these without distorting this spec's scope, but the reviewer needs to identify them clearly enough that the human can decide which warrant follow-on-spec creation vs. closure as accepted out-of-scope.

- **Assumption Validation Log walks have been observed to drift in past specs** (the documentation template explicitly calls this out — "reviewers have repeatedly observed assumption rows drifting at Pending even after the phase the row was scoped to has produced clean evidence"). The documentation prompt's Step 4a is the last opportunity in the spec to land row updates; the reviewer's Appendix D verifies this happens.

- **The validation gate at HEAD must be green for APPROVE.** Per `test-failures-never-out-of-scope` (weight 5), the reviewer should optionally run the full validation gate (`npm run type-check && npm run lint && npm run test && npm run build:free && npm run build:premium && make test`) and surface any failure as a High finding. A red validation at closure-phase review is not pass-eligible.

## Manifest Customisations Summary

7 customisations recorded in `manifest.yaml` covering the full-spec-review template adaptation (appendices A–G after Section 3 with three-section spine preserved), the human-decision adaptation (Phase 999 context + Closure-Phase Sidebar N/A determination), the review-fix adaptation (inline-default + follow-on-spec recommendations + human-decision-scope-honour), the documentation adaptation (review_type full-spec-review + phase 999 + three commit variants), the working-directory substitution, the static-context-declined-for-runtime-read pattern (canonical files; full-spec scope), and the predecessor-deviations-briefing embedded in the review prompt's Cross-Phase Deviations Catalogue.
