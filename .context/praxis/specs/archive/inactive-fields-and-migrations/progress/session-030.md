# Session 30 — Phase 7.5 Review Closure (2026-05-19)

## Task: ifm-7.5-review — Phase 7.5 review

**Status**: passed
**Verdict Flow**: REQUEST_CHANGES → review-fix → passed
**Iterations**: 1 (review + human-decision + review-fix + documentation)

## Summary

Phase 7.5 review of the manual-testing fixes (MT-1..MT-5 from Phase 7 review) completed with REQUEST_CHANGES verdict. Human-decision scoped fixes to seven code findings (NEW-1, M1, M2, M3, M5, L3; six skipped), approved all lesson + template recommendations, and authorized a scope-expanded M3 fix. Review-fix applied all in-scope remediation cleanly across code, tests, lessons (three new/updated), and templates (three updated). All mechanical validations passed (type-check, lint, vitest 1958/1958, premium build, PHP 406+223 tests). Phase 7.5 and all preceding phases now ready for ifm-review-full (Phase 999 full-spec review).

## Code Review Findings

### Review findings by severity

The review report (review-result-1.md → phase-7.5-review.md) surfaced 0 Critical, 0 High, 5 Medium, and 4 Low findings. NEW-1 (new finding raised by reviewer at decision time) was severity High. Human-decision approved six findings for review-fix (NEW-1, M1, M2, M3, M5, L3) and explicitly skipped M4, L1, L2, L4.

**High (H) findings addressed:**

- **NEW-1** — Mass-migration per-instance preview iframe renders unstyled HTML. Reviewer's own manual testing discovered that the srcdoc-with-stylesheet-link strategy (theme-stylesheet-url global variable) doesn't capture the full Vite-emitted CSS (multiple sheets + bundled fonts + inline tokens). Review-fix extended `/wce-preview/{postId}/fragments` endpoint with optional `include_envelope: true` parameter, returning both the fragment AND the `wp_head()` + `wp_footer()` output to form a complete document. React side now requests the envelope, wraps the fragment between `head` and `bodyEnd` strings, and updates iframe sandbox to `allow-scripts allow-same-origin` so theme Vite JS executes. Backward compatible: existing callers see no change. Fixed in `PreviewController.php` + `MassMigrationPreviewDialog.tsx` + PHPUnit + vitest.

**Medium (M) findings addressed:**

- **M1** — Walker depth-guard documentation. Added a `Depth-guard discipline` header paragraph to `migrateFieldsLevel` (TS) and `SectionDescent::collectSectionInstances` (PHP), documenting that descent depth is bounded by human-authored config-tree depth, no explicit max-depth guard is enforced because reconcileFields doesn't enforce one either, and structural properties (config-tree-driven termination, no shared references in YAML-materialised config) prevent infinite loops.

- **M2** — `setAtPath` empty-path / empty-rest no-op. Added PHPUnit test class `SectionDescentTest.php` with three focused tests: `test_setAtPath_empty_path_is_a_noop_returning_data_unchanged`, `test_setAtPath_single_segment_path_is_a_noop`, `test_setAtPath_two_segment_path_writes_to_instance_entry` (contrast). No production-code change.

- **M3** — Per-instance failure surfacing (EXPANDED). Human-decision expanded M3 scope from "surface sectionPath in failures" to "per-instance OPTIONS: show a separate PendingChange row per section instance." Review-fix implemented per-instance PendingChange structure: PendingChange shape gained `sectionPath` field; apply REST endpoint accepts `section_path` to target a single instance; React row keys include `sectionId` so multiple instances render as distinct rows; per-row Apply/Delete/Edit send `section_path`. Per-instance failure tagging added to preview, apply, and apply-all handlers. New PHPUnit tests: `test_apply_with_section_path_targets_single_instance_when_multiple_instances_present`, `test_apply_with_unknown_section_path_returns_404`, enhanced `test_preview_multiple_instances_same_depth_each_independent`. Vitest tests updated for sectionPath. Scope-fit assessment (per human-decision contract): change was localised to RestController.php + 2 React files + tests; no architectural restructuring; no Phase 999 carve required; fit cleanly within existing PHP `collectPreviewEntriesForPost` per-instance loop and React row-key structure.

