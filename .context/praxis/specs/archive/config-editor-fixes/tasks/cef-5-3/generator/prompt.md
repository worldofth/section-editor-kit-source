# Generator: cef-5-3 — Visual distinction between handle-ref and inline child sections

You are a generator implementing a React/UI-only fix to a data-loss failure mode discovered in the Phase 5 review. Phase 5 (cef-5-2) shipped the inline-nested-section editor UI, but the rendered card treats handle-reference child sections (strings like `"child-section"`) and inline section objects (full `{label, handle, category, fields, ...}` dicts) identically. During iteration-3 browser testing, this caused the evaluator to accidentally delete a pre-existing inline `meta_tag` section from `content-22.yaml` — the fixture data loss is committed at `bec686da` and must be recovered as part of this task.

## Required reading before you start

Read these in order:

1. `.claude/specs/config-editor-fixes/reviews/phase-5-review.md` — the review report. Focus on the H1 section (around line 87) for the full problem statement, root-cause hypothesis, and suggested fix. Also skim the "Task design assessment" section for the reviewer's recommendation about this follow-up task.
2. `.claude/specs/config-editor-fixes/phase5-integration-notes.md` — cef-5-1's spike deliverable. Useful for understanding how `resolveSections` handles the two shapes differently during resolution, and which pickers are scoped to which section lists.
3. `.claude/specs/config-editor-fixes/tasks/cef-5-2/handoffs/generator-result-3.md` — the predecessor's actual final implementation (three iterations). Pay attention to the iteration-3 fix in `EditorStateContext.tsx` that threaded `sectionLists` through `addSectionWithPatches`. Do not break this.
4. `.claude/specs/config-editor-fixes/tasks/cef-5-2/handoffs/evaluator-result-3.md` — the evaluator's final pass, including screenshots at `handoffs/screenshots/`. Gives you a concrete feel for the current render and what "looks identical" means.

Then read the current state of the files you'll modify:

- `src/components/fields/ChildrenField.tsx` — the renderer that dispatches to `ComponentList` / `ComponentBody` for nested content
- `src/components/ComponentCard.tsx` — the accordion card that renders each section entry with its delete button
- `src/components/ComponentList.tsx` — the list host (for context only; likely no changes here)
- `src/lib/sectionsDataLayer.ts` — the data layer (for context on how sections are stored; you may add a small pure predicate here)
- `src/lib/sectionLists.ts` — the resolution module (for context on how strings vs objects are distinguished at resolve time)
- `src/types/index.ts` — for the Section and related types

## Scope fence

This task is a **render and interaction** fix, not a storage or transformer fix.

- The storage shape is correct — `children.sections` preserves inline objects through the transformer (cef-4-1 already fixed this).
- The resolution layer is correct — `resolveSections` in `src/lib/sectionLists.ts` correctly distinguishes strings from objects and dispatches accordingly.
- The PHP picker exclusion is correct — `hiddenFromPicker: true` on `child-section.yaml` keeps it out of the root picker (cef-5-2).

The bug is purely in the rendered UI: the same accordion card is used for both shapes, so a user looking at the config editor cannot tell which entries they have.

**Out of scope**: transformer changes, field-type YAML changes, storage shape refactoring, picker exclusion changes, new field-type definitions, changes to `resolveSections`. If you find yourself tempted to fix any of those, stop — the problem isn't there.

## What you must build

### 1. A pure predicate for shape discrimination

In `src/lib/sectionLists.ts` (alongside `resolveSections`) or `src/lib/sectionsDataLayer.ts` — pick the location that fits the existing module boundary best — add a small pure predicate, for example:

```ts
export function isInlineSection(
  entry: SectionConfig | string
): entry is SectionConfig { /* ... */ }
```

This gives the UI layer a single source of truth for "is this entry an inline object or a handle reference?" Do not duplicate the `typeof === 'object'` check across multiple component files.

The predicate operates on the raw `children.sections` entry, NOT on the reconciled `Section[]` that flows through editor state. Refer to the spec and cef-5-1's integration notes for the distinction — at render time in ChildrenField, both shapes are available via the config, while the reconciled editor-state values are uniformly objects. The visual distinction must be based on what the *config* says, not what the *value* looks like post-reconciliation.

