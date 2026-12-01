# Generator Result — cef-2-1

## What was implemented

Three additions were appended to the showcase YAML under a new `# ── Structural Fields ──` banner placed after the WordPress Content fields block.

**1. `children` field with inline nested sections (`featureList`)**
A `children` field named "Feature List" with `multiple: true` and two inline section definitions. Each nested section is a `feature` section (category: content) containing a `title` text field and a `description` textarea field. The shape directly mirrors the `meta_tags` pattern in `content-22.yaml` — a top-level children field whose `sections:` key holds full inline SectionConfig objects (label, handle, category, fields), not handle references.

**2. `hidden` field (`sectionId`)**
A single hidden field "Section ID" with the minimal required keys: `label`, `handle`, `type: hidden`. A `description` was added for reader comprehension ("Internal identifier passed to the template as a data attribute"). No options, validation, or other keys were invented.

**3. `triggersPreviewRefresh: true`**
Added to the new `featureList` children field. Placing it on the children field is natural — adding or removing feature items would visibly change the rendered preview. This keeps the property on a new field rather than touching any existing field.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/showcase.yaml` — Appended `# ── Structural Fields ──` banner plus `featureList` (children, multiple, triggersPreviewRefresh) and `sectionId` (hidden) fields at end of file

## Deviations

`triggersPreviewRefresh: true` was placed on a new field (`featureList`) rather than on an existing field. This is the primary option described in the task ("either to one of the three new fields above, or to a single existing showcase field") and requires no deviation note.

None.

## Lessons applied

No lessons prescribed for this task.
