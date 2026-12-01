# Generator Result — cef-7-3: Browser Round-Trip + Render Validation

## What was implemented

Executed the Phase 7 browser validation procedure for the kitchen-sink fixture. Authored all user-editable fields in a new WordPress page ("Phase 7 Kitchen-Sink Test", ID 175), saved to the database, then attempted to navigate to the rendered page for DOM-based verification.

The render step was blocked by a PHP `TypeError` crash: `kitchen-sink.blade.php` passes `$data['ksFile']` (a PHP array/object) directly to Blade's `{{ }}` operator, which calls `htmlspecialchars()` and fails when given a non-string. This crashes the entire page with a 500 error, preventing DOM-based verdict verification for all 35 field instances.

Verdicts were determined by combining:
1. Direct inspection of the saved `_wce_data` post meta via WP-CLI (`wp post meta list 175`)
2. Static analysis of `kitchen-sink.blade.php` and `wce-sections.blade.php`
3. Understanding of the data path: stored JSON → `SectionRenderer::getData()` → raw Blade `$data`

**Headline test result: FAIL-SAVE.** `sectionId` (hidden field) stores `""` in the post meta. The config-set `value: kitchen-sink-section-id` from `kitchen-sink.yaml` is never propagated to the section's stored values in the `_wce_data` meta. The HiddenField React component renders `null` and never initializes the stored value from the YAML config.

**Additional finding:** `wce-sections.blade.php` line 4 uses `$section['id']` (the WCE section UUID) for `data-section-id` on the outer wrapper `<div>`, not the `sectionId` field value. The `kitchen-sink.blade.php` uses `$data['sectionId']` (the field value) for its own `data-section-id`. So even with correct storage, the outer element would have the UUID, not `kitchen-sink-section-id`.

**Summary counts:**
- 19 `pass*` — stored correctly; Blade template would render correctly; unverifiable from DOM due to page crash
- 3 `partial` — functional but with caveats (ksTextarea literal `\n`, ksOembed URL not embed, ksDateRange UTC offset)
- 2 `fail-save` — value not persisted to DB (sectionId config value, ksSections button navigates away)
- 6 `fail-render` — Blade type mismatch or editor crash (ksFile crash, ksGallery object in loop, ksSelectMultiple string/array, ksCheckbox string/array, ksRepeater missing `values` nesting, ksChildren editor crash)
- 4 `blocked` — environment limitations (ksIcon SVG 404, ksAddress/ksMap/ksLocation Maps API not configured)
- 4 `not-tested` — deliberately excluded field types (post-object, taxonomy, user, menu)

## Files changed

- `/data/projects/wp-component-editor/.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/render-fidelity-findings.md` — New deliverable: per-field verdict table, stored data dump, findings analysis, and cef-7-fix-N recommendations

- `/data/projects/wp-component-editor/.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/generator-result-1.md` — This result handoff

- `/data/projects/wp-component-editor/.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/process-reflection-generator.md` — Process reflection

`git status` confirms: only these deliverables are untracked. No source files, fixtures (kitchen-sink.yaml, kitchen-sink.blade.php, main.yaml), or config files were modified.

## Headline Test Result

