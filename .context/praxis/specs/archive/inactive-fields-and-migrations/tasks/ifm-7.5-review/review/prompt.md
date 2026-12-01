# Review — ifm-7.5-review: Phase 7.5 review

You are the review agent for Phase 7.5 of the `inactive-fields-and-migrations` spec. This prompt adapts `.context/praxis/templates/review/phase-review.md` — read that template in full and follow its discipline. The three-section spine (Section 1 / Section 2 / Section 3) is NON-NEGOTIABLE; honour the Output Format scaffold verbatim. The phase-specific additions below LAYER ON TOP of the spine; they do not replace it.

## Phase 7.5 context

Phase 7.5 was authored after Phase 7 review closed, in response to FIVE manual-test findings (MT-1..MT-5) the user surfaced by running the live free + premium docker site. Six tasks composed the phase:

- **ifm-7.5-1 (4hr)** — TS edit-time recursive migration application via reconcileFields descent. MT-4's TS side. Architectural anchor: lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5).
- **ifm-7.5-2 (4hr)** — PHP mass-migration recursive descent for apply / apply-all section-scope handlers. MT-4's PHP side. Same architectural anchor.
- **ifm-7.5-3 (2hr)** — Mass-migration handle dropdown replacing free-text input. MT-3.
- **ifm-7.5-4 (30min)** — Clipboard primitive fix in InactiveFieldsPanel. MT-2.
- **ifm-7.5-5 (30min)** — Cosmetic accordion fix + remove usage button from content editor. MT-1 + MT-5 batched.
- **ifm-7.5-review (this task)** — Phase 7.5 review with human-in-the-loop remediation.

The phase's origin is captured in `tasks/ifm-7-review/handoffs/human-decision-result-1.md` (Decision 1 — Out of scope for review-fix, routed to Phase 7.5). The canonical reproduction document is `manual-test-reproduction.md` at the spec root.

## Phase 7.5 Focus Areas (load-bearing checks on top of the spine)

These are the phase-specific concerns the spine's general dimensions might under-surface. They map into Section 1 (code findings), Section 2 (lessons), Section 3 (templates), or the Phase-Specific Analyses appendices per the spine's contract.

### 1. MT-4 recursive-descent architectural anchor (most load-bearing)

Lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) was authored at the close of Phase 7 review specifically as Phase 7.5's anchor. The lesson states: section instances live wherever the page-type config places them; any feature consuming section data must mirror reconcileFields' discriminator-driven descent; do NOT enumerate paths or path-find-then-loop.

Verify on BOTH sides:

- **TS side (ifm-7.5-1)**: read the new walker (Option A inline in reconcileFields/reconcileSection, or Option B sibling walker file under `src/lib/migrations/`). Confirm:
  - Descent is driven by `field.type` discriminator at each level (`sections`, `children`, `tabs`, leaf).
  - No hardcoded path segments (`page_tabs`, `content_tab`, `content` strings — grep `rg -F`).
  - The walker visits every section instance reconcileFields would visit, and at each match invokes `migrateAfterReconcile` against the section's `(values, lostValues, sectionConfig.fields, sectionConfig.migrations)`.
  - Failures-buffer `sectionPath` is threaded meaningfully at depth, not `[]`.

- **PHP side (ifm-7.5-2)**: read the new walker (Option A shared helper class under `WCEPro\Migrations\`, or Option B inlined into the three handlers). Confirm:
  - Same discriminator-driven descent; no hardcoded path segments.
  - All three handlers (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`) use the same descent shape; symmetry is preserved.
  - The walker writes back at the section-instance depth, not flattened to top level.
  - PendingChange `sectionId` and `templatePath` are threaded from the section instance at depth, not synthesised.

If either walker enumerates paths or uses hardcoded `page_tabs`/`content_tab`/`content` strings, flag as Critical — the lesson is the load-bearing constraint and any path-find-then-loop walker is a silent-regression risk for every future wrapper field-type.

If the two walkers diverge in WHICH section instances they visit (i.e., given the same config tree + `_wce_data`, the TS walker fires migrations for sections the PHP walker skips, or vice versa), flag as High — the asymmetry undermines operator-trust in the mass-migration page reflecting edit-time behaviour. Use Appendix B (Cross-Source Walker Consistency Audit) to record the side-by-side analysis.

### 2. Live regression fixture verification

