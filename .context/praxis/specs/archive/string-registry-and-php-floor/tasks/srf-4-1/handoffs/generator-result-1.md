# Generator Result — srf-4-1

## What was implemented

Converted the first vertical slice of the free plugin's `SEK\Strings` registry from
one-`public static function`-per-string to per-domain keyed array methods behind the shared
`ArrayRegistry` strict getter (`SEK\Core\Support\ArrayRegistry`, built in srf-2-1, proven on
`DocsLinks` in srf-3-1). The slice covers the 8 AdminPages chrome clusters named in the task
prompt — menu/page titles, capability/security messages, the Sections/Post Types list tables,
`renderEditorPage()` titles + Save, the `.sek.yml` empty-state form, `handleCreateConfig()`
notices, `renderAdminNotices()`, and `renderFieldTypeLoadErrors()` — 49 methods in total.

`Strings.php` now `use`s `ArrayRegistry`, defines 8 `protected static function` group methods
(one per migrated cluster, each returning `array<string, string|\Closure>`), and a
`protected static function entries(): array` that `array_merge()`s them together. The 49 old
`public static function` methods for these clusters are gone entirely — no shim, no dual path —
per `refactors-replace`. The other 59 methods (srf-4-2's error-prefix/ConfigFormHandler/
AssetLoader/MetaBox groups and srf-4-3's Google-Maps/demo-content/DocsHelpTabs/Learn-more/hub
groups) are untouched, so the class is now a hybrid: 8 array groups + 59 surviving static
methods, exactly as the task frames it.

Every migrated literal moved byte-identical into its array value or closure body (the 8
parameterized/plural methods — the 5 `directoryPath*` validators and the 3
`fieldType*ErrorMessages` — became closures keeping their `sprintf(__())` calls and placeholders
inline unchanged). Every call site of the 49 methods was rewritten to `Strings::get('key'[, ...args])`,
including the three cross-file callers outside `AdminPages.php` that the prompt flagged as the
"cross-file caller trap": `Settings.php` (`insufficientPermissionsToAccessPage` →
`permissionDeniedForPageAccess`), `ConfigFormHandler.php` (`securityCheckFailed`,
`insufficientPermissionsBare` → `permissionDenied`, `anErrorOccurred`), and
`DemoContentHandler.php` (`securityCheckFailed` ×2, `insufficientPermissionsBare` → `permissionDenied` ×2).

