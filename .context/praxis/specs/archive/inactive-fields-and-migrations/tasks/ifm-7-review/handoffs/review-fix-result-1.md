# Review Fix Result — Phase 7 Review (ifm-7-review)

**Iteration**: 1
**Verdict**: complete
**Date**: 2026-05-18

## Scope

Applied the bounded review-fix scope from the human-decision-result-1.md artifact:

- **Code** (review-subagent findings only): H1, H2, M1, M3, L1, L2, L3.
- **Lessons**: two new lesson detail files + index entries; one reinforcement note recorded on `playwright-spec-multi-layer-assertion-shape` (weight unchanged, queued for compact-lessons bump).
- **Templates**: T1 (cleanup-sweep + portal-container audits in evaluator/prompt.md), T2 (primitive-availability-check in generator/react-component.md), T3 (multi-iteration handoff format codified), T4 (multi-iteration handoff pointer added to generator/general.md), T5 (recursive descent contract reminder added to spec/create-spec/create-plan).

**MT-1 through MT-5 explicitly out of scope** — these are routed to Phase 7.5 via create-tasks after this task closes. No MT-* code was touched.

**M2 skipped** — acknowledged as normal browser behaviour per the human-decision artifact.

## Findings Addressed

| Severity | ID | Status | Files Touched | Summary |
|---|---|---|---|---|
| High | H1 | Fixed | `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`, `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` | Backported the section-scope routing branch from `handleMigrationsApply` to `handleMigrationsApplyAll`. The new branch finds the matching section entry by handle, runs the migration against `sections[i].values`/`lostValues`, and writes back to the same in-place path via `writePostData` (preserving non-target sections and top-level keys). Posts that have no matching section entry are skipped (no result row, no hybrid-envelope corruption). Added two PHPUnit tests symmetric to the existing apply-section-scope tests: `test_apply_all_section_scope_writes_to_section_entry` (two posts, both written cleanly, no top-level `values`/`lostValues` corruption) and `test_apply_all_section_scope_skips_posts_without_matching_section` (stale-index row case). |
| High | H2 | Fixed | `src/admin/mass-migration/MassMigrationPage.tsx`, `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` | Added `applyingAll?: boolean` to `MassMigrationPendingChangeListProps` and `RowProps`. `MassMigrationPage` passes `applyingAll={applyAllStatus.status === 'applying'}` to the list; `PendingChangeRow` ORs it into `isDisabled` so the four per-row buttons (Accept / Delete Value / Manually Edit / Preview) all disable while bulk Apply All is in flight. The converse direction — Apply All disabling itself when any per-row action is in flight — was verified clean by the existing `disabled={applyAllStatus.status === 'applying'}` on the Apply All button (per the human-decision scope: "verify the existing logic"). |
| Medium | M1 | Fixed | `.context/praxis/specs/inactive-fields-and-migrations/spec.md` | Updated A5 row from `Pending` → `Refined`. `Validated When` set to `Phase 7 (ifm-7-2 + ifm-7-review)`. `Validation Method` cites Test 6's value-override Layer 2 readback against `_wce_data.sections[0].values.title`, ifm-7-2's Preview popup, and the review's Appendix B coherence audit. `Outcome` records both halves of the Refined verdict: the affordance is well-formed and exercised AND the literal "used in practice" predicate requires post-merge usage signal that no test fixture can provide. |
| Medium | M2 | Skipped (acknowledged) | (none) | Per human-decision: "iframe missing viewport meta + per-Preview stylesheet fetch is acknowledged as normal browser behaviour with nothing to fix." |
| Medium | M3 | Fixed | `tests/e2e/premium/mass-migration-admin.spec.ts` | Added `wp_wce_section_usage` row teardown to the `finally` blocks of Tests 4, 5, 6, and 7. Each finally now runs `wp post delete --force` AND `wp eval $wpdb->delete($wpdb->prefix . 'wce_section_usage', ['post_id' => $id], ['%d']);`. Both teardown invocations are wrapped in their own `try/catch` so a failure in one does not skip the other. |
| Low | L1 | Fixed | `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` | Removed the `aria-label="Preview"` attribute from the Preview button. Screen readers now read the visible text content (matching the three sibling buttons which have no aria-label). |
| Low | L2 | Fixed | `src/admin/mass-migration/MassMigrationPreviewDialog.tsx`, `src/admin/mass-migration/MassMigrationPendingChangeList.tsx`, `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` | Removed the unused `portalContainer: HTMLElement \| undefined` prop from `MassMigrationPreviewDialogProps`. The Dialog reads the portal container from `PortalContainerProvider` context (the provider wraps the dialog at the list level). Updated the test helper and the explicit `rerender` call site to drop the `portalContainer={undefined}` argument. Updated the file-header comment to reflect the prop removal. |
| Low | L3 | Fixed | `src/admin/mass-migration/MassMigrationPreviewDialog.tsx`, `src/admin/mass-migration/main.tsx`, `src/admin/mass-migration/mass-migration.css` (new) | Promoted static inline styles on the four banner classes plus the iframe and loading indicator into a new `mass-migration.css` file. The file is imported by `main.tsx`; Vite's manifest emits `dist/assets/massMigrationAdmin-*.css` alongside the JS bundle (verified — 1.4 KB CSS file emitted under `site/web/app/plugins/wp-component-editor-pro/dist/assets/`); `enqueueMassMigrationAssets` already iterates `entry['css']` so the stylesheet ships automatically. Dynamic inline styles (status indicator colour fork by row state, layout positioning that depends on row content) stay as inline `style={{...}}` — only fully static styles were lifted. |

