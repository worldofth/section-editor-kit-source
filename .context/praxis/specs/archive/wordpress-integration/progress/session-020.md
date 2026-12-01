## Session 20 - 2026-02-25T19:35:00Z

### Task: wi-5-3a (amendment) - Fix scoped CSS leaking into WordPress admin layout
**Status**: passed
**Type**: deviation

### What was done

Fixed the WordPress admin `#post-body.columns-2` layout being broken by Tailwind utility classes leaking into global scope. Two issues were identified and fixed:

**Issue 1: Unscoped utility classes.** The original `@import 'tailwindcss/utilities.css' layer(utilities)` emitted all Tailwind utility classes globally. WordPress's `#post-body.columns-2` class (used for the two-column admin layout) collided with Tailwind's `.columns-2 { columns: 2 }` utility, replacing the float-based sidebar layout with CSS multi-column layout.

**Fix:** Replaced the global utilities import with scoped utilities using `@tailwind utilities` nested under `.cf-section-editor`:
```css
@layer utilities {
  .cf-section-editor {
    @tailwind utilities;
  }
}
```

**Issue 2: Tailwind v4 auto-detection scanning entire project tree.** The `@source "../src"` directive supplements (not replaces) Tailwind v4's automatic source detection. This meant Tailwind was scanning `.claude/`, `site/`, `docker/`, `system-design/`, and `archive/` directories, finding class-like tokens in markdown docs, YAML specs, and PHP files, and generating unnecessary utility classes.

**Fix:** Added `@source not` exclusions for all non-source directories:
```css
@source not "../site";
@source not "../.claude";
@source not "../docker";
@source not "../system-design";
@source not "../archive";
```

This reduced the CSS bundle from **270.95 KB to 77.14 KB** — almost 4x smaller.

Both fixes are kept as belt-and-suspenders: scoped utilities prevent any class collision with WordPress admin, and source exclusions prevent unnecessary utility generation.

### Decisions Made

Kept both the scoped utilities approach and the `@source not` exclusions rather than choosing one. The scoped utilities provide defense-in-depth against future class collisions, while the source exclusions give a much smaller CSS bundle. Together they are comprehensive protection for WordPress embedding.

### Validations

- type-check: passed
- lint: passed
- test: passed (832/832)
- build: passed (CSS reduced from 271 KB to 77 KB)
- browser: passed (WordPress admin layout verified correct)

### Learnings

- Tailwind v4's `@source` directive is additive — it supplements automatic detection, it does not replace it. Use `@source not` to exclude directories you don't want scanned.
- When embedding Tailwind in a host page (like WordPress admin), scope utilities under the container selector using `@layer utilities { .container { @tailwind utilities; } }` to prevent class name collisions.
- The combination of scoped preflight, scoped utilities, and restricted source detection forms a complete isolation strategy for Tailwind-in-WordPress.

### Next action

Commit these fixes and continue with Phase 6 (Data Persistence).

---
