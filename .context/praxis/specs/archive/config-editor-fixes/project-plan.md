# Implementation Plan: config-editor-fixes

**Spec**: `.claude/specs/config-editor-fixes/spec.md`
**Created**: 2026-04-15
**Complexity**: ~12 hours total across 6 phases

## Approach

This is a stabilisation pass on `config-editor-v2`. The strategy is **discovery-driven**: fix the known-blocking crash first so we can save showcase.yaml end-to-end, then extend showcase to cover gaps, then do a no-fix audit that reveals the real Phase 4 scope. Phases 5 and 6 add the missing UI and the editor UX refinement.

We're using this discovery-driven phase order because:
- Phase 3's audit cannot run while save crashes (Phase 1 unblocks it)
- Phase 3's findings cannot be predicted (Phase 4 task list generated post-Phase-3 via `/create-tasks`)
- The `children.sections` bug is known but lives inside the broader transformer-drift class — Phase 4 fixes it as part of a coordinated drift sweep, not as a one-off
- UI work (Phase 5) and UX work (Phase 6) sit on top of a stable transformer — putting them last avoids refactoring a moving target

### Alternatives Considered

- **Fix children bug standalone before audit**: Rejected — same root cause class as `post_type`, treating it standalone risks repeating the fix when audit surfaces sibling drift.
- **Build automated round-trip test harness**: Rejected — explicit user decision. Showcase remains an informal canary; manual but cheap.
- **Backwards-compatibility shim for old config shape**: Rejected — explicit user direction. Single contract, no parallel code paths.
- **Make `post_type` a single-string field**: Rejected — confirmed with user that the array shape is the correct design (e.g., a Related Post field can search across both Posts AND Pages). The existing comment in [post-object.yaml:104-107](site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml#L104-L107) was an outdated assumption to be removed.

## Implementation Phases

### Phase 1: Fix save crash on showcase.yaml

**Goal**: Showcase.yaml saves and reloads through the config editor without crashes. Specifically: model `post_type` as an array shape end-to-end (YAML, transformer, editor field-type YAML).

**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **cef-1-1**: Update `post-object.yaml` to model `post_type` as a repeater of strings, remove the outdated single-string design comment.
   - Files: `site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml` (lines 104-111 — replace `type: text` with a repeater pattern)
   - Pattern: Follow the `link.yaml` `types` repeater pattern for arrays of strings, OR follow `address.yaml` `countries` pattern (whichever is more idiomatic — generator agent should compare both and pick)
   - Validation: `npm run lint:config:field-types`
   - Generator template: `coding/general.md` — YAML configuration change, no React/PHP code
   - Evaluator template: `evaluator/prompt.md` — single evaluator template
   - Context files:
     - `site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml` — pattern for array-of-strings via repeater
     - `site/web/app/plugins/wp-component-editor/configs/field-types/address.yaml` — alternative pattern via countries field
     - `src/dev/configs/showcase.yaml` (lines 574-581) — usage of `post_type` as array

2. **cef-1-2**: Update `ConfigTransformer.php` to round-trip `post_type` as an array of strings.
   - Files: `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`
     - `buildTypeOptionsForConfig` `case 'post-object':` (line 527-530) — replace `setStringOpt` with array-shape handling (similar to `link` types or `address` countries)
     - `unflattenTypeOptionsToEditor` `case 'post-object':` (line 955-958) — replace `setEditorOpt` with array-to-editor-shape transform (add `_id` per entry, similar to lines 901-903)
   - Pattern: Mirror the `link` type implementation in the same file (save: lines 901-908; load: lines 897-908 pattern)
   - Validation: `make test` (PHP unit tests for ConfigTransformer)
   - Generator template: `coding/general.md` — PHP transformer change
   - Evaluator template: `evaluator/prompt.md` — runs PHP tests via `make test`
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` (lines 897-920) — link/address/countries patterns to mirror
     - `site/web/app/plugins/wp-component-editor/tests/` PHP test files for ConfigTransformer (find under `site/web/app/plugins/wp-component-editor/tests/` — generator must locate)

3. **cef-1-3**: Browser-verify showcase.yaml saves and reloads cleanly through the config editor.
   - Validation: agent-browser end-to-end save+reload at the config editor URL (per `.claude/config/commands.json` browser-testing flow)
   - Browser flow: log in → navigate to `wp-admin/admin.php?page=wce-config-edit&type=section&path=showcase.yaml` → click Save → reload → verify no 500 and showcase fields render
   - Generator template: N/A — verification task only (folded into cef-1-2 evaluator if combined)
   - Note: This may not need its own task if cef-1-2's evaluator browser-tests as part of validation. `/create-tasks` to decide.

**Gotchas**:
- The transformer's load/save is asymmetric in subtle ways — when changing `post_type` shape, both directions must be updated together or the next save will produce a corrupted state
- Field-type YAML changes affect the schema validation (`npm run lint:config:field-types`) — verify schema still passes
- `setStringOpt` is called from many other field types; do NOT change its signature, just stop calling it for `post_type`
- The 500 may unmask a second crash — Phase 1 exit criterion is a clean save, iterate within Phase 1 if a second crash surfaces

### Phase 2: Extend showcase.yaml fixture

**Goal**: Showcase exercises the field types and patterns Phase 3 needs to audit (children with inline sections, hidden, triggersPreviewRefresh).

**Complexity**: 30min
**Dependencies**: Phase 1

**Tasks**:

1. **cef-2-1**: Add a `children` field with inline nested sections+fields, a `hidden` field example, and at least one `triggersPreviewRefresh: true` example to `showcase.yaml`.
   - Files: `src/dev/configs/showcase.yaml`
   - Pattern: The pre-save state of `site/web/app/themes/sage/resources/views/blocks/content-22.yaml` (run `git show HEAD:site/web/app/themes/sage/resources/views/blocks/content-22.yaml`) shows the exact `children` + nested `sections` shape to mirror
   - Validation: `npm run lint:config:dev` (validates dev configs)
   - Generator template: `coding/general.md` — YAML data file extension
   - Evaluator template: `evaluator/prompt.md` — lightweight checks (lint only, no test/build needed for showcase YAML)
   - Context files:
     - `site/web/app/themes/sage/resources/views/blocks/content-22.yaml` (its pre-save state via `git show HEAD:...`) — children-with-inline-sections shape reference
     - `site/web/app/plugins/wp-component-editor/configs/field-types/hidden.yaml` (if present) or `schemas/component.schema.json` — for hidden field shape
     - `src/dev/configs/showcase.yaml` — file to extend

**Gotchas**:
- The lint step may catch shape errors — generator must run lint and fix before declaring done
- The `children` field's inline `sections` array uses full section objects (label/handle/category/fields), not handle strings — the same shape as the OUTER section being edited

### Phase 3: Round-trip audit

**Goal**: Save showcase via the config editor, diff against pre-save state, produce a categorised findings document. **Strict no-fix discipline.**

**Complexity**: 1hr
**Dependencies**: Phase 2

**Tasks**:

1. **cef-3-1**: Audit showcase.yaml round-trip through the config editor; produce `findings.md` categorised by severity.
   - Files: produces `.claude/specs/config-editor-fixes/findings.md` (new file — handoff document)
   - Steps the generator follows:
     1. Run `git stash` to clear any uncommitted changes; record the pre-save state of `src/dev/configs/showcase.yaml` (e.g., copy to `/tmp/showcase-pre.yaml`)
     2. Use agent-browser to log in, navigate to `wp-admin/admin.php?page=wce-config-edit&type=section&path=showcase.yaml`, click Save (no edits)
     3. Run `git diff src/dev/configs/showcase.yaml` to see what the round-trip changed
     4. Categorise every difference into one of three severities:
        - **Data loss**: a key, value, or nested structure was dropped entirely
        - **Shape drift**: structure changed (scalar→array, object key renamed, nesting shifted)
        - **Cosmetic**: quote style, key ordering, whitespace only
     5. Produce `findings.md` with one row per drift, each annotated with severity + file:line + suspected transformer location
   - Validation: file `findings.md` exists and contains a categorised drift list; no code changes committed
   - Generator template: `coding/general.md` — markdown findings document, NOT a code task
   - Evaluator template: `evaluator/prompt.md` — lightweight (verify findings.md exists and is well-formed; verify NO code files were modified)
   - Context files:
     - `.claude/specs/config-editor-fixes/spec.md` (Phase 3 description) — context on what the audit is for
     - `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — for "suspected transformer location" annotations
     - `.claude/config/commands.json` — for browser-testing.wp-login-flow

**Gotchas**:
- **Strict no-fix discipline**: the temptation to fix things during audit is strong. Per the `out-of-scope-validation` lesson, the evaluator must FAIL the task if the generator commits any code change beyond `findings.md`. This is a key constraint to embed in the task brief.
- Cosmetic differences (quote style, whitespace) are noise; categorise them once and group, do not list every line
- If the save crashes (Phase 1 didn't catch everything), Phase 3 cannot complete — the failure routes back to a new Phase 1 task

### Phase 4: Fix drift (TBD scope)

**Goal**: Fix every "data loss" and "shape drift" finding from Phase 3. Cosmetic differences are accepted, not fixed.

**Complexity**: 4hr (rough — actual scope depends on Phase 3 findings)
**Dependencies**: Phase 3 findings handoff

**Tasks**:

Tasks are **generated post-Phase-3** by re-running `/create-tasks` against the findings handoff. The plan cannot pre-list them. Likely shapes:

- **cef-4-N**: Fix `children.sections` to preserve inline section objects (not handle references)
  - Files (predicted):
    - `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` save path lines 612-619 — stop `array_map(fn($s) => $s['sectionHandle'])`; preserve full inline section objects
    - `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` load path lines 876-882 — stop wrapping each handle as `{sectionHandle: handle}`; preserve full section objects with `_id`
  - Generator template: `coding/general.md` — PHP transformer change
  - Evaluator template: `evaluator/prompt.md` — PHP tests
  - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` (load path 876-882, save path 607-620)
     - `git show HEAD:site/web/app/themes/sage/resources/views/blocks/content-22.yaml` — example of inline sections to preserve
- **cef-4-N+1...**: Additional drift fixes per Phase 3 findings (other field types, compound shape transformations, silently-dropped keys)

Each Phase 4 task should use:
- Generator: `coding/general.md` (most fixes are transformer changes) or `coding/refactor.md` (if the lesson applies — e.g., when removing the wrong pattern entirely)
- Evaluator: `evaluator/prompt.md`
- Browser-testing in WordPress is required — the evaluator must save+reload showcase via agent-browser after each fix to confirm the drift is gone

**Gotchas**:
- Each fix can introduce regression in OTHER field types — re-run a full showcase round-trip after each task, not just spot-check the targeted field
- The `children.sections` fix changes a shape contract — may break existing usages in `site/web/app/themes/sage/resources/views/blocks/` if any of them rely on the old (broken) shape. Grep for `type: children` across that directory.
- The PHP-side `ConfigLoader::resolve` (or equivalent) may currently expect `sections` to be handle strings — if so, the load path also needs updating to handle inline objects. Verify before changing the transformer.

### Phase 5: Inline nested-section editor UI

**Goal**: The config editor exposes UI controls to edit the inline nested sections within a `children` field, including their nested fields. End-to-end verification: `content-22.yaml` round-trips through the UI preserving `multiple` and the full inline sections tree.

**Design**: Introduce a dedicated `child-section.yaml` field-type definition that describes the editable shape of an inline child section (label, handle, category, fields). The `children.yaml` adds a `childrenSections` form control (a repeater or children field) that uses `child-section` as its allowed type. This avoids overloading the regular section editor and reuses the existing recursive nesting infrastructure (PHP auto-injects field-type configs into the inner `fields` children-array).

**Complexity**: 2hr
**Dependencies**: Phase 4 (transformer fix for inline section preservation)

**Tasks**:

1. **cef-5-1**: Spike — verify integration approach for `child-section.yaml` and identify the picker-exclusion mechanism.
   - Files to read: `src/components/ConfigEditorRecursiveNesting.integration.test.tsx`, `src/components/TopLevelFields.tsx`, `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (PHP injection logic for field-type configs), `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml` (closest analogue: outer field with inner `fields: children`)
   - Questions to answer:
     1. Does PHP's auto-injection of field-type configs into empty `children.sections` arrays kick in when the inner field is `type: children` declared inside `child-section.yaml`? (Expected: yes — the same mechanism that powers tabs/repeater field-pickers should apply.)
     2. How does the section picker decide which field-type YAMLs to display? Where does `child-section` get excluded so it does not appear as a pickable field type alongside text/select/etc.?
     3. Does the `category` field on `child-section` need any default or constraint, or is it freeform like a regular section?
   - Output: a short integration note at `.claude/specs/config-editor-fixes/phase5-integration-notes.md` (under 200 words) with answers and exact file:line references for the picker-exclusion change
   - Validation: integration notes file exists and addresses all three questions
   - Generator template: `coding/skill-implementation.md` — produces a markdown notes document, not code
   - Evaluator template: `evaluator/prompt.md` — lightweight (verify file exists and is non-empty)
   - Context files:
     - `src/components/ConfigEditorRecursiveNesting.integration.test.tsx` — recursive nesting pattern
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — PHP injection logic
     - `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml` — closest analogue
     - `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — file to update in cef-5-2

2. **cef-5-2**: Implement `child-section.yaml`, update `children.yaml`, and exclude `child-section` from the regular field/section picker.
   - Files:
     - **NEW** `site/web/app/plugins/wp-component-editor/configs/field-types/child-section.yaml` — declares fields: `label` (text, required), `handle` (text, required), `category` (text), `fields` (children with empty sections — PHP will inject the field-type configs)
     - `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — add `childrenSections` form control: a children-style or repeater-style field whose only allowed type is `child-section`
     - Picker-exclusion: file:line identified in cef-5-1 (likely either in `AdminPages.php` field-type listing or in a React-side picker filter)
   - Pattern: model `child-section.yaml` after the simplest section YAMLs in `site/web/app/themes/sage/resources/views/blocks/`; model the inner `fields` array after `tabs.yaml`'s `fields` declaration
   - Validation: `npm run lint:config:field-types && npm run type-check && npm run lint && npm run test && npm run build`
   - Generator template: `coding/general.md` — primarily YAML authoring + small picker-exclusion change (location determined in cef-5-1; may be PHP or React, generator picks template accordingly)
   - Evaluator template: `evaluator/prompt.md` — full suite + browser test
   - Context files:
     - `.claude/specs/config-editor-fixes/phase5-integration-notes.md` (produced by cef-5-1) — required reading
     - `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml` — pattern for outer field with inner `fields: children`
     - `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — file being updated
     - `src/components/ConfigEditorRecursiveNesting.integration.test.tsx` — testing pattern for recursive nesting

3. **cef-5-3**: End-to-end browser verification: `content-22.yaml` round-trips through the config editor preserving `multiple` and the inline `sections` tree.
   - Steps:
     1. `git checkout HEAD -- site/web/app/themes/sage/resources/views/blocks/content-22.yaml` to restore pre-save state
     2. Browser: log in, navigate to `wp-admin/admin.php?page=wce-config-edit&type=section&path=content-22.yaml`
     3. Verify the editor renders the meta_tags children field WITH controls for editing the inline Meta Tag section + its label/value fields (rendered via `child-section` shape)
     4. Verify `child-section` does NOT appear as a pickable field type when adding a new field to a regular section
     5. Click Save (no edits)
     6. `git diff site/web/app/themes/sage/resources/views/blocks/content-22.yaml` — expect no structural changes
   - Validation: structural diff is empty AND `child-section` absent from the field picker
   - Generator template: N/A (verification — may fold into cef-5-2 evaluator)
   - Note: `/create-tasks` may merge this into cef-5-2's evaluator browser-test

**Gotchas**:
- The `child-section.yaml` MUST be excluded from the field/section picker — otherwise users can add it as a regular field, which makes no semantic sense. This is the single most important integration constraint.
- `child-section.yaml` does NOT have `templatePath`, `icon`, or other regular-section properties — only what's editable for an inline child section. Resist copying the full section YAML shape.
- The inner `fields` declaration on `child-section.yaml` should mirror `tabs.yaml`'s `fields` field exactly so PHP's auto-injection of field-type configs works without special-casing.
- The `_id` field is added by the editor for React keys and stripped on save (see `stripIds`). New nested-section data must follow the same convention; the existing children-field machinery already handles this.

### Phase 6: Two-tab field editor UX

**Goal**: Field editor for the 34 field types with common options renders Content + Options tabs; tab/tabs/sections render single-view. Implicit grouping — no field-type YAML changes, transformer untouched.

**Complexity**: 3hr
**Dependencies**: Phase 5 (avoids refactoring on a moving target)

**Tasks**:

1. **cef-6-1**: Define the common-options handle constant in a single source of truth, co-located with the field component registry.
   - Files: `src/components/fields/FieldRenderer.tsx` (or wherever `FIELD_COMPONENTS` registry lives — generator must locate)
   - Add: `export const COMMON_OPTION_HANDLES = ['showWhen', 'validation', 'adornments', 'triggersPreviewRefresh'] as const;`
   - Note the spelling: per [post-object.yaml:74-97](site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml#L74-L97) the actual handle is `adornment` (singular) wrapping `pre`/`post` tabs, AND `showWhenField`/`showWhenValue` (split). Generator must read field-type YAMLs and use the EXACT handles, not the conceptual names.
   - Validation: `npm run type-check && npm run lint`
   - Generator template: `coding/general.md` — adds an exported constant
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `src/components/fields/FieldRenderer.tsx` — registry location
     - `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — to verify exact handle names of common options
     - `site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml` (lines 26-102) — to verify exact handle names of common options

2. **cef-6-2**: Wrap the field editor render in implicit Content/Options tabs.
   - Files:
     - `src/components/ComponentBody.tsx` (or wherever field-type sections are rendered — generator must locate)
     - Possibly `src/components/TopLevelFields.tsx`
   - Logic: when rendering a field-type section's fields, partition the field list into `commonFields` (handle is in `COMMON_OPTION_HANDLES`) and `contentFields` (everything else). If `commonFields` is empty, render single view. Otherwise render a Tabs UI with two tabs: Content (contentFields) and Options (commonFields).
   - Reuse: existing `Tabs` UI component (likely under `src/components/ui/` per shadcn convention) and the existing `TabsField` component for inspiration
   - Validation: `npm run type-check && npm run lint && npm run test && npm run build`
   - Generator template: `coding/react-component.md` — modifies React rendering logic
   - Evaluator template: `evaluator/prompt.md` — full suite + browser test
   - Context files:
     - `src/components/fields/TabsField.tsx` (or wherever the Tabs field component lives) — pattern for rendering tabs in this codebase
     - `src/components/ui/tabs.tsx` (shadcn primitive — verify path) — base UI primitive
     - `src/components/ComponentBody.tsx` — likely integration point
     - `src/components/fields/FieldRenderer.tsx` — exports `COMMON_OPTION_HANDLES` from cef-6-1

3. **cef-6-3**: Browser-verify the tab UX:
   - Open a text field's editor — verify Content + Options tabs are present
   - Open a tab/tabs/sections field-type editor — verify single view (no tabs)
   - Open a children field's editor — verify Content + Options tabs (children DOES expose common options per research)
   - Steps: navigate to `wp-admin/admin.php?page=wce-config-edit&type=section&path=showcase.yaml`, click into each relevant field, capture screenshots
   - Generator template: N/A (verification task, may fold into cef-6-2 evaluator)
   - Note: `/create-tasks` may merge into cef-6-2

**Gotchas**:
- The `adornment` field is itself rendered as nested tabs (Pre/Post) — make sure the outer Content/Options tabs don't visually conflict with the inner Pre/Post tabs. Test it.
- `triggersPreviewRefresh` may have the wrong name in my list — verify against actual field-type YAML files (it might be `triggersPreviewRefresh` or `triggersPreview` — the spec uses both at different points; the YAML files use `triggersPreviewRefresh`)
- Per the `portal-container-radix` lesson — if Tabs uses Radix UI portals, ensure portal container is set so styles reach the portalled tab content
- `tab` and `tabs` field-type YAMLs declare zero common options, so the partition logic naturally produces single view — no special-case needed. Same for `sections.yaml`. Verify this is true; do not add special-case code.

### Phase 7: End-to-end render-fidelity validation

**Goal**: Validate that every field type round-trips end-to-end through the WordPress content-edit + rendered-page path using a kitchen-sink section fixture. Fix any issues discovered.

**Note**: Phase 7 was added as an amendment after the original six-phase plan. Its tasks (cef-7-0 through cef-7-7 + cef-7-review) are authored inline in `tasks/index.yaml` rather than captured in detail here — see the task index for the authoritative breakdown. The headline case is the hidden field (`sectionId`) established in cef-4-3, which had no end-to-end verification until Phase 7.

**Complexity**: ~12hr total across 8 tasks + review
**Dependencies**: Phases 1–6 completed

**Key findings produced**:
- `tasks/cef-7-3/handoffs/render-fidelity-findings.md` — 4 fail-render + 2 fail-save + 3 partial + 4 blocked + 20 pass across 35 authored fields. Drove the Arc A fix tasks (cef-7-4 through cef-7-7).

**Scope boundary**: Phase 7 skipped the config-editor surface itself. The kitchen-sink fixture was authored by directly editing `kitchen-sink.yaml`, not by creating the section through the WCE config-editor UI. This is the gap Phase 8 exists to close.

### Phase 8: Full end-to-end through the config editor (Arc B)

**Goal**: Close the gap Phase 7 left open. Validate the full story: section config authored through the WCE config-editor UI (not by editing YAML directly) → saves to disk via the PHP config writer → content page authored against that section → saves + renders correctly. This is the first validation that exercises the config-editor surface that this whole spec was created to fix.

**Why this exists**: Phase 7 discovered drift between the config-editor UI's behaviour and the fixture authoring assumptions. Because `kitchen-sink.yaml` was hand-edited with comments the YAML dumper cannot emit, a config-editor-authored fixture will differ from the committed one. The purpose of this phase is not to produce a byte-identical file but to confirm that each field type's config-editor UI:

1. Lets a user configure a new field of that type, including all its common options.
2. Writes a structurally-correct YAML on save.
3. Re-loads the saved YAML correctly in the editor (rehydration round-trip).
4. Produces a section that, when used on a content page, renders correctly end-to-end (the cef-7-7 verification loop, but now on a config-editor-authored fixture instead of a hand-authored one).

Arc B is the first validation that exercises the config-editor surface the whole spec was created to fix.

**Complexity**: ~8hr total

**Dependencies**: Phase 7 complete (specifically cef-7-4, cef-7-5, cef-7-6 merged; cef-7-7 verification pass produces a clean run).

**Expected shape (tasks TBD; /create-tasks will author against this plan)**:

1. **cef-8-1** — Pre-authoring spike. Read existing config-editor flows: the AdminPages PHP that hosts the config editor, the `editorConfigData` section-editing harness, the save path that invokes the PHP YAML writer, and the React FieldRenderer wiring for every field type's config-edit form. Output: `cef-8-authoring-audit.md` documenting any field types whose config-edit form is incomplete, broken, or missing. This gates whether Arc B authoring can even start, or whether cef-8-N fix tasks are needed upfront. Complexity: 1hr.

2. **cef-8-2** — Pre-authoring fix batch (IF cef-8-1 reveals broken config-edit forms). Fix each broken field-type's config-edit form so it can at least emit a correct YAML for that type. May decompose into multiple sub-tasks depending on scope. Complexity: TBD per cef-8-1 findings; placeholder 2hr.

3. **cef-8-3** — Author kitchen-sink-arc-b through the config editor UI. Browser scenario: delete (or rename) the committed `kitchen-sink.yaml`; navigate to the config-editor section authoring page; create a new `kitchen-sink` section; add every field type exercised in the cef-7 fixture; save. Validate: the resulting YAML file on disk is structurally equivalent (comments are expected to differ). Complexity: 2hr.

4. **cef-8-4** — Full round-trip verification. Same shape as cef-7-7 but now against the config-editor-authored fixture. Author a content page using the Arc-B kitchen-sink section; populate every field with test-values; save; render; DOM-verify. Record any differences vs cef-7-7's baseline as Arc B findings — these are bugs the file-authoring path masked. Complexity: 2hr.

5. **cef-8-5+ (TBD)** — Fix tasks for any field-type authoring bugs surfaced in cef-8-3 or verification bugs surfaced in cef-8-4. Scope unknowable until those tasks complete. Complexity: TBD.

**Scope boundaries**:
- Do NOT modify Phase 7's committed `kitchen-sink.yaml` unless it's blocking cef-8-3. If it is, rename it to `kitchen-sink-file-authored.yaml` to preserve history vs delete it outright.
- Do NOT expand scope to test the full config-editor-editor (meta-config) surface beyond the section-authoring flow. Field-type config authoring and post-type config authoring are out of scope for Arc B.
- Do NOT attempt byte-identical file matching. Comments will not survive; field ordering may differ; YAML whitespace will differ. Acceptance is structural equivalence + round-trip render fidelity.

**Success criteria**:
- Every field type exercised by cef-7's kitchen-sink can be authored via the config editor without reaching an error state.
- The Arc-B-authored YAML round-trips through load + save without structural drift.
- A content page using the Arc-B-authored section renders correctly end-to-end.
- Any bugs surfaced are logged as cef-8-N fix tasks (not worked around).

**Key risks**:
- Field-type config-edit forms are known-broken for some types (cef-8-1 will enumerate). Arc B may discover substantially more work than the 8-hour estimate.
- The PHP YAML writer may emit different field ordering, different list-vs-block-style formatting, etc. These are structural differences that are acceptable in principle but may mask real bugs if not carefully categorised.
- cef-7's Arc A fixes (cef-7-4, 5, 6) may have edge cases that only surface when the field is authored via the config editor rather than hand-written. Finding these is part of Arc B's value.

**Lessons prescribed**:
- `spec-category-assumption-verification` — "field-type config-edit form" is a surface each field type has; don't assume any is complete without checking.
- `out-of-scope-validation` — if cef-8-1 discovers broken forms, do NOT fix them inline; log and split into cef-8-2 sub-tasks.
- `fixture-isolation-for-round-trip-tests` — Arc B author-cycle needs a clean workspace; preserve Phase 7's committed fixture via rename rather than delete.
- `browser-crash-fallback-via-analysis` — if a config-editor page crashes, fall back to code analysis + WP-CLI meta rather than giving up.

## Diagram Impact

- `.claude/diagrams/architecture/recursive-nesting.md`: affected by **cef-5-2** — the new inline nested-section editor extends recursive nesting from field-level to section-level.
- `.claude/diagrams/architecture/crud-operations.md`: affected by **cef-1-2** and Phase 4 transformer fixes — the load/save shape transformations change for `post_type` and `children.sections`.

No new diagrams created at plan time. Phase 5's design doc (`phase5-design.md`) may include a Mermaid diagram if the recursive-reuse vs dedicated-component decision warrants visualisation.

## Lesson Suggestions

- **Phase 1**: `refactors-replace` — removing the single-string `post_type` design (including the comment) in favour of array shape; do not preserve both paths.
- **Phase 1**: `reconciliation-awareness` — transformer shape changes affect existing saved data; require browser testing in WordPress, not dev harness.
- **Phase 3**: `out-of-scope-validation` — the generator MUST NOT fix drifts during audit; evaluator fails task if any code change beyond findings.md.
- **Phase 4**: `fix-all-errors` — Phase 4 sweeps related drifts; do not stop at the targeted finding if neighbouring code reveals same root cause.
- **Phase 4**: `reconciliation-awareness` — same as Phase 1, applies to every transformer change.
- **Phase 5**: `spec-category-assumption-verification` — verify the picker-exclusion assumption (that `child-section` should never appear in the regular field picker) holds for all picker call sites, not just the most obvious one.
- **Phase 6**: `portal-container-radix` — Tabs UI uses Radix portals; verify portal container wrapping preserves scoped Tailwind styles.
- **Phase 6**: `premature-abstraction` — the common-options partition is one location; resist building a generic "options-grouping system" or per-field-type override mechanism.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
- [x] No placeholders or TODOs in implementation steps (Phase 4 explicitly TBD-by-design)
- [x] Every task has executable validation command (npm run lint:config:field-types, make test, agent-browser flows, etc.)
- [x] Integration points mapped to specific files (ConfigTransformer.php lines 527-530, 612-619, 876-882, 955-958)
- [x] Gotchas documented with mitigation strategies
- [x] External dependencies have versions specified (no new dependencies in this spec)
- [x] Edge cases listed with test approaches (cosmetic vs structural diff in Phase 3, deep nesting in Phase 5, portal styles in Phase 6)
- [x] Lesson suggestions target genuine risk patterns
- [x] Template selections have rationale
- [x] Context files reference actual codebase paths

## Codebase Patterns Identified

- **Array-of-strings transformer pattern**: Save direction strips object wrappers (`array_map(fn($t) => $t['value'])`), load direction adds `_id`+value wrappers (`array_map(fn($t) => ['_id' => generateId(), 'value' => $t])`). See `link.types` ([ConfigTransformer.php:897-908](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php#L897-L908)) and `address.countries` (lines 911-920).
- **Adornment as nested tabs**: All field-type YAMLs declare `adornment` as `type: tabs` with `pre`/`post` tabs. The transformer flattens to `adornmentPreIcon`/`adornmentPreText`/`adornmentPostIcon`/`adornmentPostText` ([ConfigTransformer.php:680-694](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php#L680-L694)).
- **showWhen flattening**: Disk shape `{field, value}`; editor shape flat `showWhenField`+`showWhenValue` ([ConfigTransformer.php:674-678](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php#L674-L678)).
- **Recursive config-editor nesting**: PHP injects all field-type configs into `children.sections` for any `type: children` field with empty sections, enabling the generic field-picker UI to recurse (see [ConfigEditorRecursiveNesting.integration.test.tsx](src/components/ConfigEditorRecursiveNesting.integration.test.tsx) header comment).
- **Field component registry**: `FIELD_COMPONENTS` map in `FieldRenderer.tsx` (per memory note from session-021).
- **`_id` for React keys**: Editor adds `_id` to all repeater entries; transformer's `stripIds` removes them on save ([ConfigTransformer.php:1058+](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php#L1058)).

## Deviation Budget

**Expected deviations**: 3-5 across 6 phases (~10-12 tasks)
**Reasoning**: Phase 4 scope is unknown — surfaced findings may include patterns this plan didn't anticipate. Phase 5 has an open design question that may pivot mid-implementation. Phase 1 may need iteration if a second crash emerges after the first fix.

## Dependencies & Integration Points

**External dependencies**: None new. Existing stack only.

**Integration points**:
- [ConfigTransformer.php:527-530](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php#L527-L530) — post-object save path (Phase 1)
- [ConfigTransformer.php:955-958](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php#L955-L958) — post-object load path (Phase 1)
- [ConfigTransformer.php:607-620](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php#L607-L620) — children save path (Phase 4)
- [ConfigTransformer.php:871-883](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php#L871-L883) — children load path (Phase 4)
- `src/components/fields/FieldRenderer.tsx` — `FIELD_COMPONENTS` registry, `COMMON_OPTION_HANDLES` export site (Phase 6)
- `src/components/ComponentBody.tsx` — likely host of Content/Options tab partition (Phase 6)
- `site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml` (Phase 1), `children.yaml` (Phase 5)

## Risk Assessment

**High risk areas**:
- **Phase 1 second-crash discovery**: Fixing `post_type` may unmask another crash. Mitigation: Phase 1 evaluator MUST do end-to-end save+reload, not just type-check; if a new crash surfaces, iterate within Phase 1 (extend scope, do not declare done).
- **Phase 4 unknown scope**: Findings may be larger than the 4hr estimate. Mitigation: scope determined by `/create-tasks` post-Phase-3; complexity will be reassessed at that point.
- **Phase 5 picker-exclusion gap**: If `child-section` accidentally appears in the regular field picker, the UX breaks (users can add nonsensical fields). Mitigation: cef-5-1 spike explicitly identifies the exclusion mechanism; cef-5-3 browser test explicitly verifies absence from the picker.

**Unknown complexity**:
- The number and severity of drifts Phase 3 surfaces — could be 2 small fixes or 10. Plan reserves 4hr for Phase 4 as a midpoint estimate.
- The exact location of the picker-exclusion change in Phase 5 (PHP vs React side) — surfaces during cef-5-1 spike.

## Success Criteria

- [ ] Showcase.yaml round-trips through the config editor without crashes and without structural data loss
- [ ] content-22.yaml round-trips through the config editor preserving `multiple` and the inline `sections` tree
- [ ] The config editor exposes UI to edit inline nested sections within a `children` field
- [ ] Field editor for any common-options field type shows Content + Options tabs; field editor for tab/tabs/sections shows single view
- [ ] All phases pass full evaluator validation including browser testing in WordPress where applicable
- [ ] Phase 3 findings handoff exists as a categorised markdown document
- [ ] No regression in existing config-editor-v2 functionality