## Deferred Findings

None deferred within the review-fix scope. The MT-1 through MT-5 findings are explicitly out of scope and routed to Phase 7.5 via the create-tasks route after this task closes (per the human-decision artifact's Routing section).

## Lesson Changes Applied

| Action | Lesson ID | Detail |
|---|---|---|
| New | `pre-pinned-server-side-resolution-for-cross-boundary-fields` | Weight 2, category architecture. Detail file: `lessons/pre-pinned-server-side-resolution-for-cross-boundary-fields.md`. Index entry appended; `total_lessons` incremented from 50 to 51. |
| New | `section-callsites-must-mirror-reconciliations-recursive-descent` | Weight 5, category architecture. Detail file: `lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md`. Index entry appended; `total_lessons` incremented from 51 to 52. This is the architectural anchor for Phase 7.5 — the detail file captures the verbatim reasoning from human-decision-result-1.md Decision 2 paragraph 3 (the "if reconcileFields recurses through it, your feature recurses through it the same way" rule). |
| Reinforcement (no weight bump) | `playwright-spec-multi-layer-assertion-shape` | Appended a Phase 7 reinforcement note to the detail file's Validation section recording the 4 → 5 weight bump recommendation for the next compact-lessons cycle. Index entry's `weight: 4` field intentionally NOT edited per the human-decision artifact's explicit instruction ("do not bump in this review-fix; record the recommendation as a note"). |

`total_lessons` after changes: 52.

## Template Catalogue Changes Applied

| Template | Change | Notes |
|---|---|---|
| `templates/evaluator/prompt.md` | T1 — added "Cross-Task Contract-Shift Cleanup Audit" subsection AND "Portal-Container Audit (Radix Dialog / Overlay Tasks)" subsection. | Inserted before the existing "JSON Validity for Config Files: JSONC vs JSON" subsection. Both audits prescribe verbatim sweep patterns, categorisation rules, and reference the load-bearing lessons (`refactors-replace`, `predecessor-scaffolding-cleanup-at-contract-shift`, `portal-container-radix`). Worked examples cite ifm-7-1 (cleanup sweep) and ifm-7-2 (portal-container threading). |
| `templates/generator/react-component.md` | T2 — converted the inline "Confirm primitive availability before prescribing a Radix shape" paragraph into a named "Primitive-Availability Check" subsection with an explicit `ls src/components/ui/<primitive>.tsx` invocation. | Sharpened the escalation path ("do NOT self-install"; primitive installation warrants a separate task). Added worked example citation for ifm-7-2 iter-0's correct application. |
| `templates/handoff/generator-result.md` | T3 — added "Multi-Iteration Handoff Format" section codifying the file-naming convention (`generator-result-{N}.md`), the iteration field shape, and the five-section iter-N>1 body structure (Iteration Context / What Was Fixed / Files Changed delta-only table / No Changes to Other Files / carry-forward lesson sections via line-pointers). | Includes a worked example markdown snippet. The pattern emerged organically across ifm-7-1 and ifm-7-2 iters 2 and 3. |
| `templates/generator/general.md` | T4 — added a "Multi-iteration handoff format (iter-N where N > 1)" pointer paragraph just above the "Write a process reflection" guidance. | Points at `templates/handoff/generator-result.md` for the canonical iter-N shape and reminds the generator that iter-N is delta-only (no full re-author). |
| `templates/spec.md`, `.frameworks/praxis/routes/create-spec/SKILL.md`, `.frameworks/praxis/routes/create-plan/SKILL.md` | T5 — added the recursive descent contract reminder verbatim from human-decision-result-1.md Decision 3 paragraph 6. | Three insertion sites: spec.md Architecture Overview section (as a blockquote); create-spec Phase 5 step 2 (alongside the spec.md authoring checklist); create-plan Process section (as a top-level reminder above the numbered steps). Each insertion references the new `section-callsites-must-mirror-reconciliations-recursive-descent` lesson by ID + weight. |

### Composition-Diagram Sync

No new template files were created (the changes are content additions inside existing templates) and no template files were deprecated. The new lessons are not template files. Per the review-fix verification checklist:

- Every file under `templates/` still has a subsection in `composition-diagram.md`: verified (no new files added).
- Every subsection in `composition-diagram.md` still points to a file that exists: verified (no files removed).
- The Template Reference list and per-category subsections agree: verified (unchanged).

No `composition-diagram.md` edit required.

## Validation Results

| Gate | Status | Notes |
|---|---|---|
| `npm run type-check` | PASS | exit 0, no output. (One iteration: the L2 removal triggered TS2322 in `MassMigrationPreviewDialog.test.tsx` lines 120/251/263 where the test still passed `portalContainer={undefined}`; fixed by dropping the prop from the test's `render`/`rerender` calls, then re-ran clean.) |
| `npm run lint` | PASS | exit 0, no output. |
| `npm run test -- --run` | PASS | 122 test files, 1939 tests, all green (matches pre-fix baseline). |
| `npm run build:premium` | PASS | massMigrationAdmin bundle now 30.95 kB (was 32.42 kB pre-fix — small reduction from removed inline styles + unused prop). New CSS asset emitted: `massMigrationAdmin-D66sF1tz.css` (1.4 KB). |
| `make test` (PHP, premium plugin) | PASS | 209 tests, 1082 assertions (was 207/1052 pre-fix; +2 tests = the two new apply-all section-scope tests, +30 assertions). The scale-baseline test reports apply-all 100 posts at 0.09s (within the loose 60s threshold). |
| Playwright dry-parse (M3 changes) | PASS | `npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts --list` enumerates 17 tests across the two project variants (kitchen-sink-premium + spot-check-premium). Per the review-fix prompt, full Playwright run is not required for the teardown-only changes. |

## Follow-up Tasks Created

None at this step. The Phase 7.5 tasks (MT-1 through MT-5) are explicitly routed to a separate create-tasks invocation after this task closes per the human-decision artifact's Routing section. This review-fix did NOT create those tasks.

## Notes for Documentation Step

- The documentation step (single writer of task status) will mark `ifm-7-review` `passed`.
- `tasks/index.yaml` was NOT mutated by this review-fix per the orchestrator contract.
- No git commit was made by this step per the agent-git-discipline lesson.
- The new lessons (`pre-pinned-server-side-resolution-for-cross-boundary-fields` weight 2, `section-callsites-must-mirror-reconciliations-recursive-descent` weight 5) should be referenced by the Phase 7.5 task-creation pass — the second is explicitly the architectural anchor for the MT-4 fix.
- The `playwright-spec-multi-layer-assertion-shape` 4 → 5 weight bump should be applied at the next `compact-lessons` cycle (a reinforcement note in the lesson body records the recommendation; the actual weight field stays at 4 for this step).
- The spec.md A5 row was updated to Refined; if Phase 7.5 produces post-merge real-operator usage signal that meaningfully validates "used in practice", a subsequent review can promote A5 to Confirmed (or Invalidated if the affordance is never reached for).

## Hard Constraints Honoured

- No `git commit` run.
- `tasks/index.yaml` not modified.
- Human's scoping decisions honoured verbatim — only H1, H2, M1, M3, L1, L2, L3 fixed; M2 skipped; MT-1 through MT-5 untouched.
- No silent scope expansion. All changes match the human-approved scope from human-decision-result-1.md.
- No `--no-verify`, no `--no-edit`, no destructive git ops.
