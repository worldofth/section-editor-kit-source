# Human Decision Result — ipd-3-review (Phase 3 review)

Timestamp: 2026-09-21T12:28:56Z
Review report: `.context/praxis/specs/in-plugin-docs/reviews/phase-3-review.md`

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

The human directed "fix all" — every severity. Phase 3 carries exactly one finding:

- **M1 (Medium)** — `spec.md` Assumption Validation Log rows **A5** (`spec.md:54`) and **A3** (`spec.md:52`) were never actually edited, though the ipd-3-1 documentation handoff and process reflection both claim they were "Updated to Pending with grounded partial evidence." Confirmed mechanically: commit `df9b44f8` touches only the four source files; `git log -- spec.md` shows the last change was ipd-2-2 (`123a01d6`).

**Route:** review-fix. Land the M1 spec.md edit:
- **A5 row** — append Phase 3 (ipd-3-1) partial evidence: positive tips-tab render gated on `hasConfig()` (browser-confirmed, one screenshot), five curated tips with resolvable `Full guide →` links, three-way PHPUnit gate (positive + non-configured no-`main.yaml` temp-theme negative + non-post-base negative). Stay **Pending**. Do NOT over-claim: live confirmation is only the positive render branch (absent branch unreachable live on shipped catch-all themes, proven only in PHPUnit); no live editor-feedback on *acceptability* exists yet — Outcome must not read "Confirmed."
- **A3 row** — append the ipd-3-1 editor-register evidence alongside its existing Phase 2 entry. Stay **Pending**.

## Decision 2 — Lessons: APPROVE

No new lesson and no weight adjustment (reviewer recommended none). The AVL narrative-vs-file drift stays a candidate-to-note only; the targeted fix is the Decision 3 template change. Nothing for review-fix to apply to `lessons/index.yaml`.

## Decision 3 — Template Catalogue: APPROVE Recommendation 1

Amend `templates/documentation/deviation.md` § the Assumption Validation Log audit step (mirror in `templates/documentation/standard.md` if it carries an equivalent AVL-audit step) so the AVL disposition MUST:
(a) actually edit the `spec.md` row(s) as part of the step's file writes, and
(b) verify the edit landed before writing the handoff narrative — run `git diff -- <spec_path>/spec.md`, confirm the target row(s) appear, quote the changed row in the handoff.
Add the gate sentence: "A disposition narrative claiming a row was updated MUST be accompanied by the corresponding `spec.md` diff; do not describe an AVL update you have not written to the file."

**Route:** review-fix applies this template edit inline.

## Routing summary for review-fix

Settled scope (do not re-ask the human):
1. M1 — edit `spec.md` A5 + A3 rows (Phase 3 partial evidence, both stay Pending, no over-claim).
2. Template Rec 1 — enforce AVL edit-and-verify in `templates/documentation/deviation.md` (+ mirror in `standard.md` if applicable).
No lesson-index edits.
