# Task Creation Result — skt-8-review

## Task overview

skt-8-review — "Phase 8 review — live starter-kit deployment + showcase", phase 8. It is the routine
phase-boundary review of the live-deployment capstone: the rename (skt-8-1), the free-site standing
deployment (skt-8-2), and the premium-site built+standing deployment (skt-8-3). Its job is to certify that
the rename stayed byte-consistent across every source that names the theme, that both PHPUnit suites are
green after the rename, that git history was preserved across the two directory renames, and that both live
showcases are standing, seeded, and rendering (styled on premium) — verified via agent-browser, not
Playwright. Because Phase 8 is the last implementation phase, this review is the last phase-boundary review;
the only spec-designated trigger left after it is the full-spec review (skt-review-full, Phase 999).

## Template catalogue patterns referenced

Base `templates/base/review-pipeline.yaml` (four steps: review → human-decision → review-fix [optional] →
documentation). `review/prompt.md` adapts `templates/review/phase-review.md` for a single-phase review,
preserving the three-section spine verbatim and layering Phase-8-specific verifications as a
`## Phase 8-Specific Analyses` appendix block AFTER Section 3 and BEFORE the Recommendation — the Phase 4
appendix pattern is the worked example the base template points to. Three appendices: (A) Rename-Completeness
Audit, (B) Git-History Preservation Audit, (C) per-site Live-Deployment Verdict. `human-decision.md` and
`review-fix.md` adapt their canonical templates with the three-gate structure intact and Phase-8 scope notes
(rename residue / live-deployment fixes / git-history breaks; agent-browser as the gate; the fixture-isolation
inversion holds). Documentation uses `templates/documentation/review.md`.

## Validations rationale

`[]` (unchanged — review tasks run no mechanical validations of their own). The review step itself RE-RUNS
the load-bearing gates independently: `make test` (BOTH suites, `premium-suite-default-test`) and
`npm run lint:config` for rename residue, plus the independent `rg -oi 'fieldwork[a-z-]*'` re-sweep in
Appendix A and a spot agent-browser check of the two live sites in Appendix C. The deployment tasks changed
no source, so type-check/lint/test/build are not this phase's gate — the live-render verdict is.

## Prompt design choices

The review prompt is optimised for the two things most likely to be wrong after a rename + live-ops phase:
completeness and standing-state. Appendix A makes the reviewer INDEPENDENTLY re-run skt-8-1's
enumerate-then-reconcile sweep rather than trusting the evaluator's recorded pass — the whole risk of a
rename is a single stale token that the original sweep's allowlist happened to miss, so an independent re-run
with the demo-company confounder allowlist is the backstop (`cross-source-schema-parity` weight 5, the
prose-sweep sub-discipline). Appendix B pins the pre-commit-vs-post-commit `git log --follow` semantics
explicitly so the reviewer does not mis-read skt-8-1's expected empty pre-commit follow as a broken rename.
Appendix C is a per-site table so the two deployments (no-build classic on free, built Sage on premium) are
each certified on the same axes — DB repointed, theme active, seeded with zero residual `@@` tokens, twelve
sections rendering, premium styled (the build landed), left running, A4 no-key parity live — with
agent-browser named as the gate (NOT Playwright) per the live-user-reproductions lesson. The prompt is
explicit that the fixture-isolation INVERSION (sites left running) is correct here and not a finding, and
that the spec is at closure so any deferral must be carried to skt-review-full rather than dropped. It avoids
re-stating the base template's report shape (severity scheme, numbering, recommendation values) per the
phase-review authoring discipline — the base template is loaded via the "adapts" reference and re-stating it
would compete with it.

## Concerns and risks

- **Independent re-verification cost.** The review genuinely re-runs the rename sweep, both PHPUnit suites,
  and spot agent-browser checks against two live sites — heavier than a diff-read review, but the phase's
  correctness lives in those live/aggregate signals, not in a code diff.
- **Live-site reachability at review time.** Appendix C's spot agent-browser check assumes the two Docker
  sites are up (they should be — the phase left them running). If a site is down at review time, that is
  itself the finding (the "leave it running" acceptance criterion failed), not a review blocker — the prompt
  frames it that way.
- **Closure adjacency.** This is the last phase review; a deferred finding has only the full-spec review left
  to catch it. The prompt and the human-decision gate both stress explicit carry-forward to skt-review-full
  over silent deferral.
- **review-fix touching runtime PHP.** A rename-residue fix touches importer/test/theme PHP, so the review-fix
  prompt carries the post-closure-audit gate discipline (re-run both suites + lint:config, or hand a named
  residual set to the full-spec review) so "green at HEAD" does not silently lapse into closure.
