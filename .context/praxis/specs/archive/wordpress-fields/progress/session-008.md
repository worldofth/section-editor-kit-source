## Session 8 - 2026-02-26T15:00:00Z

### Task: wf-2-5 - Wire providers into main.tsx, App.tsx, DevApp.tsx and add Vite externals
**Status**: passed
**Complexity**: 1hr

### What was done

This task wired the CMS provider layer built in wf-2-1 through wf-2-4 into the application's entry points and configured the build system to externalize WordPress globals. It is the final integration task for Phase 2 (CMS Provider).

In `src/main.tsx`, the initialization function now looks for an optional `<script type="application/json" data-cms>` tag inside each editor container. When found, its JSON content is parsed into a `CmsData` object carrying `restUrl`, `nonce`, and `capabilities`. The parsing is defensive: if the tag is absent `cmsData` remains `undefined`, and if parsing fails a console warning is logged without blocking editor initialization. The parsed `cmsData` is passed as a new prop to `App`.

In `src/App.tsx`, the `AppProps` interface gained an optional `cmsData?: CmsData` prop. The existing provider stack (`ConfigProvider > EditorStateProvider > ValidationProvider`) was extracted into an `inner` variable, and the render conditionally wraps it with `WordPressProvider` when `cmsData` is present. The provider hierarchy is now `PortalContainerProvider > WordPressProvider (conditional) > ConfigProvider > EditorStateProvider > ValidationProvider`. When no CMS data is available, the inner stack renders directly without the WordPress wrapper.

In `src/dev/DevApp.tsx`, the `App` render was wrapped with `DevCmsProvider` so that the dev harness has CMS context with all-disabled stubs. Since DevApp does not pass a `cmsData` prop, the conditional `WordPressProvider` inside App does not instantiate, meaning the dev harness uses only the `DevCmsProvider` context.

In `vite.config.ts`, Rollup's `external` array was configured with `['wp']` and `output.globals` maps `wp` to `window.wp`. This ensures the production build references the WordPress `wp` global at runtime rather than attempting to bundle it, which would fail since `wp` is only available in the WordPress admin environment.

### Decisions Made

The conditional wrapping approach in App.tsx (ternary around `cmsData` presence) keeps the component clean without introducing a wrapper component. This matters because it makes the WordPress dependency completely opt-in at the entry point level: any consumer that omits `cmsData` gets a fully functional editor without CMS integration.

Extracting the inner provider stack into a variable rather than duplicating it in both branches of the ternary avoids the maintenance burden of keeping two identical provider trees in sync.

The `data-cms` script tag approach for passing CMS data follows the same pattern already used for initial sections data, keeping the PHP-to-JS data transfer consistent across the codebase.

### Validations
- Type-check: PASS
- Tests: PASS (858 tests across 60 files)
- Build: PASS (640.29 kB JS + 77.20 kB CSS, `wp` correctly externalized)

### Learnings

The conditional provider pattern (`cmsData ? <Provider>{inner}</Provider> : inner`) is a clean way to handle environment-specific context without polluting components that don't need it. This same pattern could be reused for any future environment-specific provider (e.g., a Drupal adapter).

Phase 2 is now complete. The full CMS provider stack is in place: `CmsContext` defines the contract, `WordPressProvider` implements it for production, `DevCmsProvider` provides disabled stubs for the dev harness, and the entry points wire everything together conditionally.

### Next action

Phase 2 complete. The next phase (Phase 3) covers WordPress media fields: file, image, and gallery field types that use the `wp.media` modal via the CMS provider abstraction.
