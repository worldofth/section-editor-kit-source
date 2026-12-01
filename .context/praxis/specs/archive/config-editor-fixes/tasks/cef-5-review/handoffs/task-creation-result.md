# Task Creation Result: cef-5-review

## Task overview

Task **cef-5-review** (Phase 5, 1hr, `requires_human_review: true`) is the phase-boundary review for Phase 5. It reads the artifacts produced by cef-5-1 (spike) and cef-5-2 (implementation), runs the closing validation suite, and produces a structured review report. The human-decision step then walks the human through three sequential gates (code findings, lessons, templates). If anything is approved for remediation, review-fix runs; documentation always runs to close out.

The task exists to formalise the phase boundary. Phase 5 introduces an architectural inversion — it's the first task in the spec to invalidate the template catalogue's "all field-type YAMLs appear in the picker" default rule — so review is a load-bearing step for catalogue evolution, not just a code-quality gate.

## Template catalogue patterns referenced

Base pipeline: `templates/base/review-pipeline.yaml` — the standard four-step review pipeline (review → human-decision → review-fix [optional] → documentation).

The review prompt adapts `templates/review/phase-review.md` — the backbone review methodology is unchanged, but layered with Phase-5-specific focus areas: (1) spike-to-implementation coherence, (2) cross-surface picker-exclusion verification via sweep table, (3) back-compat round-trip for upgraded `childrenSections`, (4) the near-certain template-catalogue finding about `add-field-type-yaml.md`'s default rule, (5) diagram currency check for `architecture/recursive-nesting.md`.

The human-decision prompt adapts `templates/review/human-decision.md` — the three-gate structure is preserved; the severity calibration is tuned to Phase 5 concerns (critical = data loss from `childrenSections` upgrade or Phase 4 regression; high = picker-exclusion hole or round-trip break; medium = silent spike-divergence or sweep-table holes; low = style). Decision 3 pre-flags the near-certain add-field-type-yaml.md update.

The review-fix prompt adapts `templates/review/review-fix.md` — thin adaptation noting Phase-5-likely remediation clusters (cross-surface holes, spike-divergence, back-compat regressions) and the template-catalogue edit procedure.

The documentation prompt adapts `templates/documentation/review.md` — thin adaptation pointing at the specific handoffs and Phase-5 closure notes.

## Validations rationale

`validations: []` — review tasks do not have their own automated validation. The review prompt instructs the reviewer to re-run the closing mechanical suite (`type-check`, `lint`, `test`, `build`, `lint-config-field-types`, and `php-test` if the transformer was touched) to establish the phase's final state at review time. This is NOT a task-level validation; it's the reviewer's own due-diligence step.

## Prompt design choices

The review prompt is optimised for **catalogue evolution** and **spike coherence**. Two concerns dominate:

First, the `add-field-type-yaml.md` template update. cef-5-2 invalidates the template's default rule by design — Phase 5 exists specifically to create a non-picker-visible field-type. The review prompt flags this as near-certain template-catalogue finding so the human-decision step is prepared for Decision 3's template gate and the review-fix subagent (if scoped) applies the update coherently rather than as an afterthought.

Second, spike coherence. The phase shape (spike → directed implementation) is new for this spec — cef-5-1's deliverable was cef-5-2's primary design input. If cef-5-2 silently departed from the spike, the review catches it; if it followed faithfully, the review validates the pattern and may propose a lesson about treating spike deliverables as binding design inputs. Either way, the review captures whether the shape worked.

The human-decision prompt pre-flags Decision 3's likely outcome (approve the template update) so the human can enter the decision with context rather than being surprised.

The review-fix prompt honours the review-pipeline drift noted in the skill's documentation: the template was written before the human-decision step existed as a separate pipeline stage, so it assumes it handles scoping itself. The Phase-5-specific adaptation explicitly says "do NOT re-ask the human — read the human-decision handoff and execute."

No context files are attached — the review reads cef-5-1's and cef-5-2's handoffs dynamically via the `handoffs: all` setting.

## Concerns and risks

One real risk: the review opus model's validation run may diverge from cef-5-2's evaluator run if the environment has drifted (new dependencies installed, files modified outside the spec). The review prompt captures the output verbatim, so divergence is visible; but it doesn't auto-correct. If divergence is substantial, the review recommendation may be incorrect — this is a known limitation of phase-boundary reviews generally.

A second risk: the human-decision step is long (three gates, each with several options). If the review report is sparse, the human may rubber-stamp all three decisions. The review prompt's instruction to produce grounded findings per gate mitigates this, but the human-decision prompt should encourage engagement by pre-flagging likely outcomes (which it does for Decision 3).

A third risk: if cef-5-1's spike recommendation proved architecturally infeasible mid-implementation (cef-5-2 deviated substantially), the review may land a BLOCK. This is the right outcome, but it means Phase 5 gets re-scoped — possibly a new spike task and a new implementation task. The review-pipeline base template and documentation prompt handle BLOCK gracefully (task marked `failed`, no review-fix, documentation records the block), but the human needs to know the redo path is available.

A smaller concern: the 1hr complexity estimate is reasonable for a two-task phase but doesn't include review-fix time if substantive code remediation is approved. This is acceptable — the estimate covers the review task itself, not downstream remediation.
