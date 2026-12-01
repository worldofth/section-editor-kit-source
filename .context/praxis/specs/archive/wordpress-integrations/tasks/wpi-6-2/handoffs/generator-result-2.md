# Generator Result — wpi-6-2: GET /wce/v1/shortcodes/registered (iter-2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with one Medium finding (Check 3b: `editPostsPermission` docblock does not cover the ShortcodeField tag-picker rationale, and its header is stale). The iter-1 deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### F1 — editPostsPermission docblock stale header and missing tag-picker rationale

**Finding (verbatim from evaluator-result-1.md Check 3b):** The docblock header read "for all global-sections routes" — factually stale once the method also serves the shortcodes/registered route. The ShortcodeField tag-picker workflow rationale was absent from the docblock; the only reference to it was co-located with the route registration comment block, not with the permission method. Future readers of `editPostsPermission` could not determine from the docblock alone why `edit_posts` (rather than `manage_options`) is the correct capability for the shortcodes endpoint.

**Fix applied:** Updated the docblock at lines 603–613 of `RestController.php`. The new docblock:

1. Replaces the stale "for all global-sections routes" header with "for edit_posts-gated routes (global-sections, shortcodes, usage)" — naming all three route families now served by the method.
2. Adds explicit mention of the ShortcodeField tag-picker typeahead workflow (wpi-6-2) as the reason `edit_posts` (not `manage_options`) is correct for the shortcodes endpoint.
3. Retains the manage_options contrast note, generalised from "the rebuild route" to "the rebuild and migrations routes" to accurately describe the full set of manage_options-gated routes.

The updated docblock text (verbatim, post-edit):

```php
/**
 * Permission callback for edit_posts-gated routes (global-sections, shortcodes, usage).
 *
 * Uses edit_posts — any editor/author/administrator can read registered shortcodes (for the
 * ShortcodeField tag-picker typeahead, wpi-6-2), manage global sections, and query usage data.
 * This is intentionally different from the rebuild and migrations routes, which use
 * manage_options (administrators only) because those operations write to post meta at scale.
 *
 * @param \WP_REST_Request $_request  Incoming REST request (unused; capability is user-level).
 * @return bool  True when the current user has the 'edit_posts' capability.
 */
```

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` | Updated `editPostsPermission` docblock (lines 603–613): broadened header to cover all edit_posts-gated routes; added ShortcodeField tag-picker rationale; generalised the manage_options contrast note. |

## No Changes to Other Files

The remaining files in `generator-result-1.md` (the new route registration, the `handleGetRegisteredShortcodes` handler, and `ShortcodesRegisteredRouteTest.php`) are unchanged. See `generator-result-1.md` lines 1–54 for the full iter-1 deliverable.

## Lessons Applied

Carry-forward unchanged from `generator-result-1.md` lines 42–54.

The docblock fix is the load-bearing application of the audit-trail discipline: when `[$this, 'editPostsPermission']` is chosen as the method-reference shape for `permission_callback`, the permission method's docblock must be the single authoritative source for the capability rationale across all routes that use it. Scattering rationale across route-level comment blocks only (the iter-1 state) leaves the permission method itself without a complete audit trail. The fix consolidates the rationale at the method level where it is co-located with the `current_user_can('edit_posts')` call.