One naming judgment worth flagging: `handleAction()`'s own `manage_options` capability check
(`insufficientPermissionsToPerformAction` → `permissionDeniedForAction`) is structurally
unreachable through its two public entry points (`renderSectionsPage()`/`renderContentTypesPage()`),
because both already gate on the identical capability before calling `handleAction()` — so by the
time that inner check runs, the current user necessarily already has `manage_options`. This is
pre-existing defensive code, not something this task changed; the new regression test reaches it
via `\ReflectionMethod` (the same technique this test file already uses for `loadFieldTypes()`/
`buildSchemaValidator()`/`scanFieldTypesDirectory()`) rather than fabricating a reachable path
through the public surface.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Strings.php` — Added `use SEK\Core\Support\ArrayRegistry;` and `use ArrayRegistry;`; reframed the class docblock's opening from "Static methods (not constants) because…" to the array+strict-getter shape (preserving the LOCALISED-INSTALL NOTE and escaping-stays-at-call-sites guidance verbatim); added `entries(): array` (an `array_merge()` of 8 group methods, structured so srf-4-2/srf-4-3 extend the merge list); added `menuPageTitles()`, `capabilitySecurityMessages()`, `sectionsAndPostTypesListTable()`, `editorPageTitlesAndSave()`, `emptyStateConfigForm()`, `createConfigNotices()`, `adminNoticeMessages()`, `fieldTypeLoadErrorMessages()`; removed the 49 migrated `public static function` methods. The other 59 methods are byte-unchanged.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — Rewrote all 63 in-file call sites of the 49 migrated methods to `Strings::get('key'[, ...args])`, including the 3-argument `fieldType*` calls in `renderFieldTypeLoadErrors()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ConfigFormHandler.php` — Rewrote 3 cross-file call sites (`securityCheckFailed`, `insufficientPermissionsBare` → `permissionDenied`, `anErrorOccurred`) in `handleSubmission()`/`renderAdminNotice()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Settings.php` — Rewrote 1 cross-file call site (`insufficientPermissionsToAccessPage` → `permissionDeniedForPageAccess`) in `renderSettingsPage()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DemoContentHandler.php` — Rewrote 4 cross-file call sites (`securityCheckFailed` ×2, `insufficientPermissionsBare` → `permissionDenied` ×2) in `handleImport()`/`handleRemove()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` — Extended `test_render_sections_page_dies_without_manage_options_capability` to capture and assert the `wp_die()` message text (`permissionDeniedForPageAccess`); added `test_handle_action_dies_with_permission_denied_for_action_message_for_unprivileged_user` (reflection-invoked, `permissionDeniedForAction`), `test_handle_action_dies_with_security_check_failed_message_for_bad_nonce` (`securityCheckFailed`), and `test_handle_action_dies_with_no_file_specified_message_when_file_missing` (`noFileSpecified`); extended `test_handle_create_config_rejects_missing_nonce` and `test_handle_create_config_rejects_unprivileged_user` with `expectExceptionMessage()` (`securityCheckFailed`, `permissionDenied`). No pre-existing literal-text render assertions were changed — only call form/key changed where a test referenced a migrated method (none did directly; the literal-text assertions like `'Add New'`/`'Save Config'` were untouched).
- `/data/projects/wp-component-editor/.context/praxis/specs/string-registry-and-php-floor/conventions/rename-ledger-free.md` — Created. 49 rows (one per migrated method), grouped to match the 8 clusters, each with old method → new key → group → role-not-wording rationale.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` — Regenerated via `make make-pot`; 108 `#:` location lines relocated (Strings.php line numbers shifted as methods became array entries), msgid/msgid_plural set unchanged (verified — see Verification below). Committed with this task per the prompt's instruction not to `git checkout` it.

## Sweep Table (49 rows — every migrated method, per `sweep-table-in-handoff`)

