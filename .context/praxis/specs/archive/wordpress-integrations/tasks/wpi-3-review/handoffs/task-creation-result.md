# Task Creation Result — wpi-3-review

## Task overview

`wpi-3-review` is Phase 3's review task in the `wordpress-integrations` spec. It runs after `wpi-3-1` (the `wce_text()` PHP helper) and `wpi-3-2` (the Sage block-template sweep + agent-browser CF7 validation) have both passed. The review subagent reads every Phase 3 artefact (task-creation-results, generator + evaluator handoffs, process reflections, the post-phase deliverables themselves, the saved screenshots, the spec's Assumption Validation Log), produces a structured review report at `.context/praxis/specs/wordpress-integrations/reviews/phase-3-review.md`, and recommends APPROVE / REQUEST_CHANGES / BLOCK. The human then dialogues through three sequential decisions (Code Findings, Lessons, Template Catalogue); the review-fix step (optional, gated on REQUEST_CHANGES) applies the approved remediation; the documentation step closes out the task.

The task matters because Phase 3's deliverables touch a cross-cutting concern (every text-typed Blade emission now routes through the `wce_text()` helper) and an external integration surface (CF7 shortcodes; downstream Phase 4 Yoast and Phase 6 premium shortcode field rely on the helper's `wpce_text_value` filter hook). A regression here would break user-content rendering on every page using the affected templates AND would propagate to Phase 4 + Phase 6.

The task has no implementation work — it is a quality gate. Its dependencies are `wpi-3-1` and `wpi-3-2`; both must be `passed` before the review can run. The review's outcome gates Phase 4's start.

## Template catalogue patterns referenced

### Review: adapting `templates/review/phase-review.md`

The review prompt uses `phase-review.md` because this is a standard single-phase review. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim per the template's non-negotiable spine discipline. Three Phase-3-specific appendices layer AFTER Section 3 and BEFORE the final Recommendation:

- **Appendix A — Sweep Verification**: re-runs the mechanical-sweep contract's per-file and full-tree greps against the inventory in `wpi-3-2`'s `sweep-targets.md`. Confirms 15 `wce_text` hits, 0 surviving `wp_kses_post` direct calls, URL-confounder preservation, kitchen-sink debug-display preservation. The reviewer's independent grep is the third layer (after the generator's and the evaluator's) — the grep contract is byte-identical across all three.

- **Appendix B — Browser-Validation Independent Closure**: re-verifies the four checkpoint screenshots (Read tool), the live cURL response, and the WP-CLI meta inspection. Either re-runs the agent-browser scenario against the live docker sites OR verifies the saved evidence. The independent closure ensures the screenshots aren't stale and that the form still renders at HEAD.

- **Appendix C — Helper Contract Integrity**: confirms `wpi-3-1`'s `wce_text` function exists at HEAD with the prescribed signature and filter name, the `require_once` is in place, and the 15 consumer call sites match the helper's definition. This is the cross-task contract handshake audit — the single point of failure that the runtime-read discipline in `wpi-3-2` was designed to protect against.

The three appendices follow the canonical phase-review adaptation pattern: they layer after Section 3 (not subordinate to Section 1) and produce structural verification outputs (counts, grep results, screenshot reads). Phase 2's `wpi-2-review` is the precedent — same shape, different domain-specific dimensions.

Adaptations beyond `phase-review.md`:

- **Analysis Dimensions tuned to Phase 3** — helper signature integrity, sweep correctness, kitchen-sink semantic distinction, browser-test verdict closure, trust-model adherence, assumption A7 status, cross-plugin/cross-theme direction, test coverage adequacy. Each dimension has a concrete grep or read step the reviewer runs.

