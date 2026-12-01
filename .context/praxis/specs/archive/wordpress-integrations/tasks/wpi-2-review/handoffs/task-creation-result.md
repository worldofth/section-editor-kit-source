# Task Creation Result — wpi-2-review

## Task overview

`wpi-2-review` is the Phase 2 review task for the `wordpress-integrations` spec. It applies a phase-review pipeline to verify the SectionRenderService extraction (`wpi-2-1`) and the REST route addition (`wpi-2-2`) before Phase 3 begins. The review is mandatory per the spec's Review Triggers section: "After Phase 2 — the `SectionRenderService` extraction is the critical primitive; review before building on it in Phases 3 and 4." The reviewer's verdict gates Phases 3, 4, and 6.

The task matters because Phase 2 introduces the only cross-cutting architectural primitive in the spec. Phase 4 (Yoast SEO content analysis) fetches rendered section HTML from the new REST route; Phase 6 (premium shortcode field) references the service indirectly via the premium `wce_shortcode()` helper. If Phase 2's primitive is unsound — a path-and-loop walker, a cross-source symmetry divergence with the premium `SectionDescent`, a permission strictness gap on the new route, a refactors-replace violation in `PreviewController` — those downstream phases inherit the unsoundness silently. The review is the architectural gate that catches the unsound primitive before it propagates.

The review also exercises two prescribed lessons in full: `refactors-replace` (weight 4, prescribed on `wpi-2-1`) and `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5, prescribed on `wpi-2-1`). Both are architectural lessons; both have specific verification recipes that fit into the review's Appendix A.

## Template catalogue patterns referenced

### Review: adapting `templates/review/phase-review.md`

The review prompt uses `phase-review.md` (the default for single-phase reviews). The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim per the create-next-task skill's structural-integrity discipline; phase-specific findings categories are layered as Section-1 subsections or as appendices after Section 3, never as peers of the spine.

Two phase-specific appendices, structured per the canonical four-appendix pattern (Phase 4 of the manual-worktrees-and-parallel-mode-removal spec is the worked example the template's Phase-Specific Adaptation section names):

- **Appendix A — SectionRenderService Extraction Verification**: re-runs the refactors-replace zero-inline-render-call greps (three independent commands per `wpi-2-1`'s prompt prescriptions), audits the recursive-descent walker shape against the prescribed lesson's anti-pattern checklist (no path enumeration, no `findPathsTo`-style helpers), builds a cross-source walker symmetry parity table comparing the free `SectionRenderService` and the premium `SectionDescent` across five canonical descent shapes (top-level, children, tabs, nested-inside-section, orphan-skip), verifies `PreviewControllerTest.php` is byte-identical, and checks the Bootstrap instantiation order. The parity table is the load-bearing artefact per the cross-source walker symmetry sub-discipline (lesson L-Rec-1).

- **Appendix B — REST Route Verification**: re-runs the route registration mechanical audit (NAMESPACE constant, REST server method constants, named capture group `(?P<postId>\d+)`), audits permission strictness (the security-critical `current_user_can('edit_post', $postId)` form vs broader `edit_posts`), audits error-code precision (`rest_render_content_<failure-mode>` vs generic `rest_internal_error`), verifies the constructor signature extension is additive with parameter ordering preserved, re-runs `make test` for the full free + premium suite, runs `--testdox` discovery for both new test classes, runs an optional end-to-end smoke test via `docker exec wce_free_php_cli wp eval`, and audits the A1 assumption-log row.

The appendices ride after Section 3 and before the final Recommendation; they do not compete with the spine.

Adaptations beyond `phase-review.md`:

- **Explicit lesson-application verification** — both prescribed lessons (refactors-replace + section-callsites-must-mirror-reconciliations-recursive-descent) have concrete verification recipes that fit naturally into Appendix A. The review prompt names each lesson, the audit shape (three greps for refactors-replace; the walker shape audit + parity table for the recursive-descent lesson), and the severity routing (a refactors-replace violation is Critical; a path-and-loop walker is High; a cross-source symmetry divergence is Critical).
- **Cross-source walker symmetry parity table** — codified as Appendix A's main artefact. The lesson's L-Rec-1 sub-discipline names this table shape: one row per descent shape, one column per walker, outcome cells confirming each walker visits the same instance. The review prompt enumerates the five canonical descent shapes (top-level, children, tabs, nested-inside-section, orphan-skip) per the lesson's worked-example list.
- **Spec's Review Trigger cited explicitly** — the review prompt names the spec's "After Phase 2" trigger and frames the verdict as the gate for Phases 3, 4, and 6. This grounds the reviewer's sense of stakes.
- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/`.

### Human-decision: adapting `templates/review/human-decision.md`

