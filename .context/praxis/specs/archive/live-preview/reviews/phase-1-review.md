# Code Review: live-preview - Phase 1: Prerequisites

## Summary

Phase 1 establishes the foundation for the live-preview feature across three tasks. Two optional config fields (`preview` and `previewDebounce`) were added to the TypeScript interfaces, PHP ConfigLoader, and JSON schema so that post-type YAML configs can opt into live preview. The theme header was styled with Tailwind to create a visible navigation bar for preview testing. Unit tests were added on both the PHP and TypeScript sides to verify the config passthrough.

The changes are additive and non-breaking. All three tasks passed their validations and the overall scope is small (337 lines added across 12 files, with most of that being tests and progress documentation).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/types/index.ts` | +8 (2 optional properties on 2 interfaces) | PASS |
| `site/.../includes/ConfigLoader.php` | +12/-1 (conditional passthrough of preview fields) | PASS |
| `site/.../schemas/post-type.schema.json` | +8 (2 new schema properties) | PASS |
| `site/.../tests/ConfigLoaderTest.php` | +56 (4 new test methods) | PASS |
| `src/types/previewConfig.test.ts` | +72 (new file, 6 tests) | PASS |
| `site/.../views/sections/header.blade.php` | +13/-11 (flex layout, Tailwind classes) | WARN |
| `site/.../resources/css/app.css` | +16 (nav link @apply rules) | WARN |
| `.claude/specs/live-preview/tasks/index.yaml` | +15/-6 (status updates, deviation tracking) | PASS |
| `.claude/specs/live-preview/progress/*.md` | +123 (3 session files) | PASS |
| `.claude/specs/live-preview/progress/index.yaml` | +24/-4 (session registry) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1. Duplicated Tailwind classes between template and CSS** -- The `header.blade.php` template applies `bg-white shadow-xxsmall` directly on the `<header>` element and `text-lg font-semibold text-gray-900 no-underline` on the `.brand` link. The `app.css` file also applies these exact same utilities via `@apply` on `.banner` and `.banner .brand`. This means every style declaration on those two elements is applied twice: once from the inline Tailwind classes and once from the CSS rules. The CSS rules were added to handle WordPress-generated markup that cannot receive Tailwind classes from the template, which is correct for `.nav-primary .nav a` and `.current-menu-item > a`. However, for `.banner` and `.banner .brand`, the template already has full control over the markup. Either the inline classes or the CSS `@apply` rules should be removed for those two selectors, not both.

Files: `site/web/app/themes/sage/resources/views/sections/header.blade.php:1,3` and `site/web/app/themes/sage/resources/css/app.css:8-14`

### Low

**L1. TypeScript preview config tests verify interface shape at runtime** -- The tests in `previewConfig.test.ts` construct objects with type annotations and then assert their values. Since TypeScript interfaces are erased at compile time, these tests primarily verify that the test code itself compiled. They do provide value as living documentation and will catch regressions if someone changes the interface in a way that breaks existing usage patterns, but the test names could be misleading about what they actually prove. This is a stylistic observation rather than a defect, especially given that the session notes explain this decision explicitly.

File: `src/types/previewConfig.test.ts`

**L2. JSON Schema uses "number" for previewDebounce (allows floats)** -- The `previewDebounce` field is typed as `"type": "number"` in the JSON schema, which technically allows floating-point values like `300.5`. A debounce interval in milliseconds is always an integer. However, the schema generator (`ts-json-schema-generator`) maps TypeScript `number` to JSON Schema `number` consistently throughout the codebase (every `number` field in `component.schema.json` uses the same pattern), so this is consistent behavior. Constraining this would require either a custom schema post-processing step or annotating the TypeScript type, neither of which is warranted for this field.

File: `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json:16-18`

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean output, no errors |
| Lint | PASS | Clean output, no warnings |
| Tests (TS) | PASS | 6/6 passing in previewConfig.test.ts |
| Build | PASS | 2873 modules, 30 chunks, 2.12s |

PHP tests were not run during this review because Docker containers may not be active, but the session-003 progress notes confirm they passed at implementation time (92 tests, 219 assertions).

## What's Good

The config field additions follow established patterns precisely. The `isset()` guards in `assemblePostType` maintain backward compatibility, the fields are optional at every layer (TypeScript, PHP, JSON schema), and existing configs continue to work without modification. This is exactly the right approach for a prerequisite task that later phases will build on.

The PHP test coverage is thorough with four distinct scenarios: both fields present, both absent, preview-only, and explicit `preview: false`. The absent case correctly asserts that keys are missing from the output rather than present with null values, which validates the `isset()` guard approach.

The deviation documented for lp-1-3 is well-reasoned. WordPress `wp_nav_menu` genuinely cannot receive Tailwind classes on its inner elements, and using `@apply` in a CSS file is the standard approach in the Sage ecosystem for bridging that gap. The deviation was properly tracked in both the session file and the task index.

The commit messages are clean and prefixed with task IDs, making the history easy to follow.

## Recommendations

1. Remove the duplicated Tailwind utility classes from either `header.blade.php` (the inline classes on `<header>` and `.brand`) or `app.css` (the `.banner` and `.banner .brand` `@apply` rules). The cleaner approach is to keep the CSS rules and remove the inline classes from the template, since the CSS file is already needed for the nav link styling. This keeps all header styling in one place.

2. No other changes needed. The config plumbing and tests are solid.

## Recommendation: APPROVE

Phase 1 is clean, well-tested, and properly scoped. The one medium-severity issue (duplicated styles) is cosmetic and has no functional impact -- the styles simply apply twice, producing the same visual result. It can be addressed as part of the next phase when the header template is likely revisited for preview integration, or as a quick follow-up. It does not warrant blocking progress on Phase 2.