| # | Old method | New key | Callers rewritten (files) | `Strings::<oldName>(` post-sweep count |
|---|---|---|---|---|
| 1 | `pageEditorTitle()` | `pageTitle` | 1 (AdminPages.php) | 0 |
| 2 | `menuEditorTitle()` | `menuTitle` | 1 (AdminPages.php) | 0 |
| 3 | `sectionsLabel()` | `sectionsLabel` | 1 (AdminPages.php) | 0 |
| 4 | `postTypesLabel()` | `postTypesLabel` | 1 (AdminPages.php) | 0 |
| 5 | `editConfigurationFileTitle()` | `editConfigFileTitle` | 1 (AdminPages.php) | 0 |
| 6 | `insufficientPermissionsToAccessPage()` | `permissionDeniedForPageAccess` | 2 (AdminPages.php, Settings.php) | 0 |
| 7 | `insufficientPermissionsToPerformAction()` | `permissionDeniedForAction` | 1 (AdminPages.php) | 0 |
| 8 | `insufficientPermissionsBare()` | `permissionDenied` | 3 (AdminPages.php, ConfigFormHandler.php, DemoContentHandler.php) | 0 |
| 9 | `securityCheckFailed()` | `securityCheckFailed` | 3 (AdminPages.php, ConfigFormHandler.php, DemoContentHandler.php) | 0 |
| 10 | `noFileSpecified()` | `noFileSpecified` | 1 (AdminPages.php) | 0 |
| 11 | `addNewLabel()` | `addNewLabel` | 1 (AdminPages.php) | 0 |
| 12 | `noSectionConfigsFound()` | `noSectionConfigsFound` | 1 (AdminPages.php) | 0 |
| 13 | `noPostTypeConfigsFound()` | `noPostTypeConfigsFound` | 1 (AdminPages.php) | 0 |
| 14 | `handleColumnHeader()` | `handleColumnHeader` | 1 (AdminPages.php) | 0 |
| 15 | `labelColumnHeader()` | `labelColumnHeader` | 1 (AdminPages.php) | 0 |
| 16 | `categoryColumnHeader()` | `categoryColumnHeader` | 1 (AdminPages.php) | 0 |
| 17 | `filePathColumnHeader()` | `filePathColumnHeader` | 1 (AdminPages.php) | 0 |
| 18 | `filenameColumnHeader()` | `filenameColumnHeader` | 1 (AdminPages.php) | 0 |
| 19 | `actionsColumnHeader()` | `actionsColumnHeader` | 1 (AdminPages.php) | 0 |
| 20 | `editLabel()` | `editLabel` | 1 (AdminPages.php) | 0 |
| 21 | `duplicateLabel()` | `duplicateLabel` | 1 (AdminPages.php) | 0 |
| 22 | `deleteLabel()` | `deleteLabel` | 1 (AdminPages.php) | 0 |
| 23 | `confirmDeleteConfig()` | `confirmDeleteConfig` | 1 (AdminPages.php) | 0 |
| 24 | `createNewPostType()` | `createNewPostType` | 1 (AdminPages.php) | 0 |
| 25 | `editPostType()` | `editPostType` | 1 (AdminPages.php) | 0 |
| 26 | `createNewSection()` | `createNewSection` | 1 (AdminPages.php) | 0 |
| 27 | `editSection()` | `editSection` | 1 (AdminPages.php) | 0 |
| 28 | `saveConfigButton()` | `saveButton` | 1 (AdminPages.php) | 0 |
| 29 | `sekConfigEditorSetupHeading()` | `configSetupHeading` | 1 (AdminPages.php) | 0 |
| 30 | `noConfigFileFoundDescription()` | `configSetupDescription` | 1 (AdminPages.php) | 0 |
| 31 | `sectionsDirectoryLabel()` | `sectionsDirectoryLabel` | 1 (AdminPages.php) | 0 |
| 32 | `sectionsDirectoryDescription()` | `sectionsDirectoryDescription` | 1 (AdminPages.php) | 0 |
| 33 | `postTypesDirectoryLabel()` | `postTypesDirectoryLabel` | 1 (AdminPages.php) | 0 |
| 34 | `postTypesDirectoryDescription()` | `postTypesDirectoryDescription` | 1 (AdminPages.php) | 0 |
| 35 | `createConfigurationButton()` | `createConfigButton` | 1 (AdminPages.php) | 0 |
| 36 | `sekYmlAlreadyExists()` | `sekYmlAlreadyExists` | 1 (AdminPages.php) | 0 |
| 37 | `couldNotWriteSekYml()` | `couldNotWriteSekYml` | 1 (AdminPages.php) | 0 |
| 38 | `directoryPathEmpty(string $fieldLabel)` | `directoryPathEmpty` (closure) | 1 (AdminPages.php) | 0 |
| 39 | `directoryPathNotRelative(string $fieldLabel)` | `directoryPathNotRelative` (closure) | 1 (AdminPages.php) | 0 |
| 40 | `directoryPathNotValid(string $fieldLabel)` | `directoryPathNotValid` (closure) | 1 (AdminPages.php) | 0 |
| 41 | `directoryPathInvalidChars(string $fieldLabel)` | `directoryPathInvalidChars` (closure) | 1 (AdminPages.php) | 0 |
| 42 | `directoryPathTraversal(string $fieldLabel)` | `directoryPathTraversal` (closure) | 1 (AdminPages.php) | 0 |
| 43 | `configFileDeletedSuccessfully()` | `configFileDeletedSuccessfully` | 1 (AdminPages.php) | 0 |
| 44 | `configFileDuplicatedSuccessfully()` | `configFileDuplicatedSuccessfully` | 1 (AdminPages.php) | 0 |
| 45 | `sekYmlCreatedSuccessfully()` | `sekYmlCreatedSuccessfully` | 1 (AdminPages.php) | 0 |
| 46 | `anErrorOccurred()` | `anErrorOccurred` | 2 (AdminPages.php, ConfigFormHandler.php) | 0 |
| 47 | `fieldTypeParseError(string $file, string $error)` | `fieldTypeParseError` (closure) | 1 (AdminPages.php) | 0 |
| 48 | `fieldTypeSchemaError(string $file, string $error, string $path)` | `fieldTypeSchemaError` (closure) | 1 (AdminPages.php) | 0 |
| 49 | `fieldTypeHandleCollision(string $handle, string $otherFile, string $file)` | `fieldTypeHandleCollision` (closure) | 1 (AdminPages.php) | 0 |