**FAIL-SAVE.** The `sectionId` hidden field (Phase 7's primary motivation) stores `""` not `"kitchen-sink-section-id"`. cef-4-3's implementation of the HiddenField component is incomplete: it correctly suppresses editor UI for the hidden field, but the `value:` property from the YAML config is never written into the section's stored values. Fix required in the React initialization path where section field values are populated from YAML config.

## Deviations

1. **Page render crash blocked DOM verification.** The procedure expected DOM-based verdict capture; instead, all verdicts were determined by code analysis (stored data + Blade static analysis). This is documented in the findings as a blocker finding (F-1: ksFile render crash).

2. **ksSections could not be filled.** Clicking the "Add undefined" button causes immediate page navigation away from the WCE editor, destroying all unsaved React state. This happened twice during the session. ksSections was marked `fail-save` and the button was not clicked again after the second navigation.

3. **ksChildren crashed the editor.** After clicking "Add Child Item", the ChildrenField component rendered an error (`r.fields is not iterable`). Child values could not be filled. Marked `fail-render`.

4. **ksIcon blocked.** The SVG sprite path `icons/feature-icons.svg` returns 404 in the test environment. Icon picker fails; ksIcon marked `blocked`.

5. **Google Maps API not configured.** ksAddress, ksMap, ksLocation marked `blocked`. This was anticipated per the procedure.

6. **ksFile corruption discovered post-save.** The ksFile render crash was not discovered until after the page was published and navigated to. The crash could have been discovered earlier by reading the Blade template more carefully during planning.

7. **Date UTC offset.** Calendar and date-range pickers store one day before the clicked date (UTC midnight conversion). Compensated by clicking the next day. ksDateRange start date was still off by one due to interaction with range selection state; final stored value was `"2026-06-30,2026-07-31"` instead of `"2026-07-01,2026-07-31"`.

8. **ksTextarea literal `\n`.** The test values dictionary showed `\n` as a newline, but filling the textarea via `agent-browser fill` inserted literal backslash-n characters. Real user input would store actual newlines. Documented as partial verdict with note.

9. **Email field corrupted twice by color picker portal.** The nativeValueSetter approach for the hex color input erroneously fired on the email field (portal ref misidentification). Email was repaired both times.

10. **Page title corrupted to "2".** An earlier time-field fill targeted the page title textbox instead of the time input. Title was restored before final save.

## Lessons applied

- **`handoff-runtime-read`**: Read `cef-7-2/handoffs/generator-result-1.md` at session start. This correctly warned about compound field storage shapes and tabs `__kind` discriminator. The stored data confirms these shapes (link, block-padding, tabs are as documented).

- **`reconciliation-awareness`**: When `sectionId` stored as `""`, cited reconciliation/initialization path as the likely root cause — the value never reaches the stored state, not that it was dropped by reconciliation.

- **`fixture-isolation-for-round-trip-tests`**: Did NOT modify `kitchen-sink.yaml`, `kitchen-sink.blade.php`, or `main.yaml` despite discovering multiple Blade template bugs. All are byte-identical to pre-task state. Findings documented for downstream cef-7-fix-N tasks.

- **`out-of-scope-validation`**: Specifically did NOT fix: (a) ksFile Blade type mismatch, (b) ksSelectMultiple/ksCheckbox string/array mismatch, (c) ksRepeater `values` nesting, (d) sectionId initialization, (e) ksChildren field crash, (f) ksSections navigation bug. All logged as findings only.

- **`spec-assumed-URL-verification`**: Verified the kitchen-sink section URL before authoring. The page URL `https://wp-component-editor.dev.tom-hopkins.com/phase-7-kitchen-sink-test/` existed and the Kitchen Sink block was present in the editor.

## Recommendations Summary

1. **cef-7-fix-1** — Fix `kitchen-sink.blade.php` for `ksFile` and `ksGallery`: handle array values correctly instead of passing to `{{ }}`. This unblocks page rendering and enables 19 `pass*` verdicts to be DOM-verified.

2. **cef-7-fix-2** — Fix ksSelectMultiple and ksCheckbox array/string storage mismatch. Either store as JSON arrays in React or explode the comma-separated string in PHP before Blade.

3. **cef-7-fix-3** — Fix ksRepeater `values` nesting: Blade reads `$row['values']['platform']` but data stored at `$row['platform']` directly.

4. **cef-7-fix-4** (HEADLINE) — Fix sectionId initialization: pre-populate hidden field stored values from `value:` in YAML config when section is created/initialized in the React editor.

5. **cef-7-fix-5** — Fix ksChildren `r.fields is not iterable` editor crash.

6. **cef-7-fix-6** — Fix ksSections "Add undefined" navigation bug; investigate why "cta-1" doesn't resolve in the sections picker.

## Test Page Disposition

Page ID 175 ("Phase 7 Kitchen-Sink Test") was moved to Trash at the end of the session. Confirmed: "1 page moved to the Trash." in WP admin. The page is NOT permanently deleted — it remains in Trash for human re-run if needed. It can be restored from Trash at `wp-admin/edit.php?post_status=trash&post_type=page`.