The user preserved `header-5.yaml` (with field renames + two migration rules) and posts 222 / 224 on the premium docker site (`wp-component-editor.dev.tom-hopkins.com`) as the canonical regression fixture. The DO-NOT-REVERT bindings were in every Phase 7.5 task's `live-fixture.md`.

Confirm at runtime:

- `header-5.yaml` still has both field renames (`heading → header`, `primary_button_text → primary_button_text_2`) AND the migrations block.
- Posts 222 / 224 still exist on the premium docker site with their original `_wce_data` payloads (or with post-7.5-1-migration values if edit-time migration fired — either state is acceptable; what matters is the posts weren't deleted or wiped).
- After Phase 7.5 lands, manually reload post 222's editor (or 224): the InactiveFieldsPanel inside the header-5 section should be empty (migrations consumed the orphans).
- After Phase 7.5 lands, manually invoke `/wce/v1/migrations/preview?section=header-5` on the premium docker site OR via the Mass Migration admin page: the response should contain PendingChange entries (no longer "no migrations").

Record this verification in Appendix C (Live Regression Fixture Re-Verification). If either symptom persists, that's a Critical finding — the load-bearing acceptance criterion for the phase is unmet.

### 3. MT-2 / MT-3 / MT-1 / MT-5 acceptance

- **MT-2 (ifm-7.5-4)** — clipboard contract: string values land as raw strings (no `"..."` wrapping); objects/arrays as JSON. Read `InactiveFieldsPanel.tsx`'s clipboard handler and the unit tests. Each branch (string, number, boolean, null, object, array) has test coverage.
- **MT-3 (ifm-7.5-3)** — section-scope dropdown sourced from `/wce/v1/usage/sections-ranked`, filtered to `is_global === 0`. Content-type scope still uses free-text input. Portal-container threaded for Radix Select. Multi-layer Playwright spec.
- **MT-1 (ifm-7.5-5 sub-task A)** — Inactive Fields accordion has visible bottom border. Shared accordion primitive untouched. Fix at call site only.
- **MT-5 (ifm-7.5-5 sub-task B)** — Usage button removed from ComponentCard; UsageListPopup import removed; obsolete tests deleted or refactored.

For each, flag any incomplete implementation or missing test coverage in Section 1 at the appropriate severity.

### 4. Deviation budget reconciliation

Phase 7's deviation tracking at the start of Phase 7.5: `current_count: 22` across `tasks_with_deviations: [ifm-2-1, ifm-3-2, ifm-5-2, ifm-6-1, ifm-6-2, ifm-7-1, ifm-7-2]` — well over the expected rate (3 per 10 tasks; 22 across 23 tasks at Phase 7 close).

Phase 7.5 added 6 tasks. Compare the post-phase deviation count against the rate-corrected expectation:

- If the rate normalised (e.g., Phase 7.5 added ≤2 new budget-counted deviations), note as a positive process observation in Section 1's Process Observations.
- If the rate continued to overflow (e.g., Phase 7.5 added 3+ budget-counted deviations), surface in Section 1 Process Observations as a meta-finding: are the deviation budgets calibrated correctly, or is the spec systematically under-scoped at task-creation time?

Record the counts and the analysis in Appendix D (Deviation Budget Reconciliation).

### 5. Architectural lesson reinforcement

`section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) was authored at Phase 7 review's close. Now that both TS and PHP walkers exist and pass tests, the lesson has been concretely validated by application.

Consider in Section 2 (Lesson Recommendations):

- Is weight 5 still calibrated correctly? (Probably yes — the lesson prevented a future silent-regression class.)
- Does the lesson detail file need refinement based on what was actually built? (Cross-source-walker symmetry is now a documented sub-discipline — surface it.)
- Should a sibling lesson capture "shared-helper-vs-inline decision rationale for cross-callsite descents"? (If the generator's Approach Decision in ifm-7.5-2 produced reusable rationale, codify it.)

### 6. Cross-task contract-shift coherence — auto-submit asymmetry (load-bearing UX check)

ifm-7.5-3's prompt offered an optional UX refinement: on dropdown selection, automatically submit the preview (skip the explicit Preview button click). The refinement was deliberately scoped to **section scope only** — content-type scope still uses the free-text input where auto-submit would be premature.

Read ifm-7.5-3's `handoffs/generator-result.md` first to determine whether auto-submit-on-select was implemented. If it was, this check is **mandatory** (not optional):

- **Asymmetry check**: in the live editor, switch from section scope (auto-submits on dropdown selection) to content-type scope (requires explicit Preview click) and back. Verify there is no operator-facing confusion — e.g., the Preview button visibly disabling/enabling, a status indicator clarifying the difference, or the button label changing. If the asymmetry is silent (button looks identical in both modes but only fires in one), surface as a Section 1 **Medium** finding.
- **Preview button presence check (section scope)**: if auto-submit landed, is the Preview button still rendered? If yes, the button is functionally redundant in section scope (click does the same thing as selection). Acceptable, but surface as a Section 1 **Low** finding so future work can decide whether to hide the button when auto-submit is active.
- **Test parity check**: the Playwright spec for the dropdown should exercise both flows in the same test file — dropdown selection alone (auto-submit) AND dropdown selection plus explicit Preview click (legacy flow). If only one is tested, surface as a Section 1 **Low** finding for follow-up.

If auto-submit was NOT implemented, this entire check is N/A — record "Auto-submit not implemented; check N/A" in the report and skip.

### 7. Process observations across the six tasks

Read all six `process-reflection-generator.md`, `process-reflection-evaluator.md`, and `process-reflection-documentation.md` files in the phase. Aggregate per the spine's Process Observations sub-section (under Section 1). Look especially for:

- Iteration counts per task (Phase 7's average was 2 iterations; Phase 7.5 target is closer to 1).
- Predecessor-handoff-read friction (did the generators actually re-read the handoffs as `handoff-runtime-read` weight 5 prescribes?).
- Bundle-rebuild-precondition violations (any generator that dispatched Playwright without rebuilding?).
- Test-failures-never-out-of-scope adherence (any "baseline failure passed through"? Should be zero).

## Validation Commands to Run

Per `config/commands.json`:

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build:free
cd /data/projects/wp-component-editor/ && npm run build:premium
cd /data/projects/wp-component-editor/ && make test
```

Record each in the Validation Results table per the spine's scaffold. PHP test (`make test`) is required because Phase 7.5 includes PHP changes (ifm-7.5-2).

## Phase 7.5-Specific Analyses (appendices)

These appendices render AFTER Section 3 and BEFORE the final `## Recommendation`, under the heading `## Phase 7.5-Specific Analyses`. Each is a named subsection (e.g., `### Appendix A: MT-4 Architectural-Anchor Verification`). The spine's `## Phase {N}-Specific Analyses` placeholder is the canonical insertion point.

- **Appendix A: MT-4 Architectural-Anchor Verification** — TS walker descent shape side-by-side with PHP walker descent shape; both compared against `reconcileFields`' descent in `src/lib/sectionsDataLayer.ts:245-389`. Verdict per side (MET / UNMET / PARTIAL) with cited evidence (file:line refs from the diff).
- **Appendix B: Cross-Source Walker Consistency Audit** — given the same input (a config tree + `_wce_data` tree, e.g., `main.yaml`'s tabs-based shape + post 222's `_wce_data`), do both walkers visit the same set of section instances? If divergence found, classify (TS visits more / PHP visits more / both miss) and severity. The parity-cases.json fixture pins the RUNNER contract; this appendix verifies the WALKER contract on each side independently.
- **Appendix C: Live Regression Fixture Re-Verification** — manual reload of post 222 and 224 on the premium docker site; assert (a) InactiveFieldsPanel inside the header-5 section is empty post-load; (b) Mass Migration page returns PendingChanges for handle `header-5` (not "no migrations"). Verdict: MET / UNMET. Include screenshots if practical (saved under `handoffs/screenshots/`).
- **Appendix D: Deviation Budget Reconciliation** — count of Phase 7.5 deviations (budget-counted only) added to `tasks/index.yaml.meta.deviation_tracking.current_count`. Pre-phase vs post-phase delta. Per-task contribution. Meta-observation: is the deviation rate normalising or continuing to overflow?

Omit any appendix that turns out empty (e.g., if no live-fixture re-verification was practical for reviewer, document the gap and skip Appendix C).

## Output

Save the report to `{{spec_path}}/reviews/phase-7.5-review.md`. If a previous review exists (re-review pass after review-fix), save to `phase-7.5-re-review.md` instead. Follow the spine's Output Format scaffold verbatim — the three-section spine is non-negotiable. The Phase 7.5 Focus Areas above are guidance for WHAT to look for; the spine is the contract for HOW to report.

Write `handoffs/review-result.md` with the report content (or a pointer to it). The `human-decision.md` script the orchestrator runs next consumes Sections 1, 2, 3 of your output as the three sequential decision gates' content.