Reconciliation method: enumerated the 49 old method names from the live `Strings.php` before editing,
then after the edit ran `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` over the whole repo and confirmed
every one of the 49 names is absent. The post-sweep output (132 lines) contains only the 59 un-migrated
free-plugin methods plus 4 false-positive-looking hits (`addNewLabel`, `categoryColumnHeader`,
`actionsColumnHeader`, `editLabel`) in `section-editor-kit-pro/includes/AdminPages.php` — verified these
resolve to the **pro plugin's own, separate `SEKPro\Strings` class** (no `use SEK\Strings;` anywhere in
the pro plugin; pro's `Strings.php` defines its own same-named methods under `namespace SEKPro;`), not
this task's class, so they are correctly out of scope and not counted against the 49.

Positive confirmation (`Strings::get(` landed): `rg -c "Strings::get\(" -g '*.php' site/web/app/plugins/section-editor-kit` shows 63 in `includes/AdminPages.php`, 3 in `includes/ConfigFormHandler.php`, 1 in `includes/Settings.php`, 4 in `includes/DemoContentHandler.php` (71 production call sites total), plus 2 docblock-comment mentions in `includes/Strings.php` itself (documentation, not calls) and 10 in `tests/AdminPagesTest.php` (the new/extended test assertions) — 83 total hits across the free plugin tree.

## Deviations

None from the prescribed approach. One clarification worth recording as a deviation-adjacent note:
the task prompt's worked-example framing implies `insufficientPermissionsToPerformAction` fires via
normal use; investigation (see "What was implemented") showed it is defensively unreachable through
`handleAction()`'s only two callers because they already share its exact capability gate. I migrated
it exactly as specified (byte-identical literal, ledgered rename) and added its targeted test via
reflection rather than skipping coverage or silently declaring it untestable.

## Coordination notes

This task's deliverable (`Strings.php`) is edited next by srf-4-2 and srf-4-3. Coordination points
for those successors:

- **`entries()` extensibility**: the `array_merge()` in `entries()` currently lists exactly 8 group
  methods: `menuPageTitles()`, `capabilitySecurityMessages()`, `sectionsAndPostTypesListTable()`,
  `editorPageTitlesAndSave()`, `emptyStateConfigForm()`, `createConfigNotices()`,
  `adminNoticeMessages()`, `fieldTypeLoadErrorMessages()`. Append new group methods to this same
  `array_merge()` call — do not restructure it.
- **Rename ledger**: `.context/praxis/specs/string-registry-and-php-floor/conventions/rename-ledger-free.md`
  now has 49 rows under an "srf-4-1" heading. srf-4-2/srf-4-3 append their own rows under new
  headings in the same file (per the naming-convention doc's rule 6 and the task prompt).
- **Flat key-uniqueness**: all 49 keys landed by this task are listed in the sweep table above and
  the ledger. srf-4-2/srf-4-3 must confirm their new keys don't collide with any of these 49 (the
  flat-`array_merge()` silent-drop hazard the task prompt calls out) — cross-check against this
  handoff's sweep table or the ledger before finalizing new keys.
