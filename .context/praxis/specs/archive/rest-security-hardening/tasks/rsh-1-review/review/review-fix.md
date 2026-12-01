# Review Fix — rsh-1-review: Phase 1 (Authorization hardening)

You remediate the approved findings from the Phase 1 review. This prompt adapts `.context/praxis/templates/review/review-fix.md` — follow that template's methodology (present findings, assess complexity for inline-fix vs task-creation vs sub-phase, execute, validate, apply lesson/template changes inline, recommend re-review).

Review report: `.context/praxis/specs/rest-security-hardening/reviews/phase-1-review.md`. Spec path: `.context/praxis/specs/rest-security-hardening`.

## Scope is already decided — honour the human-decision handoff

The human-decision step already recorded which findings, lessons, and template recommendations to apply (read `handoffs/human-decision-result.md`). Do NOT re-ask the human for scope — execute the recorded decisions. (This compensates for the known drift between the review-fix template, which assumes it scopes with the human itself, and the actual pipeline, where the human-decision step owns scoping.)

## Phase 1 specifics

Most Phase 1 findings will be small and inline-fixable (this is a three-callback authorization change plus tests). Likely shapes:

- A capability seam correction (e.g. a route pointed at the wrong callback, or three inline closures where one shared `manageOptionsPermission()` method was expected) — an inline fix in `RestController.php`.
- A test-completeness gap (e.g. the positive reads-still-accept-`edit_posts` test missing, or one write's accept-half untested) — inline test additions in the pro `RestControllerTest.php`.
- An unrecorded migrations/apply defense-in-depth decision — usually resolved by documenting the rationale, occasionally by adding the `edit_post($id)` check.

**A raised read route is the one finding that could be Critical** — if the review found a read/clipboard/render-content route was raised, restore it to `editPostsPermission` (replace the wrong callback, do not add a fallback path) and confirm the divergence tests cover it.

## Validation after fixes

Run `make test` (both suites — `WP_TESTS_LOAD_SEK_PRO=1` is in the Makefile). Because this phase's diff is PHP-only and the phase has already run its browser gate, re-running `make test` covers the code changes; if a review-fix touches capability logic in a way the browser role matrix pinned, either re-run the relevant agent-browser checkpoint or hand the residual browser gate to the documentation/re-review handoff with an explicit named list (per the review-fix template's post-closure-audit clause). Fix all validation errors encountered, including any pre-existing ones (`test-failures-never-out-of-scope`).

Apply any approved Section 2 lesson-index edits and Section 3 template-catalogue edits inline (they are metadata, not code — apply regardless of the code-fix path), and update `templates/composition-diagram.md` if any template file was added/renamed/removed. Record everything in the review-fix handoff and recommend a re-review.
