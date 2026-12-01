# Evaluator Result: psl-1-2

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed        # php-test (make test), named --testdox, Vitest full suite
  build: not-applicable
  release-free: passed
  browser: passed
  overall: passed
verdict: pass
iteration: 1
```

## Phase 1: Mechanical checks

| Check | Command | Exit | Result |
|---|---|---|---|
| Docker preflight | `make up SITE=free`, `make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium` | 0, 0, 0, 0 | Both sites up and reachable |
| php-test | `make test > /tmp/psl-1-2-make-test.log` | 0 | Premium suite ran: `OK (321 tests, 1690 assertions)`. The only "skipping premium suite" text in the log is the Makefile recipe echo (log line 9), not run output. |
| Named: Pro | `--testdox` BootstrapTest, premium container, `WP_TESTS_LOAD_SEK_PRO=1`, free plugin dir, `--bootstrap tests/bootstrap.php` | 0 | `OK (15 tests, 40 assertions)`; "Production load order populates the published registry", "RegisterExtensionListener attaches onRegister", "Register does not attach the registration listener" all ticked |
| Named: free registry | `--testdox` ExtensionRegistryImplTest (free container) | 0 | `OK (9 tests, 10 assertions)`; 4 new directory tests ticked |
| Named: free loader | `--testdox` AdminPagesFieldTypeLoaderTest | 0 | `OK (9 tests, 36 assertions)`; two-directory merge, missing directory and default-seam tests ticked |
| Named: AdminPagesTest | `--testdox` AdminPagesTest | 0 | All listed tests ticked, including the premium-merge and collision cases |
| test | `npm run test -- --run` | 0 | 142 files, 2457 tests passed; `scripts/check-package.test.ts` (126 tests) is in the run |
| release-free | `npm run release:free > /tmp/psl-1-2-release.log` | 0 | `OK: every rule passed`; no `BYPASSED`; `premium-denylist` allowlist printout lists exactly three rows (admin-chrome.css:11, AdminPages.php:576, MetaBox.php:75) |

`type-check`, `lint`, `build` and the Pro release gate: not-applicable.

## Phase 2: Contract verification

- **Production order, no hand-fired action.** `test_production_load_order_populates_the_published_registry` calls `sek_extension_registry()` and makes no `do_action`. It asserts `global-section`, `auto-uuid`, tables `section_usage` and `global_sections`, and Pro's `configs/field-types/` directory. The other `do_action('sek/register_extensions', ...)` calls in the file belong to different tests (the listener-attach test and the typed-registry test).
- **Mutant record.** The record is present and complete: one priority mutant plus one removal mutant per asserted attribute (five), each with the quoted line and the named failing assertion, and the priority mutant's single-expect limit is stated. `git diff` of the Pro main file shows the closure ending `}, 4);` (restored state correct).
- **Live order, premium (`wp eval-file`):** `{"ft":["auto-uuid","global-section"],"tables":["section_usage","global_sections"],"dirs":[".../section-editor-kit-pro/configs/field-types/"]}`. **Free:** `{"ft":[],"tables":[],"dirs":[]}`.
- **Guards intact.** Priority-10 and priority-20 predicates are unchanged. The new priority-4 closure carries the same early return. The hierarchy comment reads 4 / 5 / 10 / 20. `wp plugin list` before and after one `curl -sk` of `https://sek.dev.tom-hopkins.com/wp/wp-admin/` (302): `section-editor-kit` and `section-editor-kit-pro` both active, 1.0.0.
- **Free reads no Pro path.** The sweep returned only the expected hits: `AdminPages.php:576` (`$isPremiumActive`), `AdminPages.php:607` (`SEK_PRO_PLUGIN_URL` ternary), `tests/bootstrap.php:45`, `tests/ConfigTransformerTest.php:2260`. `SWEEP_DONE exit=0`.
- **Allowlist.** `TIER_B_ALLOWLIST` has three entries. `scripts/check-package.test.ts` asserts `toHaveLength(3)` at `:424` and `:442`.

## Phase 3: Browser (agent-browser, `--ignore-https-errors`, admin/admin)

Page: `admin.php?page=sek-config-edit&type=section&action=create`.

| Site | `data-field-types` payload | Picker | Notices | Result |
|---|---|---|---|---|
| Premium (`sek.dev.tom-hopkins.com`) | 39 types, `global-section` last | search "global" offers "Add Global Section" | no field-type load error (only the WP update and Bedrock indexing notices) | passed |
| Free (`free.sek.dev.tom-hopkins.com`) | 38 types, no `global-section` | no "Global Section" entry | no field-type load error | passed |

Screenshots (`/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-2/handoffs/screenshots/`): `eval-premium-create.png`, `eval-premium-picker.png`, `eval-free-create.png`, `eval-free-picker.png`.

`auto-uuid` is not in either picker list, as expected (registry-only type with no YAML).

## Phase 4: Qualitative review

- **Loader semantics preserved.** Free scans first, then extension directories overlay by handle. The collision warning and the `collision` envelope are kept, with `file` set to the extension file and `otherFile` to the free file. Errors accumulate. The cache key covers the directory list. The collision comparison is against `$freeResults` only, so extension-over-extension override is silent (documented and pinned by a test).
- **`ExtensionRegistryImpl`.** Registration order is kept, duplicates ignored, and the trailing slash normalised (`rtrim` then one `/`). The contract docblock matches.
- **One seam.** `getExtensionFieldTypesDirectories()` replaces both deleted methods (`isPremiumPluginActive`, `getPremiumFieldTypesDirectory`). No delegates remain, and the sweep confirms nothing in the tests references them.
- **Comments.** All priority-10 hierarchy comments are rewritten (Pro main file, `Bootstrap` docblock, free `sek_bootstrap()`). Remaining "priority 10" mentions describe the services wiring, which is correct.
- **Scope.** `git status` shows only the Pro main file, `Bootstrap.php`, the contract, `ExtensionRegistryImpl.php`, `AdminPages.php`, `section-editor-kit.php` (comment only), their tests and `check-package.mjs` plus its test. The two untracked files and the modified `handoffs/index.yaml` are in the task's `handoffs/` folder. No TypeScript, MetaBox or version-constant change.

No findings. Observations for later steps (not defects): the lesson `wp-cross-plugin-hook-contract` still states the 5/10/20 hierarchy and needs the Phase 1 review's amendment, as the generator noted. `sek_extension_registry()`'s docblock in `section-editor-kit.php:55` ("hook at priority 10 or later") is still accurate for callers.
