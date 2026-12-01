# Task Creation Result — ffr-3-review

## Task overview

`ffr-3-review` is the Phase 3 boundary review: the go/no-go gate on the pin-schema graph migration (`ffr-3-1`). Phase 3 locks the schema every downstream phase consumes — the wireframe (Phase 5), design (Phase 6), init (Phase 7), and library (Phase 8) route reworks all read the migrated pin shape — so the review's load-bearing job is an independent six-source byte-symmetric parity audit. It reads `ffr-3-1`'s deliverables and handoffs, re-runs the parity grep from scratch across all six sources (never trusting the generator's or evaluator's counts), reproduces the enumerate-then-reconcile completeness sweep, verifies both pre-existing drift fixes closed, checks the three-way anchor split, and confirms the migration did not leak into `composition-model.md` or the `init` mirrors. Its Appendix A verdict (CLEAN / DRIFT) closes AVL row A4 and gates whether the schema may be consumed downstream.

It is a review task, so it uses the review pipeline (review → human-decision → review-fix → documentation), not a generator/evaluator loop.

## Template catalogue patterns referenced

The task mirrors the validated `ffr-2-review` shape — itself an adaptation of the base review templates — because that shape passed cleanly one phase earlier and the human-decision/review-fix/documentation scaffolding is proven. The four prompts adapt their respective base templates:

- `review/prompt.md` adapts `templates/review/phase-review.md`: it points the reviewer at the base template for the full methodology and the three-section spine (`## Section 1: Code Findings` / `## Section 2: Lesson Recommendations` / `## Section 3: Template Catalogue Recommendations`), then layers Phase-3-specific focus areas on top and adds a single appendix after Section 3. The three-section spine is preserved verbatim — the downstream `human-decision.md` is built around those three gates, so collapsing or reordering them would silently reduce Decisions 2 and 3 to nothing.
- `review/human-decision.md` adapts `templates/review/human-decision.md`: the standard three decision gates, with Decision 1 framed around Appendix A's CLEAN/DRIFT parity verdict.
- `review/review-fix.md` adapts `templates/review/review-fix.md`: minimal adaptation plus the load-bearing note that any approved schema fix stays byte-symmetric across all six sources in one pass, with a post-fix parity self-check.
- `documentation/prompt.md` adapts `templates/documentation/review.md`: records the parity-audit outcome, closes AVL A4 on a CLEAN verdict, and advances `next_task` to `ffr-4-1`.

The one bespoke element is Appendix A (Six-Source Byte-Symmetric Parity Audit), which follows the Appendix-A pattern `ffr-2-review` established (a phase-specific readiness/verdict appendix layered after Section 3, feeding Decision 1) but scopes it to the parity audit — a per-key × six-source matrix built from the reviewer's own independent `rg -Fc` re-run.

## Validations rationale

`validations: []`. Review tasks carry no `validations` array of their own — the "validation" of a review is the review methodology itself (the parity re-grep, the enumerate-then-reconcile sweep, the drift-fix verbatim checks, the coordination-note sweep, the base template's own validation runs). There is no runtime command to gate; the deliverable is a markdown review report plus index/status bookkeeping. This matches every prior review task in the spec (`ffr-1-review`, `ffr-2-review`).

## Prompt design choices

The review prompt is optimised for one thing: catching a parity break before the schema is consumed downstream. The most likely failure mode of a six-source lockstep migration is a key that lands in five sources and not the sixth, or a hyphen-vs-underscore slip in one source — both silent, both catastrophic for a byte-symmetric contract. So the prompt mandates the reviewer re-run the paired-grep independently (an explicit "do NOT trust the generator's or evaluator's counts" instruction), grep the underscored variant of every new key as an anti-finding, and reproduce the distinct-key enumeration rather than reading the handoff's reconcile list. It also adds a schema-coherence check beyond presence-parity — an incoherent-but-byte-symmetric schema (all six agree on a shape that does not actually express the graph model) is a class of finding the grep alone cannot catch, so the reviewer reads the schema for sense (reference directionality, link-key binding, altitude vocabulary coherence).

The two drift fixes are named with their exact verbatim greps (`five keys|six keys|seven keys`; `four source|four-source|four-way|Phase 7`) so the reviewer confirms closure mechanically. AVL A4's disposition is spelled out (partial-Pending at `ffr-3-1`, closed to `Confirmed` by this review's independent audit) so the review does not either overclaim or leave the row un-exercised.

Context files: none. Review tasks read the spec, plan, prior handoffs, and the deliverables live per the base template's Context Loading Procedure; a static context file would only duplicate what the reviewer must read fresh.

## Concerns and risks

The main risk is reviewer thoroughness on the independent re-grep — the whole point is that the reviewer must not lean on the generator/evaluator counts, and a reviewer who reproduces the handoff's numbers by reading rather than re-running defeats the audit. The prompt names this explicitly and requires the per-key matrix be built from the reviewer's own `rg -Fc` output. A secondary risk is the seventh-file subtlety (the `frontend-flow-restructure/spec.md` anchor edit sits outside the six-source audit set): the prompt names it so the reviewer checks the anchor is locked (not still deferred) without mistaking the seventh file for a parity gap. Both risks are addressed in-prompt; the human-decision gate is the final backstop, and its Decision 1 turns on the reviewer's independent verdict rather than the pipeline's self-report.