The human-decision prompt preserves the template's three-gate structure (Decision 1 code findings, Decision 2 lessons, Decision 3 template catalogue). Phase 2-specific adaptations:

- **Appendix references use the verbatim appendix names** — per the Phase 2 prompt review's P2 finding #3, the human-decision prompt references the two appendices by their full verbatim names (`Appendix A — SectionRenderService Extraction Verification`, `Appendix B — REST Route Verification`) rather than as shorthand "Appendix A"/"Appendix B". This makes the cross-reference between the human-decision prompt and the review prompt's Output Format section unambiguous; a future reader scanning either document can navigate to the corresponding section without inferring which appendix is which.
- **Appendix outcomes surfaced ahead of Decision 1** — the human reads the load-bearing audits (refactors-replace greps, parity table, permission strictness, `make test` result) before voting on the code findings. This matches the canonical Phase 1 human-decision pattern (`wpi-1-review`'s prompt surfaced Appendix A composer install verification outcomes ahead of Decision 1).
- **APPROVE path explicitly mentions phase advance** — APPROVE advances `current_phase` from 2 to 3 and sets `next_task` to `wpi-3-1`. The downstream phase entry point is named so the human's vote has visible consequences.
- **BLOCK path lists archetypal critical findings** — refactors-replace violation, cross-source walker divergence, cross-plugin import inversion, permission leak, `PreviewControllerTest` modification, `make test` failure. Each is named verbatim so the human can identify the appropriate option without re-reading the report.
- **Closure-Phase Sidebar omitted** — Phase 2 is not a closure phase; it is a mid-spec architectural primitive review. The sidebar is omitted intentionally and the omission is documented in the manifest.

### Review-fix: adapting `templates/review/review-fix.md`

The review-fix prompt is mostly generic per the template's framing. Phase 2-specific adaptations:

- **Step 2's complexity assessment names Phase 2's likely findings** — walker shape divergence (inline fix; SectionRenderService.php edit), permission strictness drift (one-line edit to RestController.php), missing test method (append to test class), constructor parameter reorder (signature edit), missing A1 update (spec.md Edit), undocumented additional public method on the service. Each is classified inline-fix-eligible. Architectural rework (entire walker re-implementation) is task-creation-eligible.
- **Step 3 names the load-bearing verification recipe per finding type** — refactors-replace finding triggers the three independent greps; walker shape finding triggers the re-read + audit; cross-source symmetry finding triggers the parity table re-build; permission finding triggers the `rg -Fn` audit; constructor reorder finding triggers the signature re-read; A1 finding triggers the four-cell Edit.
- **Step 6 names the holistic post-fix verification** — re-run `make test`, re-run Appendix A + B, confirm `PreviewControllerTest.php` remains byte-identical (a fix that incidentally touched it is a regression).

The semantic-drift compensation pattern (the orchestrator passes the human-decision handoff to review-fix at dispatch time even though the template was written before the human-decision step existed) is preserved verbatim. The review-fix step is conditional in the pipeline (skipped on APPROVE / BLOCK; runs on REQUEST_CHANGES).

### Documentation: adapting `templates/documentation/review.md`

The documentation prompt uses the review-pipeline variant (`documentation/review.md`) because the task is a review task, not a standard implementation task. Phase 2-specific adaptations:

- **Step 4's APPROVE path advances `current_phase` from 2 to 3 and `next_task` to `wpi-3-1`** — Phase 3's first task is `wpi-3-1` (Add wce_text() PHP helper), depending on `wpi-2-2`. The phase advancement is explicit in the prompt; the documentation agent does not infer it.
- **Step 5's Assumption Log audit covers A1** — the row should already be updated by `wpi-2-1`'s documentation step; the review re-verified. If the review surfaced a gap (A1 still `Pending`), this documentation step corrects it.
- **Step 6's commit-message templates cover all three verdict paths** (APPROVE / REQUEST_CHANGES / BLOCK) — each with a verdict-appropriate first line and body. The `[wpi-2-review]` prefix is the task ID; the commit type is `chore` (APPROVE), `review` (REQUEST_CHANGES with successful remediation), or `review` (BLOCK with failure recorded).
- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/`.

## Validations rationale

The task's `validations` array is `[]` (empty). Review tasks do not run automated checks themselves — they verify the implementation tasks' validation outputs and re-run them independently in the review's Appendices A + B. The review's `make test` re-run is part of Appendix B's verification, not a separate validation gate.

- `type-check`, `lint`, `test` (Vitest), `build` — do NOT apply (no source-code change in the review task).
- `php-test` — re-run via Appendix B independently of the implementation tasks' evaluator runs.
- `browser` — does NOT apply mechanically. The optional admin-UI confirmation in Appendix B (loading `/wp-admin/plugins.php` to verify the route's downstream consumers are not blocked) is supporting evidence, not validation.

## Prompt design choices

The review prompt is optimised for four failure modes:

1. **Review-spine erosion** — the three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) is the structural contract that the downstream human-decision step depends on. The prompt's Output Format section preserves the spine verbatim with phase-specific findings categorised as Section-1 subsections OR as the dedicated Appendices A + B after Section 3 (never as peers of the spine). This protects against the failure mode the create-next-task skill's structural-integrity check catches (flat numbered lists that erase the spine).

2. **Lesson application verification gap** — the two prescribed lessons (refactors-replace + section-callsites-must-mirror-reconciliations-recursive-descent) are weight 4 and weight 5; misapplication is architectural debt that propagates. The prompt embeds explicit verification recipes (three greps for refactors-replace; walker shape audit + parity table for the recursive-descent lesson) so the reviewer cannot complete the report without exercising the lessons' actual disciplines.

3. **Cross-source walker symmetry blindspot** — without explicit guidance, a reviewer would compare the two walkers code-to-code and either skip the comparison entirely or perform it informally. The prompt prescribes the parity table shape (rows × columns) so the comparison is mechanical and the verdict is unambiguous. The lesson's L-Rec-1 sub-discipline is named verbatim.

4. **Permission strictness security gap** — the rest-endpoint-php template's section 2 prescribes the per-post `edit_post` form, but a generator may drift to broader `edit_posts` for convenience. The review's Appendix B audits this via `rg -Fn`. A drift to `edit_posts` is severity Critical per the manifest's customisation, surfaced explicitly in the human-decision prompt's BLOCK criteria.

The Boundaries on the review prompt are implicit: the reviewer does not write code, run remediation, or stage commits. The reviewer audits, verifies, and routes findings via the three-section spine + appendices.

The Predecessor handoff reads — `wpi-2-1` and `wpi-2-2` task-creation handoffs, generator handoffs, evaluator handoffs, process reflections — are listed explicitly in the Context Loading Procedure. The cross-source reference to the premium `SectionDescent.php` is named so the reviewer reads it as part of the parity-table build.

Context files placed in the task folder: none. The review reads spec/plan/handoffs/code at runtime; embedding any context would risk drift across the multiple iterations the implementation tasks may produce. The review is a forensic exercise against the latest committed state.

## Concerns and risks

The principal risk is **review fatigue + parity-table omission**. Building the cross-source walker symmetry parity table requires reading both walkers' code carefully and tracing visit-set behaviour for each of the five descent shapes. A reviewer running short on time may skip rows, fabricate outcomes, or render the table as a stub. The mitigation is the explicit row-by-row enumeration in Appendix A (five concrete rows with verdict cells) plus the lesson's L-Rec-1 sub-discipline citation. The phase-review template's structural-integrity discipline is the backstop — if the parity table is missing or stub-shaped, that's itself a Section-1 finding routed to Critical.

A secondary risk is **the conditional review-fix step misfiring**. The pipeline shape has review-fix as optional (`optional: true`); the orchestrator skips it on APPROVE and BLOCK and runs it on REQUEST_CHANGES. The semantic-drift compensation (the orchestrator passing the human-decision handoff at dispatch time even though the review-fix template was written before the human-decision step existed) is the documented workaround. The manifest's customisation names this drift explicitly so future maintainers understand the workaround.

A tertiary risk is **Phase 2's diagram evaluation drift**. The two diagrams (`preview/initial-load-sequence.md`, `preview/live-update-cycle.md`) were evaluated by `wpi-2-1`'s documentation step. The review re-checks them but does not re-evaluate (re-evaluation is the documentation step's responsibility). If the review surfaces a diagram-currency finding, it routes to Section 1 Medium and the review-fix or a follow-on diagram task handles the correction.

A quaternary risk is **the `make test` re-run latency**. The full free + premium suite takes several minutes; the reviewer running it locally adds latency. The mitigation is the Docker preflight (`make up && make isAccessible`) being idempotent and well-trodden; the `nginx-crash-is-benign` escape hatch handles the common environmental hiccup. The optional `docker exec wce_free_php_cli wp eval` end-to-end smoke test in Appendix B adds another minute but is genuinely informative — keep it optional.

Risk overall is low-to-moderate. The review prompt is dense (Appendix A + Appendix B are substantial), the verification recipes are mechanical (grep, parity-table, `make test` re-run), and the human-decision gates each section explicitly. The architectural-soundness check is the load-bearing outcome; the secondary checks (test parity, A1 audit, diagram currency) are supporting evidence.
