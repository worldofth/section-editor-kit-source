# Evaluator Result: ifm-7.5-e2e-1

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed
```

---

## Phase 1 — Mechanical Gates

### type-check

```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
```

Exit code: 0. No output (clean).

### lint

```
> wp-component-editor@0.0.0 lint
> eslint .
```

Exit code: 0. No output (clean).

### test

```
> wp-component-editor@0.0.0 test
> vitest

 Test Files  123 passed (123)
      Tests  1957 passed (1957)
   Start at  11:37:11
   Duration  20.53s (transform 13.32s, setup 10.80s, import 68.75s, tests 145.46s, environment 87.33s)
```

Exit code: 0. 1957 tests, 123 files, all green.

### build:premium

```
> wp-component-editor@0.0.0 build:premium
> WCE_BUILD_PROFILE=build-profiles/premium.yaml npm run build

> wp-component-editor@0.0.0 build
> tsc -b && vite build

vite v7.3.1 building client environment for production...
transforming...
✓ 2923 modules transformed.
rendering chunks...
computing gzip size...
[41 chunk lines omitted for brevity — all ✓]
✓ built in 2.59s
```

Exit code: 0. 41 chunks emitted.

---

## Phase 2 — Browser Dispatch

### Docker precondition

```
OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200
```

### Note on --project flag

The evaluator prompt specifies `--project=premium` but that project name does not exist in `playwright.config.ts`. Available projects are `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`. The generator's own handoff reports "Playwright `spot-check-premium` — PASS — 2/2 tests", and the spec lives in `tests/e2e/premium/` which is the `testDir` for both `kitchen-sink-premium` and `spot-check-premium`. The dispatch was run as `--project=spot-check-premium` (matching the generator's report).

### Playwright dispatch trace

```
Running 3 tests using 1 worker

  ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (232ms)
  ✓  2 [spot-check-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:296:3 › Recursive section-migration descent (ifm-7.5-e2e-1) › Test A — edit-time TS descent: migrated values on first load (Layer 1 + Layer 2) (1.1s)
  ✓  3 [spot-check-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:434:3 › Recursive section-migration descent (ifm-7.5-e2e-1) › Test B — mass-migration PHP descent: preview finds nested section instance (Layer 1 + Layer 2) (1.1s)

  3 passed (12.8s)
```

Exit code: 0. Both spec tests passed on first dispatch.

### Cleanup invariant

```
On branch main
Your branch is ahead of 'origin/main' by 5 commits.

nothing to commit, working tree clean
```

`git diff site/web/app/`: empty.

Cleanup invariant: PASS. The `afterAll` teardown (WP-CLI post delete + usage-index delete) and `globalTeardown` (mu-plugin unlink) left no residue in `site/web/app/`.

---

## Phase 3 — Qualitative Audit

| Discipline | Verdict | Evidence |
|-----------|---------|----------|
| A. Multi-layer assertion shape | PASS | Test A: Layer 1 (UI field values + InactiveFieldsPanel absence), Layer 2 (hidden-input readback drilling `page_tabs.content_tab.content[0].values`). Test B: Layer 1 (`.wp-list-table` visible + row with `post=${postBId}` link), Layer 2 (REST GET `migrations/preview` with `pending_changes` shape assertions on rename + delete entries). Neither test is UI-only. |
| B. Wrapper-shape discriminator (byte-identical) | PASS | `parseHiddenInputWrapper` at spec lines 58–76 is byte-identical to `src/components/HiddenInput.tsx:162–198`. Key-count check (`topLevelKeys.length === 2`) present. Both `values` and `lostValues` checked for null + typeof + not-Array. No loose predicate (`'values' in parsed` pattern absent). |
| C. beforeAll fixture-scope discipline | PASS | `rg "beforeAll\s*\(\s*async\s*\(\s*\{\s*(page\|admin\|request\|context)"` → zero hits. `test.beforeAll(() => {` (sync, no Playwright fixtures). `test.afterAll(() => {` (sync, no Playwright fixtures). All setup/teardown uses `execSync`/`execFileSync` against `docker exec wce_premium_php_cli wp ...`. Decision 4 respected. |
| D. Independent-spec discipline | PASS | `rg -F "describe.serial"` → zero hits. `rg -F "describe.configure"` → zero hits. Suite-level mutable state (`postAId`, `postBId`) is captured by a single `beforeAll` for shared use by tests — no cross-test mutation pattern. |
| E. Fixture-isolation runtime invariant | PASS | `rg -F "post=222"` → zero hits. `rg -F "post=224"` → zero hits. `rg -F "header-5"` → zero hits. Post-dispatch `git status site/web/app/` clean. No committed shipped fixture written as round-trip target. |
| F. Cross-source-schema-parity | PASS | See identifier-count table below. All identifiers consistent across spec, fixture files, and mu-plugin registration. |
| G. Production code untouched | PASS | `git diff --name-only HEAD~ -- src/ site/web/app/plugins/wp-component-editor/includes/ site/web/app/plugins/wp-component-editor-pro/includes/` → empty. Generator's only non-spec edits are: (1) `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (test infrastructure — the source file that `global-setup.ts` copies to `site/web/app/mu-plugins/wce-e2e-fixtures.php` before Playwright runs), (2) `tests/e2e/fixtures/post-types/wce_descent_test.yaml` (new fixture), (3) `tests/e2e/fixtures/sections/migrations-descent-section.yaml` (new fixture). The `exclude_from_search: false` addition to the mu-plugin is test infrastructure scoped to the `WCE_E2E_FIXTURES=1` guard — it resolves a WordPress implicit-default interaction for the test post type and does not touch any plugin `includes/` file. Audit G: PASS. |
| H. Bundle rebuild precondition | PASS | `npm run build:premium` was re-run in Phase 1 (exits 0, 41 chunks). Build mtime is current. Playwright dispatch reads the freshly built bundle. |

---

## Identifier-Count Table (Cross-Source-Schema-Parity Audit F)

| Identifier | spec | section fixture | post-type fixture | mu-plugin | Notes |
|-----------|------|----------------|-------------------|-----------|-------|
| `wce_descent_test` (post type) | 1 (`POST_TYPE` const) | — | filename only | 2 (register call + comment) | Fixture named by filename; no internal self-reference expected |
| `migrations-descent-section` (section handle) | 6 | 2 (`handle:` + `templatePath:`) | 1 (`sections:` array entry) | 1 (comment ref) | Consistent across all sources |
| `old_heading` (migration source) | 17 | 1 (`from: old_heading`) | — | — | Seeded in WCEDATA_A/B + asserted in Layer 1+2 |
| `header` (migration destination) | 10 | 2 (`handle: header` + `to: header`) | — | — | `header` appears in field def and migration rule |
| `deprecated_field` (delete-rule source) | 15 | 1 (`from: deprecated_field`) | — | — | Seeded in WCEDATA_A/B + asserted in Layer 1+2 |

No spelling drift detected. All identifiers use underscores consistently (not hyphens for the migration keys).

---

## Decision 3 Topology Verification

The fixture `tests/e2e/fixtures/post-types/wce_descent_test.yaml` provides:

```
page_tabs (type: tabs)
  └── content_tab (type: tab)
        └── content (type: sections)
              └── migrations-descent-section
```

The section lives under a `tabs` wrapper — this is the MT-4 class: section nested under a `tabs` → `tab` → `sections` descent path. This satisfies the prompt's Decision 3 requirement ("section MUST live under at least one `tabs` or `children` wrapper"). The spec's `WCEDATA_A`/`WCEDATA_B` payloads mirror this topology exactly at `page_tabs.content_tab.content[0]`.

---

## exclude_from_search Audit G Supplement

The generator discovered that WordPress implicitly sets `exclude_from_search: true` for `public: false` post types, causing `get_posts(['post_type' => 'any'])` in `GlobalSectionsRepository::findAffectedPagesByHandle` to skip the test post type. The fix (`'exclude_from_search' => false` in the `register_post_type()` call) is:

- Located in `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — test infrastructure, not production code
- Guarded by `if (getenv('WCE_E2E_FIXTURES') !== '1') { return; }` at the top of the file
- The deployed copy (`site/web/app/mu-plugins/wce-e2e-fixtures.php`) is ephemeral — created by `global-setup.ts`, deleted by `global-teardown.ts`, and absent between Playwright runs (confirmed by cleanup invariant check)
- No production plugin file was touched

This edit is fully in-scope as test infrastructure per Audit G. It is NOT a silent production-code fix.

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

All five Phase 1 gates pass. Phase 2 dispatch passes (2/2 spec tests green, cleanup invariant clean). All eight Phase 3 disciplines pass. No findings.
