# Generator: cef-6-2 — Wrap field editor render in implicit Content/Options tabs

You are a generator implementing the second and final implementation task of Phase 6 (Two-tab field editor UX) for the config-editor-fixes spec. cef-6-1 has already exported the `COMMON_OPTION_HANDLES` constant — your job is to consume it and partition the field editor into a Content tab (non-common fields) and an Options tab (common fields). Field-type YAMLs that declare zero common options — specifically `tab`, `tabs`, `sections` — must naturally render as a single view, with no special-case code.

The spec's architecture calls this "implicit grouping": the grouping emerges from the data, not from new YAML declarations or per-field-type overrides.

## Read These First (Runtime)

Before editing anything, read these files in this order:

1. **`.claude/specs/config-editor-fixes/tasks/cef-6-1/handoffs/generator-result-*.md`** (latest iteration) — confirms what the predecessor exported, where it landed in `FieldRenderer.tsx`, and the exact name and shape of the constant. Line numbers and the file's overall structure may have shifted; the handoff is authoritative.

2. **`src/components/fields/FieldRenderer.tsx`** — confirm the `COMMON_OPTION_HANDLES` export is present, and reconfirm the exact handle strings (five of them: `showWhenField`, `showWhenValue`, `validation`, `adornment`, `triggersPreviewRefresh`). You will import this constant by name, not redefine it.

3. **`src/components/ComponentBody.tsx`** — this is the strongest candidate integration site. It iterates `config.fields` and renders each through `FieldRenderer`. The partition belongs here if this component is the path by which the config-editor renders a section's inner fields.

4. **`src/components/TopLevelFields.tsx`** — this also iterates `config.fields` through `FieldRenderer`. In the config-editor (`App.tsx` -> `TopLevelFields`), this is the top-level entry. Decide whether the partition belongs here as well, or only in `ComponentBody`.

   **Investigation rule**: the spec's requirement is *"The field editor presents two tabs (Content + Options) for any field type that exposes the common-options set."* The field editor is the UI shown when a user edits a field-type YAML like `text.yaml`. In that screen, which component ends up iterating the fields the user edits (label, handle, description, showWhenField, ..., adornment, triggersPreviewRefresh)? Navigate the config-editor path in your head from `App.tsx` downward: `TopLevelFields` iterates the OUTER config's fields, and when the OUTER config is a field-type YAML (type: 'children' wrapping a section-picker for fields), the partition may belong at a deeper level where individual section fields are iterated. Read `App.tsx` to trace what renders the field-type editor. Do not guess — read and trace.

   If both `TopLevelFields` and `ComponentBody` iterate through `FieldRenderer` in the same way and both surface common-options fields, factor the partition into a small shared site. If only one does, land the change there. Do not partition both redundantly.

5. **`src/components/ui/tabs.tsx`** — the shadcn/Radix Tabs primitive wrapper you will use. Confirm the existing components (`Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`) are exported by name, and confirm whether `TabsContent` uses `TabsPrimitive.Content` (inline) or `TabsPrimitive.Portal` (portalled) — this determines whether the `portal-container-radix` lesson applies.

6. **`src/components/fields/TabsField.tsx`** — the existing in-codebase usage of the Tabs primitive. Mirror its structural pattern (controlled `value` + `onValueChange` + `TabsList` of `TabsTrigger`s + `TabsContent` per tab) rather than inventing a new shape.

7. **`site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml`** — the canonical field-type YAML that declares all five common-options handles. Run through it mentally: which fields land in Content, which in Options? (Content: `label`, `handle`, `description`. Options: `showWhenField`, `showWhenValue`, `validation`, `adornment`, `triggersPreviewRefresh`.)

8. **`site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml`** — a second reference. Verify the same five handles split the same way, plus the type-specific `post_type` field lands in Content.

9. **`site/web/app/plugins/wp-component-editor/configs/field-types/tab.yaml`**, **`tabs.yaml`**, **`sections.yaml`** — verify none of them declare any of the five common-options handles. They naturally produce an empty `commonFields` partition, which must render as a single view. This is the reason no special-case code is needed.

## Predecessor Output

cef-6-1 exported:

```ts
export const COMMON_OPTION_HANDLES = [
  'showWhenField',
  'showWhenValue',
  'validation',
  'adornment',
  'triggersPreviewRefresh',
] as const
```

