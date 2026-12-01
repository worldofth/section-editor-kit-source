---
id: wf-5.7-1
title: Diagnose relational field failures via browser testing
phase: 5.7
status: passed
complexity: 30min
dependencies: [wf-5.5-6]
validations: [browser]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

## Context

Manual testing of the WordPress admin revealed that relational fields (taxonomy, menu, user) are not working correctly against the live site. Unit tests pass because they mock the CMS layer, but the real WordPress REST API integration has never been verified end-to-end. This diagnostic task captures the actual failure modes before attempting fixes.

## What to build

This is a **diagnostic-only** task. No code changes — only observation and documentation.

### Browser test steps

Navigate to `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=46&action=edit` (login first using admin/admin credentials via the wp-login-flow).

For each relational field visible on the page, perform these checks:

**TaxonomyField (categories/tags)**:
1. Click on the taxonomy field input
2. Type the name of a known category (e.g. "cat 1") that exists in the CMS
3. Observe: does the dropdown appear? Are results shown? Is the dropdown empty?
4. Check browser console for network requests to `/wp/v2/categories?search=...`
5. Check if the request succeeds (200) or fails (404, 403, etc.)
6. If 200, check the response body shape — what fields are returned?

**MenuField**:
1. Observe: does the menu field show "No permission to manage menus" or does it show a select dropdown?
2. If disabled, check the `data-cms` script tag in page source for `edit_theme_options` value
3. Check browser console for any failed network request to `/wp/v2/nav_menu`
4. Try calling `wp.apiFetch({ path: '/wp/v2/menus' })` in console to see if that endpoint exists
5. Try `wp.apiFetch({ path: '/wp/v2/nav_menu' })` to confirm it 404s

**UserField**:
1. Click on the user field input
2. Type "admin"
3. Observe: does the dropdown show? If results appear, are they blank/empty looking?
4. Check the network request to `/wp/v2/users?search=admin`
5. Check the response body — does it have `name`, `title`, or both?

**PostObjectField**:
1. Click on the post object field input
2. Type a known post/page title
3. Observe: does search work? Are results displayed?

### What to capture

For each field, document:
- Whether the API call is made at all
- The exact URL called
- The HTTP status code
- The response body shape (first item)
- What the user sees in the UI
- Any console errors

### Files to examine

No source files to modify. This task only uses agent-browser to observe live behavior.

### Testing considerations

- Use `agent-browser` to navigate and interact
- Take screenshots at key points (initial page load, after typing in each field)
- The findings from this task become the input for wf-5.7-2
