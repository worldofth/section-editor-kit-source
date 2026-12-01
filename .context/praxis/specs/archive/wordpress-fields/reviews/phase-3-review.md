# Code Review: wordpress-fields - Phase 3 (Media Fields)

## Summary

Phase 3 implements three media field components (ImageField, FileField, GalleryField) that use the WordPress media library modal via the CMS provider abstraction established in Phase 2. The phase also includes dev harness showcase entries, browser testing in the WordPress admin, and two critical bug fixes discovered during integration testing: a Vite build configuration issue where the Terser minifier overwrote `window.wp`, and a timing race in `WordPressProvider` where `wp.media` availability was captured statically at mount time rather than reactively. A bonus deviation session fixed a `wp_slash()` omission in `PostMeta.php` that corrupted nested JSON during `update_post_meta`.

Phase 3 spans commits `e7a954b` through `22434a2` (7 commits including the out-of-scope bugfix), adding approximately 1,996 lines across 29 files. All 5 phase tasks passed, plus one deviation session for the PostMeta fix. Test count grew from 832 to 906 (74 new tests), type-check is clean, and the production build succeeds.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/fields/ImageField.tsx` | +146 new | PASS |
| `src/components/fields/ImageField.test.tsx` | +314 new | PASS |
| `src/components/fields/FileField.tsx` | +142 new | PASS |
| `src/components/fields/FileField.test.tsx` | +256 new | PASS |
| `src/components/fields/GalleryField.tsx` | +215 new | PASS |
| `src/components/fields/GalleryField.test.tsx` | +319 new | PASS |
| `src/components/fields/FieldRenderer.tsx` | +6 (3 imports, 3 registry entries) | PASS |
| `src/types/index.ts` | +10 (FieldType union, GalleryFieldOptions, SectionConfigField) | PASS |
| `src/contexts/WordPressProvider.tsx` | +32/-0 (reactive polling) | PASS |
| `src/contexts/WordPressProvider.test.tsx` | +92 (5 new tests) | PASS |
| `vite.config.ts` | +5/-5 (IIFE format, remove external) | PASS |
| `src/dev/configs/showcase.yaml` | +19 (3 media field entries) | PASS |
| `src/dev/sampleData.ts` | +37 (media field sample data) | PASS |
| `site/.../configs/components/showcase.yaml` | +19 (WP plugin showcase config) | PASS |
| `site/.../includes/PostMeta.php` | +1/-1 (wp_slash fix) | PASS |
| `docker/docker-compose.yml` | +1 (traefik network label) | PASS |

## Issues by Severity

### Critical

No critical issues found. The two bugs discovered during browser testing (Vite global scope pollution, reactive wp.media detection) were both diagnosed and fixed within the phase itself. The PostMeta `wp_slash()` fix properly addresses the WordPress slash-stripping behavior.

### High

**H1: Duplicate `WpAttachmentSizes` and `WpAttachmentData` interfaces across ImageField and GalleryField.** Both `src/components/fields/ImageField.tsx` (lines 32-48) and `src/components/fields/GalleryField.tsx` (lines 21-37) define identical `WpAttachmentSizes`, `WpAttachmentData`, and `getThumbnailUrl` interfaces/functions. Meanwhile, `CmsContext.tsx` already exports `MediaAttachment` and `ImageAttachment` with overlapping (but not identical) shapes. FileField took the cleaner approach of importing `MediaAttachment` directly from `CmsContext`.

The duplication is not a runtime issue since TypeScript's structural typing means these work interchangeably. However, it creates a maintenance burden: if the WordPress attachment data shape changes (for example adding a `caption` field), three locations need updating instead of one. The `ImageAttachment` interface in `CmsContext.tsx` already carries `alt`, `thumbnail`, `width`, and `height`, which maps closely to what ImageField and GalleryField need from `WpAttachmentData`.

**Recommendation**: Consolidate by having ImageField and GalleryField import `ImageAttachment` from CmsContext for their parsed data, and define a single `WpRawAttachmentData` interface (the pre-mapping shape with `sizes`) in `WordPressProvider.tsx` where the mapping actually happens. The `getThumbnailUrl` function could live alongside the `mapAttachment` function in the provider, which already does size resolution logic (line 67).

**H2: `openPicker` Promise never rejects.** In `WordPressProvider.tsx` (lines 161-191), the `openPicker` function creates a Promise that resolves on the `select` event but has no rejection path. If the user closes the media modal without selecting anything (clicking the X button or pressing Escape), the `select` event never fires and the Promise hangs indefinitely. The `await openPicker(...)` in each field component's `handleSelect` will never resolve, and the function just suspends. While this doesn't cause a visible error (no loading spinner to get stuck), it does leak the unresolved Promise and any closures it captures.

**Recommendation**: Listen for the `close` event on the media frame and reject or resolve with `null` when the user dismisses without selecting. Each field's `handleSelect` already has an `if (!attachment) return` guard that would handle a null resolution gracefully.

### Medium

**M1: `filesize` stored as string may be inconsistent.** `FileField.tsx` stores `filesize` as a string (line 14), and the `MediaAttachment` interface in CmsContext also types it as `string`. In the WordPress provider's `mapAttachment` (line 58), the value comes from `data.filesizeHumanReadable`, which WordPress provides as a pre-formatted string like "2.4 MB". This is fine for display, but if a future consumer needs the raw byte count for sorting or comparison, only the human-readable string is available. The raw `data.filesize` (integer bytes) is discarded.

This is acceptable for the current scope since the only consumer is the display layer in FileField, but worth noting for future reference if file size sorting or filtering becomes needed.

**M2: GalleryField's `handleAdd` sets `internalChange.current = true` inside `setImages` updater.** In `GalleryField.tsx` line 122, `internalChange.current = true` is set inside the `setImages` state updater function. This works because React batches the `setImages` and the subsequent `onChange` call, and the `useEffect` on `value` won't run until the next render. However, the pattern is subtly different from ImageField and FileField, which set `internalChange.current = true` before calling `setXxxData` and `onChange`. The `handleRemove` and `handleDragEnd` in GalleryField also use this inside-the-updater pattern. While functionally correct, the inconsistency could cause confusion during maintenance.

**M3: No `aria-label` for ImageField's label association.** ImageField computes `inputId` (line 51) but never uses it as an `id` or `htmlFor` on any interactive element. The `Label` component renders the field name, but it's not associated with any input via `htmlFor` since there's no visible input element (the field uses buttons instead). This is an accessibility gap, though it's inherent to the media picker pattern where the "input" is a modal rather than a native form element. FileField and GalleryField have the same characteristic.

### Low

**L1: `fontSize` config in showcase.yaml defines `display: combobox` but the Phase 3 media fields don't affect this.** Just noting the existing showcase is unchanged in these areas and the new entries integrate cleanly.

**L2: The 726KB bundle size warning from Vite.** The production build emits a single IIFE chunk of 726KB (210KB gzipped). The Vite warning about chunk size is expected since IIFE format does not support code splitting. This is acceptable for a WordPress admin script that loads on specific edit screens, not site-wide. If the bundle grows further in later phases, manual chunk splitting via `manualChunks` could be explored, though IIFE format limits what's possible.

**L3: `docker/docker-compose.yml` gains a traefik network label.** This is a one-line infrastructure fix (`traefik.docker.network=traefik`) unrelated to the media fields but included in the phase's commit range. It resolves gateway timeout issues, which is the correct fix for Traefik routing when multiple Docker networks exist.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean |
| Lint | PASS | No lint errors in changed files (eslint-disable comments are justified) |
| Tests | PASS | 906/906 passing (74 new tests across 3 field test files + 5 new provider tests) |
| Build | PASS | IIFE bundle at 726KB, 210KB gzipped |
| Browser (dev harness) | PASS | All 3 media fields render disabled with sample data |
| Browser (WordPress) | PASS | All 3 media fields interactive after wf-3-5 fixes |

## What's Good

The media field architecture follows a clean, consistent pattern across all three components. Each field uses the same JSON-stringified storage approach established in the compound-fields spec, the same `internalChange` ref guard for distinguishing programmatic updates from external sync, and the same CMS availability gating through `useMediaLibrary` and `useCmsCapabilities`. This makes the three components feel like a coherent family rather than three independent implementations.

The wf-3-5 task (browser testing) deserves particular recognition. It caught two real integration bugs that unit tests could never have found: the Terser variable name collision with `window.wp` and the timing race with deferred script loading. The diagnosis was thorough, the fixes were minimal and correct (IIFE wrapping, interval polling with timeout), and the root causes were clearly documented in the progress notes. The decision to add 5 tests for the reactive polling behavior in `WordPressProvider.test.tsx` was the right call since this is exactly the kind of timing-sensitive behavior that needs regression coverage.

The PostMeta `wp_slash()` fix (deviation session 014) is a textbook example of why browser testing in the real environment matters. The `wp_unslash()` stripping behavior inside `update_post_meta` is a well-documented WordPress gotcha, but it only manifests when the stored value contains escaped characters, which only happens with compound fields' nested JSON. The one-line fix is correct and the verification through `wp eval` database inspection demonstrates methodical debugging.

The `GalleryField` implementation handles the most complex case well, reusing the `_id` pattern from RepeaterField for stable drag keys, using `rectSortingStrategy` appropriate for grid layouts, and correctly using `onPointerDown` with `stopPropagation` on remove buttons to prevent dnd-kit interference. The `max` limit enforcement with both button disabling and array trimming is a proper belt-and-suspenders approach.

Type safety throughout the phase is solid. The `SectionConfigField` discriminated union was extended correctly with all three new types, and `GalleryFieldOptions` is properly integrated into the type hierarchy. The FieldRenderer registry additions follow the established pattern exactly: one import, one map entry.

## Recommendations

The highest priority improvement is consolidating the duplicate `WpAttachmentData`/`WpAttachmentSizes`/`getThumbnailUrl` definitions across ImageField and GalleryField (H1). This could be done by defining a single `WpRawAttachment` interface in `WordPressProvider.tsx` alongside the existing `mapAttachment` function, or by enhancing the `ImageAttachment` interface to carry the size resolution logic. FileField's approach of importing `MediaAttachment` directly is the cleaner pattern and the other two should follow suit where possible.

The unresolved Promise in `openPicker` (H2) should be addressed before Phase 6 (Content Fields) introduces the WYSIWYG editor, which may have similar modal-close scenarios. Adding a `close` event listener that resolves with `null` is a minimal change.

The accessibility gap (M3) around label association for media fields is worth tracking but not blocking since there's no native input element to associate with. A future improvement could add `role="group"` with `aria-labelledby` pointing to the Label element.

## Recommendation: APPROVE

Phase 3 delivers clean, well-tested media field implementations that follow established patterns. The two integration bugs found during browser testing were properly diagnosed and fixed within the phase, with appropriate test coverage added. The 74 new tests provide good coverage of the happy path, edge cases (malformed JSON, empty values), capability gating, and the new reactive polling behavior.

H1 (duplicate interfaces) and H2 (unresolved Promise) are real issues worth addressing, but they are not blocking. H1 is a maintenance concern rather than a correctness issue, and H2's impact is limited to a harmless suspended Promise when the user cancels the media modal. Both can be addressed as part of a future cleanup pass or in the integration testing phase (Phase 7).
