# Review Fix Result — ifm-7.5-review (iteration 1)

**Source contract**: `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.5-review/handoffs/human-decision-result-1.md`

All Decision 1 accepted findings (NEW-1, M1, M2, M3, M5, L3), Decision 2 lesson recommendations (L-Rec-1, L-Rec-2, L-Rec-3), and Decision 3 template recommendations (T1, T2, T3) addressed. Six skipped findings (M4, L1, L2, L4) explicitly NOT touched per scope contract.

## Findings Addressed (Decision 1)

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| NEW-1: Mass-migration per-instance preview iframe renders unstyled HTML | High | Resolved | Extended `/wce-preview/{postId}/fragments` to optionally return a `head` + `bodyEnd` envelope (`wp_head()` + `wp_footer()` against the post context). React iframe consumer now sends `include_envelope: true` and composes a full document by wrapping the section fragment between the envelope strings. Sandbox extended to `allow-scripts allow-same-origin` so theme JS executes. Backward-compatible: omitted `include_envelope` returns the original `{ fragments }` response unchanged. |
| M1: Walker depth-guard documentation | Medium | Resolved | Added a `Depth-guard discipline` header paragraph to `migrateFieldsLevel` (TS) and `SectionDescent::collectSectionInstances` (PHP). Each names two structural properties that make infinite loops impossible (config-tree-driven termination + no shared references in the YAML-materialised config tree) and a directive to mirror any future reconcileFields max-depth guard. |
| M2: `setAtPath` empty-path / empty-rest no-op | Medium | Resolved | New `SectionDescentTest.php` PHPUnit class with three focused tests: `test_setAtPath_empty_path_is_a_noop_returning_data_unchanged`, `test_setAtPath_single_segment_path_is_a_noop`, `test_setAtPath_two_segment_path_writes_to_instance_entry` (contrast). No production-code change. |
| M3: Per-instance OPTIONS (expanded scope) | Medium | Resolved | PendingChange shape gained `sectionPath`; apply REST endpoint accepts `section_path` to target a single instance; React row keys include `sectionId` so multiple instances render as distinct rows; per-row Apply/Delete/Edit now send `section_path` from the change. Per-instance failures tagged with `sectionPath` on preview, apply, and apply-all. New PHPUnit tests: `test_apply_with_section_path_targets_single_instance_when_multiple_instances_present`, `test_apply_with_unknown_section_path_returns_404`, plus enhanced `test_preview_multiple_instances_same_depth_each_independent` asserting distinct per-instance `sectionPath`. Vitest tests updated to send and assert `section_path`. **Scope-fit note**: the change was contained to RestController.php + 2 React files + tests; no architectural restructuring needed; no Phase 999 carve required. |
| M5: TS walker unmatched-config preservation comment | Medium | Resolved | Added a multi-line comment at `migrateSections.ts:67` explaining the intentional orphaned-section preservation and the reconcileFields-vs-walker semantic split. |
| L3: `MassMigrationPage.tsx` complex disabled expression | Low | Resolved | Extracted to module-level `isPreviewDisabledForSectionScope({ scopeType, sectionsError, sectionsLoading, scopeHandle })` with per-clause comment explaining each signal. |
| M4: `resolveScopeResources` phpstan type | Medium | Skipped | Explicitly skipped per human-decision contract. |
| L1: `SectionDescent.php:229` docblock example | Low | Skipped | Explicitly skipped per human-decision contract. |
| L2: `SectionHandleSelect.tsx` inline styles | Low | Skipped | Explicitly skipped per human-decision contract. |
| L4: Auto-submit asymmetry check | Low | Skipped | N/A (auto-submit not implemented in ifm-7.5-3); explicitly skipped per human-decision contract. |

### NEW-1 — Per-instance preview envelope (detail)

**Problem**: The mass-migration per-PendingChange preview iframe rendered unstyled HTML. The previous strategy was srcdoc-with-link-injection (`<link rel="stylesheet" href="${themeStylesheetUrl}">` from `wcpMassMigration.themeStylesheetUrl`). The theme uses Vite-emitted CSS (multiple sheets + bundled fonts + inline tokens + Vite asset manifest); a single stylesheet link captures only a fraction of the styling surface.

**Fix approach**: Reused the existing `/wce-preview/{postId}/fragments` endpoint (no new endpoint) and extended it to optionally render the page envelope alongside the fragment:

- **PHP side** (`site/web/app/plugins/wp-component-editor/includes/PreviewController.php`):
  - Added `$includeEnvelope` parameter to `renderFragments()`.
  - Added `renderEnvelope(int $postId): ?array` returning `{ head: string, bodyEnd: string }` by calling `wp_head()` and `wp_footer()` against the target post's context (via the existing `setupPostContext()` helper). Site header/footer chrome (`sections.header`, `sections.footer`) is intentionally not included — the consumer wants theme styles + scripts, not surrounding nav/menu/branding.
  - The envelope is included in the JSON response only when `include_envelope: true` is in the request body. Backward compatible: existing callers see no change.