in `src/components/fields/FieldRenderer.tsx`, co-located with the registry constants. Import it directly:

```ts
import { COMMON_OPTION_HANDLES } from '@/components/fields/FieldRenderer'
```

**No barrel re-export, no helper wrapper, no copy.** Import the tuple by name and use it.

Phase 5's cef-5-3 expanded scope into `ConfigTransformer.php` to wrap inline child sections as `child-section` instances with an `_inline` marker for React reconciliation. That work is in the loading/saving path and does not overlap your render-side partition. Read cef-5-3's generator-result handoff only if you find yourself editing `ChildrenField.tsx` (which you should not need to — it has its own sub-iteration and is rendered through `FieldRenderer`'s special-case dispatch, not through a partitioned field list).

## Your Work

### Part A — Partition helper, declared once in the integration site

Do not create a new file for this. Declare the partition inline in the component where it is used:

```ts
const commonSet = new Set<string>(COMMON_OPTION_HANDLES)
const contentFields = fields.filter((f) => !commonSet.has(f.handle))
const commonFields = fields.filter((f) => commonSet.has(f.handle))
```

The `Set` lookup is the standard pattern for membership tests on a small tuple; `.includes(handle as (typeof COMMON_OPTION_HANDLES)[number])` is equally acceptable. Pick whichever you find less ceremonious.

### Part B — Conditional render

When `commonFields.length === 0`, render the field list as a single flat sequence (identical to today's rendering). When `commonFields.length > 0`, render a Tabs UI with two tabs:

- **Content** — renders the `contentFields` list
- **Options** — renders the `commonFields` list

Use the Tabs primitive from `src/components/ui/tabs.tsx`. Mirror `TabsField.tsx`'s structure: a controlled `Tabs` wrapper around a `TabsList` of two `TabsTrigger`s and two `TabsContent` blocks. Use `useState` for the active tab; default to the Content tab.

The tab labels are the English strings `"Content"` and `"Options"`. The spec does not require localisation.

### Part C — Integration site

Based on your Step 3 / Step 4 investigation, land the wrapping logic in the component where a section's fields are iterated and rendered through `FieldRenderer`. The most likely outcomes are:

- **(a) Only `ComponentBody.tsx`** — if the config-editor path for editing a field-type YAML always lands in `ComponentBody` for the inner field list, wrap there.
- **(b) Both `ComponentBody.tsx` and `TopLevelFields.tsx`** — if both surface an editable field list that could include common-options handles, factor the partition logic into a minimal shared helper (e.g., a tiny internal component like `FieldGroupRenderer` co-located with one of the two). Do this only if the code would be a verbatim duplicate; if the component bodies differ in validation wiring or path construction, keep the partition inline in each.
- **(c) Only `TopLevelFields.tsx`** — unlikely given Phase 5's recursive-nesting work, but if your tracing reveals this, land there alone.

State which branch you took in your handoff's "Deviations" section (not a deviation from the task, a deviation from the plan's suggestion of "possibly `TopLevelFields`, likely `ComponentBody`"). The plan was explicit that the generator must locate the site, so stating the answer is not a scope expansion — it's the expected output.

### Part D — Tests

Write a unit test alongside the component where the partition lands. The existing test convention in this codebase is `{Component}.test.tsx` co-located with the component. Mirror the structure of neighbouring tests (e.g., `ComponentBody.test.tsx`, if that's where the partition lands).

Required assertions:

1. When the `SectionConfig.fields` contains only non-common handles, the render has no tab list and shows all fields inline.
2. When the `SectionConfig.fields` contains a mix, the render has exactly two tabs labelled "Content" and "Options". Assert the partition by checking which handles render under each tab (you can switch tabs in the test with a click, or assert the content of each `TabsContent` by role/name).
3. The rendering still dispatches to `FieldRenderer` for each child field (don't replace the existing render loop; wrap it).

Do not write browser tests here — those are the evaluator's responsibility in Phase 2 of the evaluator pipeline.

### Part E — Nothing else

- Do NOT add special-case branches for `config.type === 'tab' | 'tabs' | 'sections'`. The `tab.yaml`, `tabs.yaml`, and `sections.yaml` field-type configurations declare zero common-options handles, so the partition naturally produces `commonFields.length === 0` and the code falls through to the single-view branch. This is the whole point of "implicit grouping".
- Do NOT add a generic "options-grouping" utility, a per-field-type override mechanism, or a new `COMMON_OPTION_HANDLES`-equivalent export. The constant is the single source of truth.
- Do NOT modify any field-type YAML file. The grouping is implicit at the editor layer.
- Do NOT modify `ConfigTransformer.php` or anything on the PHP side. The change is purely front-end render.
- Do NOT modify `FieldRenderer.tsx` beyond removing its `COMMON_OPTION_HANDLES` export if — and only if — you are relocating the constant. You should not relocate it; it stays where cef-6-1 placed it.

## Gotchas

**Adornment is nested tabs (Pre/Post).** On every common-options field-type, the `adornment` handle is itself `type: tabs` and its sub-fields live inside Pre/Post tabs. This lands inside the Options tab. When rendered, the browser shows Content/Options at the outer level, and Pre/Post at the adornment level. Verify in the browser test that the two tab layers render without visual conflict (e.g., the inner Pre/Post tabs are not portalled over the outer Content/Options tabs, no doubled tab list appears).

**Portal container inheritance.** Radix's `Tabs.Content` does not portal by default — it renders inline. Confirm by reading `src/components/ui/tabs.tsx` (the `TabsContent` component uses `TabsPrimitive.Content`, not `TabsPrimitive.Portal`). If the `Tabs` implementation does change to use portals, the existing `PortalContainerProvider` in `App.tsx` covers `TopLevelFields` and `ComponentBody` via inheritance — you would not need a new provider, but you would need to confirm the chain holds. Run `rg 'PortalContainerProvider' src/` to check.

**`triggersPreviewRefresh` spelling.** The plan uses both `triggersPreviewRefresh` and `triggersPreview` in different places; `COMMON_OPTION_HANDLES` uses `triggersPreviewRefresh` because that's the YAML-declared handle. Consume the constant — do not re-derive.

**Retry attempts.** If this is a retry, read the evaluator's feedback carefully and make targeted fixes. Run `git diff` to see what was already changed. Fix all reported errors.

**Build step before browser validation.** Your task's validations include both `build` and `browser`. The WordPress plugin serves compiled assets from `dist/assets/`. After making your src changes, the evaluator will run the build. You do not run it yourself, but if you accidentally leave the tree in a state that fails build, every browser check will load stale assets.

**Fixture isolation for browser tests.** If the evaluator's browser scenario saves through a field-type YAML (to exercise a round-trip), it must do so against a cloned copy, not the shipped `showcase.yaml` or any `site/web/app/themes/sage/resources/views/blocks/*.yaml`. Your generator-level concern is simply to not leave the working tree in a state where the save path has regressed — you are not authoring browser scenarios.

## Lessons to Apply

**`portal-container-radix`** (prescribed). Read `.claude/lessons/portal-container-radix.md` before starting. The lesson's core: Radix portalled overlays render outside the plugin's Tailwind scope unless wrapped in `PortalContainerProvider`. Apply by confirming `Tabs.Content` is inline (not portalled) in this project's Radix version — if so, the lesson does not add work. If `Tabs.Content` does portal, confirm the existing provider in `App.tsx` covers your integration site, and document this in the handoff.

**`premature-abstraction`** (prescribed). Read `.claude/lessons/premature-abstraction.md` before starting. The lesson's core: do not create utility files or helper functions for one-time operations. Apply by keeping the partition inline in the integration site(s). A one-line `filter` call does not merit a wrapper. If you find yourself writing a shared helper, the justification must be concrete code-duplication between two sites with identical behaviour — not "this might be reusable someday". Even then, prefer a small internal component over a standalone utility.

## Output Format

Follow the generator result handoff format (`.claude/templates/handoff/generator-result.md`). In particular:

- **Files changed**: list each edited file with a one-line note on what changed
- **Deviations**: state explicitly which integration branch you took (a/b/c above) and why. If you introduced a tiny shared component, name it and justify it
- **Lessons applied**: for each of the two prescribed lessons, describe how it influenced your decisions (or state that it was a no-op after verification, with the specific check you ran)

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, repeated searches. Do not describe what you implemented — that belongs in the handoff result.
