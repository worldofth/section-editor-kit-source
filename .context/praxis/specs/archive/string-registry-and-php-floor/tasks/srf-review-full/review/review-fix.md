# Review Fix — srf-review-full (Full-Spec Review)

Remediate the approved findings from the full-spec review report. This adapts `.context/praxis/templates/review/review-fix.md` — read that template for the full Context Loading Procedure, the inline-vs-task-creation paths, and the lesson/template-catalogue application discipline. This prompt notes only the full-spec specifics.

Review report: `.context/praxis/specs/string-registry-and-php-floor/reviews/full-spec-review.md`. Spec path: `.context/praxis/specs/string-registry-and-php-floor/`. Working directory: `/data/projects/wp-component-editor/`.

## Scope is already decided — honour the human-decision handoff

The human-decision step has already run and recorded the scope in `handoffs/human-decision-result.md` (passed to you at dispatch). Read it and remediate exactly that scope — do NOT re-ask the human which findings to fix. (This compensates for the known semantic drift in the base review-fix template, which was written assuming it scopes the work itself.)

## Full-spec specifics

- **Deliverable classes differ by finding.** This spec spans PHP registry source (`Strings.php` / `DocsLinks.php` / the shared `ArrayRegistry` trait in both plugin trees), PHPUnit tests, plugin-header + `readme.txt` config, the make-pot tooling (`bin/generate-pot.sh`, the `Makefile` `make-pot`/`check-pot`/`test` targets, `commands.json`), the role-key naming-convention doc, and the durable spec record (`spec.md`). Match the fix to the class:
  - **PHP source / test fixes** (a surviving non-`get` static call, a getter-branch correction, a failing suite at HEAD) MUST re-run `make test` (both suites, with the `make up SITE=premium` Docker preflight) and confirm a clean exit with both suites green before completing. Per `test-failures-never-out-of-scope` (weight 5), a gate failure is fix-eligible — do not pass it through as "baseline".
  - **make-pot / guard fixes** (a `check-pot` that false-passes or false-fails, a recipe divergence between `check-pot` and `make-pot`) MUST re-run `make check-pot` on the clean committed tree (exit 0) AND on a throwaway drift probe you then revert (exit 2 naming the stale `.pot`), and confirm `git diff -- '*.pot'` is empty afterward. Do NOT regenerate or hand-edit a committed `.pot` — the baselines are byte-frozen and any regeneration would desync the msgid-set guard that is the spec's central claim.
  - **`.pot` msgid-set drift** (Appendix B found a changed set) is the one finding a review-fix generally CANNOT paper over: the fix is to correct the underlying literal in `Strings.php`/`DocsLinks.php` so the extracted set matches the Phase 2 baseline again, then re-run Appendix B's per-domain msgid + msgid_plural diff and `make test`. Do not "fix" it by editing the committed `.pot`.
  - **AVL / Closure fixes** — the most likely remediation is closing **A5** in `spec.md` (flip Pending → Confirmed/Refined with the full-surface message-family coverage evidence the review gathered). This is an inline prose edit to the Assumption Validation Log row; after it, re-read the row to confirm it landed (`git diff -- .../spec.md` shows the changed row).
  - **Coordination-note fixes** — if the review found the consolidated srf-2-2 i18n-polish marker at `progress/session-020.md:108` was spuriously altered, restore it to `(open)` verbatim. Do NOT flip it closed — its fix changes `.pot` bytes and is owned by a future out-of-spec i18n-polish task; closing it here would be wrong.
- **Do NOT perform the `active → completed` migration.** That is `srf-final`'s job. A review-fix must not close the spec, must not remove the entry from `active.yaml`, and must not add it to `completed.yaml`.
- **Lesson and template-catalogue changes** approved at the human-decision step are applied inline regardless of the code-fix decision (per the base template) — including any new or sharpened catalogue entry with its matching `composition-diagram.md` registration update, and any lesson-index weight/summary edit with the `total_lessons` bookkeeping it implies. Sync `templates/composition-diagram.md` if any template file was added/renamed/removed (state "reviewed, no changes needed" with reasoning if not).

## Validation

Record in the handoff: the re-run of `make test` (with both suites' counts and exit code) if PHP source/tests were touched; the `make check-pot` clean-pass + drift-probe exit codes if the guard/tooling was touched; the per-domain Appendix-B msgid diff if a `.pot`-affecting literal was corrected; and the `git diff -- spec.md` row quote if A5 (or any AVL row) was edited. If only lesson-index, template-catalogue, spec.md-AVL, or session-file coordination-note edits were applied (no PHP/tooling finding fixed), state that no mechanical gate was in scope and record the bookkeeping instead.

## Output

Record a `type: review-fix` progress session and return the review-fix result handoff (findings-addressed table, deferrals, lesson/template changes applied, validation results). Recommend a re-review if the remediation was non-trivial (a PHP source/test fix, a guard/tooling fix, or a `.pot`-affecting literal correction almost always warrants one; a single AVL-row closure or a coordination-note restoration usually does not).