- **React side** (`src/admin/mass-migration/MassMigrationPreviewDialog.tsx`):
  - Fetch body extended with `include_envelope: true`.
  - Response shape extended to `{ fragments, envelope?: { head, bodyEnd } }`.
  - srcdoc now wraps the fragment between `${envelope.head}` and `${envelope.bodyEnd}` to form a complete HTML document with theme stylesheets and scripts loaded.
  - Iframe sandbox upgraded from `allow-same-origin` to `allow-scripts allow-same-origin` (theme Vite-emitted JS needs to execute).
  - `wcpMassMigration.themeStylesheetUrl` retained on the global type for backward compatibility but no longer consumed.

- **Tests**:
  - PHPUnit: `test_fragments_mode_returns_envelope_when_requested` and `test_fragments_mode_omits_envelope_by_default` in `PreviewControllerTest.php`.
  - Vitest: new `wraps the fragment with the envelope head and bodyEnd in iframe srcdoc (NEW-1)` test; the existing `opens dialog and POSTs to /wce-preview/{postId}/fragments with correct body` test extended to assert `include_envelope: true`.

### M3 scope-fit judgement (per human-decision contract)

The human-decision contract explicitly invited a carve-to-Phase-999 if M3's expanded scope pushed beyond the phase boundary. **My judgement: contained inline.** The change was localised to:

- `RestController.php` (+ ~60 lines of additions, no structural reshape)
- 2 React files (`MassMigrationPage.tsx` — type extension only; `MassMigrationPendingChangeList.tsx` — row key + 3 apply calls)
- 3 vitest test files (fixture updates + assertion extensions)
- 2 PHPUnit tests added to existing `RestEndpointsDescentTest.php`

No architectural restructuring, no new abstractions, no shared-helper extractions. The per-instance shape was already mostly present in the PHP collection loop (each instance produced its own PendingChange via `collectPreviewEntriesForPost` per-instance); the change added `sectionPath` to the data shape and `section_path` to the apply targeting. The React side's row key needed updating (sectionId was already present, just not in the key); the apply payload needed extension. Tests followed mechanically.

If the change had required redesigning `collectPreviewEntriesForPost`, introducing a new dispatch layer, or adding new admin UX surfaces (e.g., an instance-label column in the table), I would have carved to Phase 999. None of those was required.

## Lesson Changes Applied (Decision 2)

| ID | Action | Files Changed |
|---|---|---|
| L-Rec-1 | Refined `section-callsites-must-mirror-reconciliations-recursive-descent.md` detail with a Cross-source walker symmetry sub-discipline paragraph; updated index summary to mention the sub-discipline. Weight unchanged (5). | `.context/praxis/lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md`, `.context/praxis/lessons/index.yaml` |
| L-Rec-2 | Authored new lesson `live-user-reproductions-belong-to-agent-browser-not-playwright.md` (weight 3, category process). Registered in index; `total_lessons` 52 → 54. | `.context/praxis/lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md` (new), `.context/praxis/lessons/index.yaml` |
| L-Rec-3 | Authored new lesson `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents.md` (weight 2, category architecture). Registered in index. | `.context/praxis/lessons/shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents.md` (new), `.context/praxis/lessons/index.yaml` |

## Template Changes Applied (Decision 3)

