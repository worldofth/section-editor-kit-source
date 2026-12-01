# Task Creation Result — far-review-full

## Task overview

`far-review-full` is the full-spec review task that closes the `frameworks-and-routes` spec. It depends on all nine phase review tasks (`far-1-review` through `far-9-review`), each of which has passed. Its job is synthesis and closure — verify the nine phases cohere as a whole, confirm the Assumption Validation Log in spec.md tells a truthful story, audit per-phase findings for stale or silently-dropped items, and recommend APPROVE (spec moves to `completed.yaml` via `far-final`), REQUEST_CHANGES (small inline remediation needed first), or BLOCK (a cross-phase defect invalidating closure).

The task uses the review pipeline (review → human-decision → review-fix → documentation) with standard ordering. The review step is opus-weighted for the cross-phase synthesis work and for the closure-readiness judgement. The documentation step is haiku-weighted for the bookkeeping shape.

## Template catalogue patterns referenced

The review prompt adapts `review/full-spec-review.md` with six closure-phase focus areas injected:

1. **Assumption Validation Log coherence** — explicit per-row (A1–A8) audit against phase evidence, with surfacing rules (overclaim = Medium, underclaim = Medium, stale Pending row = Medium when evidence exists).
2. **Carry-forward audit** — walk every phase review report and classify its findings as resolved / deferred-within-spec / deferred-post-spec / stale. The Phase 2, Phase 5, and Phase 6 reviews each surfaced an Assumption Validation Log update finding — confirming the same concern reappeared across three phase reviews and verifying current state.
3. **Routing protocol coherence** — spot-check CLAUDE.md, frameworks/README.md, routes.md, and three route files across three groups to confirm the disambiguation signal chain resolves.
4. **Framework/context boundary discipline** — run the authoritative path-rewrite sweep and confirm the three-tree split holds after nine phases.
5. **Deviation-tracking consistency** — compare top-level `deviation_tracking.current_count` against the sum of per-task deviation entries; flag inconsistencies as Low.
6. **Closure readiness** — the concluding synthesis dimension; the verdict directly informs whether `far-final` should run next.

The prompt also explicitly enumerates the context loading order (all nine phase review reports, all task-creation handoffs, all progress sessions) and provides a running-validation substitution (four authoritative commands replacing type-check/lint/test/build). The substitution is closure-specific: parity diffs inherited from Phase 9, the path-rewrite residual sweep, task index coherence check, and route file inventory count.

The human-decision prompt adapts `review/human-decision.md` with a closure-phase preamble: it names the expected outcome (APPROVE), frames REQUEST_CHANGES as small-inline-fix territory rather than large work, and specifically addresses the Phase 8 R1–R4 disposition (the typical Decision 3 response is Skip with post-spec intent recorded).

The review-fix prompt adapts `review/review-fix.md` with closure-phase framing: the default remediation path is inline-fix (nearly every closure finding is small), a new "follow-on spec" path is added as an alternative to task creation for larger work that belongs in a successor spec, and explicit R1–R4 scope-expansion recording is required if Decision 3 approves any of them. The prompt embeds the nine-phase path-rewrite family table inline so the review-fix agent does not need to re-derive it from Phase 1's plan.

The documentation prompt adapts `documentation/review.md` with four closure-specific additions: (1) `review_type: full-spec-review` rather than phase-review; (2) `phase_number` absent; (3) a "Deferrals to follow-on spec" section required in the session narrative, with guidance that a future spec author should be able to pick up deferred items without re-reading the entire review; (4) an explicit closure-readiness statement in the session stating whether `far-final` is ready to run.

## Validations rationale

The `validations` array is empty (`[]`). Review tasks do not run validation commands themselves. Validation at closure happens through the review-step's analysis and the four authoritative checks substituted into the review prompt (path-rewrite sweep, parity diffs, task index count, route inventory). There is no type-check, lint, test, or build to run because the spec's deliverables are entirely markdown, YAML, and shell — already continuously audited through Phases 1–9.

## Prompt design choices

