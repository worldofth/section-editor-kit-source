## Session 1 - 2026-03-02T00:00:00Z

### Task: pf-1-1 - Switch Vite output format from IIFE to ESM
**Status**: passed
**Complexity**: 30min

### What was done

Switched the Vite/Rollup build output from IIFE to ESM by changing the `format` property in `vite.config.ts` from `'iife'` to `'es'`. This is the foundational change for the performance-and-flags spec, since ESM output is a prerequisite for dynamic `import()` and code splitting that later tasks depend on.

On the WordPress side, updated `AssetLoader.php` to replace the `['strategy' => 'defer']` argument in `wp_enqueue_script` with a simple `true` (load in footer). ESM `<script type="module">` tags are inherently deferred by the browser, so the explicit defer strategy is no longer needed and the `true` value simply ensures the script tag lands in the footer where it belongs.

Files changed:
- `vite.config.ts:24` — `format: 'iife'` to `format: 'es'`
- `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php:37` — `['strategy' => 'defer']` to `true`

### Decisions Made

The WordPress `wp_enqueue_script` change from the defer strategy array to a boolean `true` reflects the fact that ESM modules are deferred by specification. Keeping the explicit `['strategy' => 'defer']` would have been harmless but misleading, since WordPress script strategy handling is designed for classic scripts and the browser already guarantees deferred execution for modules. Using `true` (in-footer) is the cleaner semantic fit.

### Validations
- Build: PASS (2865 modules transformed, output confirmed as ESM with no IIFE wrapper)
- Type-check: skipped
- Lint: skipped
- Tests: skipped

### Issues encountered and fixed
None. This was a clean two-line change with no complications.

### Learnings
- The WordPress `wp_enqueue_script` fourth argument accepts either a boolean for in-footer placement or an array with a `strategy` key. For ESM output loaded via `<script type="module">`, the boolean form is sufficient since module scripts defer natively.

### Next action
- Proceed to the next task in phase 1 of the performance-and-flags spec.

---