| ID | Template | Change |
|---|---|---|
| T1 | `.context/praxis/templates/generator/playwright-spec-multi-layer.md` AND `.frameworks/praxis/routes/create-tasks/SKILL.md` | Added "Playwright vs agent-browser — Browser-Gate Pre-Check / Pre-Pinning" section to both. The generator template's section runs at spec-authoring time; the create-tasks skill's section runs at task-shaping time. |
| T2 | `.context/praxis/templates/generator/predecessor-output.md` | Added `### VERIFY-AT-RUNTIME claims (when the briefing names a contested or aging claim)` section with shape, three-bullet format (Claim, Cited source, How to verify, What to do if stale), worked example from ifm-7.5-3, and counter-example boundary (structural API surfaces don't need the callout). |
| T3 | `.context/praxis/templates/evaluator/prompt.md` | Added step `0. Project-name verification (ifm-7.5-review T3)` to the Pre-Dispatch Environmental Checks section. Runs BEFORE any `npx playwright test --project=<name>` dispatch; reads `playwright.config.ts` and confirms the named project exists. |

**Composition diagram sync**: reviewed `.context/praxis/templates/composition-diagram.md`. No template files were added, renamed, or removed; only existing template files (`generator/playwright-spec-multi-layer.md`, `generator/predecessor-output.md`, `evaluator/prompt.md`) were extended with new sub-sections. The composition diagram lists templates by file path, not by section content, so no entries need updating. State: reviewed, no changes needed.

## Files Changed (one-line purpose each)

### Production code

- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` — NEW-1: extended fragments endpoint with optional page envelope (head + footer HTML) for full-document iframe rendering.
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — M3: PendingChange shape extended with `sectionPath`; apply endpoint accepts `section_path` parameter for per-instance targeting; per-instance failure tagging on preview/apply/apply-all; new private `pathsEqual` helper.
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` — M1: added depth-guard discipline header paragraph documenting why no explicit max-depth guard is enforced.
- `src/lib/migrations/migrateSections.ts` — M1 + M5: added depth-guard header paragraph; added orphaned-section preservation comment at line 67.
- `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` — NEW-1: switched from srcdoc-with-stylesheet-link to srcdoc-with-full-envelope (head + bodyEnd from server); iframe sandbox upgraded for theme scripts.
- `src/admin/mass-migration/MassMigrationPage.tsx` — M3 + L3: PendingChange type extended with `sectionPath`; PreviewFailure type's sectionPath shape updated; extracted `isPreviewDisabledForSectionScope` helper with per-clause comments.
- `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` — M3: row keys include `sectionId` for per-instance rendering; Accept/Delete/Edit apply calls send `section_path` from the change.

### Tests

- `site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php` — NEW-1: added 2 tests (envelope returned when requested; envelope omitted by default); updated TestablePreviewController to stub `renderEnvelope` and accept the new flag.
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/SectionDescentTest.php` (new) — M2: 3 tests exercising the empty-path no-op, single-segment-path no-op, and two-segment write contrast.
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsDescentTest.php` — M3: added per-instance sectionPath assertions to existing multi-instance test; 2 new tests (per-instance Apply targeting via section_path; unknown section_path 404).
- `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` — NEW-1: envelope srcdoc assertion + `include_envelope: true` body assertion; fixture updates for new sectionPath field on PendingChange.
- `src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx` — M3: fixture updates for sectionPath on all CHANGE_* constants; apply-payload assertions extended with `section_path`.
- `src/admin/mass-migration/MassMigrationPage.test.tsx` — M3: PREVIEW_RESPONSE fixture updated with sectionPath.

### Lessons (new)

- `.context/praxis/lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md` — L-Rec-2: new lesson detail file (weight 3, category process).
- `.context/praxis/lessons/shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents.md` — L-Rec-3: new lesson detail file (weight 2, category architecture).

### Lessons (edited)

- `.context/praxis/lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md` — L-Rec-1: added Cross-source walker symmetry sub-discipline paragraph to the When-it-applies section.
- `.context/praxis/lessons/index.yaml` — L-Rec-1/2/3: incremented `total_lessons` 52 → 54; extended existing lesson's summary with sub-discipline; appended two new lesson entries.

### Templates (edited)

- `.context/praxis/templates/generator/playwright-spec-multi-layer.md` — T1: added Playwright vs agent-browser Pre-Check section before the kitchen-sink-variant guidance.
- `.context/praxis/templates/generator/predecessor-output.md` — T2: added VERIFY-AT-RUNTIME claims section between cross-cutting-state and field-type-options sections.
- `.context/praxis/templates/evaluator/prompt.md` — T3: added step 0 (Project-name verification) to the Pre-Dispatch Environmental Checks section.
- `.frameworks/praxis/routes/create-tasks/SKILL.md` — T1: added Playwright vs agent-browser Browser-Gate Pre-Pinning section between the No-Standalone-Test-Tasks and Deviation-Tracking sections.

## Validation Gates — All Six Green

| Gate | Command | Result |
|---|---|---|
| Type-check | `npm run type-check` | PASS (`tsc -b --noEmit` exit 0) |
| Lint | `npm run lint` | PASS (`eslint .` exit 0) |
| Vitest | `npm run test --` | PASS (1958 / 1958 tests across 123 files — +1 new test from NEW-1 envelope coverage) |
| Build (free) | `npm run build:free` | PASS (`main-BtzDcKqq.js` emitted) |
| Build (premium) | `npm run build:premium` | PASS (`main-DzFBSdaH.js` + `massMigrationAdmin-DOWe-WH5.js` emitted) |
| PHP tests | `make test` | PASS (free suite 406/406; premium suite 223/223 — was 404/218; +2 in free PreviewControllerTest, +5 in premium SectionDescent + RestEndpointsDescent) |

Per lesson `test-failures-never-out-of-scope` (weight 5): no failures encountered, no baseline-classification carry-forward.

## New Findings Surfaced During Fix Work (not addressed; surfaced per scope contract)

None. The remediation work surfaced no new findings outside the human-decision-result's accepted scope. The expanded M3 work fit cleanly within the existing PHP `collectPreviewEntriesForPost` per-instance loop and the React row-key structure (sectionId was already in the PendingChange shape from ifm-7-2 but not in the row key); no architectural surprises.

## Routing

Decision 1 verdict was REQUEST_CHANGES with all six accepted items now resolved. Decision 2 and Decision 3 fully applied inline. Per the prompt: "After review-fix, proceed to documentation." All six validation gates are green and the architectural anchor lesson is concretely validated by both the existing implementation AND the new cross-source-walker-symmetry sub-discipline paragraph.
