# Task Creation Result: psl-4-review

## Task overview

psl-4-review is the single-phase review of Phase 4 (Public source snapshot). It runs the review pipeline: an opus review, a main-thread human decision with three gates, an optional opus review-fix and a sonnet documentation step. It settles the spec's review trigger "After the first export run, to settle A2, A5 and A6", and gates Phase 5, which links both sites to the new repo.

## Template catalogue patterns referenced

`review/prompt.md` is a spine-preserving overlay on `review/phase-review.md`, the same shape as psl-1-review, psl-2-review and psl-3-review. The three-section spine and the output scaffold are deferred to the base template, and Phase 4's specific analyses sit in one appendix block after Section 3. `review/human-decision.md` and `review/review-fix.md` adapt their templates with Phase 4's sign-off points and remediation notes. `documentation/prompt.md` adapts `documentation/review.md`.

## Validations rationale

`[]`, the review convention. The review re-runs every gate itself, including the export's dry run.

## Prompt design choices

The review checks that the published snapshot equals the rehearsal by tree id. The snapshot includes this spec's records, so it must explain today's differences by record commits, never by assumption. It reconciles the classification against the published clone under the AC Domain Rule, re-derives each gate's scope with planted controls, and judges the chapters against psl-4-4's record (lesson `runbook-corrections-follow-the-record`).

Secret discipline is explicit. A value found in the public repo is Critical, presented first and alone, and remediated by a new snapshot commit through a fractional phase 4.5, never a history rewrite.

The coordination notes in the scaffold come from the register as found at authoring (`progress/session-024.md`), with state-robust phrasing. The task-creation decisions recorded in the Phase 4 manifests are listed as decided scope.

## Concerns and risks

- **The export's dry run is slow.** It runs `npm ci` and a build.
- **The reviewer must not read `.env`.** Privacy evidence comes only from the script's in-process scan and shape sweeps.

## Revisions after review

Round 1 (`task-creation-review-1.md`; fix all until APPROVE): M5 the `git worktree` reproduction route dropped (a worktree lacks the nested repos); today's differences from the published clone are explained by commit; the decided scope adds the H8 and H11 maker decisions; the re-scan uses `--privacy-scan`.

Round 2 and round 3 (`task-creation-review-2.md`, `-3.md`): no finding against this task; phase recommendation APPROVE.

Review rounds: see `task-creation-review-<n>.md` in this folder.