- **Severity Categories tuned to Phase 3 archetypes** — Critical (helper-signature mismatch, cross-plugin import in Sage theme, trust-model violation, confounder rewrite); High (sweep miss, kitchen-sink debug-display rewrite, missing assumption A7, missing test method, browser screenshots that don't show form rendering); Medium (sweep table missing, lesson enumeration drift, assumption-log audit incomplete); Low (cosmetic Blade formatting, non-load-bearing documentation phrasing).

- **Lesson Alignment Verification** — three prescribed lessons on `wpi-3-2` (`acceptance-criteria`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `sweep-table-in-handoff`); empty array on `wpi-3-1`. The reviewer verifies each prescribed lesson was enumerated by id and grounded in concrete artefacts in the generator handoffs.

- **Running Validation** — `make test` + `npm run lint:config` + PHPUnit `--testdox` discovery for `HelpersTest`. Re-run independently of task evaluators.

- **Recommendation Decision** — explicit per-verdict triggers (APPROVE triggers, REQUEST_CHANGES triggers, BLOCK triggers) so the reviewer's verdict is grounded in observable evidence.

- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/`.

### Human-decision: adapting `templates/review/human-decision.md`

The human-decision prompt uses the standard three-gate script (Decision 1 Code Findings / Decision 2 Lessons / Decision 3 Template Catalogue). The Closure-Phase Sidebar (live-regression closure verification) is OMITTED because:

- This is a phase review, NOT a closure / full-spec review.
- The sidebar gates on `advisory_template: review/full-spec-review.md`; `wpi-3-review` uses `review/phase-review.md`.
- The phase review's live-browser verification happens in Appendix B of the review report itself, not as a closure-time decision.

Adaptations beyond `human-decision.md`:

- **Decision 1 archetypes tuned to Phase 3** — APPROVE: no Critical/High findings; downstream Phase 4 + Phase 6 unblocked. REQUEST_CHANGES: sweep miss, kitchen-sink rewrite, missing A7. BLOCK: helper signature drift, confounder rewrite shipping broken URLs, cross-plugin inversion, trust-model violation.

- **Decision 2 candidate observations** — the predecessor-runtime-read protocol with per-emission-site impact (may warrant a new lesson if the pattern is general enough); the `sweep-table-in-handoff` weight bump from 3 to 4 (if the stored-shape-confirmation refinement fired successfully in `content-22.blade.php` lines 22-23).

- **Decision 3 candidate observations** — the mechanical-sweep-with-browser-validation composition (whether to codify as a catalogue variant); the per-task-folder static-context briefing pattern (already strong from Phase 2; Phase 3 reinforces).

- **Closure-Phase Sidebar omission** stated explicitly at the top of the prompt so the orchestrator's human-decision dispatch does not mistakenly include the closure-time live-verification dialogue.

### Review-fix: adapting `templates/review/review-fix.md`

The review-fix prompt uses the standard template with minimal adaptation. The template is already generic and works for any phase review's remediation. The Phase-3-specific notes are inline (sweep-miss archetype, kitchen-sink revert archetype, filter-name typo archetype, missing-A7 archetype, helper-signature-drift archetype).

The template carries a known semantic drift: the original `review-fix.md` assumes the step handles its own scoping dialogue with the human. In this pipeline, the `human-decision` step has already run; its handoff records the recorded decisions. The adapted prompt's Step 1 explicitly instructs the review-fix to read the human-decision handoff and honour its recorded decisions, NOT re-prompt the human.

Adaptations beyond `review-fix.md`:

- **Step 1 sourcing from human-decision handoff** — the standard template's "Present Findings" step is replaced with "Parse the Human-Decision Handoff (Scope Acquisition)". The scope is acquired from the handoff, not from a re-prompt.

- **Phase-3-specific archetype list** — sweep miss, kitchen-sink revert, filter-name typo, missing A7, helper signature drift. Each archetype names the file(s) affected and the verification step (per-file grep / `make test` re-run / browser re-verification).

- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/`.

### Documentation: adapting `templates/documentation/review.md`

The documentation prompt uses `documentation/review.md` — NOT `standard.md` or `deviation.md`. Review tasks have a different pipeline shape (review + human-decision + optional review-fix + documentation); their context contract is `review_handoff` + `human_decision_handoff` + `review_fix_handoff` + `task_status_intent`, not a `generator` + `evaluator` pair. The standard documentation templates don't fit.

Adaptations beyond `documentation/review.md`:

- **Phase 3-specific context** — the prompt names the three appendices explicitly and directs the documentation agent to capture each appendix's outcome in the session prose.

- **Phase boundary signalling** — after `wpi-3-review` passes, the session and the handoff explicitly signal "Phase 3 closed; next task `wpi-4-1`". The `current_phase` field is left at 3 (it advances when `wpi-4-1` actually runs); `next_task` is set to `wpi-4-1`.

- **Assumption Log audit as no-op** — A7 was already updated by `wpi-3-2`'s documentation step. The review documentation step verifies the row reads `Confirmed` (or `Refined`) at HEAD but does not retroactively update it.

- **Diagram evaluation as no-op** — the `diagrams` array is empty.

- **Commit message templates per outcome** (APPROVE / post-remediation / BLOCK) provided inline so the documentation step doesn't have to derive the right shape.

- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/`.

## Validations rationale

The task's `validations` array is `[]` (empty). Review tasks have no automated validations — the review itself IS the gate.

- `php-test`, `lint-config`, `browser`, `type-check`, `lint`, `test`, `build` — all not applicable. The review prompt's "Running Validation" section re-runs `make test` and `npm run lint:config` as part of the review's evidence base, but those re-runs are scoped to the reviewer's analysis, not to a pipeline-level pass/fail gate. The reviewer's verdict (APPROVE/REQUEST_CHANGES/BLOCK) IS the gate.

`.context/praxis/config/commands.json` is read by the reviewer for the re-validation commands, but no validation command is wired to the task folder's pipeline.

## Prompt design choices

The review prompt is optimised for six failure modes:

1. **Spine violation** — a review report that emits Section 1 only (Code Findings) with templates and lessons folded into the footer is a structural failure. The three-section spine is non-negotiable; the prompt opens with the spine discipline and reinforces it in the Output Format scaffold.

2. **Phase-specific dimensions subordinating the spine** — a common adaptation failure is to make a phase-specific dimension (e.g., "Sweep Verification") a top-level peer of Sections 1/2/3. The prompt places the appendices AFTER Section 3 and BEFORE the Recommendation, not as peers. The naming convention (`## Phase 3-Specific Analyses` header followed by `### Appendix A` / `### Appendix B` / `### Appendix C`) makes the layering structural.

3. **Re-verification skip** — a reviewer who reads the generator and evaluator handoffs but doesn't independently re-run the verifications would miss drift (helper-signature drift between the original verification and HEAD; browser test artefacts going stale). The three appendices each require independent re-runs; the prompt names this explicitly.

4. **Cross-task contract handshake gap** — Appendix C is the load-bearing audit for the helper signature + filter name + `require_once` placement + 15 consumer call sites. Without it, a Phase 4 or Phase 6 task hooking the `wpce_text_value` filter could fail silently because the filter never fires. The appendix catches this at the phase boundary.

5. **Lesson enumeration drift** — the Lesson Alignment Verification dimension catches handoffs that claim a lesson was applied but lack concrete artefacts. The reviewer's audit is mechanical: for each prescribed lesson on each Phase 3 task, find the cite in the corresponding generator handoff; if absent, flag as Medium.

6. **Closure-sidebar misapplication** — the human-decision prompt's Closure-Phase Sidebar (live-regression closure verification) is gated on `advisory_template: review/full-spec-review.md`. `wpi-3-review` is a phase review, not a full-spec review; the sidebar must NOT fire. The prompt's opening paragraph names this explicitly so the orchestrator and the human don't accidentally walk through the closure-time dialogue for a phase-level review.

The Boundaries are implicit (the review step's role is read-and-report; no edits). The review-fix step has its own boundaries (no `git commit`; honour the human-decision handoff's scope; don't spawn sub-agents).

No static-context files are placed in the task folder. The review reads the spec, the lessons, the deliverables, and the prior handoffs directly — none of those benefits from a frozen briefing because each is itself the canonical source. (The review prompt's "Context Loading Procedure" lists each source by path; the reviewer reads them at runtime.)

## Concerns and risks

The principal risk is **reviewer-context-window saturation**. Phase 3 has eight handoff files to read (generator + evaluator + documentation × wpi-3-1 + wpi-3-2 + the task-creation-results) plus six process-reflection files plus the spec + project plan + lessons index + three lesson detail files + commands.json + the six Blade templates + the four screenshots + the helper PHP + the test class. The total context budget is substantial; the reviewer (running on opus) must triage carefully.

Mitigation: the prompt's Context Loading Procedure orders the reads (most-load-bearing first: tasks index → progress sessions → task-creation handoffs → generator/evaluator handoffs → process reflections). The reviewer can stop reading once they have enough signal for a verdict. The three appendices each have explicit grep/read steps that scope to specific files, not whole-tree scans.

A secondary risk is **the human-decision step's three-gate flow getting truncated**. If the human responds only to Decision 1 and the orchestrator proceeds without Decisions 2 and 3, the lesson recommendations and template catalogue updates are silently dropped. The human-decision prompt's "After All Three Decisions" section names this explicitly; the orchestrator's dispatch must wait for all three.

A tertiary risk is **the review-fix step running when it shouldn't**. If Decision 1 is APPROVE AND Decisions 2 and 3 have no recommendations, the review-fix step should be SKIPPED. The orchestrator's routing logic decides this; the prompt names the condition explicitly in the human-decision template's "After All Three Decisions" section.

A quaternary risk is **the documentation step using the wrong template**. `documentation/review.md` is the right template for review tasks; `documentation/standard.md` or `documentation/deviation.md` would have the wrong context contract (no `review_handoff` / `human_decision_handoff` / `review_fix_handoff` fields). The task's `manifest.yaml` names the template explicitly; the orchestrator's dispatch step reads the manifest.

Risk overall is moderate-low. The phase review discipline is mature (`wpi-1-review` and `wpi-2-review` both ran cleanly); the three appendices are precedented (Phase 2's review used a similar three-appendix shape). The main uncertainty is the reviewer's context budget — if the budget saturates, the reviewer's verdict may be under-grounded in evidence and the human-decision step would have to compensate.
