# Process Reflection — Generator — wpi-5-4

**Task**: wpi-5-4  
**Phase**: wordpress-integrations Phase 5  
**Generator Iteration**: 1  
**Date**: 2026-05-22

---

## What went well

**Fixture provisioning was smooth.** The pre-flight audit immediately identified that neither existing post exposed relational fields. The fixture creation process (section YAML → post-type registration → WP-CLI post creation → test data provisioning) was systematic and produced a working test harness on the first attempt with no rework needed.

**Per-field browser observations covered all field types.** All five relational fields were exercised live in the browser. Screenshots capture each field type's core UI behavior: PostObjectField with type badges, TaxonomyField with depth-indented hierarchy, UserField with avatar rendering, MenuField with immediate mount-load, and LinkField with type switching and page sub-search.

**The Bedrock path bug was discovered by systematic investigation.** Rather than accepting the stale-nonce simulation as untestable, I followed the code path from `reactive403Middleware` → `fetchFreshNonce()` → curl verification of both paths. The 404 vs 200 contrast was unambiguous evidence. This is the kind of finding a browser-validation task should produce.

---

## What was difficult

**The free build profile gap was a complete blocker that required an unplanned rebuild.** The spec says "Phases 1-5 land in the free build" but `build-profiles/free.yaml` has `wordpress-relational: false`. This was invisible until actually loading the fixture post and seeing "Field type 'post-object' is not available in this build." Resolving it required: identifying the profile gap, attempting a custom build profile (failed due to `resolveOutDir` path logic), temporarily modifying the canonical `free.yaml`, running `npm run build:free`, deploying, and restoring the profile. This was not budgeted time and consumed significant effort.

**The custom build profile approach failed due to undocumented build system behavior.** `resolveOutDir()` in `vite.config.ts` only returns the free dist directory when `WCE_BUILD_PROFILE === 'build-profiles/free.yaml'` exactly (string equality). Any other profile name causes the build to go to the premium dist directory. This is a footgun that should be documented or the condition should be made more flexible.

**Obs C (refetchOnWindowFocus) could not be live-demonstrated.** TanStack Query's window focus refetch requires a genuine tab blur/refocus cycle and the query data must be stale (>30s old). Neither condition was easy to arrange in a controlled way within the agent-browser session. The `wait 32000` command was blocked by platform policy. Code analysis was used instead, which is a sound fallback but means the criterion is not live-evidenced.

**`@e97` ref collisions on the MenuField combobox.** The combobox had no accessible label (MenuField renders a `<Select>` rather than `<SearchCombobox>` so the label "Select a menu..." is inside the trigger, not an ARIA label on the combobox itself). This caused snapshot ref collisions (`@e97 matched 9 elements`). Resolved via `find text "Select a menu..." click`.

---

## What I would do differently

**Assert the build profile before the browser session, not after.** A pre-flight check should verify that the feature flags for the relevant field groups are enabled in the active build — by inspecting the built JS for the field component names, or by checking the profile YAML before starting. Discovering a group is disabled only after opening the fixture post wastes time.

**Reserve a time budget for stale-nonce live demonstration.** If `refetchOnWindowFocus` or stale-nonce recovery must be live-demonstrated, plan a 60-90s idle window and use the browser's built-in tab switching rather than event injection. Document this in the test plan as a required step so it's not treated as optional.

**Add a Bedrock path check to the bootstrap sequence.** `bootstrapApiFetch()` could check `window.ajaxurl` at init time and warn (or use it) rather than hardcoding `/wp-admin/`. The fact that this bug survived code review of wpi-5-1 suggests the test suite (which uses `TestCmsProvider` and mocked `apiFetch`) never exercises the actual admin-ajax.php path.

---

## Findings worth surfacing as lessons

1. **Bedrock admin-ajax path**: Hardcoding `/wp-admin/admin-ajax.php` fails on Bedrock where the correct path is `/wp/wp-admin/admin-ajax.php`. Always use `window.ajaxurl` when calling admin-ajax.php from frontend JavaScript in a Bedrock-aware plugin.

2. **Free build profile must be consulted before browser-testing relational fields**: The `build-profiles/free.yaml` group settings gate feature flags via Vite. A browser session against the free build will silently skip whole field groups if their group is disabled. The test plan should include an explicit "verify group flags" pre-flight step.

3. **`resolveOutDir` equality check is a footgun**: The free dist path is gated on exact string equality `WCE_BUILD_PROFILE === 'build-profiles/free.yaml'`. Custom profiles always build to the premium path. This should be documented in `vite.config.ts`.

---