- **Cross-file callers already covered by this slice**: `permissionDenied` (formerly
  `insufficientPermissionsBare`) and `securityCheckFailed` are now called via `Strings::get(...)` from
  `ConfigFormHandler.php` and `DemoContentHandler.php` — both files srf-4-2 also touches for its own
  groups (ConfigFormHandler's error-prefix family). No further action needed from srf-4-2 on these
  specific calls; flagging so it doesn't re-discover/re-diff them as unexpected changes.
- **59 remaining methods**: unchanged by this task. They are: the `ConfigLoader.php`/
  `ConfigFileManager.php` error-prefix family (`failedToParseSekYml`, `failedToParseSectionConfig`,
  `failedToParsePostTypeConfig`, `duplicateSectionHandle`, `migrationConflict`), the
  `ConfigFormHandler.php` group (`configSavedSuccessfully`, `missingConfigData`, `invalidJsonData`,
  `configFileAlreadyExists`), `AssetLoader.php`'s `yoastVersionNotice`, `MetaBox.php`'s
  `noConfigFoundForPostType`, the Google Maps settings group (6 methods), the demo-content group (12
  methods), the `DocsHelpTabs.php` groups (11 methods), the inline "Learn more" group (2 methods), and
  the Help & Resources hub group (13 methods).

## Lessons applied

- **`refactors-replace`** — All 49 migrated methods were removed outright; no dual path, no shim, no
  commented-out method. The class is a hybrid only because the *other* 59 methods belong to
  out-of-scope groups (srf-4-2/srf-4-3's), not because this slice kept a fallback for its own 49.
- **`handoff-runtime-read`** — Before writing any code I read the live `ArrayRegistry.php` and
  `DocsLinks.php` (not the task prompt's paraphrase of them) to confirm the exact `entries()` contract
  and shape, and read the live `Strings.php`/`AdminPages.php`/`AdminPagesTest.php`/`ConfigFormHandler.php`/
  `Settings.php`/`DemoContentHandler.php` in full rather than trusting the prompt's advisory line
  numbers, per the prompt's own explicit instruction (this task has no prior-task handoff to read
  since srf-2-1/srf-3-1 are read directly as source, not via their handoffs, but the discipline of
  reading live surfaces rather than stale references was applied identically).
- **`enumerate-then-reconcile-for-completeness-contracts`** — The sweep was built by first enumerating
  the 49 old method names independently from the live `Strings.php` banner groups (not by reusing the
  task prompt's list uncritically — I cross-checked the prompt's 8-cluster/49-method breakdown against
  the live file's banner comments and confirmed an exact match before editing), then running a
  repo-wide `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` distinct-token sweep independent of any
  inventory, and reconciling every one of the 49 names to a zero-hit row plus investigating the 4
  non-zero surprise hits (confirmed as the pro plugin's unrelated same-named class) rather than
  assuming they were mine.
- **`sweep-table-in-handoff`** — The 49-row sweep table above is the structural, scan-auditable
  completeness artefact requested by the prompt.
- **`test-failures-never-out-of-scope`** — `make test` (both suites) was run to completion and is
  green (603 free tests / 1382... — see Verification for exact counts); the free `.pot` msgid-set
  check and pro `.pot` byte-identity check were both run to completion and pass. No failure was
  deferred, waived, or classified as baseline-acceptable.

## Verification

- `make test`: free suite 603 tests, 1917 assertions, 1 skipped (pre-existing, unrelated to this
  task — not a new skip introduced here), 0 failures/errors. Premium suite: 281 tests, 1382
  assertions, 0 failures/errors, run via `WP_TESTS_LOAD_SEK_PRO=1` (both suites run, per
  `premium-suite-default-test`).
- `.pot` msgid-set integrity: `make make-pot` exited 0. Free set-diff
  (`diff <(git show HEAD:...pot | rg '^msgid' | sort) <(rg '^msgid' ...pot | sort)`) is **empty**
  (`free-set-diff-exit=0`) — the msgid/msgid_plural set is unchanged; only the 108 `#:` location
  comments relocated (`git diff --stat` on the free `.pot`: 108 insertions / 108 deletions, all
  `#:` lines). The pro `.pot` shows **no diff at all** (`git diff --stat` empty) — byte-identical,
  confirming it was untouched by this phase.
- The regenerated free `.pot` is left in the working tree (not `git checkout`'d) and is part of this
  task's commit, per the prompt's explicit instruction.
- `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` (whole repo, post-change): zero hits for any of the
  49 migrated names; remaining hits are the 59 un-migrated free-plugin methods plus 4 pro-plugin
  same-named-but-unrelated-class hits (see Sweep Table reconciliation note).
- `git status --short`: only the 7 files listed under "Files changed" above are modified/untracked —
  no stray edits.
