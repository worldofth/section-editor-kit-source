# Task Creation Result — ds-10-review

## Task overview

ds-10-review is the Phase 10 review — an opus-driven review of the seven post-review
remediation tasks (ds-10-1 through ds-10-7), a human-decision gate, a conditional review-fix,
and a documentation step that closes the phase. Unlike the docs-only Phases 5–9.5, Phase 10 is
mixed: it spans genuine PHP product code (ds-10-1), docs prose, captures, an Astro integration,
a CLI rename, and a page removal — so the review, its gates, and any remediation cover
php-test, docs-build, cli-test, and agent-browser evidence, not docs-build alone.

## Template catalogue patterns referenced

The review pipeline (`templates/base/review-pipeline.yaml`) with all four steps: review,
human-decision, review-fix (conditional), documentation. `review/prompt.md` adapts
`phase-review.md` (not content-phase-review.md, consistent with every prior ds-*-review),
preserving the three-section spine + four pre-spine headers verbatim and layering the
Phase-10-specific checks as a `## Phase 10-Specific Analyses` appendix after Section 3 (the
Phase-4 appendix pattern). `human-decision.md` adapts the generic three-gate template.
`review-fix.md` is a thin adapter over `templates/review/review-fix.md` scoped to Phase 10's
mixed surfaces and gates. `documentation/prompt.md` adapts `templates/documentation/review.md`
(the review-task context contract).

## Validations rationale

`[]` on the review task itself (review tasks carry no mechanical validations — the review
step reads and analyses; the underlying task gates already ran during ds-10-1…ds-10-7). The
review PROMPT, however, directs the reviewer to re-verify the phase's real gates across the
mixed surface (php-test both suites, docs-build, cli-test, agent-browser capture/behaviour
evidence), and the review-fix prompt names those same gates for any remediation.

## Prompt design choices

The review prompt is optimised to (1) keep the three-section structural contract intact so
the downstream human-decision step has all three gates to populate, and (2) surface the
mixed-phase reality up front so the reviewer verifies PHP gating correctness (ds-10-1's
hasConfig gate, main.yaml apply-to-all preservation, paired positive/negative test, browser
reproduction) with the same rigour as the docs/capture work. The appendix's eight analyses map
one-to-one to the seven tasks plus coordination-note closure, each naming the concrete
verification (product-tier anti-grep for ds-10-3, zero-residue sweep for ds-10-6, dangling-link
+ deferral check for ds-10-7, verify-against-installed-source for ds-10-4). The review-fix
prompt explicitly lists both php-test and docs-build (and cli-test) as gates so a mixed-surface
fix is not verified against docs-build alone.

## Concerns and risks

The main risk is the reviewer treating Phase 10 as another docs-only phase and under-weighting
ds-10-1's product-code correctness (the gate on `hasConfig()`, the `use_block_editor_for_post`
callback returning the incoming value unchanged, and the main.yaml apply-to-all preservation
are subtle and safety-relevant) — the appendix's analysis 1 and the mixed-phase framing guard
against this. A second risk is the product-tier discipline on ds-10-3's `global.yaml`
enablement prose sitting close to forbidden gating-mechanics exposition; the appendix re-runs
the anti-grep. The review-fix gate list is the load-bearing customisation — a remediation wave
touching PHP must run `make test`, not just docs-build.
