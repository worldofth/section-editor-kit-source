## Session 18 - 2026-05-25T00:00:00Z

### Task: wpi-6-1 - Add SHORTCODE_FIELD feature flag (build profiles + Vite feature-flags plugin)
**Status**: passed
**Complexity**: 1hr

### What was done

Three coordinated configuration-file edits introduced the `wordpress-shortcodes` feature group into the premium/free build-profile system. The Vite plugin's `FIELD_GROUPS` declaration was updated first to register the new group containing the `shortcode` field. The sequencing was load-bearing: the plugin's `config()` hook validates profile group keys against `knownGroups = new Set(Object.keys(FIELD_GROUPS))` at build time, so updating either build-profile YAML before `feature-flags.ts` would have caused `npm run build:*` to throw an error. After the plugin was updated, both `build-profiles/premium.yaml` and `build-profiles/free.yaml` were updated to include the new `wordpress-shortcodes` group with `true` and `false` values respectively.

The edits to the build profiles added two lines to each file: a comment line documenting the field-to-group mapping (`# wordpress-shortcodes:   shortcode`) in the canonical reference block, and an entry in the `groups:` section (`wordpress-shortcodes: true` or `false`). The free profile did not receive a per-field override; the group-membership resolution correctly returns `false` for `shortcode` in free via `wordpress-shortcodes: false` in the groups block.

### Files Changed

- `vite-plugins/feature-flags.ts` — Added `'wordpress-shortcodes': ['shortcode']` to `FIELD_GROUPS` after the `'global-sections'` entry
- `build-profiles/premium.yaml` — Added comment and group entry for `wordpress-shortcodes: true`
- `build-profiles/free.yaml` — Added comment and group entry for `wordpress-shortcodes: false`

### Decisions Made

The ordering of the three file edits was critical. The Vite plugin file had to be updated first because it defines the validation boundary that the build process enforces. Updating a build profile before the plugin would cause the build to reject the unknown group name. This ordering constraint is documented in the Vite plugin at lines 117-124 where the config hook validates group keys.

No per-field override was added to `free.yaml`. The field-enablement logic in `resolveFieldEnabled` correctly resolves `shortcode: false` in free via group membership, making an explicit per-field override redundant. The pattern of per-field overrides (exemplified by `wysiwyg: true` in free) is reserved for deliberate pull-into-free scenarios, not for premium-only fields that need no such override.

The TypeScript ambient declaration for `__FEATURE_FIELD_SHORTCODE__` was deliberately deferred to wpi-6-3. Adding it here would introduce an orphan constant with no consumer, forcing wpi-6-3 to coordinate around a pre-existing declaration. The deferral follows the prescribed pattern: `wpi-6-3` will add both the `.d.ts` declaration and the lazy-registry entry in `FieldRenderer.tsx` together, as a coordinated pair.

### Validations

- Type-check: PASS
- Lint: PASS
- Build (free): PASS
- Build (premium): PASS

Both build profiles produce correctly gated `feature-flags.json` manifests. Premium manifest contains `"groups": { ..., "wordpress-shortcodes": true }` and `"fields": { ..., "shortcode": true }`. Free manifest contains `"groups": { ..., "wordpress-shortcodes": false }` and `"fields": { ..., "shortcode": false }`.

### Issues encountered and fixed

None. The three edits were applied exactly as specified in the task prompt, in the prescribed order, with no blockers or corrections needed.

### Learnings

- **Feature-flag plumbing requires ordering discipline.** The Vite plugin's validation check creates a hard boundary that must be respected. Runtime feature-flag plumbing (as opposed to compile-time constants like `__FEATURE_FIELD_SHORTCODE__`) is gated by the profile loading order.
- **Deferral of orphan declarations is the right pattern.** TypeScript ambient declarations should land alongside their first consumer to avoid littering the declaration surface with unused constants. This pattern reinforces the principle that declarations and their consumers should be introduced together.

### Next action

- wpi-6-1 is complete. The flag plumbing is in place. wpi-6-2 begins the REST endpoint work for premium plugin. The feature-flag itself has no consumer until wpi-6-3 introduces the field component.