- **M5** — TS walker unmatched-config preservation comment. Added multi-line comment at `migrateSections.ts:67` explaining intentional orphaned-section preservation and the reconcileFields-vs-walker semantic split.

**Low (L) findings addressed:**

- **L3** — `MassMigrationPage.tsx:437` complex disabled expression. Extracted to module-level `isPreviewDisabledForSectionScope({ scopeType, sectionsError, sectionsLoading, scopeHandle })` with per-clause comment explaining each signal.

**Findings explicitly skipped (human-decision contract):**

- **M4** — `resolveScopeResources` phpstan type annotation. Pre-existing pattern; deferred per human-decision.
- **L1** — `SectionDescent.php:229` docblock example. Concrete examples preferred per reviewer; skipped.
- **L2** — `SectionHandleSelect.tsx` inline styles. Skipped per human-decision (L2 falls under lower-priority cosmetic improvements).
- **L4** — Auto-submit asymmetry check. N/A (auto-submit not implemented in ifm-7.5-3); skipped.

### Appendix Verifications

**Appendix A — Architectural-Anchor Verification**: TS walker `migrateFieldsLevel` and PHP walker `SectionDescent::collectSectionInstances` both recurse driven by `field.type` discriminator at every level; `rg -F 'page_tabs' src/lib/migrations/migrateSections.ts` and `rg -F 'page_tabs' SectionDescent.php` both return zero hits (no hardcoded path segments). Verdict: **MET** on all four checks (discriminator-driven descent, no hardcoded paths, visits every instance, sectionPath threaded meaningfully).

**Appendix B — Cross-Source Walker Consistency Audit**: Given live regression fixture (config tree `page_tabs → content_tab → content[]` with `header-5` instance and post 222/224 `_wce_data` snapshot), do TS and PHP walkers visit the same section instance set? Both walkers, given the same config tree and `_wce_data`, visit the same set of section instances. Verdict: **SYMMETRIC** per the lesson's "cross-source walker contract" sub-discipline.

**Appendix C — Live Regression Fixture Re-Verification**: Reviewer did not have live access; source-evidence verification completed (header-5.yaml DO-NOT-REVERT fixture present and well-formed). Live agent-browser verification against posts 222/224 recommended for human-decision step before final closure. Verdict: **PARTIAL** (source-evidence complete; live-runtime evidence deferred to human-decision step).

**Appendix D — Deviation Budget Reconciliation**: Pre-Phase-7.5 count: 22. Phase 7.5 added 2 budget-counted deviations (ifm-7.5-1: extended `migrateAfterReconcile` with optional `sectionPath`, Playwright spec carved out mid-task; ifm-7.5-e2e-1: mu-plugin `exclude_from_search: false` discovery). Post-Phase-7.5 count: 24 (0.33 per task vs expected 0.30). Verdict: **ON-BUDGET** — phase normalised the deviation rate relative to Phase 7's overflow (9 / 2 tasks).

## Human Decisions

The human-decision step evaluated the review findings across three gates:

**Decision 1 — Code Findings**: REQUEST_CHANGES. Approved fixes for NEW-1, M1, M2, M3 (scope expanded), M5, L3. Skipped M4, L1, L2, L4 per explicit contract.

**Decision 2 — Lesson Recommendations**: APPROVE ALL. Approved three lesson actions: L-Rec-1 (refine `section-callsites-must-mirror-reconciliations-recursive-descent` with cross-source walker symmetry sub-discipline, weight unchanged 5); L-Rec-2 (author new lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 3, category process); L-Rec-3 (author new lesson `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`, weight 2, category architecture).

**Decision 3 — Template Catalogue**: APPROVE ALL. Approved three template changes: T1 (add Playwright-vs-agent-browser gating guidance to `playwright-spec-multi-layer.md` and create-tasks skill); T2 (add VERIFY-AT-RUNTIME claims section to `predecessor-output.md`); T3 (add project-name verification step to `evaluator/prompt.md`).

