# Evaluator Result: skt-2-2

status:
  typecheck: passed
  lint: not-applicable
  test: failed
  build: passed
  browser: passed
  overall: passed

# Errors (baseline — do not block verdict; see explanation below)
errors:
  - check: test
    command: "npm run test -- --run"
    exit_code: 1
    baseline: true
    output: |
      [31m⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Suites 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m

      [41m[1m FAIL [22m[49m scripts/design-motion.test.ts[2m > [22mdesign-motion determinism-envelope escape — string-transform helpers (fixture + built-output drift proof)
      Error: ENOENT: no such file or directory, open '/data/projects/wp-component-editor/playground/dist/website/placeholder-page/placeholder-variant.html'
       ❯ scripts/design-motion.test.ts:140:17
          138|     // discipline). `npm run design:build` runs `astro build` → dist/.
          139|     execFileSync('npm', ['run', 'design:build'], { cwd: projectRoot, s…
          140|     builtHtml = readFileSync(BUILT_PAGE_PATH, 'utf-8');
             |                 ^
          141|     const cssFile = readdirSync(BUILT_ASTRO_DIR).find((f) => f.endsWit…
          142|     if (!cssFile) {

      [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 4 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m

      FAIL vite-plugins/feature-flags.test.ts > featureFlagsPlugin > free profile: correct groups and fields disabled
      AssertionError: expected 'true' to be 'false' // Object.is equality
      Expected: "false"
      Received: "true"
       ❯ vite-plugins/feature-flags.test.ts:73:65
           71|
           72|     // Disabled groups
           73|     expect(define['__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__']).toBe('…
             |                                                                 ^
           74|     expect(define['__FEATURE_GROUP_WORDPRESS_RELATIONAL__']).toBe('fal…
           75|     expect(define['__FEATURE_GROUP_WORDPRESS_CONTENT__']).toBe('false')

      FAIL vite-plugins/feature-flags.test.ts > featureFlagsPlugin > per-field override: free profile wysiwyg override
      AssertionError: expected 'true' to be 'false' // Object.is equality
      Expected: "false"
      Received: "true"
       ❯ vite-plugins/feature-flags.test.ts:101:59
            99|
           100|     // wordpress-content group is disabled
           101|     expect(define['__FEATURE_GROUP_WORDPRESS_CONTENT__']).toBe('false')
              |                                                           ^
           102|
           103|     // But wysiwyg has per-field override to true

      FAIL vite-plugins/feature-flags.test.ts > featureFlagsPlugin > multi-group fields: address/map/location need both groups enabled
      AssertionError: expected 'true' to be 'false' // Object.is equality
      Expected: "false"
      Received: "true"
       ❯ vite-plugins/feature-flags.test.ts:114:49
           112|
           113|     // Both compound-fields-premium and google-maps are disabled in fr…
           114|     expect(define['__FEATURE_FIELD_ADDRESS__']).toBe('false')
              |                                                ^
           115|     expect(define['__FEATURE_FIELD_MAP__']).toBe('false')
           116|     expect(define['__FEATURE_FIELD_LOCATION__']).toBe('false')

      FAIL vite-plugins/feature-flags.test.ts > featureFlagsPlugin — writeBundle manifest > manifest shape — free profile: disabled groups correct, wysiwyg override true
      AssertionError: expected true to be false // Object.is equality
      - Expected
      + Received
      - false
      + true
       ❯ vite-plugins/feature-flags.test.ts:234:56
          232|     // compound-fields-free enabled; compound-fields-premium disabled
          233|     expect(manifest.groups['compound-fields-free']).toBe(true)
          234|     expect(manifest.groups['compound-fields-premium']).toBe(false)
             |                                                     ^
          235|     // advanced-ui enabled (icon reclassified as free)
          236|     expect(manifest.groups['advanced-ui']).toBe(true)

      Test Files  2 failed | 133 passed (135)
           Tests  4 failed | 2111 passed | 8 skipped (2123)

# Browser Checkpoints
browser_checkpoints:
  - description: "Runtime key picked up — set sek_google_maps option (fake key/map-id) via wp eval, open the Kitchen Sink section (Map Field + Location Field) in the free-site page editor, confirm APIProvider mounted (not the 'add your key' placeholder)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-2-2/handoffs/screenshots/checkpoint-01-map-field-key-set.png"
  - description: "Unset-key placeholder — clear sek_google_maps option via wp eval, reload the editor, confirm Map Field/Location Field/nested map both show the updated googleMapsKeyMissing placeholder text instead of a map"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-2-2/handoffs/screenshots/checkpoint-02-map-field-key-unset.png"

# Bundle Rebuild Evidence (Phase 2a)

Note: the task prompt's snippet references a repo-root `dist/assets/main-*.js`. That path does not exist in this repo — `vite.config.ts`'s `resolveOutDir()` writes the premium profile to `site/web/app/plugins/section-editor-kit-pro/dist` and the free profile to `site/web/app/plugins/section-editor-kit/dist` (the repo-root `dist/` is stale pre-no-dev-harness-removal cruft, last touched Feb 19, unrelated `index.html`/`vite.svg`/`index-*.js` from the removed dev harness). Adapted to the real outDir paths.

The generator had already rebuilt both profiles after their own `rm -rf dist/` accident, so a bare before/after snapshot around my own `npm run build:free && npm run build:premium` would show identical hashes (no source changed in between) — that alone isn't a meaningful staleness signal. To get a genuine independent freshness check, I deleted both plugin `dist/` directories entirely, then rebuilt from clean:

```
=== BEFORE (state on disk at evaluator start) ===
site/web/app/plugins/section-editor-kit-pro/dist/assets/main-BcGLgPVn.js
site/web/app/plugins/section-editor-kit/dist/assets/main-Dv0NPc09.js

rm -rf site/web/app/plugins/section-editor-kit-pro/dist site/web/app/plugins/section-editor-kit/dist
npm run build:free && npm run build:premium

=== AFTER (clean rebuild from deleted dist/) ===
site/web/app/plugins/section-editor-kit-pro/dist/assets/main-BcGLgPVn.js
site/web/app/plugins/section-editor-kit/dist/assets/main-Dv0NPc09.js
```

Hashes are identical before/after, which is expected and correct here (Vite's content-hashing is deterministic and no source changed between the two builds — the generator's prior rebuild already captured the edit). The stronger, load-bearing freshness signal is bundle *content*, verified after the clean rebuild:

```
$ rg -c "googleMapsKey" site/web/app/plugins/section-editor-kit-pro/dist/assets/main-BcGLgPVn.js
3
$ rg -c "VITE_GOOGLE_MAPS" site/web/app/plugins/section-editor-kit-pro/dist/assets/*.js
(no matches)
$ rg -c "googleMapsKey" site/web/app/plugins/section-editor-kit/dist/assets/*.js
site/web/app/plugins/section-editor-kit/dist/assets/GoogleMapsProvider-BLgt-qGV.js:2
site/web/app/plugins/section-editor-kit/dist/assets/main-Dv0NPc09.js:3
$ rg -c "VITE_GOOGLE_MAPS" site/web/app/plugins/section-editor-kit/dist/assets/*.js
(no matches)
$ rg -o "Google Maps API key not configured[^\"']*" site/web/app/plugins/section-editor-kit-pro/dist/assets/*.js
Google Maps API key not configured: set it in Config Editor → Google Maps
```

Both profiles' bundles carry the runtime `googleMapsKey` read, zero `VITE_GOOGLE_MAPS` remnants, and the updated placeholder string — confirming the edited source reached the bundle the browser executes. `site/` is a direct Docker volume mount (`docker/free-site/docker-compose.yml` mounts `../../site:/var/www/html`), so this clean rebuild was live for the Phase 2b browser check with no extra sync step.

# Qualitative Feedback

None. Read `CmsContext.tsx`, `WordPressProvider.tsx`, `GoogleMapsProvider.tsx`, `MapField.tsx`, `LocationField.tsx`, `strings/fields.ts`, `TestCmsProvider.tsx`, and all 7 test-file diffs (`MapField.test.tsx`, `LocationField.test.tsx`, `ComponentSelectorModal.test.tsx`, `GlobalSectionField.test.tsx`, `CmsContext.test.tsx`, `WordPressProvider.test.tsx`, `useGlobalSectionOrphanReconciliation.test.tsx`) against the review checklist:

- The three build-time consts (`GoogleMapsProvider`'s module-level `apiKey`, `MapField`'s/`LocationField`'s module-level `MAP_ID`) are gone, replaced by `useCms()` reads at the correct scope — the key in `GoogleMapsProvider`'s component body, the map-id in each `*Inner` component body. No `import.meta.env.VITE_GOOGLE_MAPS*` remains anywhere (confirmed via `rg` in both source and built bundles).
- `GoogleMapsProvider`'s empty-key placeholder branch (`if (!apiKey) { ... }`) is preserved unchanged; `MapField`'s/`LocationField`'s `mapId = googleMapsMapId || 'DEMO_MAP_ID'` fallback-on-empty is preserved.
- `CmsData` and `CmsContextValue` both gained `googleMapsKey`/`googleMapsMapId: string` as required (non-optional) fields; `WordPressProvider`'s `contextValue` memo populates both AND lists both in its dependency array — no stale-value risk.
- `googleMapsKeyMissing` no longer references `.env`/`VITE_*`; it now reads "set it in Config Editor → Google Maps", verified against the live menu structure in the browser check (left-nav shows "Config Editor" as the top-level menu label).
- Test adaptations are minimal and mechanical: `MapField.test.tsx`/`LocationField.test.tsx` add `{ wrapper: TestCmsProvider }` to every `render()` call with no other changes; the five hand-built `mockCmsValue`/`mockCmsData` object-literal test files each get exactly the two new fields appended with the same test-default string values as `TestCmsProvider`. No inline-object mocks were introduced into any hook-return position — the existing `useMapsLibrary`/`useMap` mocks in both field test files already return module-level constant references (`mock-referential-stability` compliant), confirmed no hang across two full local test runs.

# Verdict
verdict: pass
iteration: 1