If after reading the code you conclude the predicate belongs elsewhere (e.g. already effectively implemented via `resolveSections` return shape and doesn't need a separate helper), document the alternative in your handoff and explain why.

### 2. A visually distinct render path for inline section cards

In `ChildrenField.tsx` and/or `ComponentCard.tsx`, alter the rendering so that a section entry whose source is an **inline section object** shows at least ONE clear visual cue absent from handle-ref entries. Viable approaches (pick whichever fits best, but document the choice):

- A badge/chip labelled "Inline" next to the section label in the accordion header
- A distinct border colour or accent stripe for inline sections
- A secondary icon in the drag-handle region
- A muted subtitle under the label (e.g., "defines N nested fields")

The cue must be legible without reading the spec — a new user opening the config editor should be able to tell the difference at a glance. Match the existing shadcn/Tailwind visual vocabulary already used in `ComponentCard.tsx`; do not introduce bespoke styling.

Avoid a cue so subtle it only shows when something is wrong (e.g., a tooltip the user must hover to see). The H1 regression happened precisely because identical-looking cards were indistinguishable under normal use.

### 3. A stronger delete affordance for inline sections

The current delete flow in `ComponentCard.tsx` is a two-click confirm (Trash → Check). For **inline** section entries (those with nested field definitions), the confirm step must surface what's about to be lost. Minimum bar:

- Show the count of nested fields that would be deleted alongside the confirm button, e.g. "Delete section + 4 nested fields?"
- OR: add a secondary inline warning/text explaining inline sections contain nested field definitions

You may go further if you think the UX warrants it (e.g., a dialog with the nested fields listed), but the minimum bar above is sufficient. The goal is to make accidental deletion of fixture data impossible to do silently.

Handle-ref entries keep their existing two-click confirm — there's no nested data loss when deleting a reference.

### 4. Recover the regressed fixture

The iteration-3 browser test corrupted `site/web/app/themes/sage/resources/views/blocks/content-22.yaml` — the pre-existing inline `meta_tag` section (15 lines of fixture data) was stripped. Restore it as part of your commit via:

```bash
git checkout 9eee6f80 -- site/web/app/themes/sage/resources/views/blocks/content-22.yaml
```

Then run one round-trip verification (save → reload → no structural diff) in the WordPress app BEFORE committing, using the new visual treatment. This both recovers the data and serves as an in-the-flow proof that cef-5-3's distinction works end-to-end.

### 5. Unit tests

Add or update unit tests for:

- `isInlineSection` (or the equivalent predicate) — cover both shapes + edge cases (undefined, empty object, string that happens to look like a handle)
- `ChildrenField` / `ComponentCard` rendering — verify the visual-distinction cue is present for inline entries and absent for handle-ref entries
- `ComponentCard` delete confirm — verify the nested-field count renders for inline entries

Follow the existing test file conventions in `src/components/fields/__tests__/` and `src/components/ComponentCard.test.tsx`.

## Predecessor output — what cef-5-2 actually built

cef-5-2 passed on iteration 3 after two failed iterations. The final implementation:

- **New file**: `site/web/app/plugins/wp-component-editor/configs/field-types/child-section.yaml` with `hiddenFromPicker: true` and `sections: "pickerFieldTypes"` on its inner fields control. A deliberate deviation: cef-5-1's spike did NOT specify whether the inner picker should use `"fieldTypes"` (complete) or `"pickerFieldTypes"` (filtered). cef-5-2 chose `"pickerFieldTypes"` to prevent recursive self-selection.
- **Modified**: `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — the previously-hidden `childrenSections` entry (added by cef-4-1) was upgraded in-place to a user-facing `type: children` control with `sections: "child-section"`.
- **Modified**: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — splits field-type configs into `fieldTypes` (complete, for resolution) and `pickerFieldTypes` (filtered, for pickers). Both root "Fields" controls now reference `pickerFieldTypes`. PHP tests updated accordingly.
- **Regenerated**: both schema files (`component.schema.json`, `post-type.schema.json`) via `npm run generate:schema` after adding `hiddenFromPicker?: boolean` to the `SectionConfig` TypeScript interface.
- **Critical iteration-3 fix**: `src/contexts/EditorStateContext.tsx` now imports `useSectionLists` and threads `sectionLists` as the 6th argument to `addSectionWithPatches`. Without this, clicking "Add Child Section" crashes the React root because `findSectionConfigByPath` calls `resolveSections("child-section", {})` and gets `[]`. Your changes must NOT break this threading.

Read the current state of these files before making changes. Do not assume their original contents.

## Validation before you commit

Run the full suite (from `.claude/config/commands.json`):

```
npm run type-check && npm run lint && npm run test -- && npm run build
```

Then run the browser scenario in the WordPress app (NEVER the dev harness — see `feedback_no_dev_harness_testing.md`):

1. Recover content-22.yaml: `git checkout 9eee6f80 -- site/web/app/themes/sage/resources/views/blocks/content-22.yaml`
2. Navigate to the config editor for `content-22.yaml` (`wp-admin/admin.php?page=wce-config-edit&type=section&path=...`)
3. Expand the `meta_tags` children field — confirm the pre-existing inline `meta_tag` section renders with your visual-distinction cue
4. Add a new handle-ref child section via the "Add Child Section" button — confirm it renders WITHOUT the inline cue
5. Start a delete flow on the inline `meta_tag` — confirm the nested-field count appears in the confirm step
6. Save the file, reload, `git diff site/web/app/themes/sage/resources/views/blocks/content-22.yaml` — expect no structural changes

Capture screenshots to `handoffs/screenshots/` showing each of the steps above.

## Output

Write your implementation summary to `handoffs/generator-result-1.md` following `.claude/templates/handoff/generator-result.md`:

- Files created/modified
- Which approach was chosen for the visual cue (badge, border, icon, subtitle) and why
- Where the predicate landed (`sectionLists.ts` or `sectionsDataLayer.ts`)
- Any deviations from this prompt, with rationale
- The round-trip verification result (pre- and post-save diffs of content-22.yaml)
- Unit test coverage added

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.

## What you do NOT do

- You do not change the transformer. The shape contract is already honest.
- You do not change `resolveSections`. It already distinguishes strings from objects.
- You do not add a new field-type YAML or modify existing ones.
- You do not change the picker exclusion mechanism (PHP two-list split stays).
- You do not touch `EditorStateContext.addSection`'s `sectionLists` threading.
- You do not use the dev harness for browser testing — always test in the WordPress app.
