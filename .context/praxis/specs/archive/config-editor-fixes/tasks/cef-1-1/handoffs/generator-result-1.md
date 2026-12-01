# Generator Result — cef-1-1

## What was implemented

The `Post Type` field in `post-object.yaml` was changed from `type: text` to `type: repeater` with a single inner `value` text field. This models `post_type` as an array of WordPress post-type slugs, which matches the real-world usage already present in `showcase.yaml` (where `post_type` is a YAML sequence of `posts` and `pages`).

The three-line design comment that incorrectly claimed `post_type` should be a single string ("the editor uses one file per post type so string[] is not needed here") was removed in its entirety. The short comment noting that the `post_type` handle uses an underscore to match `PostObjectFieldOptions.post_type` was retained — it explains a naming convention, not a design choice that was invalidated.

The `link.yaml` `types` field was chosen as the pattern to mirror rather than `address.yaml` `countries`. Both are functionally identical (outer repeater, single `value: text` inner field), but `link.yaml`'s `Types` field is the more direct analogue: it is also a list of string slugs identifying allowed variants, and its description prose ("One entry per allowed link type") is the closest match in voice to what `post_type` needs. The description on the updated field reads: `"One entry per WordPress post-type slug (e.g., posts, pages)."` — the same pattern.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml` — Replaced `type: text` Post Type entry (plus its invalidated design comment) with `type: repeater` / single inner `value: text` field

## Deviations

None. The task was followed exactly: one file changed, only the `post_type` field block was touched, the `placeholder` entry and all common-options blocks are untouched, no PHP/TypeScript/other YAMLs were modified, and no validation commands were run.

## Lessons applied

`refactors-replace` was the spine of this edit. The old `type: text` declaration was fully removed — not commented out, not kept as a fallback, not retained as a "legacy shape" alternative. The only surviving artefact of the old modelling is the `post_type` handle itself, exactly as prescribed. The invalidated design comment ("Modelled as text — the editor uses one file per post type so string[] is not needed here") was deleted entirely rather than rewritten to a softer form. A single clean cut was made.
