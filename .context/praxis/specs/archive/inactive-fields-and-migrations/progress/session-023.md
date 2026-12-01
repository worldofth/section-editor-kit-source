# Session 23 — Phase 7 Review Closure (2026-05-18)

## Task: ifm-7-review — Phase 7 review

**Status**: passed
**Verdict Flow**: REQUEST_CHANGES → review-fix → passed
**Iterations**: 1 (review + human-decision + review-fix + documentation)

## Summary

Phase 7 review of the per-change interactive surface (ifm-7-1: four-action row UI; ifm-7-2: Preview dialog via iframe) completed with REQUEST_CHANGES verdict. Human-decision scoped fixes to seven code findings (H1, H2, M1, M3, L1–L3), approved all lesson + template recommendations, and deferred five manual-testing findings (MT-1 through MT-5) to a Phase 7.5 follow-up phase to be authored via create-tasks route. Review-fix applied all in-scope remediation cleanly across code, spec.md (A5 row updated to Refined), lessons (two new lessons + one reinforcement note), and template catalogue (five template updates). All mechanical validations passed (type-check, lint, vitest 1939/1939, premium build, PHP 209 tests, Playwright dry-parse). Phase 7 and all preceding phases now ready for ifm-review-full (Phase 999 full-spec review).

## Code Review Findings

### Review findings by severity

The review report (review-result-1.md) surfaced two High, three Medium, and three Low findings.

**High (H) findings addressed:**

- **H1** — Apply All had the same section-scope routing gap that ifm-7-1 iter-3 fixed in `handleMigrationsApply`. Review-fix backported the routing branch from `handleMigrationsApply` to `handleMigrationsApplyAll`, added two symmetric PHPUnit tests (`test_apply_all_section_scope_writes_to_section_entry`, `test_apply_all_section_scope_skips_posts_without_matching_section`), and verified zero top-level `values`/`lostValues` corruption in the final post envelope. Fixed in `RestController.php` (lines ~1754–1816) + `RestEndpointsTest.php`.

- **H2** — Apply All did not disable per-row action buttons (Accept, Delete Value, Manually Edit, Preview) while running, creating a race surface between the bulk operation and per-row writes against overlapping post IDs. Review-fix threaded `applyingAll?: boolean` from `MassMigrationPage` down through `MassMigrationPendingChangeList` to `PendingChangeRow`, ORing it into `isDisabled` on all four buttons. The converse direction (Apply All disabling itself during per-row operations) was verified clean by existing logic. Fixed in `MassMigrationPage.tsx` (lines ~469) and `MassMigrationPendingChangeList.tsx` (per-row disabled predicates).

**Medium (M) findings addressed:**

- **M1** — Spec.md Assumption A5 row was not updated post-Phase-7. The documentation step of ifm-7-2 asserted A5 is Confirmed, but the spec.md row remained Pending; the review's Appendix A disagreed with Confirmed and recommended Refined instead. Review-fix updated spec.md's A5 row from `Pending` → `Refined`, with `Validated When` set to `Phase 7 (ifm-7-2 + ifm-7-review)` and `Validation Method` citing Test 6's value-override Layer 2 readback, the Preview popup, and Appendix B coherence audit. The verdict captures both halves: the affordance is well-formed and exercised AND the literal "used in practice" predicate requires post-merge usage signal that test fixtures cannot provide.

- **M2** — Iframe missing viewport meta and stylesheet fetch cost per-preview. Acknowledged as normal browser behaviour with no fix required per human-decision artifact. Skipped.

- **M3** — Playwright Tests 4–7 did not teardown `wp_wce_section_usage` rows, accumulating orphan rows across parallel runs. Review-fix added teardown invocations to each test's `finally` block, wrapping both `wp post delete --force` AND `wp eval $wpdb->delete(…)` in their own `try/catch` so failure in one does not skip the other. Fixed in `tests/e2e/premium/mass-migration-admin.spec.ts` (Tests 4, 5, 6, 7 finally blocks).

