## What was implemented

Flipped five build-profile group booleans in `build-profiles/free.yaml` from `false` to `true`: `compound-fields-premium`, `wordpress-relational`, `wordpress-content`, `google-maps`, and `wordpress-shortcodes`. Together these free nine field types on the free build — `address`/`map`/`location` (require both `compound-fields-premium` and `google-maps`, since `resolveFieldEnabled` in `vite-plugins/feature-flags.ts` requires every member group of a multi-group field to be enabled), `post-object`/`taxonomy`/`user`/`menu` (via `wordpress-relational`), `oembed` (via `wordpress-content`; `wysiwyg` was already free via the existing per-field override), and `shortcode` (via `wordpress-shortcodes`). `global-sections` was deliberately left `false` — `global-section` stays premium-gated.

Also added the missing `__FEATURE_GROUP_WORDPRESS_SHORTCODES__` ambient declaration to `vite-plugins/feature-flags.d.ts`, mirroring the existing `__FEATURE_GROUP_GLOBAL_SECTIONS__` declaration added in pa-7-5. This is a correctness fix: the group-constant emit loop in `vite-plugins/feature-flags.ts` (`for (const group of Object.keys(FIELD_GROUPS))` at line 150, emitting `define[\`__FEATURE_GROUP_${toConstantName(group)}__\`]` at line 152) produces a `__FEATURE_GROUP_<NAME>__` constant for every key in `FIELD_GROUPS`, including `wordpress-shortcodes` (declared in `FIELD_GROUPS` at line 22) — but the `.d.ts` file had no matching ambient declaration for it, which would fail `type-check` once `shortcode` code paths reference the constant.

## Files changed

- `/data/projects/wp-component-editor/build-profiles/free.yaml` — flipped `compound-fields-premium`, `wordpress-relational`, `wordpress-content`, `google-maps`, and `wordpress-shortcodes` from `false` to `true` in the `groups:` block; `global-sections: false` and all other pre-existing values untouched.
- `/data/projects/wp-component-editor/vite-plugins/feature-flags.d.ts` — appended `declare const __FEATURE_GROUP_WORDPRESS_SHORTCODES__: boolean` (with a one-line provenance comment) after the existing `__FEATURE_GROUP_GLOBAL_SECTIONS__` declaration.

## Deviations

None. All six literal edits (`old_string`/`new_string` pairs from the task prompt) matched the live files verbatim with no drift; applied exactly as specified.

## Coordination notes

None — this task's edits are self-contained to the two named files and do not touch any sibling task's deliverable. Note for downstream tasks: `shortcode`'s REST route is ported separately in skt-1-3 (named in the task prompt's rationale, not implemented here).

## Acceptance-gate self-checks (results)

1. Structural sweep:
   - `rg -n 'compound-fields-premium: true|wordpress-relational: true|wordpress-content: true|google-maps: true|wordpress-shortcodes: true' build-profiles/free.yaml` → 5 matches (lines 33, 35, 36, 37, 41), as expected.
   - `rg -n 'global-sections: false' build-profiles/free.yaml` → 1 match (line 40), confirming `global-section` remains premium-gated.
   - `rg -n '__FEATURE_GROUP_WORDPRESS_SHORTCODES__' vite-plugins/feature-flags.d.ts` → 1 match, as expected.
2. Surface containment: `git status` shows only `build-profiles/free.yaml` and `vite-plugins/feature-flags.d.ts` as modified. No other source files touched.

Note per task prompt: `vite.config.ts` hard-codes all field/group consts to `'true'` for dev/test, so this freeing is only observable via `npm run build:free` — the evaluator confirms the effect there, not through dev/test behaviour. No dev/test validation was run by the generator per the task's Boundaries section.

## Lessons applied

The task's `lessons` array is empty — no prescribed lessons to apply.
