# Task-creation review, round 1: public-source-launch Phase 1 (Source split)

Scope: tasks psl-1-1 to psl-1-6 and psl-1-review, plus the Phase 1 entries in `tasks/index.yaml`. Reviewed read-only on 2026-11-24.

**Path legend.** Paths are relative to `.context/praxis/specs/public-source-launch/tasks/`.
- `1-1/gen` = `psl-1-1/generator/prompt.md`
- `1-1/ctx` = `psl-1-1/generator/insertion-point-diagnostic.md`
- `eval`, `doc`, `tcr`, `man` = `evaluator/prompt.md`, `documentation/prompt.md`, `handoffs/task-creation-result.md`, `manifest.yaml` in the named task
- `rev/prompt`, `rev/hd`, `rev/fix`, `rev/doc` = the four psl-1-review prompts
- `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`

## Live-tree fact table

**155 facts checked: 131 true, 18 false, 6 unverifiable.**

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 1-1 | 1-1/gen:18 | `InsertionPoint.handleSelect` calls `addSection` with four args | `rg -n 'handleSelect\|addSection\(' src/components/InsertionPoint.tsx` | TRUE (:59-60) |
| 2 | 1-1 | 1-1/gen:18 | The modal mounts only when `availableSections.length > 1`; the button auto-adds when exactly one section is allowed | same rg | TRUE (:52-53, :85) |
| 3 | 1-1 | 1-1/gen:19, ctx:9 | `AddComponentButton` uses `isSynthetic` to pass the config as the 5th arg | `rg -n isSynthetic src/components/AddComponentButton.tsx` | TRUE (:56-57) |
| 4 | 1-1 | 1-1/gen:20 | The Global Sections `TabsTrigger` and `TabsContent` are gated on the flag, `isPremiumActive` and `globalSectionsEnabled` | `rg -n 'isGlobalSectionEditContext\|__FEATURE_FIELD_GLOBAL_SECTION__\|isPremiumActive' src/components/ComponentSelectorModal.tsx` | FALSE (actual: trigger and content both gate on `__FEATURE_FIELD_GLOBAL_SECTION__ && !isGlobalSectionEditContext` (:208, :289). `isPremiumActive && globalSectionsEnabled` only chooses the live tab vs `GreyedOutTab` inside the content (:291-300)) |
| 5 | 1-1 | 1-1/gen:20, ctx:57 | Modal `handleSelect` in multi-select toggles `config.handle` and returns | `sed -n 144,163p` same file | TRUE |
| 6 | 1-1 | 1-1/gen:21 | `GlobalSectionsTab` calls `onSelect(GLOBAL_SECTION_WRAPPER_CONFIG, {reference:{unique_id}})` | `rg -n onSelect src/components/GlobalSectionsTab.tsx` | TRUE (:82) |
| 7 | 1-1 | 1-1/gen:22, ctx:18 | `SectionPickerField` opens the modal with `mode="multi-select"`, `onSelect={() => {}}`, `handleModalDone` | rg SectionPickerField.tsx | TRUE (:149, :198-204) |
| 8 | 1-1 | 1-1/gen:23 | `addSectionRecipe`, `findSectionConfigByPath`, the all-lists fallback in `reconcileSections`, the `children` branch of `reconcileFields` | rg `src/lib/sectionsDataLayer.ts` | TRUE (:877, :595, :91-104, :289) |
| 9 | 1-1 | ctx:12 | Lookup failure throws `Section config not found for handle: <handle>`; `syntheticConfig` bypasses the lookup | same | TRUE (:897-902) |
| 10 | 1-1 | ctx:19 | The `children` branch resolves only with `resolvedSections.find` | same | TRUE (:312) |
| 11 | 1-1 | 1-1/gen:24, ctx:7 | `GLOBAL_SECTION_WRAPPER_CONFIG` has handle `__global_wrapper__` | rg `src/lib/globalSectionConfig.ts` | TRUE (:16-17) |
| 12 | 1-1 | 1-1/gen:25 | The four test files to extend exist | `git ls-files …` | TRUE |
| 13 | 1-1 | 1-1/gen:26 | commands.json has `wordpress.premium`, `browser-testing.{dev-site-tls,wp-login-flow,admin-url-quoting,screenshot}`, `docker-db-query.fallback-1-wp-eval` | node key dump | TRUE |
| 14 | all | 1-1/gen:30 etc. | `make up SITE=…`, `make isAccessible SITE=…` exist | `rg -n '^up:\|^isAccessible:' Makefile` | TRUE (:5, :87) |
| 15 | 1-1 | 1-1/gen:31 | The premium site serves `PRO/dist` | `vite.config.ts:8-16`; `PRO/includes/AssetLoader.php:70` | TRUE |
| 16 | 1-1, 1-3–1-6, rev | 1-1/gen:33, 1-1/eval:39 etc. | Only `sage` ships `config/post-types/global.yaml` | `git ls-files \| rg 'config/post-types/global\.yaml'` | TRUE |
| 17 | all | 1-1/gen:33 etc. | `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp …` works as written | compose: service `php-cli`, `../../site:/var/www/html`; `site/wp-cli.yml` | TRUE |
| 18 | 1-1, 1-3 | 1-1/gen:34, 1-3/eval:43 | `admin.php?page=sek-global-sections` and `…-edit&action=create` exist | rg `PRO/includes/AdminPages.php` | TRUE (:259, :338-340) |
| 19 | 1-1 | 1-1/gen:37 | `wp db query` fails with a TLS error; read back with `wp post meta get` | commands.json `docker-db-query.problem` | TRUE |
| 20 | 1-1 | ctx:50 | No theme config or e2e fixture declares a `section-picker` field | `rg -l 'section-picker' site/web/app/themes tests/e2e/fixtures` | TRUE (exit 1) |
| 21 | 1-1 | ctx:55 | The flag is defined true in Vitest | `vite.config.ts:69` define; plugin is build-only (:34) | TRUE |
| 22 | 1-1 | ctx:59 | `type: children` configs exist to probe | `rg -l 'type: children' site/web/app/themes` | TRUE (8 files) |
| 23 | 1-1 | ctx:54, eval:35, :39 | Evaluator template has § "Do Not Use Committed Shipped Fixtures…", § "Config-Gated Premium Screen" and § "Bundle Freshness Check" with the deterministic-hash case | section map of `templates/evaluator/prompt.md` | TRUE (:678, :475, :553-587) |
| 24 | 1-1 | 1-1/doc:11 | `progress/index.yaml` has `last_session: 0` | cat | TRUE |
| 25 | 1-1 | 1-1/doc:21 | Both suggested commit subjects are under 72 characters | node `.length` | FALSE (77 and 81) |
| 26 | 1-1 | 1-1/tcr:9 | The static file has all five required sections, including "action paths" | `rg '^## ' ctx` vs `three-outcome-categorisation-context.md:36-122` | FALSE (actual: §4 is "Section-picker probe and children reachability"; the action paths are inline "Action" bullets in §2; the template's "documentation requirements" and "test latitudes" items are missing) |
| 27 | 1-1 | 1-1/tcr:9, man:14 | `evaluator/prompt.md` has an "architectural-decision verification phase" | its section map | FALSE (no such section; the phrase comes from `three-outcome-categorisation-context.md:97`) |
| 28 | 1-1 | 1-1/tcr:13 | Every validation token exists in commands.json | node dump of `validation` keys | FALSE (`browser` is not a commands.json key; it is the framework's built-in browser-phase token, `create-tasks/SKILL.md:52`) |
| 29 | 1-1, 1-2 | 1-1/tcr:17, 1-2/eval:32 | The free dev site's certificate has expired | `openssl s_client … \| openssl x509 -noout -enddate` | TRUE (notAfter Oct 13 07:47:06 2026 GMT). The premium cert has also expired (Oct 11 10:59:40 2026). |
| 30 | all | — | `https://sek.dev.tom-hopkins.com/` can be browsed as written | `curl -sS` fails TLS (expired), 000; `curl -k` returns 404 from traefik; `docker ps` shows no `sek_*` containers | UNVERIFIABLE (stack down; the prompts run `make up` and launch with `--ignore-https-errors`) |
| 31 | 1-2–1-6, rev | — | `https://free.sek.dev.tom-hopkins.com/` can be browsed as written | same | UNVERIFIABLE (stack down; certificate expired) |
| 32 | 1-2 | 1-2/gen:13 | Free fires `sek/register_extensions` in a priority-5 `plugins_loaded` closure in `sek_bootstrap()`, then sets `$GLOBALS['sek_extension_registry']` | rg `FREE/section-editor-kit.php` | TRUE (:153-173) |
| 33 | 1-2 | 1-2/gen:14 | Pro's listener is the first line of `Bootstrap::register()`, which runs from a priority-10 closure | rg | TRUE (`Bootstrap.php:33`; Pro main :132-140) |
| 34 | 1-2 | 1-2/gen:15 | `BootstrapTest` fires the action by hand | rg | TRUE (:61, :72, :95, :108, :125) |
| 35 | 1-2 | 1-2/gen:15 | `get_field_types()` and `get_tables()` have no production caller | rg, excluding tests and vendor | TRUE |
| 36 | 1-2 | 1-2/gen:17, :23 | "Priority 10 — premium hooks…" comment, the "duplicate-by-design" block, the early-return predicate | rg Pro main | TRUE (:109-134, :143-146) |
| 37 | 1-2 | 1-2/gen:24 | `onRegister` registers two tables plus `auto-uuid` and `global-section` | rg | TRUE (:181-193) |
| 38 | 1-2 | 1-2/gen:24 | Check whether `Bootstrap` has a side-effecting constructor | `rg __construct Bootstrap.php` | TRUE (no constructor) |
| 39 | 1-2 | 1-2/gen:26 | The contract declares `register_field_type` and `register_table` | rg | TRUE (:32, :44) |
| 40 | 1-2 | 1-2/gen:26 | Free's `vendor/section-editor-kit/sek-core` is a symlink to `packages/sek-core`; `ExtensionRegistryImpl` is the only implementer | `ls -la`; `rg -ln 'implements ExtensionRegistry' site packages -g '!**/vendor/**'` | TRUE |
| 41 | 1-2 | 1-2/gen:28 | `loadFieldTypes` cache key, `isPremiumPluginActive`, `emitCollisionWarning`, `getFieldTypesDirectory`, `getPremiumFieldTypesDirectory`, the `collision` envelope | rg `FREE/includes/AdminPages.php` | TRUE (:643-704, :854, :870, :883, :896) |
| 42 | 1-2 | 1-2/gen:29 | `CrossPluginTestableAdminPages` and `AdminPagesFieldTypeLoaderTest` each override both methods | rg | TRUE |
| 43 | 1-2 | 1-2/gen:30 | `TIER_B_ALLOWLIST` exists; the test asserts `toHaveLength(5)` | rg | TRUE (`check-package.mjs:199`; test :424) |
| 44 | 1-2 | 1-2/gen:30 | The test "checks each entry against the free plugin's source" | `sed -n 419,446p scripts/check-package.test.ts` | FALSE (actual: per entry it asserts `count === 1` and a reason, then builds a synthetic tree; it never reads the real plugin. A second `allowlisted).toHaveLength(5)` at :442 also needs changing) |
| 45 | 1-2 | 1-2/gen:40 | Free's comment says premium hooks "at the default priority 10" | rg | TRUE (:157-158) |
| 46 | 1-2 | 1-2/gen:46 | `SEK_PRO_PLUGIN_DIR` has a trailing slash | rg | TRUE (:91 `plugin_dir_path(__FILE__)`) |
| 47 | 1-2 | 1-2/gen:57 | The PHPUnit bootstrap loads plugins on `muplugins_loaded`; Pro is gated by `WP_TESTS_LOAD_SEK_PRO=1` | rg `FREE/tests/bootstrap.php` | TRUE (:33, :51-59) |
| 48 | 1-2 | 1-2/gen:57 | Table handles are `section_usage` and `global_sections` | rg `*TableContract.php` | TRUE |
| 49 | 1-2 | 1-2/gen:64 | The two removable rows' exact lines; the MetaBox, AdminPages and CSS rows stay | sed `TIER_B_ALLOWLIST` | TRUE |
| 50 | 1-2, 1-6 | 1-2/gen:71, 1-2/eval:14, 1-6/gen:26 | `make test` runs Pro's suite only if `../section-editor-kit-pro/tests` exists, else prints the skip line | `sed -n 138,149p Makefile` | TRUE |
| 51 | 1-2 | 1-2/gen:72 | The premium `--testdox` shape is in `evaluator/prompt.md` § PHPUnit Dot-Progress | rg | TRUE (:291-302) |
| 52 | 1-2 | 1-2/gen:75 | The priority-20 guard writes a lasting deactivation | sed Pro main :147-170 | TRUE (`deactivate_plugins`) |
| 53 | 1-2 | 1-2/eval:5 | php-evaluator selection rule: a PHP gate and none of type-check/lint/build | composition-diagram § php-evaluator | TRUE |
| 54 | 1-2, 1-3, 1-5 | 1-2/eval:17 etc. | `release:free` prints `OK: every rule passed` and labels `BYPASSED`; check:package rebuilds with `build:free` | rg `check-package.mjs` | TRUE (:819, :847, :910) |
| 55 | 1-2 | 1-2/eval:25 | `wp-eval-bootstrap-globals.prefer-eval-file`; `sek_extension_registry()` works in eval-file | commands.json | TRUE |
| 56 | 1-2 | 1-2/eval:25 | The free site has no Pro, so its directory list is empty | free compose `tmpfs: …/section-editor-kit-pro` | TRUE |
| 57 | 1-2 | 1-2/eval:27 | After the task, the sweep's only hits are the `is_plugin_active` line and the `SEK_PRO_PLUGIN_URL` ternary in `renderEditorPage` | pre-run of the sweep minus the deleted methods | FALSE (actual: `FREE/tests/bootstrap.php:45` and `FREE/tests/ConfigTransformerTest.php:2260` also hit) |
| 58 | 1-2 | 1-2/eval:34 | `sek-config-edit&type=section&action=create` exists; the `data-field-types` payload is `{fieldTypes, sections}` | rg AdminPages.php | TRUE (:231, :568) |
| 59 | 1-2 | 1-2/eval:36, tcr:17 | Pro's `configs/field-types/` holds only `global-section.yaml`; there is no `auto-uuid.yaml` anywhere | git ls-files | TRUE |
| 60 | 1-2 | 1-2/eval:32 | Template § Shadcn Custom-Combobox Interaction Pattern | section map | TRUE (:627) |
| 61 | 1-2, rev | 1-2/doc:13, rev/prompt:123 | The lesson summary states the 5/10/20 hierarchy | `lessons/index.yaml` | TRUE |
| 62 | 1-3 | 1-3/gen:24 | `MetaBox::render()` has the fields and the ternary | rg | TRUE (:74-110) |
| 63 | 1-3 | 1-3/gen:25 | `renderEditorPage` has `'postId' => 0` and the "postId 0 hides the tab" comment | rg | TRUE (:571-573, :594) |
| 64 | 1-3 | 1-3/gen:26 | Pro's global-section edit page builds its own `$cmsData` | rg | TRUE (:403-416) |
| 65 | 1-3 | 1-3/gen:30 | ConfigLoader visibilities and behaviours (`getConfigForPostType` falls back to main only on null; `getPostTypeHandles` excludes 'global') | `sed -n 120,214p`, :401 | TRUE |
| 66 | 1-3 | 1-3/gen:31 | The `ConfigLoaderTest` block is "around :716-916" | `rg -n getGlobalContentTypeConfig FREE/tests/ConfigLoaderTest.php` | FALSE (19 references from :716 to :1212, plus :1317 in `test_default_loader_resolves_svg_path_in_every_getter`) |
| 67 | 1-3 | 1-3/gen:32 | Pro's Bootstrap builds its own ConfigLoader and passes `$globalConfig` to AdminPages, RestController and DocsHelpTabs | rg | TRUE (:80-145) |
| 68 | 1-3 | 1-3/gen:36 | `CmsData`/`CmsContextValue` fields, `WordPressProvider` memo deps, `TestCmsProvider` defaults | rg | TRUE |
| 69 | 1-3 | 1-3/gen:71 | `CmsContextValue` loses `featureFlagsUrl` | rg `CmsContext.tsx` | FALSE (`CmsContextValue` has no `featureFlagsUrl`; only `CmsData:80` does) |
| 70 | 1-3 | 1-3/gen:38 | `featureFlags.ts` is used only by the context and its test; App imports and wraps the provider | rg | TRUE (App :11, :208) |
| 71 | 1-3 | 1-3/gen:39 | The test sweep returns the seven listed files | `rg -ln` | TRUE |
| 72 | 1-3 | 1-3/gen:39 | The two MetaBoxTest names and `$expectedKeys` exist | rg | TRUE (:308, :321; :2820) |
| 73 | 1-3 | 1-3/gen:82 | HelpersTest uses the add/remove-filter pattern | rg | TRUE (:95-99) |
| 74 | 1-3 | 1-3/gen:107 | Free PHP has no `globalSections`; the TS helper will be the only free-tree place that names it | `rg -n globalSections FREE/includes`; `rg -l globalSections src` | FALSE (`DocsLinks.php:45,:72` carry `globalSectionsAuthoring`/`globalSections` docs keys read by Pro's DocsHelpTabs; 15 `src` files name it, including `strings/editor.ts`, `strings/upsell.ts` and the admin islands, none touched by psl-1-3) |
| 75 | 1-3 | 1-3/eval:21 | After removal, Tier B passes with one entry left (the CSS comment) | count | TRUE |
| 76 | 1-3 | 1-3/eval:38 | `notes.sek-preview-payload-capture` describes the rolling buffer | commands.json | TRUE |
| 77 | 1-3 | 1-3/eval:28 | `git ls-files` of the deleted FeatureFlags files prints nothing | — | UNVERIFIABLE (future state; holds only if the generator uses `git rm`, see M10; probe carried) |
| 78 | 1-4 | 1-4/gen:25 | `main.tsx` structure (`bootstrap`, `initSectionEditors`, enrichment, reconcile, migrate, render, bare call) | rg | TRUE (:46, :63, :186-252, :261) |
| 79 | 1-4 | 1-4/gen:25 | The wrapper enrichment is not flag-gated, so the free build ships the wrapper | `rg -uu -g '!*.map' -n -F __global_wrapper__ FREE/dist` | TRUE (`main-C0jGlnPK.js:16369`) |
| 80 | 1-4 | 1-4/gen:26 | `App.tsx` has the second enrichment, the provider order, the flag-gated hook and the Toaster comment | rg | TRUE (:90-92, :185-214) |
| 81 | 1-4 | 1-4/gen:27 | FieldRenderer's maps hard-code `'global-section'` | rg | TRUE |
| 82 | 1-4 | 1-4/gen:29 | The modal's `onSelect` callers are AddComponentButton, InsertionPoint and SectionPickerField | `rg -n "<ComponentSelectorModal" src` | TRUE |
| 83 | 1-4 | 1-4/gen:30-31 | `failures.ts` store shape, `SectionLists`/`resolveSections`, `getSectionConfig`, `migrateFieldsLevel` | rg | TRUE |
| 84 | 1-4 | 1-4/gen:33 | The "vanilla sectionLists" orphan test exists; two FieldRenderer test files; no App or main test | rg; git ls-files | TRUE (:4482) |
| 85 | 1-4 | 1-4/gen:53 | `window.sekInit`/`sekDestroy` live in `src/preview/preview.ts` | rg | TRUE |
| 86 | 1-4 | 1-4/gen:60 | After `build:free`, `rg … "__global_wrapper__\|globalSectionsTabLabel" FREE/dist` returns nothing | `rg -uu -g '!*.map' -n -F globalSectionsTabLabel FREE/dist` (today's flag-off free build) | FALSE (`globalSectionsTabLabel: "Global Sections"` at `main-C0jGlnPK.js:2771`. It is a property of `editorStrings` (`src/strings/editor.ts:74`), which ClipboardTab keeps live, and Rollup keeps unused properties; psl-1-5 moves it) |
| 87 | 1-4 | 1-4/eval:26 | The same sweep plus `GlobalSectionField\|GlobalSectionsTab` gives `exit=1` | rg on free dist | FALSE (the `// GlobalSectionsTab` and `// GlobalSectionField` comments in the strings blocks ship unminified: :2729, :2792, :7333) |
| 88 | 1-4 | fix probe (H1) | The replacement tokens `__global_wrapper__\|GLOBAL_SECTION_WRAPPER_CONFIG\|useGlobalSectionOrphanReconciliation\|function GlobalSectionField\|function GlobalSectionsTab` hit PRO/dist, and today's free dist only through the two wrapper tokens psl-1-4 removes | rg per token over both dists | TRUE |
| 89 | 1-4 | 1-4/doc:17 | `validation-flow.md` has one `global-section` mention | `rg -n -i global .context/praxis/diagrams/architecture/validation-flow.md` | FALSE (zero matches; the plan's Diagram Impact makes the same claim) |
| 90 | 1-4, 1-5, rev | 1-4/doc:17, rev/prompt:77 | The seven Phase 1 diagrams exist | `test -f` | TRUE |
| 91 | 1-5 | 1-5/gen:25 | `vite.config.ts`: `resolveOutDir`, `isFreeBuild`, both global constants in `define`, four island inputs, `manualChunks`, test include/exclude | cat | TRUE |
| 92 | 1-5 | 1-5/gen:25 | `'global-sections'` group, default `premium.yaml`, `writeBundle` | rg `vite-plugins/feature-flags.ts` | TRUE (:21, :110, :167) |
| 93 | 1-5 | 1-5/gen:25 | The two global declarations in `.d.ts`; `__FEATURE_GROUP_WORDPRESS_SHORTCODES__` declared but missing from `define` | diff of token lists | TRUE |
| 94 | 1-5 | 1-5/gen:25 | `tsconfig.app` include, `tsconfig.node` include, ESLint `files` glob | cat | TRUE |
| 95 | 1-5 | 1-5/gen:25 | `src/index.css` has `@source "../src"` and the allow-list comment | sed | TRUE (:12-25) |
| 96 | 1-5 | 1-5/gen:26 | Required lists include `dist/feature-flags.json` (free `assertFinalTree`, Pro :321); `PRO_SOURCE_STATUS_PATHS`; comments say Pro reads it | rg both packagers | TRUE |
| 97 | 1-5 | 1-5/gen:26 | check-package-pro's freshness rule runs `build:premium`; its test writes `dist/feature-flags.json` | rg | TRUE (:903; test :307) |
| 98 | 1-5 | 1-5/gen:27 | Pro manifest keys in AssetLoader and AdminPages (four islands plus four `src/main.tsx`); AssetLoaderTest pins them | `rg -n "src/main\.tsx\|src/admin/\|src/preview" PRO/includes PRO/tests` | TRUE |
| 99 | 1-5 | 1-5/gen:28 | `src/admin/**` holds 26 tracked files in four folders | git ls-files | TRUE (8/10/4/4) |
| 100 | 1-5 | 1-5/gen:28 | `globalSectionsApi.create()` is dead | rg for non-test importers | TRUE (only `resolve` is imported) |
| 101 | 1-5 | 1-5/gen:29 | The strings blocks exist; ClipboardTab uses `loadingEllipsis` | rg | TRUE |
| 102 | 1-5 | 1-5/gen:30 | `'global-section'` is in both unions; `SectionDescentPath`; `MassMigrationPage` and `section_path` appear in types | rg `src/types/index.ts` | TRUE (:63, :1079, :1537-1543; the last two are docblock mentions) |
| 103 | 1-5 | 1-5/gen:31 | The enumeration of free tests that exercise Pro | `rg -ln` | TRUE |
| 104 | 1-5 | 1-5/gen:38 | `UsageListPopup.tsx` is under `global-sections-list` | git ls-files | TRUE |
| 105 | 1-5, rev | 1-5/gen:60, rev/prompt:45 | "Keep the 22 `__FEATURE_FIELD_*__` flags" | `rg -o '__FEATURE_FIELD_[A-Z_]+__' vite-plugins/feature-flags.d.ts \| sort -u \| wc -l` | FALSE (the 22 include `__FEATURE_FIELD_GLOBAL_SECTION__`, which this task deletes; 21 remain) |
| 106 | 1-5 | fix probe (M1) | The feature-flags plugin throws on a profile group missing from `FIELD_GROUPS`; `free.yaml:40` has `global-sections: false` | sed plugin `config()`; rg `free.yaml` | TRUE |
| 107 | 1-5 | 1-5/gen:61 | Consumers of `build:premium\|SEK_BUILD_PROFILE\|premium\.yaml` | `rg -l` over the listed roots | TRUE (16 files) |
| 108 | 1-5, rev | 1-5/eval:11, rev/prompt:127 | Evaluator template says "Phase 1 `npm run build` only rebuilds the premium profile"; Build Invariants use `wp-component-editor` paths | sed :557, :305-311 | TRUE |
| 109 | 1-5, 1-6 | 1-5/eval:34 | Pro's manifest has one `vendor-react` chunk | `rg -c '"file": "assets/vendor-react' PRO/dist/.vite/manifest.json` | TRUE (1 today) |
| 110 | 1-5, rev | 1-5/eval:49 | The island slugs exist; the usage button hooks `toplevel_page_sek-config` | rg | TRUE (:742-745) |
| 111 | 1-5 | 1-5/eval:50 | Template pattern "Iframe / live-preview host verification" | rg | TRUE (:610) |
| 112 | 1-5 | 1-5/gen:81 | The bundle-sweep pattern hits PRO/dist (positive control) | `rg -l` per token | TRUE |
| 113 | 1-5 | 1-5/gen:18 | Three data-cms producers emit `featureFlagsUrl` today | rg | TRUE |
| 114 | 1-5, 1-6 | fix probe (M3) | The unminified free dist ships `// Shared "Loading…" … used by ClipboardTab and GlobalSectionsTab` | rg dist :2729; `src/strings/editor.ts:24` | TRUE |
| 115 | 1-6 | 1-6/gen:24 | global-setup checks both sites, throws, copy-mounts the mu-plugin and force-recreates php-fpm | rg | TRUE (:65-91, :94-110, :153-158) |
| 116 | 1-6 | 1-6/gen:25 | `PREMIUM_BASE_URL` is set at module top; `setup-premium` and `spot-check-premium` projects exist | rg | TRUE (:17, :60, :77) |
| 117 | 1-6 | 1-6/gen:25 | The resolver throws when neither the env var nor the docker `.env` gives `WP_HOME` | rg `site-config.ts` | TRUE (:80-90) |
| 118 | 1-6 | 1-6/gen:26 | `make-pot`/`check-pot` skip Pro when its composer.json is missing | rg Makefile | TRUE (:162-166, :183-192) |
| 119 | 1-6 | 1-6/gen:27 | `SCAN_ROOTS_REL` and the "scan root not found" throw | rg | TRUE (:79, :340) |
| 120 | 1-6 | 1-6/gen:28 | `lint:config:field-types` lints the Pro directory unconditionally | package.json | TRUE |
| 121 | 1-6 | 1-6/gen:29 | ConfigTransformerTest's Pro glob falls back to `?: []` | sed | TRUE (:2256-2260) |
| 122 | 1-6 | 1-6/gen:30 | `_meta.php_consumer` names a Pro test path | node | TRUE |
| 123 | 1-6 | 1-6/gen:31 | `TIER_A_IDENTIFIERS` is exported; exit codes 0/1/2; `cleanTree`/`put` helpers | rg | TRUE |
| 124 | 1-6 | 1-6/man:11, gen:49 | `orphaned` matches 18 free files | `rg -lw -F orphaned src \| wc -l` | TRUE (18) |
| 125 | 1-6 | 1-6/gen:38 | Installed Playwright is 1.59.1 | node_modules package.json | TRUE |
| 126 | 1-6 | 1-6/gen:38 | globalSetup can see the `--project` selection | `rg cliProjectFilter node_modules/playwright/lib` | UNVERIFIABLE (public `FullConfig` has no filter; it lives on internal `config.cliProjectFilter`, `testActions.js:57`; probe carried) |
| 127 | 1-6 | 1-6/gen:39 | With Pro present, `check:docs-links` stays at exit 0 (the committed JSON is fresh) | `git -C docs-site log -1 -- src/lib/plugin-links/docs-links.json` (988b048, 2026-10-15 12:40) vs `git log -1` of the inputs (b818b493, 18:31, an svgPath change) | TRUE (no docs-link input changed after the JSON was committed) |
| 128 | 1-6 | 1-6/gen:61 | With Pro absent, `export-docs-links --check` "may report docs-links.json stale" because Pro's anchor calls are gone | `rg fieldTypeAnchor PRO/includes`; `export-docs-links.mjs:361-373`; test :355-358 | FALSE (Pro has zero `fieldTypeAnchor` calls, and a test pins that; `sources` lists only call-site files, so the Pro-absent render is byte-identical; expected exit 0) |
| 129 | 1-6 | 1-6/eval:21 | A non-zero docs-links exit in the scratch copy is acceptable | same | FALSE (any non-zero exit is a regression) |
| 130 | 1-6 | 1-6/gen:74, eval:37 | The `--project`, `--output` and `--list` flags exist | `npx playwright test --help` | TRUE |
| 131 | 1-6 | 1-6/gen:59 | rsync is available; the copy without node_modules is about 1 GB | `which rsync`; `du` | TRUE (994M) |
| 132 | 1-6 | fix probe (M5) | The scratch copy carries the gitignored `docker/premium-site/.env` | `git check-ignore -v docker/premium-site/.env` | TRUE |
| 133 | 1-6 | fix probe (M4) | `scripts/package-pro.test.ts` asserts every `PRO_SOURCE_STATUS_PATHS` entry exists, including the Pro plugin | `sed -n 33,40p` | TRUE |
| 134 | 1-6 | 1-6/gen:62 | No Tier A identifier is in today's free dist, as substring or whole word | rg loop over each token | TRUE (0 hits) |
| 135 | 1-6 | 1-6/gen:85 | Root `npm test` reads the nested `docs-site/` | `export-docs-links.test.ts:360` | TRUE |
| 136 | 1-6 | 1-6/eval:37 | The template has the post-run cleanup verification | `evaluator/prompt.md:854-860` | TRUE |
| 137 | 1-6 | 1-6/doc:15 | A1's wording | `spec.md:92` | TRUE |
| 138 | rev | rev/prompt:12 | `reviews/` does not exist yet | ls | TRUE |
| 139 | rev | rev/prompt:15 | Phase 1 is a review trigger | `spec.md:244` | TRUE |
| 140 | rev | rev/prompt:30-34, :84 | Spine, pre-spine headers, sub-headers, `## Phase N-Specific Analyses` after Section 3 | `phase-review.md:7-24, :459` | TRUE |
| 141 | rev | rev/prompt:33 | Context Loading covers task-creation-review files, the per-repo out-of-pipeline sweep, the note sweep and the AVL checkpoint | `phase-review.md:46-63` | TRUE |
| 142 | rev | rev/prompt:63 | Never run two packaging commands at once | commands.json notes; plan Gotchas | TRUE |
| 143 | rev | rev/prompt:68 | `make check-pot` exists | Makefile:169 | TRUE |
| 144 | rev | rev/prompt:72 | Seed `_sek_data` with `wp post meta update` and a plain JSON string | commands.json `classic-theme-testing.sek-data-manual-seed` | UNVERIFIABLE (the canonical writer is `wp_slash(wp_json_encode())` and the note routes writes through the wp-eval mechanism; WP-CLI's own slashing was not checked) |
| 145 | rev | rev/prompt:77, rev/fix:25 | `npx --yes @mermaid-js/mermaid-cli` can run in these steps | `phase-review.md:220` | FALSE (the base template says the classifier denies it in dispatched evaluator and review steps) |
| 146 | rev | rev/fix:14 | The template has Steps 1 and 2 to skip | `review-fix.md:31, :39` | TRUE |
| 147 | rev | rev/hd | The template has three decisions | `human-decision.md:7, :51, :78` | TRUE |
| 148 | rev | rev/tcr:17, man:12 | The coordination-note register is empty | `rg 'COORDINATION-NOTE \((open\|closed)' progress spec.md` | TRUE (exit 1) |
| 149 | rev | rev/doc:34 | The commit format follows `documentation/review.md` | :153 | TRUE |
| 150 | index | index.yaml:33 | The only gated surface is global-section, off in `free.yaml:40` and on in `premium.yaml:39` | rg | TRUE |
| 151 | index | validations | The existing tokens (type-check, lint, test, build:free/premium, php-test, release-free/pro, check-docs-links, lint-config-field-types) are in commands.json | node dump | TRUE |
| 152 | index | validations | `test-pro`, `type-check-pro`, `check-free-source` exist | — | UNVERIFIABLE (future state; created by psl-1-5/1-6 before their evaluators run; probes at 1-5/eval:9 and 1-6/eval:9) |
| 153 | index | lessons | All 26 lesson detail files and index entries exist | `test -f`; `rg "id: <id>$"` | TRUE |
| 154 | 1-3 | 1-3/doc:18 | The subject is "under 72 characters" | node `.length` | FALSE (73) |
| 155 | 1-2, 1-4–1-6 | doc:18, :23 | 1-4/1-5 subjects fit; 1-2/1-6 need the shortening they ask for | node `.length` | TRUE (68, 71; 84 and 77 "adjust") |

## Findings

### High

**H1. psl-1-4's free-dist sweep cannot pass, because the tokens it checks stay in free source until psl-1-5 (rows 86, 87).** At 1-4/gen:60 and 1-4/eval:26, `globalSectionsTabLabel` is an `editorStrings` property, and the `// GlobalSectionsTab` / `// GlobalSectionField` comments ship in the unminified free build. So the gate fails, or the generator drifts into moving the strings, which is psl-1-5's job.
- **Fix, gen:60.** Replace the sweep with: "`rg -uu -g '!*.map' -c "__global_wrapper__|GLOBAL_SECTION_WRAPPER_CONFIG|useGlobalSectionOrphanReconciliation|function GlobalSectionField|function GlobalSectionsTab" site/web/app/plugins/section-editor-kit/dist; echo "SWEEP_DONE exit=$?"` gives `exit=1` after `npm run build:free`, and the same pattern hits `site/web/app/plugins/section-editor-kit-pro/dist`. `globalSectionsTabLabel` and the strings-block comments in `src/strings/{editor,fields}.ts` still ship until psl-1-5 moves them (`minify: false`; Rollup keeps unused object properties). They are expected here."
- **Fix, eval:26.** Use the same pattern and the same note. The probe is row 88.

**H2. psl-1-6 lets a docs-links regression pass, because it rests on a false premise (rows 128, 129).** Affected lines: 1-6/gen:61, 1-6/eval:21, 1-6/doc:21; the same premise sits in tcr:17, man:13, rev/prompt:115 and rev/hd:49-51. Pro has no anchor calls, so with Pro absent the output is byte-identical.
- **Fix, gen:61.** "…and `node scripts/export-docs-links.mjs --check`, which must exit 0: Pro's `includes/` has no `fieldTypeAnchor` call (pinned by `scripts/export-docs-links.test.ts` 'keeps the Pro tree free of fieldTypeAnchor calls'), and the contract's `sources` lists only call-site files, so the Pro-absent render is byte-identical. A non-zero exit is a defect in your skip path."
- **Fix, eval:21.** "Every command must exit 0."
- **Fix, doc:21.** "No docs-links note is expected; a recorded non-zero result is a failed gate, not a note."
- **Fix, rev/prompt:115 and rev/hd:49-51.** Keep the sign-off, but word it "if one was recorded (none is expected)".

**H3. psl-1-2's evaluator will raise false findings: its list of expected sweep hits is incomplete (row 57).** Fix at 1-2/eval:27: "Expected: the `$isPremiumActive = is_plugin_active(...)` line and the `SEK_PRO_PLUGIN_URL` ternary in `renderEditorPage` (psl-1-3's), `FREE/tests/bootstrap.php:45` (the harness that loads Pro) and `FREE/tests/ConfigTransformerTest.php:2260` (Pro form glob, psl-1-6's). Anything else is a finding."

**H4. psl-1-3 gives the wrong range for the tests to move (row 66).** Fix at 1-3/gen:31: "`FREE/tests/ConfigLoaderTest.php`: every test calling `getGlobalContentTypeConfig()` (19 references at authoring, from the block header at `:716` to `:1212`, plus the global assertion in `test_default_loader_resolves_svg_path_in_every_getter` at `:1302-1317`; move only that assertion). Enumerate with `rg -n getGlobalContentTypeConfig FREE/tests`. `test_get_config_for_post_type_global_does_not_invoke_global_validator` (`:1031`) stays: it pins the reason your helper needs its own validator copy."

**H5. psl-1-3's boundary statement is already false in today's tree (row 74).** Fix at 1-3/gen:107: "Free code you add or change names no extension (no new `globalSections` in free PHP; the existing `DocsLinks.php` keys `globalSections`/`globalSectionsAuthoring` are docs-link data that Pro's `DocsHelpTabs` reads, out of scope: list them). The TS helper is the only free-tree reader of the `extensions.globalSections` key."

**H6. psl-1-2 (and psl-1-3) misdescribe `check-package.test.ts` and miss its second length assertion (row 44).**
- **Fix, 1-2/gen:30.** "…`scripts/check-package.test.ts` (`describe('allowlist')`: `toHaveLength(5)` at `:424` and `allowlisted).toHaveLength(5)` at `:442`. The test builds a synthetic tree from the entries and never reads the real plugin; `npm run release:free` is what proves the shortened list against real source)."
- **Fix, 1-2/gen:64.** "update both length assertions (`:424`, `:442`) to 3."
- **Fix, 1-3/gen:78.** "update both length assertions to 1; check `const [first] = TIER_B_ALLOWLIST` (`:421`) still names a usable entry."

**H7. "Keep the 22 field flags" is wrong once this task deletes one of them (row 105).**
- **Fix, 1-5/gen:60.** "Keep the 21 remaining `__FEATURE_FIELD_*__` flags (22 today, less `__FEATURE_FIELD_GLOBAL_SECTION__`, which this task deletes)."
- **Fix, rev/prompt:45.** "the 21 remaining field flags stay for future tiers."

**H8. The review prompt prescribes a command the base template forbids (row 145).** Fix at rev/prompt:77: "For each diagram a task edited, rest the parse check on the documentation step's recorded render exit, and read the fence diff (`git diff <phase-range> -- <diagram>`). Do not run `mermaid-cli` here (`phase-review.md` § Running Validation: the classifier denies it in dispatched review steps); a finding that changes a fence leaves the render to the main thread."

**H9. Several smaller stated facts are false (rows 4, 25, 26, 27, 28, 69, 89, 154).** They are High only under the false-row rule; each fix is a one-line edit.
- **(a) 1-1/gen:20, row 4.** "…the `global-sections` `TabsTrigger` and `TabsContent`, both gated on `__FEATURE_FIELD_GLOBAL_SECTION__ && !isGlobalSectionEditContext`; inside the content, `isPremiumActive && globalSectionsEnabled` chooses `GlobalSectionsTab` over `GreyedOutTab`…"
- **(b) 1-1/doc:21, row 25.** Use `[psl-1-1]: fix - Pass synthetic global config from InsertionPoint` (65 chars) and `[psl-1-1]: test - Baseline global sections; insert bug not reproduced` (69).
- **(c) 1-3/doc:18, row 154.** Use `[psl-1-3]: refactor - Replace Pro detection with extensions filter` (66).
- **(d) 1-1/tcr:9, row 26.** "…the five required sections, with action paths inline under each outcome in §2; §4 holds the two neighbouring probes." Optionally add to ctx §2 Outcome C: "Documentation: the deviation format applies (D1 is always present)."
- **(e) 1-1/tcr:9 and man:14, row 27.** "adds an outcome-decision verification phase (the evaluator side of `three-outcome-categorisation-context.md` §5)."
- **(f) 1-1/tcr:13, row 28.** "Every token except `browser` (the framework's built-in browser-phase token) is a commands.json validation key."
- **(g) 1-3/gen:71, row 69.** "`CmsData` loses `isPremiumActive`, `globalSectionsEnabled` and `featureFlagsUrl`; `CmsContextValue` loses `isPremiumActive` and `globalSectionsEnabled`; both gain `extensions`."
- **(h) 1-4/doc:17, row 89.** "validation-flow is likely unaffected (no `global` mention at authoring; confirm)."

### Medium

**M1. psl-1-5 does not say to edit `free.yaml`, so the free build will throw (row 106).** Append at 1-5/gen:60: "…and remove `global-sections: false` and its `# global-sections: global-section` comment from `build-profiles/free.yaml`: the plugin's `config()` throws `unknown group` for any profile key missing from `FIELD_GROUPS`."

**M2. psl-1-5 does not say where the shared Vite module lives.** If free's config imports from `pro/`, or the module carries the `@pro` alias, psl-1-6's scratch build breaks or the checker trips. Fix at 1-5/gen:51: "Put the shared module in free's tree (e.g. `vite-plugins/shared-config.ts`, already in `tsconfig.node.json` and in `check:free-source`'s scope) and import it from `pro/vite.config.ts`, never the reverse. It holds only what both configs share (`manualChunks`, `envDir`, the feature-flags plugin, `define`) and names nothing Pro: `@pro`, the island inputs and Pro's `outDir` stay in `pro/vite.config.ts`. Free's `vite.config.ts` must build with `pro/` deleted."

**M3. Comments that name Pro modules ship in the unminified free dist, and nothing catches them (row 114).**
- **Fix, 1-5/gen:70 (§6).** Add: "The free build is unminified, so comments kept inside retained object literals ship in `FREE/dist` (today `main-*.js` carries `// Shared "Loading…" … used by ClipboardTab and GlobalSectionsTab` from `src/strings/editor.ts:24`). Reword any comment left in `src/strings/*.ts` that names a moved module."
- **Fix, 1-6/gen:62.** "A dist hit that traces to a retained source comment is fixed by rewording that comment; the checker's comment rule does not extend to the dist."

**M4. psl-1-6 never mentions the Pro script tests, which fail in the scratch copy (row 133).** Add a bullet at 1-6/gen:43: "**Pro script tests.** `scripts/package-pro.test.ts` asserts every `PRO_SOURCE_STATUS_PATHS` entry exists, including the Pro plugin and (after psl-1-5) `pro/`, so `npm run test -- --run` fails in the scratch copy. Make the Pro-tree cases skip with one logged reason when the Pro plugin is absent (P3), and check `scripts/check-package-pro.test.ts` and `scripts/export-docs-links.test.ts` the same way (research §5 lists the Pro script tests as Pro-only)."

**M5. The scratch copy is wider than a free-only checkout (row 132).** rsync copies gitignored and untracked files, so the Pro-absent Playwright path is never exercised. Fix at 1-6/gen:60, mirrored in 1-6/eval:20 and rev/prompt:69: "Also delete `docker/premium-site/` in the copy (D12 excludes the premium Docker sites), so `npx playwright test --list --project=spot-check-free` proves the premium resolver is never called at config load. Record that the copy still holds untracked inputs (`docker/free-site/.env`, `docs-site/`, `test-results/`) unlike Phase 4's export."

**M6. Template catalogue: psl-1-6 edits `tests/e2e/shared/global-setup.ts` and the project topology but cites only `general.md`.** Fix at 1-6/gen:5: "For the global-setup and project-topology edits, also follow `templates/generator/playwright-lifecycle.md` (setup/teardown rollback) and `playwright-spec.md`'s topology rules." Record the combination in man:9.

**M7. One Testing Strategy item is neither tested nor audited.** The spec line "free's e2e suite on a free-only stack" has no Phase 1 check, and Appendix A(d) leaves it out.
- **Fix, 1-6/gen:72-74.** Add: "With the premium stack stopped (`make down SITE=premium`), run `npx playwright test --project=spot-check-free --output test-results/psl-1-6-free-only`. If setup keys on Pro's presence rather than the selected projects, record that the free-only-stack run is proven only by Phase 4, and say so in `## A1 evidence`. Restart the premium stack afterwards."
- **Fix, rev/prompt:93.** Add "…and Testing Strategy line 2 (Pro's Vitest and e2e suites after the split; free's e2e suite on a free-only stack), with how each was proven or which phase owns it."

**M8. The review's free-site seed contradicts commands.json (row 144).** Fix at rev/prompt:72: "write the seed with `wp eval-file` calling `update_post_meta($id, '_sek_data', wp_slash($json))` (commands.json `classic-theme-testing.sek-data-manual-seed`, `wp-eval-bootstrap-globals.prefer-eval-file`); never `--format=json`."

**M9. rev/fix:25 also prescribes `mermaid-cli` in a dispatched step.** Replace with: "parse edited mermaid blocks only where the step may run `mermaid-cli`; otherwise record the fence diff and leave the render to the main thread (`phase-review.md:220`)."

**M10. psl-1-3 does not allow `git rm`, but its evaluator check depends on it.** The prompt says only "No `git add`", and 1-3/eval:28 relies on `git ls-files` printing nothing.
- **Fix, 1-3/gen:108.** "Delete tracked files with `git rm` (the one staging command allowed here); a plain `rm` leaves them in the index."
- **Fix, 1-3/eval:28.** Add "and `test -e` fails for each".

**M11. psl-1-1's evaluator check cannot work as written.** At 1-1/eval:54 the test imports `./InsertionPoint` in place, so a "scratch-reverted copy of the file" does nothing. Replace with: "by reading each test against `git show HEAD:src/components/InsertionPoint.tsx` and confirming the generator's handoff records the case red before the fix and green after; never edit the tree."

### Low

**L1. Path shorthands inside runnable commands.** rg treats `FREE`/`PRO` as literal paths and exits 2. Affected: 1-2/eval:24, :26, :27, :42, :45; 1-3/eval:28; 1-5/gen:27, :81; 1-5/eval:33, :38; rev/prompt:71. Fix: spell the full paths in every runnable command, or add once per prompt: "expand `FREE`/`PRO` before running a command".

**L2. Two commit subjects need shortening.** 1-2/doc:18: `[psl-1-2]: fix - Register Pro listener before priority 5; registry dirs` (71). 1-6/doc:23: `[psl-1-6]: chore - Tolerate absent Pro; add check:free-source` (61).

**L3. Lessons are cited but missing from the tasks' `lessons` arrays.** psl-1-3's evaluator cites `data-layer-context-flow`; psl-1-6 cites `verify-framework-specifics-against-installed-source` (gen:38) and `one-mutant-per-asserted-attribute` (gen:53, eval:29). Fix: add them to `tasks/index.yaml` and the documentation prompts' lesson lists.

**L4. psl-1-5's predecessor note misses an edit to a file it also changes.** Fix at 1-5/gen:19: "psl-1-2 edited `PRO/includes/Bootstrap.php` and Pro's main file; psl-1-3 edited `PRO/includes/AdminPages.php` (Pro's own `$cmsData`), the file whose manifest keys you repoint. Read both handoffs before editing."

**L5. "Sections directory" is ambiguous.** Fix at 1-1/ctx:52: "under the active theme's section-config directory (`resources/views/blocks/` for `sage` and `starterkit`, `blocks/` for `starterkit-classic`)".

**L6. The scratch build writes into the real tree through the symlinked `node_modules`.** `tsc -b` writes `node_modules/.tmp/*.tsbuildinfo` through the symlink, and `git status` cannot see it. Fix at 1-6/gen:58-63: "run the scratch type-check and build with `npx tsc -b --force` or record that build-info is shared".

**L7. psl-1-5 does not say Pro's entry loads Pro's stylesheet.** Fix at 1-5/gen:50: "`pro/src/main.tsx` imports `./index.css` (Pro's stylesheet) first."

**L8. psl-1-4 self-runs gates without saying why.** Fix at 1-4/gen:82: "general.md's self-run exception applies: this task changes the editor entry both dev sites load (a dev-site-breaking change)."

**L9. Cross-task prompt references.** Drop "rules as in psl-1-1's prompt" (1-4/gen:84, 1-5/gen:87); the rules are already listed inline.

**L10. Wrong source for the failure modes.** At 1-6/eval:39, "the template's three named failure modes" are post-run cleanup modes (`evaluator/prompt.md:854-860`). For setup rollback, cite lesson `playwright-globalsetup-failure-skips-globalteardown`'s try/catch-with-unlink shape.

### Observations (no action)
- The maker-approved decisions (a)–(f) are implemented as decided. Asking inline as plain text in rev/hd is correct.
- The predecessor sections in 1-3, 1-4, 1-5 and 1-6 describe the plan's expected output and send the generator to the highest-numbered live handoff (lesson `handoff-runtime-read`).
- psl-1-2's "no completed predecessor touched these files" is accurate.

## Requirement coverage

- **psl-1-1.** Covers the plan fully: the before-state, the three flows, the outcomes, the section-picker and children-field findings, and readback. It makes a real improvement on the plan: theme gate, two-section precondition, `wp post meta get` instead of `wp db query`.
- **psl-1-2.** Covers spec Source split req 5 (PHP side) and the corrected contract. It improves on the plan: browser expectation corrected (`auto-uuid` has no YAML), `test` validation added.
- **psl-1-3.** Covers D4, req 5 and the data-cms producers, adding the third producer the plan missed. It also carries the `editContext` rule and the P1 deletions. Gaps: H4, H5.
- **psl-1-4.** Covers spec Architecture (the editor seam), req 4 (registration before reconcile) and the descent contract. It states the free-build behaviour change honestly. Gap: H1.
- **psl-1-5.** Covers req 1 (no Pro modules, strings, type members or Pro-only flags), req 3, P1, P2 and the manifest keys. Gaps: M1, M2, M3, H7.
- **psl-1-6.** Covers req 2 / AC 1, P3, `check:free-source` and A1. Gaps: M4 (the scratch `npm test` will fail on Pro script tests), M5, M7 (the free-only-stack e2e item), H2.
- **psl-1-review.** Covers AC 1, AC 2, req 1-5, A1, the notes, the deviation budget and the rename hand-off. Gap: M7 (Appendix A(d) leaves out Testing Strategy line 2).

## Template catalogue usage

**Generators.** Each is adapted with stated reasons, not copied.
- psl-1-1: react-component.md plus three-outcome static context. The departure from the composition note's general.md backbone is justified.
- psl-1-2: general.md. It overrides refactor.md's test-subclass advisory explicitly because the plan authorises deleting the methods.
- psl-1-3, psl-1-4, psl-1-5: refactor.md. psl-1-5 points at four named sections of it.
- psl-1-6: general.md, but it misses `playwright-lifecycle.md` (M6).
- 1-3, 1-5 and 1-6 cite general.md's self-run exception correctly (release gates or packagers change). psl-1-4 uses it without a reason (L8).

**Evaluators.** psl-1-2 follows the php-evaluator selection rule. The rest adapt `evaluator/prompt.md`. Browser phases are present only where `browser` is in the validations.

**Documentation.** standard.md with the runtime switch everywhere; review.md for the review. Model choices match decision (f).

## Evaluator adaptation quality

Mechanical checks match each validations array token for token, including the not-applicable lists, and each check reads its exit code straight off the command.

Qualitative and contract phases are well tuned:
- psl-1-2: mutant record, live registry read, guards intact.
- psl-1-3: key table re-derived.
- psl-1-4: no new descent, a real `Toaster`, a free-dist sweep with a Pro control.
- psl-1-5: restructure completeness, flags declared in two places, CSS input set.
- psl-1-6: re-run of the scratch proof, mutants, exclusion audit.

Defects are H1 and H3 (wrong expected values), H2 (the carve-out) and M11 (unworkable mechanics).

## Validations correctness

All arrays fit their tasks. The maker-approved additions (`test` for psl-1-2, `lint-config-field-types` for psl-1-6) are right.

Every token exists in commands.json now, except:
- `browser`, which is the framework's built-in token;
- `test-pro`, `type-check-pro` and `check-free-source`, which their own tasks create before their evaluators run. Both evaluators check they exist and treat absence as a High finding.

Optional: psl-1-3 adds a Pro PHP helper with no `release-pro` gate. The packager's git-listed set picks it up in psl-1-5, and the orchestrator owns `git add -N` for it.

## Lesson alignment

psl-1-1, psl-1-2 and psl-1-3 carry an "In short" line per lesson. psl-1-4, psl-1-5 and psl-1-6 weave the lessons into the instructions at the point of use:
- registries vs `failures.ts`, `barrel-files`, `module-store-subscribe…` (real `Toaster`), `post-mount-async-reconciliation`;
- `build-input-set…` (the CSS proof), `feature-flag-constants…` (the shortcodes `define`), `detector-must-not…` (self-containment), `flip-avl…` (split-evidence facet).

Every cited facet exists in its detail file. `test-failures-never-out-of-scope` appears in psl-1-5 and psl-1-6 only as an id; that is acceptable. L3 covers the lessons cited but not listed.

## Review prompt structural integrity

- The spine is named verbatim (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), with the scaffold deferred to the base template.
- The appendices sit after Section 3 under `## Phase 1-Specific Analyses`, matching the template's `## Phase {{phase_number}}-Specific Analyses`. Nothing is flattened.
- The sign-off points are a sub-heading under the Recommendation.
- human-decision keeps three sequential gates, states the REQUEST_CHANGES default and the routing rule for file-changing sign-off answers.
- review-fix skips Steps 1 and 2 and routes a hold to phase 1.5, which psl-2-1 then depends on.
- The one structural conflict with the base template is H8 (and M9 in review-fix).

## Context sufficiency

Runtime-read lists are thorough, and every file and section they cite exists. Missing or weak:
- the M2 placement rule for the shared Vite module;
- the M3 comment-in-dist fact;
- the M4 Pro script tests;
- the seed method (M8);
- `FREE`/`PRO` shorthands inside commands (L1);
- psl-1-4/1-5 referring to another task's prompt (L9).

## Predecessor alignment

The chain psl-1-1 → psl-1-6 is sound. Each predecessor section states the plan's expected output, then tells the generator to glob for the highest `generator-result-*.md` and read the progress session. psl-1-3 and psl-1-4 frame predecessor results as "its handoff names…", not as facts. psl-1-5 hedges its claims with a confirming `rg`.

One gap is L4: psl-1-5 does not name psl-1-3's edit to `PRO/includes/AdminPages.php`. Every identifier the prompts cite in the current tree was verified (rows 1-114).

## Prompt quality concerns

- M10: whether `git rm` is allowed in psl-1-3.
- M11: psl-1-1's scratch-revert check.
- L5: the section-YAML directory.
- L6: the symlinked `node_modules` side effect.
- H9: wording errors.

Instructions are otherwise concrete: commands come with self-signalling markers, expected exit codes are stated, and outcomes are pinned by literal headings.

## Overall assessment

**Minor issues.** Every fix is a line-level text edit; none needs structural rework. Fix H1, H2, H3, H6 and H7 before their tasks are dispatched, because each causes a wrongly passing or wrongly failing gate. Fix H8 before psl-1-review.

**Open counts: H 9, M 11, L 10.**
