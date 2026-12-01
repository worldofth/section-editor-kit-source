# Task Creation Result — ffr-7-review

## Task overview

ffr-7-review — "Phase 7 review — init route rework". Phase 7, depends on ffr-7-1. It is the
phase-boundary go/no-go review for the init route rework: the single implementation task
(ffr-7-1) reworked the `init` SKILL to scaffold the altitude structure + Astro playground
and relocked the drift-guarded inline infra mirrors, so this review's job is to confirm
those mirrors genuinely match the real committed files, the two standing coordination notes
were correctly closed, and the SKILL's substrate migration is sound and scope-contained.

## Template catalogue patterns referenced

Review pipeline (`templates/base/review-pipeline.yaml`): four steps — `review` (opus),
`human-decision` (main-thread, no model), `review-fix` (opus, conditional), `documentation`
(haiku). `review/prompt.md` adapts `templates/review/phase-review.md`; `review/human-
decision.md` adapts `templates/review/human-decision.md`; `review/review-fix.md` adapts
`templates/review/review-fix.md`; `documentation/prompt.md` adapts
`templates/documentation/review.md`.

The review prompt preserves phase-review.md's non-negotiable three-section spine (Section 1
Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue
Recommendations) and its four pre-spine headers by explicitly deferring to the base
template for the report shape rather than re-stating it (per the create-next-tasks Step-3r
guidance that re-stating the base shape competes with it). Phase-7-specific concerns are
layered as focus areas onto the base methodology and as ONE appendix after Section 3
(Appendix A — Mirror-Parity Re-Audit & Coordination-Note Closure Verification) — never as
top-level peers of the spine. This mirrors the canonical appendix pattern the base template
documents.

## Validations rationale

`validations: []` — review tasks produce a report, not code; the base template's own
validation run (type-check/lint/test/build against `config/commands.json`) happens inside
the review step's methodology, not via this task's `validations` array. Consistent with
every prior phase-review task in this spec (ffr-1-review … ffr-6-review all carry `[]`).

## Prompt design choices

The review prompt is optimised so the reviewer **independently re-runs the mirror-parity
audit** rather than trusting the ffr-7-1 evaluator's recorded diffs — the first-consumer/
independent-audit discipline, because a stale mirror ships a fresh adopter a broken
scaffold and the whole point of a phase gate is reviewer-verifies-not-asserts. Appendix A
makes that concrete with a replayable diff table, a drift-guard reciprocity check, the
Carry-Forward Integrity Check on the two coordination-note closures (ffr-3-review M1 was a
paraphrased-note miss on this exact note family, so the risk is named), and a static
fresh-adopter buildability read. The prompt also foregrounds the base template's open-
coordination-note sweep because closing the two `(open)` notes is a defining Phase-7
deliverable.

The human-decision script keeps the three-gate structure intact and pre-loads a likely
Decision-2 candidate (whether to promote `inline-embedded-infra-copy-drifts-without-a-seed-
directory` from weight 2, since Phase 7 is the second real exercise of the drift trade-off
the lesson predicted for "Phases 4–7"). The review-fix prompt carries the known scoping-
drift compensation (honour the human-decision handoff's recorded scope, do not re-ask) and
a Phase-7 note that any fix requiring real executable-source changes is a scope escalation,
not an inline absorb — keeping the phase in its markdown/comment-only envelope.

No static context files: the review reads the live spec, plan, task folders, handoffs,
composition-model.md, and the real infra files at runtime — freezing any of those into a
context file would go stale by dispatch.

## Concerns and risks

- **Independent re-audit cost.** Appendix A asks the reviewer to re-run the mirror-parity
  diffs rather than trust the evaluator — deliberately, but it makes this review heavier
  than a pure-prose phase review. Opus is the right model for it.
- **Comment-vs-logic discrimination.** The reviewer must distinguish a permitted comment/
  drift-guard hunk in a real infra file from an illicit logic change; the focus-area
  bullet and Appendix A both call this out, but it is the subtlest judgment of the review.
- **Coordination-note closure fidelity.** The Carry-Forward Integrity Check is included
  precisely because this note family already produced a paraphrase miss (ffr-3-review M1);
  a reviewer skimming the closures rather than running the `rg`-of-named-file check could
  repeat it.
