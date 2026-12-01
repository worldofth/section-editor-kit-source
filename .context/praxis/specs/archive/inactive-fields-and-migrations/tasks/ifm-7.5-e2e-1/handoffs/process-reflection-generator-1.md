# Process Reflection: ifm-7.5-e2e-1 Generator

## What Worked Well

**Decision 4 (no Playwright fixtures in beforeAll/afterAll)** was straightforward to implement and correct. Using `execSync`/`execFileSync` with `docker exec wce_premium_php_cli` for all suite-level seeding avoided the iter-3 failure mode cleanly.

**Test A convergence was fast** — the spec ran cleanly on the first Playwright dispatch. The TS descent path (`migrateFieldsLevel`) worked exactly as expected through the tabs → tab → sections topology.

**Inline `parseHiddenInputWrapper`** was a good call. The wrapper-shape discriminator being copied verbatim from `HiddenInput.tsx:162–198` meant the Layer 2 shape detection was correct without any debugging.

## What Was Harder Than Expected

**The `exclude_from_search` trap (Test B failure)**

The root cause took several debugging iterations to isolate:

1. First hypothesis: `SectionDescent` algorithm was wrong → disproved by direct `wp eval` tracing showing it works when the config resolves correctly
2. Second hypothesis: ConfigLoader not loading fixtures → disproved; the filter IS registered when the mu-plugin loads
3. Third hypothesis: The `wp eval` debug environment doesn't match the FPM web request environment → partially correct, but led to the right insight
4. **Actual cause**: `get_posts(['post_type' => 'any'])` in `findAffectedPagesByHandle` excludes post types with `exclude_from_search: true`, and WordPress sets that to `true` implicitly for `public: false` post types. The `wce_descent_test` post type was `public: false` but needed `exclude_from_search: false` to be queryable via `'any'`.

The debugging was complicated by the fact that manual `docker exec` commands (pre-global-setup) don't have the mu-plugin and env vars baked in, so the config tree appeared wrong during debugging but was actually correct during Playwright runs. Once I manually ran global-setup steps (copy mu-plugin + force-recreate FPM with env vars), the issue became reproducible and the fix was straightforward.

**The `docker exec -e` env var behavior**

When running `docker exec -e WCE_E2E_FIXTURES=1 wce_premium_php_fpm wp ...`, the env var IS passed to the subprocess but the PHP `getenv()` call in the mu-plugin didn't see it in early debugging runs. This turned out to be because the mu-plugin wasn't installed at all in those containers — the filter simply wasn't registered. Once the mu-plugin was present AND the env var was baked into the container at startup (not just passed via `docker exec -e`), everything worked.

## Lessons Reinforced

- **`public: false` post types need `exclude_from_search: false`** for `get_posts(['post_type' => 'any'])` to include them. This is a WordPress core behavior that is easy to miss.
- **Debug environment parity matters**: manual `wp eval` runs are only useful for debugging if the PHP environment matches production. The mu-plugin and env vars must be active for the debug to be representative.
- **The `subprocess-injection-via-args-array` lesson** (weight 5) saved time: `execFileSync` with args array for `_wce_data` JSON avoided all shell-escaping issues.

## Iteration Count

- Mechanical gates (type-check, lint, test, build:premium): 1 iteration (clean on first run)
- Playwright gate: 3 iterations
  - Iter 1: Wrong project name (`--project=premium` → should be `--project=spot-check-premium`)
  - Iter 2: Post type name too long (`migrations-descent-test` 23 chars → `wce_descent_test` 16 chars)
  - Iter 3 (continuing from prior session): `exclude_from_search` fix for Test B
