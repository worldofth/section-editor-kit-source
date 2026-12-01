# Review — rsh-1-review: Phase 1 (Authorization hardening)

You are conducting a single-phase code review of Phase 1 of the `rest-security-hardening` spec. This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — read that template and follow its methodology, its Context Loading Procedure, its severity scheme (`C{n}`/`H{n}`/`M{n}`/`L{n}`), and its **Output Format verbatim**. The template's three-section spine is non-negotiable and is the structural contract here:

- `## Section 1: Code Findings`
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`

with the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) before Section 1, and the `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` at the end. Do not re-author the report shape below — the base template owns it. This prompt only adds Phase 1's specific focus areas and one phase-specific appendix.

Spec: `rest-security-hardening`. Spec path: `.context/praxis/specs/rest-security-hardening`. Phase number: `1`. Phase title: Authorization hardening. The phase contains one implementation task, `rsh-1-1`, plus this review.

## Phase 1 focus areas (layer these onto the standard dimensions)

The phase raises three site-wide global-section write routes (`create` POST /global-sections, `update` PATCH /global-sections/{id}, `delete` DELETE /global-sections/{id}) in the pro plugin's `RestController.php` from `edit_posts` to `manage_options`, and must leave the four read routes (list, resolve, single-GET, usage) at `edit_posts`. The clipboard routes and `render-content` keep their capabilities too, but they are registered in the **free** plugin's `RestController.php` — outside this task's edit surface — so the diff should not touch the free file at all. Prioritise:

- **Least-privilege correctness AND non-regression together.** The load-bearing risk is not "did the writes get raised" but "did anything that must stay at `edit_posts` get raised by accident". Verify in the diff that exactly the three write callbacks changed to `manageOptionsPermission` and the four reads / clipboard / `render-content` are byte-unchanged. A raised read is a Critical finding — it breaks the in-editor app at Author/Editor level, violating the spec's hard constraint (no legitimate-caller regression at any role).
- **Capability seam.** `manageOptionsPermission()` should mirror `editPostsPermission()` in shape and carry the guard-comment idiom (`MUST be manage_options`). One shared method is preferred over three inline closures (one greppable seam).
- **Test completeness against `acceptance-criteria` (weight 4).** Confirm both halves are pinned for all three writes (an `edit_posts`-only caller → 403 AND a `manage_options` caller → 200) AND a positive test that the four reads (list, resolve, single-GET, usage) still accept an `edit_posts`-only caller. Flag a 403-only test set — it "passes" while a broken raise on the reads goes unseen.
- **`premium-suite-default-test` (weight 2).** The divergence tests are pro-side; confirm `make test` ran BOTH suites (the Makefile sets `WP_TESTS_LOAD_SEK_PRO=1`) and that the named tests were actually discovered, not merely that an aggregate `OK` printed.
- **Migrations/apply defense-in-depth decision.** Confirm rsh-1-1's handoff records an explicit decision (added the `edit_post($id)` object check, or the documented rationale for why the `manage_options` gate makes it redundant). A silent skip is a Medium finding.
- **A5 (no React/TypeScript changes).** Any `.ts`/`.tsx` in the diff is a scope violation.

## Assumption Validation Log

This phase validates **A4** (raising the three writes breaks no legitimate caller) and touches **A5** (server-only change). Per the template's Analysis Dimensions, if the phase's evidence validated either assumption but the AVL row in `spec.md` still reads `Pending`/`Assumed`, that is a Medium finding (the fix is a small `spec.md` edit, not code). Confirm the documentation step updated the rows, or raise it.

## Phase-specific appendix (after Section 3, before the Recommendation)

Under a single `## Phase 1-Specific Analyses` header, include one appendix:

### Authorization Surface Audit

A per-route capability matrix over all seven `sek/v1` `global-sections` routes. For each route give: the HTTP method, the capability BEFORE this phase, the capability AFTER, whether it was in-scope to raise, and the test (or PHPUnit method name / browser checkpoint) that pins the resulting behaviour. The matrix's job is to make the "exactly three raised, four untouched, every half tested" claim auditable at a glance. Note explicitly any route whose after-state or test coverage you could not confirm from the diff and handoffs. This is an appendix layered onto the spine — do NOT promote it to a top-level section competing with Sections 1–3. (No Trust-Model appendix applies: this phase raises a capability, it does not remove or weaken a render-time security gate.)

## Output

Save the report to `.context/praxis/specs/rest-security-hardening/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior report exists — this is then a re-review; scope the diff to remediation commits per the template). Populate all three spine sections (Section 2 and Section 3 keep their required sub-headers even when the outcome is "no new lessons recommended" / "no template changes recommended"). End with the `## Recommendation` decision.
