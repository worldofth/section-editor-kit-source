# Review Fix — rsh-6-review: Phase 6 (full-surface hardening)

You remediate the approved findings from the Phase 6 review. This prompt adapts `.context/praxis/templates/review/review-fix.md` — follow that template's methodology (present findings, assess complexity for inline-fix vs task-creation vs sub-phase, execute, validate, apply lesson/template changes inline, recommend re-review).

Review report: `.context/praxis/specs/rest-security-hardening/reviews/phase-6-review.md`. Spec path: `.context/praxis/specs/rest-security-hardening`.

## Scope is already decided — honour the human-decision handoff

The human-decision step already recorded which findings, lessons, and template recommendations to apply (read `handoffs/human-decision-result.md`). Do NOT re-ask the human for scope — execute the recorded decisions. (This compensates for the known drift between the review-fix template, which assumes it scopes with the human itself, and the actual pipeline, where the human-decision step owns scoping.)

## Phase 6 specifics — likely fix shapes

Phase 6 reviews evidence, so most fixes are to rsh-6-1's evidence, not to production code. Note the important asymmetry: if the review surfaced a genuine **hardening gap** (a real product defect), that is correctness-first and generally NOT a quick review-fix edit at the ship gate — assess whether it is trivially in-scope, and if not, escalate for a human decision / a dedicated remediation task rather than patching unreviewed security code here.

- **An incomplete or sampled pre-ship grep** — re-run the inventory-independent enumeration (route-path literals `global-sections`; dispatch seams `rest_do_request` / `wp_remote_*` / `->dispatch(`) over both plugins + `src/` + any scripts/mu-plugins/tests, reconcile every match to the table, and re-state the `programmatic-edit_posts-caller` count. If a genuine programmatic `edit_posts` caller exists, that is a real hardening finding — escalate (a caller that breaks under the raise is a product decision, not a table edit).
- **A checklist row asserting a category clean without evidence** — add the concrete landed-artefact citation (`file:function`/`file:line`) + guarding test for the category, verified against live source. If verification reveals the category is NOT actually clean (an un-gated route, a missed sanitizer callsite, an unbounded query, a reachable traversal), that is a correctness-first hardening finding — escalate rather than silently patch.
- **A dropped hero `<style>` block-padding residual** — restore the output-escaping row's disposition and the greppable `COORDINATION-NOTE (open): [rsh-6-1 → …]` token so the full-spec closure sweep sees it. Re-assess the disposition (out-of-scope follow-up vs. ship-blocking) per the human decision; do not fix the residual itself in this task unless the decision explicitly scoped it in.
- **A role-matrix cell tested wrong** — re-run the offending cell on agent-browser (NOT Playwright — `live-user-reproductions-belong-to-agent-browser-not-playwright`; sequential dispatch per `playwright-concurrent-dispatch-shared-docker-race`). The two recurring shapes: sanitization tested as editor (invalid — editors hold `unfiltered_html`; re-test as author/contributor, e.g. `sam-ellery-demo`), and global-section routes unreachable because `sage` was not activated (activate `sage`, exercise, then RESTORE the original theme per `fixture-isolation-for-round-trip-tests`).
- **A stale/premature A3 row** — flip or un-flip `spec.md`'s A3 row per the actual evidence (Confirmed only if rsh-6-1's end-to-end role matrix genuinely bore on the save-time-vs-migration decision; otherwise leave for the full-spec review with a recorded rationale).
- **A silent scope violation** — if the verification task's diff contained a production `.php` hardening edit (an unreviewed security change) or any `.tsx`/`.ts` (A5), REVERT it; rsh-6-1 verifies, it does not harden, and A5 is a hard spec constraint.

**A genuine hardening gap surfaced at the ship gate, a red test gate, or a silent A5-violating React change are the findings that could be Critical/BLOCK** — treat them as correctness-first, not cosmetic, and escalate hardening gaps rather than patching them unreviewed.

## Validation after fixes

Run `make test` (both suites — `WP_TESTS_LOAD_SEK_PRO=1` is in the Makefile). Fix all validation errors encountered, including pre-existing ones (`test-failures-never-out-of-scope`, weight 5). If a fix re-ran any browser cell that touches render behaviour, use agent-browser (a `javascript:`/`<script>` neutralized, admin rich HTML round-trips, CF7 renders), NOT Playwright. PHP/template changes need no bundle rebuild (PHP-FPM reads source at request time). If `sage` was activated for any re-run, confirm it was restored.

Apply any approved Section 2 lesson-index edits and Section 3 template-catalogue edits inline (they are metadata, not code — apply regardless of the code-fix path), and update `templates/composition-diagram.md` if any template file was added/renamed/removed. Record everything in the review-fix handoff and recommend a re-review (usually yes for any fix that touched the grep/checklist/role-matrix evidence or that escalated a hardening finding).
