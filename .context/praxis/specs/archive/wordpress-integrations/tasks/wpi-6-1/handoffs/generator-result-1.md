# Generator Result — wpi-6-1: Add SHORTCODE_FIELD feature flag

## What was implemented

Three coordinated config-file edits that introduce the `wordpress-shortcodes` group (containing `['shortcode']`) into the feature-flag system. The edits register the new group in the Vite plugin's `FIELD_GROUPS` declaration, then enable it in the premium build profile and disable it in the free build profile.

The sequencing was load-bearing: `FIELD_GROUPS` in `vite-plugins/feature-flags.ts` was updated first because the plugin's `config()` hook validates profile group keys against `knownGroups = new Set(Object.keys(FIELD_GROUPS))` at build time. Updating either build-profile YAML before `feature-flags.ts` would cause `npm run build:*` to throw `Feature flags: unknown group "wordpress-shortcodes"`.

No per-field override (`shortcode: false`) was added to `free.yaml`. The existing `resolveFieldEnabled` logic correctly returns `false` for `shortcode` in free via group-membership resolution (`wordpress-shortcodes: false` in the groups block). A per-field override would replicate the `wysiwyg: true` pattern but in the wrong direction — `wysiwyg: true` is a deliberate pull-into-free for a specific field; `shortcode` is purely premium-only and needs no such override.

## Files changed

- `/data/projects/wp-component-editor/vite-plugins/feature-flags.ts` — Added `'wordpress-shortcodes': ['shortcode']` to `FIELD_GROUPS` after the `'global-sections'` entry.
- `/data/projects/wp-component-editor/build-profiles/premium.yaml` — Added `# wordpress-shortcodes:   shortcode` to the canonical field-to-group comment block and `wordpress-shortcodes: true` to the `groups:` block.
- `/data/projects/wp-component-editor/build-profiles/free.yaml` — Added `# wordpress-shortcodes:   shortcode` to the canonical field-to-group comment block and `wordpress-shortcodes: false` to the `groups:` block.

## Deviations

None. The three edits were applied exactly as specified in the task prompt, in the prescribed order.

## Coordination notes

The `feature-flags.d.ts` ambient TypeScript declaration for `__FEATURE_FIELD_SHORTCODE__` is intentionally deferred to `wpi-6-3`. That task will also add the lazy-registry entry in `FieldRenderer.tsx` that first consumes the constant. Updating `feature-flags.d.ts` here would introduce an orphan declaration with no consumer; `wpi-6-3` coordinates the two changes together as prescribed.

## Lessons applied

The task's `lessons` array is empty (`[]`). No prescribed lessons were applied.

The following universal-lessons disciplines loaded into this task's execution without being prescribed:

- **`feature-flag-constants-live-in-two-places`** — Explicitly DEFERRED per the Boundaries section. The TypeScript ambient declaration (`vite-plugins/feature-flags.d.ts`) is `wpi-6-3`'s deliverable, applied alongside the first consumer reference in `FieldRenderer.tsx`. Applying it here would orphan-introduce a declaration with no consumer and force `wpi-6-3` to coordinate around the pre-existing declaration. The deferral is intentional.
- **`agent-git-discipline`** — No staging or committing commands were run.