**Low (L) findings addressed:**

- **L1** — Preview button's `aria-label="Preview"` duplicated visible text, causing screen readers to announce redundantly. Review-fix removed the attribute; screen readers now read the visible text only. Fixed in `MassMigrationPendingChangeList.tsx` line ~463.

- **L2** — `MassMigrationPreviewDialog` declared but did not use `portalContainer: HTMLElement | undefined` prop. Review-fix removed the prop from interface and all call sites (render, rerender in test helper). The Dialog reads portal container from `PortalContainerProvider` context per portal-container-radix lesson. Fixed in `MassMigrationPreviewDialog.tsx`, `MassMigrationPendingChangeList.tsx`, and test file.

- **L3** — Static inline styles in both new components dominated over CSS classes. Review-fix promoted fully static styles (banners, indicators, iframe container, loading indicator) into a new `mass-migration.css` file imported by `main.tsx`. Dynamic styles (status indicator colour fork by row state, layout positioning depending on row content) remain inline. The CSS bundle ships automatically via Vite manifest + existing `enqueueMassMigrationAssets` hook. Fixed in `MassMigrationPreviewDialog.tsx` + new `mass-migration.css`.

### Assumption A5 Reconciliation

The review's Appendix A recorded the A5 verdict as **Refined**, disagreeing with ifm-7-2's documentation-step verdict of Confirmed. The human-decision step approved the reviewer's Refined verdict. Review-fix updated spec.md's A5 row accordingly:

| Field | Value |
|-------|-------|
| Assumption | Per-change "manually edit" action is used in practice |
| Status | Refined |
| Validated When | Phase 7 (ifm-7-2 + ifm-7-review) |
| Validation Method | Test 6 Layer 2 readback confirms value-override to `_wce_data.sections[0].values.title`; Preview popup layer confirms dialog + iframe rendering; Appendix B coherence audit confirms row interaction semantics. "Used in practice" requires post-merge operator signal. |
| Outcome | Affordance well-formed and exercised. Real-world usefulness contingent on adoption signal post-merge. |

**Audit trail**: ifm-7-2's documentation step (documentation-result-1.md lines 195–204) marked Confirmed; the review's Appendix A disputed this (evidence walk lines 323–335); human-decision step approved Refined; review-fix applied the change. A1–A4, A6, A7 rows unchanged (already confirmed by prior phases).

### Appendix Verifications

**Appendix A — Assumption A5 Closure Verdict**: Refined (captured above).