## Review-Fix Remediation

Review-fix applied all human-approved scope across code, tests, lessons, and templates.

### Code and test fixes

- **NEW-1** extended `/wce-preview/{postId}/fragments` with optional page envelope (PreviewController.php), updated react iframe consumer to request envelope and compose full document (MassMigrationPreviewDialog.tsx), upgraded sandbox to `allow-scripts allow-same-origin`, added PHPUnit + vitest envelope coverage.
- **M1** added depth-guard header paragraphs to both walker entrypoints (migrateSections.ts, SectionDescent.php).
- **M2** authored SectionDescentTest.php with three focused empty-path / single-segment / two-segment tests.
- **M3** extended PendingChange shape with sectionPath; updated apply endpoint to accept section_path parameter for per-instance targeting; updated React row keys to include sectionId; per-row Apply/Delete/Edit now send section_path; added per-instance failure tagging to preview/apply/apply-all handlers; extended PHPUnit + vitest with per-instance assertions and new tests.
- **M5** added orphaned-section preservation comment at migrateSections.ts:67.
- **L3** extracted isPreviewDisabledForSectionScope helper with per-clause comments.

All six validation gates passed (type-check, lint, vitest 1958/1958 [+1 new test], build:free, build:premium, make test 406+223 [+2 free PreviewControllerTest, +5 premium SectionDescent+RestEndpointsDescent]).

### Lesson changes

Three lesson changes applied:

1. **L-Rec-1 (Refine)**: Enhanced `section-callsites-must-mirror-reconciliations-recursive-descent.md` detail file with a Cross-source walker symmetry sub-discipline paragraph documenting that when descent is implemented in two sources (TS + PHP, or any cross-language pair), both walkers visit the same set of section instances given the same config tree and `_wce_data`. Weight unchanged (5). Index summary updated with sub-discipline mention.

2. **L-Rec-2 (New)**: Authored `live-user-reproductions-belong-to-agent-browser-not-playwright.md` (weight 3, category process). The user-feedback rule (captured in user memory as `feedback_live_repro_use_agent_browser.md`) is now load-bearing for Phase 7.5: ifm-7.5-1 burned three iterations on Playwright fixture mechanics before user intervention carved the spec to ifm-7.5-e2e-1. Rule: when a task's acceptance criterion is "validate against named live-site post(s) with DO-NOT-REVERT markers," agent-browser is the browser-gate; Playwright regression specs are separate downstream tasks running against synthetic fixtures. Registered in lessons/index.yaml; total_lessons 52 → 54.

3. **L-Rec-3 (New)**: Authored `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents.md` (weight 2, category architecture). ifm-7.5-2's generator made the Option A (shared helper class) vs Option B (inline per handler) decision cleanly at iter-1 with rationale tied to the anchor lesson. The decision-rationale pattern is reusable for any cross-callsite descent task. Registered in lessons/index.yaml.

### Template changes

Three template changes applied:

1. **T1**: Added "Playwright vs agent-browser — Browser-Gate Pre-Check" section to `playwright-spec-multi-layer.md` and `.frameworks/praxis/routes/create-tasks/SKILL.md`. Pre-pins agent-browser for live-site-reproduction tasks, Playwright for synthetic-fixture regression specs.

2. **T2**: Added `### VERIFY-AT-RUNTIME claims` section to `predecessor-output.md` with shape, three-bullet format (Claim, Cited source, How to verify), worked example from ifm-7.5-3 (PortalContainerProvider claim), and counter-example boundary.

3. **T3**: Added step `0. Project-name verification` to `evaluator/prompt.md` Pre-Dispatch Environmental Checks section. Reads `playwright.config.ts` before any playwright dispatch to confirm named project exists. Prevents evaluator-prompt bugs like `--project=premium` (nonexistent).

## Index Updates

**Progress index** (`progress/index.yaml`):
- `total_sessions` incremented from 29 to 30.
- `last_session` updated to 30.
- New entry appended (session 30, ifm-7.5-review, review-fix type, passed status, recorded lesson citations for L-Rec-1/2/3).

