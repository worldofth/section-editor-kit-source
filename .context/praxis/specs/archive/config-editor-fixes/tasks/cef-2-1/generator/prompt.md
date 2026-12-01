# Generator: cef-2-1

You are a generator extending an existing fixture YAML. Your job is to add three concrete examples to the showcase fixture so Phase 3's round-trip audit has full coverage of the structural and option-level patterns currently missing from the file.

You are editing exactly one file:

- [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) — the WordPress-reachable theme-path showcase fixture.

You are NOT editing:

- `src/dev/configs/showcase.yaml` — the dev-harness mirror is out of scope for this entire spec. Leave it untouched. Per project convention only the WordPress-reachable theme path matters; do not mirror, sync, or even read the dev path during this task.
- Any field-type YAML under `site/web/app/plugins/wp-component-editor/configs/field-types/`.
- Any PHP, TypeScript, or test file.

## What to add

Three additions to `site/web/app/themes/sage/resources/views/blocks/showcase.yaml`:

### 1. A `children` field with inline nested sections

Add a `children` field whose `sections` value is an array of full inline section objects (each with its own `label`, `handle`, `category`, and `fields`). This is **not** a handle reference — the `sections:` key holds full nested section definitions, the same shape as the outer section being edited.

The canonical pattern to mirror is the `meta_tags` field in [site/web/app/themes/sage/resources/views/blocks/content-22.yaml](site/web/app/themes/sage/resources/views/blocks/content-22.yaml). Read that file before writing — it shows exactly the inline-section shape the showcase needs to exercise. Mirror its structure; do not copy the labels/handles verbatim. Pick a domain-coherent example for the showcase (e.g., a repeatable feature list with `title` + `description` text fields, or similar). Set `multiple: true` so the field demonstrates the repeatable case.

### 2. A `hidden` field

Add a single `hidden` field with the minimal valid shape: `label`, `handle`, `type: hidden`. A `description` is optional and may be added if it aids reader comprehension. The hidden field type carries no input UI — do not invent placeholder/options/validation entries that are not part of its contract. The schema definition for the hidden field type lives in [site/web/app/plugins/wp-component-editor/schemas/component.schema.json](site/web/app/plugins/wp-component-editor/schemas/component.schema.json) at lines 3700–3754; consult it if you need to confirm the allowed property set.

### 3. At least one `triggersPreviewRefresh: true` example

Add `triggersPreviewRefresh: true` to one field — either to one of the three new fields above, or to a single existing showcase field where it reads naturally (e.g., a colour field or a text field whose value would visibly change a preview). One occurrence is the requirement; resist sprinkling it across many fields.

## Where to put the additions

The showcase is currently grouped by comment-banner sections (`# ── Text-like Fields ──`, `# ── WordPress Media Fields ──`, etc.). Add a new banner section near the end of the file — after the WordPress Content fields block — titled `# ── Structural Fields ──` (or similar phrasing consistent with the existing banner style). Place the new `children` and `hidden` fields under that banner. The `triggersPreviewRefresh` addition goes wherever it fits naturally; if added to an existing field, leave the rest of that field untouched.

The file currently ends around line 622. Append the new banner and fields at the end; keep the trailing newline.

## Shape constraints

For the `children` field, the schema definition at [component.schema.json](site/web/app/plugins/wp-component-editor/schemas/component.schema.json) lines 712–812 is authoritative. Required keys are `handle`, `label`, `type`. The `multiple` and `sections` keys are both optional but you are using both. Each entry inside `sections:` is a full SectionConfig — see content-22.yaml meta_tags for the working example.

For each inline section's `fields:` array, you may use any standard field type the showcase already uses elsewhere (text, textarea, etc.). Keep the inner fields modest — two or three is plenty.

## Boundaries

Do not edit `src/dev/configs/showcase.yaml`. Do not touch field-type YAMLs. Do not touch the PHP transformer or any TypeScript. Do not run validation commands — the evaluator handles that. Do not stage or commit. Do not spawn sub-agents.

If you discover the showcase is currently malformed or that a prior edit left an inconsistency, do NOT silently fix it as part of this task — surface it in the deviations section of your handoff and continue with the additive work.

## Output format

Return a summary following [handoff/generator-result.md](.claude/templates/handoff/generator-result.md):

1. **What was implemented** — the three additions, brief description of the children example you chose and where you placed `triggersPreviewRefresh`
2. **Files changed** — single path to `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` with a one-line description of what was appended
3. **Deviations** — "None" if you followed the task exactly; otherwise explain (especially if you placed `triggersPreviewRefresh` on an existing field rather than a new one, or had to deviate from the planned banner placement)
4. **Lessons applied** — none prescribed for this task; write "No lessons prescribed for this task."

After the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on tool-call friction (e.g., schema extraction friction, snapshot misses), not content.