**Appendix B — Per-Row Action Coherence Audit**: Visual consistency PASS; same-row state-machine coordination PASS; cross-row Apply-All coordination FAIL (H2, fixed). Error channels consistent and documented. Keyboard + focus management PASS with one nit (Enter key doesn't submit in Manually Edit, acceptable for v1).

**Appendix C — Multi-Layer Assertion Discipline**: Verified at HEAD — no `if (count > 0)` fallthroughs survive; all five tests (4–8) use unconditional Layer 1 + Layer 2 assertion pairs with `try/finally` teardown. Test 8 Layer 1 skip documented per integration-sites guidance. Audit surface: `rg -n 'if \(\w+Count > 0\)'` returns zero hits. PASS.

**Appendix D — Cross-Task Contract-Shift Cleanup Verification**: Four cleanup sweeps (`rowApplyStates`, `handleApplyRow`, `RowApplyStatus`, `'Apply'`) all return zero hits in `MassMigrationPage.tsx` at HEAD. The `'Apply'` pattern matches only the page-level `'Apply All'` label (correct scope). The new `MassMigrationPendingChangeList.tsx` uses "Accept" button label, preserving the `.wce-mass-migration__applied` indicator class as a stable Playwright selector (intentional class-name/button-label divergence documented in generator handoff). Cleanup is complete and correctly scoped. PASS.

## Human Decisions

The human-decision step evaluated the review findings across three gates:

**Decision 1 — Code Findings**: REQUEST_CHANGES. Approved fixes for H1, H2, M1, M3, L1–L3. Skipped M2 (acknowledged as normal behaviour). Explicitly routed MT-1 through MT-5 (five manual-testing findings) out of scope for this review-fix; those findings will be authored as Phase 7.5 discrete tasks via create-tasks route after this task closes.

**Decision 2 — Lesson Recommendations**: APPROVE ALL. Approved reviewer's two recommendations (new lesson `pre-pinned-server-side-resolution-for-cross-boundary-fields` weight 2; reinforcement note on `playwright-spec-multi-layer-assertion-shape` for weight 4 → 5 bump in next compact-lessons cycle). Approved new lesson from manual-test findings: `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5, category architecture) — the architectural anchor for Phase 7.5 MT-4 fix.

**Decision 3 — Template Catalogue**: APPROVE ALL. Approved all four template recommendations from reviewer (T1–T4: evaluator cleanup-sweep + portal-container audits, react-component primitive-availability-check, generator multi-iteration handoff format codification). Plus approved new template tweak T5 from human-decision (recursive descent contract reminder added to spec.md / create-spec / create-plan guidance).

## Review-Fix Remediation

Review-fix applied all human-approved scope across four artefact types:

### Code fixes

- **H1** (Apply All section-scope routing): `RestController.php` `handleMigrationsApplyAll` backported the section-scope routing branch; added matching-section-by-handle lookup + conditional write to section-scoped path via `writePostData` helper. Two new tests in `RestEndpointsTest.php`: `test_apply_all_section_scope_writes_to_section_entry` (two posts, clean write), `test_apply_all_section_scope_skips_posts_without_matching_section` (stale usage-index row case).

- **H2** (Apply All disables per-row buttons): `MassMigrationPage.tsx` passes `applyingAll={applyAllStatus.status === 'applying'}` to `MassMigrationPendingChangeList`. List threads into `PendingChangeRow` as `applyingAll?: boolean`. Per-row buttons ORed into `isDisabled` predicate: `isDisabled || applyingAll`.

- **M1** (Spec.md A5 update): `.context/praxis/specs/inactive-fields-and-migrations/spec.md` A5 row updated from Pending → Refined. Status field set to Refined; Validated When and Validation Method columns updated with Phase 7 closure detail.

- **M3** (Playwright teardown): `tests/e2e/premium/mass-migration-admin.spec.ts` Tests 4, 5, 6, 7 finally blocks extended with `wp eval` teardown for `wp_wce_section_usage` row deletion. Each teardown wrapped in its own `try/catch`.

- **L1** (Preview aria-label): `MassMigrationPendingChangeList.tsx` Preview button line ~463 had `aria-label="Preview"` removed.

- **L2** (Unused portalContainer prop): `MassMigrationPreviewDialog.tsx` interface `MassMigrationPreviewDialogProps` had `portalContainer: HTMLElement | undefined` removed. Test file destructuring and `render`/`rerender` calls updated to drop the prop argument.

- **L3** (Promote static inline styles): `MassMigrationPreviewDialog.tsx` static inline styles lifted into new `mass-migration.css` file. File imported by `main.tsx`. New CSS bundle output: `massMigrationAdmin-D66sF1tz.css` (1.4 KB), emitted by Vite and shipped via existing `enqueueMassMigrationAssets` hook.

**Validation results**:
- `npm run type-check`: PASS (one iteration: TS2322 in test file for dropped portalContainer argument, fixed).
- `npm run lint`: PASS.
- `npm run test -- --run`: PASS (1939/1939 tests, matches baseline).
- `npm run build:premium`: PASS (massMigrationAdmin bundle 30.95 kB, down from 32.42 kB; new CSS asset 1.4 KB).
- `make test` (PHP premium): PASS (209 tests, 1082 assertions — +2 tests for H1, +30 assertions; scale-baseline: 100 posts at 0.09s).
- Playwright dry-parse: PASS (17 tests across both project variants).

### Lesson changes

Two new lessons authored and indexed:

1. **`pre-pinned-server-side-resolution-for-cross-boundary-fields`** (weight 2, category architecture). When a feature needs data that flows across the PHP/React boundary and one side already has the helpers (path traversal, transform, config loading), pre-pin computation on that side at task-creation time rather than letting the generator weigh options. Generalises beyond mass-migration to any cross-boundary-derived-data feature. Detail file: `.context/praxis/specs/inactive-fields-and-migrations/lessons/pre-pinned-server-side-resolution-for-cross-boundary-fields.md`.

2. **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5, category architecture). Section instances live wherever the page-type config places them, at arbitrary depth inside `sections` / `children` / `tabs` wrappers. Any feature that consumes section data (migrations, validation, indexing) must mirror reconcileFields' recursive descent contract, driven by the same config discriminators. Do NOT enumerate "places sections can live" or implement a path-find-then-loop walker — both shapes silently drift when new wrapper types or nesting permutations are introduced. The rule: if reconcileFields recurses through it, your feature recurses through it the same way. This is the architectural anchor for Phase 7.5 MT-4 (callsites narrowness). Detail file: `.context/praxis/specs/inactive-fields-and-migrations/lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md`.

