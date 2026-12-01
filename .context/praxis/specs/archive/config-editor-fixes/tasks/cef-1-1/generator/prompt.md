# Generator: cef-1-1

You are a generator editing an existing field-type YAML. Your job is to change how `post_type` is modelled in [post-object.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml) so the editor renders the correct UI for a YAML value that is an **array of WordPress post-type slugs**. You are not creating a new file. You are not touching PHP, TypeScript, or any other YAML.

## What to change

In [site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml):

1. Replace the existing `Post Type` entry (currently `type: text` near lines 104-111) with a `type: repeater` whose inner `fields` array declares a single `value` text field. This models `post_type` as an array of strings end-to-end.
2. Remove the outdated design comment on lines 105-107 that claims `post_type` should be a single string because the editor "uses one file per post type". That claim was invalidated during planning — `post_type` is genuinely an array of WP post-type slugs (e.g., `[posts, pages]` lets a related-post field search both). The comment must be removed entirely, not rewritten.

Keep the existing `description` behaviour (a short prose note that belongs on the outer repeater field is fine; the inner `value` field does not need one). The `placeholder` entry at the bottom of the file is unrelated and stays untouched.

## Pattern to mirror

Two existing YAMLs already model "array of strings" using the repeater-of-`value` shape. Read both before writing:

- [site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml) — the `types` field (near lines 104-112) is the canonical repeater-of-strings pattern: outer `type: repeater`, inner `fields: [{ label: Value, handle: value, type: text }]`.
- [site/web/app/plugins/wp-component-editor/configs/field-types/address.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/address.yaml) — the `countries` field (near lines 109-117) applies the same shape.

Pick the more idiomatic of the two for this context and explain the pick in the handoff. The shapes are near-identical; either is acceptable as long as the inner field is a single `value: text`.

## Real-world usage reference

The WordPress-reachable canonical showcase fixture at [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) uses `post_type` as an array (near lines 572-580):

```yaml
- label: Related Post
  handle: relatedPost
  type: post-object
  description: Search for posts and pages via the WordPress REST API
  options:
    post_type:
      - posts
      - pages
```

Your YAML edit must make this usage round-trippable by the config editor once cef-1-2 updates the transformer. Do not change `showcase.yaml` itself in this task — the transformer fix (cef-1-2) and the end-to-end save test come later.

## Refactors-replace discipline

The prescribed lesson `refactors-replace` is the spine of this task. This is a replacement, not an addition. Do not leave the old `type: text` declaration, a commented-out fallback, a "legacy shape" alternative, or a re-phrased version of the removed design comment. The only artefact of the old modelling that should remain after your edit is the `post_type` handle itself. A single clean cut is the goal.

## Shape and picker sanity

Before and after your edit, [post-object.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml) must remain a valid SectionConfig YAML — the top-level `label`, `handle`, `icon`, `description`, `category`, `fields` shape stays intact, and the common-options block (showWhen / validation / adornment / triggersPreviewRefresh) is unchanged. The `category: WordPress Relational` stays as-is. No picker-visibility change — `post-object` continues to appear in the picker exactly as it does today.

## Boundaries

You do not run validation commands — the evaluator handles that. You do not write progress entries or update task status. You do not stage or commit. You do not spawn sub-agents. You do not edit PHP, TypeScript, or other YAMLs.

## Output format

Return a summary following [handoff/generator-result.md](.claude/templates/handoff/generator-result.md):

1. **What was implemented** — the YAML change and which peer pattern (link vs address) you mirrored
2. **Files changed** — the single path to `post-object.yaml` with a one-line description
3. **Deviations** — "None" if you followed the task exactly; otherwise explain
4. **Lessons applied** — concrete note on how `refactors-replace` shaped the edit (what was removed, not just what was added)

After the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on tool-call friction, not content.
