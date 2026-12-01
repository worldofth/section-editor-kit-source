# Human Decision Result — skt-4-review: Phase 4

Decision recorded from the main-thread human-decision gate on 2026-09-02.

## Decision 1 — Code Findings
**Verdict: REQUEST_CHANGES (fix all)**

The human directed "code fix all" — remediate every finding, all severities including Low:
- **L1** — AVL annotation asymmetry between A8 and A6. Add a parallel `Phase 4 (skt-4-4) — groundwork; empirical test Phase 5/6` breadcrumb to A6's Validated-When column in `spec.md` for parity with A8. A6's Status stays `Pending` (it is genuinely not yet validated — only the annotation asymmetry is corrected).
- **L2** — The 35-vs-36 field-type count is presented as two numbers in `vocabulary/fieldwork-vocabulary.md`. Present a single definitive count for the free kit (35 showcased field types = 36 minus the excluded `global-section`), keeping the honesty note about the `content-hierarchy.md` inconsistency subordinate/footnoted rather than surfacing two competing headline numbers.

Routing: → review-fix runs for deliverable remediation.

## Decision 2 — Lessons
**Verdict: Approve (recommendation was None)**

No new lessons, no weight adjustments, no deprecations/merges. Nothing to apply to the lessons index.

## Decision 3 — Template Catalogue
**Verdict: Approve — Rec 1**

Apply Recommendation 1 (priority low): add a one-line note to `.context/praxis/templates/generator/general.md`'s batch-shell-command guidance that inline Bash-tool array loops in this environment must use zsh-safe syntax or be written to an explicit `#!/usr/bin/env bash` script file. Evidence: skt-4-3's one-shot zsh array-loop friction on the 12-image batch curl.

Routing: → review-fix applies this template-catalogue edit inline.

## Routing Summary
- review-fix: RUN — remediate L1 + L2 (deliverables) and apply Template Rec 1.
- documentation: RUN after review-fix, mark skt-4-review `passed`.
