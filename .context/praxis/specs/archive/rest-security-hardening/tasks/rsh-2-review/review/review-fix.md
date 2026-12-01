# Review Fix — rsh-2-review: Phase 2 (Save-time XSS sanitizer)

You remediate the approved findings from the Phase 2 review. This prompt adapts `.context/praxis/templates/review/review-fix.md` — follow that template's methodology (present findings, assess complexity for inline-fix vs task-creation vs sub-phase, execute, validate, apply lesson/template changes inline, recommend re-review).

Review report: `.context/praxis/specs/rest-security-hardening/reviews/phase-2-review.md`. Spec path: `.context/praxis/specs/rest-security-hardening`.

## Scope is already decided — honour the human-decision handoff

The human-decision step already recorded which findings, lessons, and template recommendations to apply (read `handoffs/human-decision-result.md`). Do NOT re-ask the human for scope — execute the recorded decisions. (This compensates for the known drift between the review-fix template, which assumes it scopes with the human itself, and the actual pipeline, where the human-decision step owns scoping.)

## Phase 2 specifics

Phase 2 findings can be more consequential than Phase 1's — this is the highest-regression-risk phase. Likely fix shapes:

- **A missed write callsite** — wire the sanitizer at the omitted callsite with the same gate + config-resolution pattern as the others. This is the most serious shape (an unsanitized write path); confirm the fix with a per-callsite test and, if the callsite is browser-reachable, flag the residual browser check to the re-review handoff.
- **A gate-direction error** — the `unfiltered_html` branch inverted or missing at a callsite. Fix so administrators bypass and everyone else is sanitized; add/repair the both-branches test (admin round-trips, non-admin neutralized).
- **A missing nested-depth test** — add the children/tabs/repeater depth-≥1 case that asserts identical neutralization to top level.
- **A descent that enumerates rather than recurses** — restructure the walker to recurse by discriminator (mirror `reconcileFields`); this is a correctness fix, not cosmetic.
- **A field-type-coverage gap** — add the missing `match($type)` arm (especially a text-bearing type sourced from `ConfigTransformer`'s incomplete labels rather than the authoritative TS type set).
- **An A1 fallback that should have resolved config** — if the review found a callsite used the conservative fallback where config was actually resolvable, wire the real config resolution and downgrade the deviation.
- **Render-time escaping** — if any kses/escaping was added to `sek_text` or the render path, REMOVE it (it re-breaks CF7); the boundary is save-time only.

**A missed callsite, an inverted gate, a persisting nested-depth script, or render-time kses are the findings that could be Critical/BLOCK** — treat them as correctness-first, not cosmetic.

## Validation after fixes

Run `make test` (both suites — `WP_TESTS_LOAD_SEK_PRO=1` is in the Makefile). Fix all validation errors encountered, including pre-existing ones (`test-failures-never-out-of-scope`, weight 5). If a fix touched a write path the mandatory reality-test pinned (script-neutralization, admin round-trip, CF7 render), either re-run the relevant agent-browser checkpoint (agent-browser, not Playwright — lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`) or hand the residual browser gate to the documentation/re-review handoff with an explicit named list (per the review-fix template's post-closure-audit clause). A code fix to a sanitization path is exactly the case where re-running the reality-test matters.

Apply any approved Section 2 lesson-index edits and Section 3 template-catalogue edits inline (they are metadata, not code — apply regardless of the code-fix path), and update `templates/composition-diagram.md` if any template file was added/renamed/removed. Record everything in the review-fix handoff and recommend a re-review.