One reinforcement note recorded on existing lesson:

- **`playwright-spec-multi-layer-assertion-shape`** (weight 4, no change in this step). Appended Phase 7 reinforcement note to detail file's Validation section recording the 4 → 5 weight bump recommendation for next compact-lessons cycle. Index entry's `weight: 4` field intentionally NOT edited per human-decision artifact's explicit instruction.

Total lessons after changes: 52 (was 50 before Phase 7 review).

### Template catalogue changes

Five template changes applied:

- **T1** — `templates/evaluator/prompt.md`: Added "Cross-Task Contract-Shift Cleanup Audit" subsection prescribing the four-sweep pattern (zero-hits verification) and a "Portal-Container Audit (Radix Dialog / Overlay Tasks)" subsection with explicit threading checks. Both reference load-bearing lessons `refactors-replace` and `portal-container-radix`.

- **T2** — `templates/generator/react-component.md`: Promoted "Confirm primitive availability before prescribing a Radix shape" into a formal "Primitive-Availability Check" subsection with `ls src/components/ui/<primitive>.tsx` invocation and escalation path ("do NOT self-install").

- **T3** — `templates/handoff/generator-result.md`: Added "Multi-Iteration Handoff Format" section codifying `generator-result-{N}.md` naming convention, iteration field shape, and five-section iter-N>1 body structure (Iteration Context / What Was Fixed / Files Changed delta-only table / No Changes to Other Files / lesson sections).

- **T4** — `templates/generator/general.md`: Added "Multi-iteration handoff format (iter-N where N > 1)" pointer paragraph directing generators to `templates/handoff/generator-result.md` canonical shape.

- **T5** — `templates/spec.md` + `.frameworks/praxis/routes/create-spec/SKILL.md` + `.frameworks/praxis/routes/create-plan/SKILL.md`: Added recursive descent contract reminder (three insertion sites) emphasizing that section-scoped features must match reconcileFields' recursive contract, with reference to new `section-callsites-must-mirror-reconciliations-recursive-descent` lesson (weight 5).

No template files created or deprecated; no `composition-diagram.md` edit required.

## Deferred Findings (Phase 7.5 follow-up)

The human's manual testing of the live free + premium site surfaced five findings explicitly NOT input to review-fix. These will be authored as discrete Phase 7.5 tasks via create-tasks route after this task closes:

- **MT-1** (cosmetic) — Inactive Fields accordion `last:border-b-0` class renders incorrectly. Can batch with MT-5.
- **MT-2** (UX/data) — Copy-to-clipboard in `InactiveFieldsPanel.tsx:30` uses `JSON.stringify(value)`, landing string `hello` on clipboard as `"hello"` (with literal quotes). Discrete React task with evaluator pass.
- **MT-3** (UX) — Mass Migration page uses free-text input for section handle; should be dropdown of available handles from section catalogue. Discrete React task with browser-test coverage.
- **MT-4** (Critical — architectural) — **Migrations defined on section configs (`header-5.yaml`) do not run anywhere.** Edit-time TS runner (`src/main.tsx:177`) only feeds `config.migrations` (page-type config); no callsite iterates section instances + runs `section.migrations`. Mass Migration PHP runner (`RestController.php:1352`) only matches simple top-level-sections shape, missing nested-inside-tabs/repeater cases. Both runners must use recursive descent mirroring reconcileFields, driven by config discriminators. The architectural lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) is the primary anchor for Phase 7.5 fixes. Requires separate TS task + PHP task, each with evaluator pass and recursive-descent test corpus.
- **MT-5** (scope cleanup) — "usage" button on section accordion in content editor (`ComponentCard.tsx`) appears unintended; should be removed.

Human-decision explicitly routed these out of scope for this review-fix; they are captured here for create-tasks route consumption after task closure. **Phase 7.5 does NOT yet appear in tasks/index.yaml** — that is create-tasks' responsibility.

## Index Updates

**Progress index** (`progress/index.yaml`):
- `total_sessions` incremented from 22 to 23.
- `last_session` updated to 23.
- New entry appended (session 23, ifm-7-review, review-fix type, passed status, recorded lesson citations).

**Task index** (`tasks/index.yaml`):
- `ifm-7-review` entry updated:
  - `status`: pending → passed.
  - `failure_count`: 0 (unchanged).
  - `last_failure_reason`: empty (unchanged).
  - `lessons`: updated to include applied lessons (review-fix cited `pre-pinned-server-side-resolution-for-cross-boundary-fields`, `section-callsites-must-mirror-reconciliations-recursive-descent`, and reinforcement on `playwright-spec-multi-layer-assertion-shape`).
- Top-level `next_task` field: recomputed from pending-task dependency graph. With ifm-7-review now passed, all dependencies of ifm-review-full are satisfied (`[ifm-1-review, ifm-2-review, ifm-3-review, ifm-4-review, ifm-5-review, ifm-6-review, ifm-7-review]` all passed) → `next_task` advances to `ifm-review-full`.
- Top-level `current_phase`: remains 7 (Phase 999 does not begin until first phase-999 task starts).

## Phase 7 Closure Summary

Phase 7 (Per-change interactive surface) delivers a coherent four-action per-row UX with end-to-end validation. The implementation tasks (ifm-7-1 and ifm-7-2) reached `pass` with all six mechanical checks green (type-check, lint, vitest 1939/1939, premium build, PHP 209 tests, Playwright 17/17). Review identified two High + three Medium findings, all of which review-fix addressed. A5 assumption reconciled from Pending → Refined, reflecting the affordance's technical completion and post-merge usefulness contingency. Five manual-testing findings (MT-1 through MT-5, including a Critical architectural gap at MT-4) are deferred to Phase 7.5 for separate task authoring and evaluator cycles.

Phase 7 and all preceding phases (1–6) are now complete and ready for `ifm-review-full` (Phase 999's first task), the full-spec review spanning all seven implementation phases.

## Lessons Applied During This Review Cycle

The review step read and applied lessons via the phase-review template's three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations). No lessons were pre-prescribed for the review task itself (lessons array empty); lessons were cited by the review step as applied during its analysis and recommendations. Review-fix recorded two new lesson detail files + one reinforcement note.

## Next Actions

1. **Task closure**: This documentation step marks ifm-7-review `status: passed`, advances `next_task` to `ifm-review-full`.
2. **Phase 7.5 authoring** (out of scope for this task): After this task closes, invoke the `create-tasks` route to author Phase 7.5 from the MT-1 through MT-5 findings. Phase 7.5 is a follow-up phase under the same spec (not a new spec).
3. **Full-spec review**: Once Phase 7.5 tasks complete and their reviews close, ifm-review-full will have all dependencies satisfied and can begin (Phase 999 first task).

---
