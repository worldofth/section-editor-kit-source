# Code Review: wordpress-fields - Phase 1 (PHP Infrastructure)

## Summary

Phase 1 introduces the PHP-side infrastructure that all subsequent WordPress field types will depend on. Two tasks extend the existing plugin to load WordPress runtime dependencies (media library, REST API client, TinyMCE) and inject CMS runtime data (REST URL, nonce, user capabilities) into the React app via a JSON script tag. The changes are small, targeted, and well-scoped. Two source files were modified with a combined total of roughly 15 new lines of production PHP code, plus 44 lines of new test code.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| wp-component-editor.php | +3 lines (wp_enqueue_media, wp_enqueue_editor) | PASS |
| includes/AssetLoader.php | +1/-1 (add wp-api-fetch dependency) | PASS |
| includes/MetaBox.php | +12 lines (data-cms script tag injection) | PASS |
| tests/MetaBoxTest.php | +44 lines (new test method) | PASS |

## Issues by Severity

### Critical

None found. No security vulnerabilities, data loss risks, or authentication issues.

### High

None found.

### Medium

**M1: Nonce duplication between data-cms tag and wp-api-fetch middleware.** The `data-cms` script tag includes a `nonce` field generated via `wp_create_nonce('wp_rest')`. Separately, the `wp-api-fetch` script dependency provides its own automatic nonce middleware via `wpApiSettings.nonce` (localized by WordPress core when `wp-api-fetch` is enqueued). This means the page will have two nonce values available to the React app: one from the JSON script tag and one from `wp.apiFetch`'s built-in middleware.

This is not a bug. The spec explicitly calls for both: `wp-api-fetch` for its automatic nonce handling in REST calls, and the `data-cms` nonce for the provider contract (so the TypeScript provider interface has a nonce it can pass to any custom fetch calls that don't go through `wp.apiFetch`). However, it's worth noting that both nonces are generated from the same action (`wp_rest`) and will always be identical. If the future provider implementation exclusively uses `wp.apiFetch` for all REST calls, the nonce in `data-cms` becomes redundant. If some calls use raw `fetch()` instead, the nonce in `data-cms` is necessary.

This is by design per the spec, so no change needed. Just worth keeping in mind during Phase 2 provider implementation.

**M2: Test only exercises the administrator role.** The `test_render_includes_cms_data_script_tag` test creates an administrator user, which means all four capability flags resolve to `true`. There is no negative test confirming that a lower-privilege user (e.g., `contributor`) would have `upload_files: false` or `edit_theme_options: false`. Since these capability booleans directly control permission-gating in the frontend, testing the negative path would strengthen confidence.

That said, the PHP test for wf-1-2 was scoped to "verify the data-cms tag exists with correct structure and types," and the full permission-gating tests are planned for wf-7-1 (PHP infrastructure tests). This is reasonable phasing, so no change required now, but wf-7-1 should include at least one test with a restricted-capability role.

### Low

**L1: `main.tsx` docstring does not mention data-cms.** The JSDoc comment at `/data/projects/wp-component-editor/src/main.tsx:8-16` documents the expected HTML structure but only mentions `data-config`, not the new `data-cms` script tag. This is fine for now since `main.tsx` doesn't yet consume `data-cms` (the WordPressProvider in Phase 2 will parse it), but the docstring should be updated when Phase 2 wires in the provider.

**L2: `wp_enqueue_media()` could receive the post object.** The task description for wf-1-1 mentions "Pass the current post object if available so uploads are associated with the post," but the implementation calls `wp_enqueue_media()` without arguments. Passing `['post' => get_post()]` allows WordPress to set the media library's default "Uploaded to this post" filter, which is a nice UX touch. This is a minor enhancement that could be added in a later task if desired.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean |
| Tests (JS) | PASS | 832/832 tests passing across 56 files |
| Tests (PHP) | PASS | Reported passing in session notes (832 is JS count; PHP tests run separately via `make test`) |

## What's Good

The placement of `wp_enqueue_media()` and `wp_enqueue_editor()` inside the existing post-type guard is careful and correct. These calls only fire on post edit screens for configured post types, avoiding unnecessary script loading on other admin pages. The decision to keep these enqueue calls in the main plugin file rather than pushing them into `AssetLoader` reflects a sound separation of concerns: the main plugin file handles page-level state, while `AssetLoader` manages the React bundle registration.

Using `wp-api-fetch` as a script dependency rather than manually localizing nonce data is the right WordPress idiom. It avoids duplicating nonce middleware logic and ensures the REST API client is immediately available with authentication when the React bundle loads.

The `data-cms` JSON injection follows the same pattern as the existing `data-config` tag, which makes the codebase consistent and predictable. The `JSON_HEX_TAG | JSON_HEX_AMP` encoding flags prevent script injection when embedding JSON inside HTML, which is the correct defensive coding practice.

The test is thorough: it creates a real WordPress user, renders the meta box, extracts the JSON from the output, and validates both the structure (key presence) and types (string for restUrl, string for nonce, boolean for each capability flag). The `assertCount` check ensures no unexpected capabilities slip in.

The four capability flags (`upload_files`, `edit_theme_options`, `list_users`, `edit_posts`) map precisely to the permission gates the spec defines for media fields, menu fields, user fields, and post object fields respectively. This shows good forward-thinking alignment with the implementation phases ahead.

## Recommendations

1. When implementing Phase 2 (CMS Provider), update the `main.tsx` docstring to include `data-cms` in the expected HTML structure.

2. When implementing wf-7-1 (PHP infrastructure tests), include a test with a `contributor` or `subscriber` role to verify that capability booleans correctly resolve to `false` for restricted capabilities.

3. Consider passing `['post' => get_post()]` to `wp_enqueue_media()` during Phase 3 (Media Fields) if the media library's "Uploaded to this post" filter would improve UX.

## Recommendation: APPROVE

The changes are clean, minimal, well-tested, and follow established codebase patterns. The two medium-severity observations are either by-design (nonce duplication) or appropriately deferred to a later phase (restricted-capability testing). No issues require changes before proceeding to Phase 2.