**Task index** (`tasks/index.yaml`):
- `ifm-7.5-review` entry updated:
  - `status`: pending → passed.
  - `failure_count`: 0 (unchanged).
  - `last_failure_reason`: empty (unchanged).
  - `lessons`: updated with L-Rec-1 (section-callsites-must-mirror-reconciliations-recursive-descent), L-Rec-2 (live-user-reproductions-belong-to-agent-browser-not-playwright), L-Rec-3 (shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents).
  - `deviations`: updated with any review-fix-introduced budget-counted deviations (none expected; review-fix scope was approved findings + lessons/templates, not new feature work).
- Top-level `next_task` field: advanced to `ifm-review-full` (all Phase 7.5 tasks now passed; all dependencies of ifm-review-full satisfied).
- Top-level `current_phase`: advanced to `999` (Phase 7.5 closing cleanly; Phase 999 begins).
- Top-level `meta.deviation_tracking.current_count`: unchanged (24) — review-fix applied only approved findings, lessons, and templates; no new deviations.
- Top-level `meta.deviation_tracking.tasks_with_deviations`: unchanged (ifm-7.5-review has no deviations of its own; only ifm-7.5-1 and ifm-7.5-e2e-1 carry Phase 7.5 deviations).

## Phase 7.5 Closure Summary

Phase 7.5 cleanly closes the five manual-testing findings (MT-1..MT-5) the user surfaced after Phase 7 review by running the live free + premium docker site. Six tasks were dispatched:

- **ifm-7.5-1** — TS edit-time recursive walker with anchor lesson validation and 4-iteration run (Playwright mechanics friction → carved to ifm-7.5-e2e-1).
- **ifm-7.5-2** — PHP `SectionDescent` shared helper, one-shot landing, anchor lesson applied cleanly.
- **ifm-7.5-3** — `SectionHandleSelect` dropdown, 2-iteration close (iter-1 briefing inaccuracy caught at runtime per handoff-runtime-read lesson).
- **ifm-7.5-4** — Clipboard serialisation fix, 2-iteration close (iter-1 branch coverage gap, iter-2 added missing branches).
- **ifm-7.5-5** — Cosmetic + scope cleanup, one-shot landing.
- **ifm-7.5-e2e-1** — Playwright regression spec carved out mid-ifm-7.5-1, one-shot landing.

Review identified 0 Critical + 0 High + 5 Medium + 4 Low findings, plus NEW-1 (High, discovered at decision time). Review-fix addressed 6 of 9 findings (NEW-1, M1, M2, M3-expanded, M5, L3); explicitly skipped 3 (M4, L1, L2) per human-decision contract; L4 is N/A.

Deviation rate normalised (0.33/task vs 0.30 expected) after Phase 7's overflow (0.45/task). Architectural anchor `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) concretely validated by both TS and PHP walkers. Three new lessons authored/updated; three templates enhanced. All six validation gates green (type-check, lint, vitest 1958/1958, build:free, build:premium, make test 629/629 PHP).

Phase 7.5 and all preceding phases (1–7) are now complete and ready for `ifm-review-full` (Phase 999's first task), the full-spec review spanning all eight implementation phases (1–7 + 7.5).

## Lessons Applied During This Review Cycle

The review step read and applied lessons via the phase-review template's three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations). Review-fix recorded three lesson changes (one reinforcement, two new detail files; total_lessons 52 → 54). No lessons were pre-prescribed for the review task itself.

## Next Actions

1. **Task closure**: This documentation step marks ifm-7.5-review `status: passed`, advances `next_task` to `ifm-review-full`, and sets `current_phase: 999`.
2. **Full-spec review**: ifm-review-full (Phase 999 first task) now has all dependencies satisfied (all phase reviews 1–7.5 passed); it can begin.
3. **Spec completion**: ifm-final (Phase 999 second task) will run after ifm-review-full closes, removing the spec from active and adding to completed.

---