The review prompt is optimised for **synthesis, not re-audit**. The nine phase reviews are comprehensive and evidence-rich; at closure the reviewer should not be re-doing phase-level work. The prompt explicitly instructs: "If you find yourself repeating a phase review's findings verbatim, cite the phase review and summarise the carry-forward status; do not restate the entire finding." The closure-phase focus areas are deliberately cross-phase (Assumption Log coherence across A1–A8, carry-forward audit across all nine phase reviews, routing chain traversal across the four-file chain, boundary discipline across both trees) rather than per-phase.

The R1–R4 deferral is the most unusual piece of closure context. Phase 8's review surfaced four template catalogue recommendations; the user deliberately deferred them from Phase 9 per explicit direction; the Phase 9 review verified the carve-out held. At closure, the reviewer may re-surface R1–R4-shaped recommendations (they are still valid work). The human-decision prompt explicitly anticipates this and names Skip-with-post-spec-intent as the typical disposition. The review-fix prompt records any approval as a scope expansion against the baseline. This chain of explicit handoffs (Phase 8 → Phase 9 carve-out → closure re-surfacing decision) is the mechanism that preserves the user's scope discipline without silently dropping good recommendations.

No static context files are included. All required context is available via dynamic handoffs (all prior task handoffs are passed through `handoffs: all`) plus runtime reads of spec.md, tasks/index.yaml, progress/index.yaml, and the nine phase review reports. Adding static copies would duplicate live content.

The documentation prompt's "Deferrals to follow-on spec" section is the closure-specific addition with the highest post-spec value. At the boundary between this spec and whatever spec comes next, a well-described deferrals section is the primary bridge — the next spec author reading `.claude/specs/frameworks-and-routes/progress/session-{final}.md` should be able to pick up R1–R4 (or whatever else was deferred) without re-reading nine phase reviews.

## Concerns and risks

**Assumption Validation Log coherence is labour-intensive to audit correctly**. Each of A1–A8 should be verified against the actual phase evidence. The briefing from the predecessor-context research surfaced that A2, A4, and A5 each required updates the phase reviews flagged — the closure review must confirm those updates landed. If the reviewer skims the log and trusts the current text without cross-referencing phase evidence, overclaims slip through. The focus-area-1 section of the prompt names each row and what evidence it should reflect, which mitigates this, but attention discipline still matters.

**Carry-forward classification depends on reading every phase review**. The briefing identified eight specific findings across Phases 1–6 plus the Phase 8 R1–R4 that the reviewer must classify. The prompt enumerates them explicitly. If a future finding from Phase 7 or Phase 9's own review report surfaces a new carry-forward that the enumeration missed, the reviewer must extend the audit — the prompt's language ("Walk every phase review report and classify its findings") invites extension rather than capping at the enumerated list.

**The R1–R4 re-surfacing decision is ambiguous by design**. The user's baseline is deferral, but the closure review is the natural place to re-evaluate. If the reviewer surfaces R1–R4 as new Section 3 recommendations, the human decides: land now (scope expansion) or defer to follow-on spec (baseline). There is no programmatic rule that forces one outcome — which is correct, because the trade-off depends on factors outside the review (how soon the next spec starts, whether post-spec backport is ergonomically cleaner). The risk is that a future reader of this closure won't understand why R1–R4 landed or didn't; the documentation prompt's Deferrals section mitigates this by requiring explicit narrative.

**Review-fix at closure is low-volume but high-visibility**. Any edit to spec.md's Assumption Validation Log becomes part of the historical contract — future specs reading this spec's log will trust it reflects what actually happened. An incorrect Assumption Log edit during review-fix (e.g., marking A1 as "Validated" when Phase 8 itself said "Partially validated") would bake an overclaim into the historical record. The review-fix prompt instructs: "an Assumption Validation Log row that overclaimed should be rewritten to match evidence — not left alongside a correction footnote", but the risk of an incorrect rewrite remains.

**No runtime validation means boundary drift is only caught by the path-rewrite sweep**. The `rg --pcre2` sweep is the primary safeguard against regression. If someone edits `frameworks/praxis/` or `context/praxis/` between the Phase 9 review and this closure review without re-running the sweep, a new path-rewrite leak could land silently. The review prompt's running-validation section re-runs the sweep, catching any post-Phase-9 drift, but a drifted state that the sweep catches would surface as a Medium finding requiring review-fix rather than being caught earlier.
