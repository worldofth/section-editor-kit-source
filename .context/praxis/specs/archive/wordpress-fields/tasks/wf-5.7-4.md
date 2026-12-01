---
id: wf-5.7-4
title: Browser-verify all relational fields in WordPress admin
phase: 5.7
status: passed
complexity: 1hr
dependencies: [wf-5.7-3]
validations: [browser]
requires_human_review: true
human_review_reason: Phase 5.7 completion — verify all relational fields work correctly in live WordPress admin
failure_count: 0
last_failure_reason: 
---

## Context

After wf-5.7-2 (data flow fixes) and wf-5.7-3 (initial results UX), all relational fields should work correctly against the live WordPress site. This task verifies each field end-to-end.

## What to build

This is a **verification-only** task using agent-browser. No code changes unless a bug is discovered during testing (in which case, fix and re-verify).

### Browser test steps

Navigate to `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=46&action=edit` (login first).

**TaxonomyField — Categories**:
1. Click the category field
2. VERIFY: dropdown opens showing existing categories (e.g. "cat 1", "cat 2") without typing
3. Type "cat" in the search input
4. VERIFY: results filter to matching categories
5. Select a category
6. VERIFY: selection is stored and displayed correctly
7. Take screenshot

**TaxonomyField — Tags**:
1. Click the tags field
2. VERIFY: dropdown shows existing tags (e.g. "tag 1", "tag 2") without typing
3. Type "tag" to search
4. VERIFY: results appear
5. If multi-select, select multiple tags and verify chips display
6. Take screenshot

**MenuField**:
1. VERIFY: menu field shows a select dropdown (NOT "No permission to manage menus")
2. VERIFY: dropdown contains the 2 menus that were created
3. Select a menu
4. VERIFY: selection is stored correctly
5. Take screenshot

**UserField**:
1. Click the user field
2. VERIFY: dropdown shows initial users on focus
3. Type "admin"
4. VERIFY: "admin" user appears with correct display text (not blank)
5. VERIFY: avatar is displayed if available
6. Select the user
7. VERIFY: selection displays correctly
8. Take screenshot

**PostObjectField**:
1. Click the post object field
2. VERIFY: dropdown shows recent posts/pages on focus
3. Type a known page title
4. VERIFY: results appear and match
5. Select a result
6. VERIFY: selection displays correctly
7. Take screenshot

### Pass criteria

All five field types (categories, tags, menus, users, post objects) must:
- Show initial results on focus (or mount for menus)
- Return correct results on search
- Display item text correctly (not blank)
- Allow selection and display the selected value

### Files to examine

No source files to modify unless bugs are found during testing.

### Testing considerations

- Use `agent-browser` CLI for all interactions
- Take screenshots at each verification point
- If any field fails, document the failure and fix in-place before re-verifying
- The test URL is `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=46&action=edit`
- Login credentials: admin/admin
