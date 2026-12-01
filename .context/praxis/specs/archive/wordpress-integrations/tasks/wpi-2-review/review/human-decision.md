# Human Decision Prompt — wpi-2-review: Phase 2 review

This step pauses the pipeline for human review of Phase 2. The orchestrator presents the review report's findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The Phase 2 review report includes two appendices after Section 3, named verbatim as `Appendix A — SectionRenderService Extraction Verification` and `Appendix B — REST Route Verification` in the review prompt's Output Format. Read both appendices before issuing Decision 1: `Appendix A — SectionRenderService Extraction Verification`'s three independent greps for refactors-replace adherence + the cross-source walker symmetry parity table are load-bearing, and `Appendix B — REST Route Verification`'s permission strictness audit + `make test` re-run govern the route's verdict.

The spec's Review Triggers section names "After Phase 2" as a mandatory review point: the SectionRenderService extraction is the critical primitive that Phases 3, 4, and 6 build on. Your verdict gates downstream work.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**SectionRenderService extraction verification (from `Appendix A — SectionRenderService Extraction Verification`):**

The appendix re-runs the refactors-replace + recursive-descent verifications independently of the task evaluators' runs. The load-bearing outcomes are:

- The three refactors-replace greps (`view($templatePath` inside PreviewController, `renderFragmentView` anywhere, `->renderFragmentView` anywhere) each return zero hits. A non-zero hit is a Critical finding — the old inline render path survived the refactor.
- The service's public surface matches `wpi-2-1`'s handoff "Service API surface" section verbatim. An undocumented public method is a Medium finding.
- The recursive-descent walker is config-driven (reads `$field['type']` at each level; branches on the discriminator; no hardcoded path enumeration; no `findPathsTo`-style helper). A path-and-loop shape is a High finding (architectural anchor of Phase 2 is unsound).
- The cross-source walker symmetry parity table shows visit-set parity across all five descent shapes (top-level, children, tabs, nested-inside-section, orphan-skip) between the free `SectionRenderService` and the premium `SectionDescent`. A divergence is a Critical finding (the cross-source walker symmetry sub-discipline L-Rec-1 is violated; Phase 4 Yoast integration and Phase 7+ migrations cannot trust the parity contract).
- `rg -Fn "use WCEPro" site/web/app/plugins/wp-component-editor/` returns zero hits. Any hit is a Critical finding (cross-plugin import direction inversion).
- `git diff` of `tests/PreviewControllerTest.php` is empty. A modified file is a Critical finding (the spec's acceptance criterion is unmet).
- Bootstrap instantiation order is correct (`$sectionRenderService` after `$configLoader` and `$sectionRenderer`; `$previewController` and `$restController` both receive the service via constructor).

**REST route verification (from `Appendix B — REST Route Verification`):**

The appendix re-runs the route-shape + auth + body-validation verifications.

- The route registers at `/wce/v1/render-content/(?P<postId>\d+)` with `WP_REST_Server::CREATABLE` and the canonical `self::NAMESPACE` constant.
- The permission_callback uses `current_user_can('edit_post', $postId)` — the per-post form. A drift to `current_user_can('edit_posts')` is a Critical finding (security leak: broader permission than the operation requires).
- The handler returns `\WP_REST_Response(['html' => $html], 200)` on success; error codes are precise (`rest_render_content_<failure-mode>`), not generic.
- `RestController`'s constructor extension is additive: `__construct(ClipboardRepository $repository, SectionRenderService $sectionRenderService)`. Existing parameter preserved AND ordered first. A reorder is a High finding.
- `make test` passes the full free + premium suite. A failing test is a Critical finding (the spec's acceptance criterion is unmet); `baseline: true` failures fail per `test-failures-never-out-of-scope`.
- The two new test classes (`SectionRenderServiceTest`, `RenderContentRouteTest`) appear in `--testdox` discovery output. A missing class is a High finding.
- Assumption A1 in `spec.md` is updated to `Confirmed` (or `Invalidated`/`Refined` with rationale) by `wpi-2-1`'s documentation step. An untouched A1 is a Medium finding.

### Options

**APPROVE** — No code issues need fixing. The pipeline advances past review-fix to documentation, which advances `current_phase` from 2 to 3 (Phase 3 is shortcode pass-through in text-typed fields) and updates `next_task` to `wpi-3-1`.

Use when:
- No critical or high-severity findings exist.
- `Appendix A — SectionRenderService Extraction Verification`'s three refactors-replace greps return zero hits.
- `Appendix A — SectionRenderService Extraction Verification`'s cross-source walker symmetry parity table shows visit-set parity across all five descent shapes.
- `Appendix B — REST Route Verification`'s permission strictness audit confirms the per-post `edit_post` form.
- `make test` passes the full free + premium suite.
- Existing `PreviewControllerTest.php` is byte-identical to pre-Phase-2.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist (path-and-loop walker shape, missing test method, undocumented service-surface deviation, constructor parameter reorder, missing A1 update).
- Medium findings warrant cleanup (an extra public method on `SectionRenderService` undocumented in the handoff, a `--testdox` discovery gap, an evaluator severity classification inconsistency).
- An assumption-log A1 update was missed by the documentation step.

Note: "Fix all" means every severity level — high, medium, and low.

**BLOCK** — Critical issues must be resolved immediately. The most relevant Phase 2 task is marked as `status: failed`. Human intervention is required.

Use when:
- A refactors-replace violation survives (old inline `view($templatePath, ...)->render()` call still in `PreviewController`).
- Cross-source walker symmetry diverges (the new walker visits a different set of section instances than `SectionDescent`).
- A cross-plugin import inversion exists (`use WCEPro\` in free-plugin code).
- The new REST route uses `current_user_can('edit_posts')` instead of the per-post form (security leak).
- `PreviewControllerTest.php` was modified to mask a behaviour regression.
- `make test` fails on existing tests (spec's acceptance criterion unmet).

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale ("APPROVE: refactors-replace greps clean; walker symmetric; make test green; A1 confirmed").
- `REQUEST_CHANGES` — optionally specifying findings to address.
- `BLOCK` — with a brief explanation of what must be resolved.

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. Phase 2 prescribed two lessons at the task level for `wpi-2-1`: `refactors-replace` (weight 4) and `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5). `wpi-2-2`'s prescribed array is empty (no formal lessons).

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

The review may have observed:

- Whether the two prescribed lessons were enumerated by id verbatim in `wpi-2-1`'s "Lessons applied" section, and grounded in concrete artefacts.
- Whether the cross-source walker symmetry sub-discipline (L-Rec-1) held in practice — if the parity table showed clean visit-set parity, this is supporting evidence for the lesson's confidence; a divergence is a counter-example that may warrant lesson refinement.
- Whether `handoff-runtime-read` was applied by `wpi-2-2` (the predecessor-output briefing + runtime-read directive). If the generator's "Predecessor reality check" handoff section recorded a divergence between the prospective and actual surface, that's empirical evidence for the lesson's continued relevance.
- Whether new patterns surfaced that warrant codification (e.g., the constructor-injection-for-shared-services pattern across PreviewController and RestController; the per-task-folder static-context briefing pattern with current-state.md + predecessor-output.md).

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Approve with edits** — apply this change with the specified modifications.
- **Skip** — do not apply this change.

### Response Format (Decision 2)

Reply with one verdict per recommendation, e.g.:
- `Recommendation 1: Approve`
- `Recommendation 2: Approve with edits — change weight from 3 to 4`
- `Recommendation 3: Skip — insufficient evidence at this stage`

If the report has no Section 2 recommendations, reply `Decision 2: N/A`.

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new templates to create, existing templates to modify, customisation patterns to codify, context files to standardise.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

The review may have observed:

- Whether `wpi-2-1`'s adaptation of `generator/refactor.md` worked cleanly. The refactor template is well-established; any friction would be a refinement signal.
- Whether `wpi-2-2`'s adoption of `generator/rest-endpoint-php.md` (chosen over the plan's suggested `general.md`) was the right call. The route-registration + auth-callback + PHPUnit-coverage shape is the precise pattern the template codifies; if it worked, this confirms the template selection guidance.
- Whether the static-context briefing pattern (current-state.md + predecessor-output.md, both placed by `create-next-task`) reduced iteration cycles compared to runtime-only discovery. If yes, this may warrant codifying as a default for tasks with non-trivial predecessor handoffs or stale-line-number risk.
- Whether `php-evaluator.md`'s mandatory Docker preflight + `test-failures-never-out-of-scope` discipline caught the load-bearing failures the task could produce. If yes, this confirms the template's design.

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Approve with edits** — apply this change with the specified modifications.
- **Skip** — do not apply this change.

### Response Format (Decision 3)

Reply with one verdict per recommendation, similar to Decision 2's format.

If the report has no Section 3 recommendations, reply `Decision 3: N/A`.

---

## What Happens After Your Decisions

After you respond to all three decisions, the orchestrator records your verdicts in the human-decision handoff at `tasks/wpi-2-review/handoffs/human-decision-result.md` and proceeds:

- **APPROVE** (Decision 1): the pipeline skips review-fix and advances to documentation. The documentation step writes the progress session, advances `current_phase` from 2 to 3, sets `next_task` to `wpi-3-1`, and crafts the commit message for Phase 2's review closure.
- **REQUEST_CHANGES** (Decision 1): the pipeline continues to review-fix. The review-fix step reads your scoping decisions and applies remediation (inline or task creation). After remediation, the documentation step runs.
- **BLOCK** (Decision 1): the pipeline halts. The most relevant Phase 2 task is marked `status: failed`. You decide next steps manually (debug, escalate, etc.).

Decisions 2 and 3 inform downstream lesson/template updates but do not gate the pipeline advance.
