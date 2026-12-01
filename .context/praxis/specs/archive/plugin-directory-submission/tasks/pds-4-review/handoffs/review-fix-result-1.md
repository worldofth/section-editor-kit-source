# Review-Fix Result: pds-4-review (iteration 1), Phase 4: readme + directory assets

```yaml
agent_step: review-fix
task_id: pds-4-review
iteration: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-4-review.md
scope_source: handoffs/human-decision-result-1.md   # "code fix all"; M2 = "Section Padding" + a Description field; delete the alternative icon files; all 3 lessons; all 8 template recs
path: inline (all seven findings; no tasks created)
findings_fixed: [H1, M1, M2, L1, L2, L3, L4]
findings_deferred: []
signoff_items_done: [tags-unchanged, contributors-unchanged, dos-faq-unchanged, wp-7.1.2-proceed (no change), alternative-icon-files-deleted, gate-shape-catalogue-note (Rec 4)]
tasks_created: [pds-4.5-1, pds-4.5-review]   # addendum: Task Creation Path, fractional Phase 4.5 (human-decision-result-2.md)
lessons: {new: 1, weight_changes: 2, sharpened: 2, total_lessons: 92 -> 93}
templates: {recommendations_applied: 8, files_changed: 8}
behaviour_change: yes   # config-editor list labels, block-padding label, Migrations description, new Description field, REST section_handle validation
maker_gate_needed: screenshot-4 retake (see ## For the maker) -> APPROVED (human-decision-result-2.md)
validation: all-green
git_commits: none   # orchestrator commits both repos
```

## For the maker

`wporg-assets/screenshot-4.png` was retaken after the M2 copy fixes. The maker's earlier approval does not cover the changed image. Please show both files to the maker before the documentation step runs:

- **Before** (the approved pds-4-3 capture, sha256 `2ed3649d…`, 1382 x 1934): `/tmp/claude-1000/-data-projects-wp-component-editor/39934cef-19f5-4368-9ab0-cfc83ee3b9ff/scratchpad/shot4/screenshot-4-before.png`
- **After** (now at `/data/projects/wp-component-editor/wporg-assets/screenshot-4.png`, sha256 `924bb6ac5de808e7eed25d9a5eba228294b898c9fa25e562d66af877560d7f3f`, 1382 x 2000, 96910 B; byte-identical scratch copy at `/tmp/claude-1000/-data-projects-wp-component-editor/39934cef-19f5-4368-9ab0-cfc83ee3b9ff/scratchpad/shot4/screenshot-4-after.png`)

What changed in the frame (I viewed it): a new **Description** textarea showing the starter's description ("Split hero with an eyebrow, a headline, …") with the help line "Shown under the section's name in the section picker's list view."; **no Inactive Fields badge**; the sixth card reads **Section Padding**; the add button reads **Add a field**; the Migrations line reads "Declarative migration rules. Each rule renames or deletes orphaned field values at reconciliation time." It is 66 px taller because of the Description field. Framing is the same as pds-4-3: viewport 1440 x 900, reduced motion, first field card (Eyebrow) expanded, a `--full` capture cropped to the `#wpbody-content > .wrap` box with pds-4-3's margins: `(48,42,1430,2042)` against box x58 y42 w1362 h2000.4 (pds-4-3 used `(48,42,1430,1976)` for h1934). The caption (readme line 105) still fits as worded.

The scratch "before" copy lives outside the repo; git HEAD also holds it (`git show HEAD:wporg-assets/screenshot-4.png`).

## Scope honoured

I applied `handoffs/human-decision-result-1.md` as written and did not re-ask:

- **Decision 1:** fix all, meaning H1, M1, M2, L1, L2, L3 and L4.
  - M2(b): the label is "Section Padding".
  - M2(d): a Description field in the section config editor. The starter YAMLs keep `description:`.
  - M2(a) and M2(c): done as the reviewer described.
- **Sign-offs:**
  - Tags, Contributors, the DoS FAQ and WordPress 7.1.2 are unchanged.
  - The alternative icon files are deleted.
  - The gate shape is recorded as Rec 4.
- **Decisions 2 and 3:** all three lessons and all eight template recommendations are applied.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| H1: the FAQ says "Only to Google", but the embed field sends the URL to its provider | High | Fixed (readme only) | **FAQ** (`readme.txt:98`): it now names both cases. One is Google once a Maps key is saved. The other is the embed provider when an editor enters a URL in an embed field, through WordPress's own oEmbed service. The server sends the URL to the provider, and the preview loads the provider's player in the admin. **External services:** a new embed paragraph and two bullets cover what is sent and when. Nothing is sent until an editor types or pastes a URL; opening a page that already has an embed sends nothing. On a pause in typing, the editor asks the site's own oEmbed endpoint, and the server sends the URL to the provider's oEmbed service. For a site WordPress does not already know, the server fetches the page to find its embed details. A successful answer is kept for a day. The preview's player then loads in the admin from the provider. The paragraph ends with "each provider's own terms and privacy policy apply". **Traced:** `useOEmbedPreview.ts:34-36` (800 ms debounce, `/oembed/1.0/proxy`) and `OEmbedField.tsx:63-67` (fetch only in `handleChange`; `hasFetched` starts false). Core `class-wp-oembed-controller.php`: `discover` defaults to true, `get_proxy_item()` calls `get_data()`, and the transient TTL is `rest_oembed_ttl`, which defaults to `DAY_IN_SECONDS`. `OEmbedField.tsx:112` renders the provider HTML. **Voice:** `rg -c '—'` gives exit 1. The banned-term sweep finds only the four pre-existing "block theme(s)" hits, which decided item 5 exempts. |
| M1: "never overwrites an existing file" is false when the `page.php` edit is ticked | Medium | Fixed | `readme.txt:59` now reads "Apart from the optional `page.php` edit above, the install never overwrites an existing file." Traced to `StarterInstaller.php:232` (`writeFile($pageAbs, $edited)`) after the `:221` backup. |
| M2: screenshot-4 product copy, plus a retake | Medium | Fixed + retaken | **(a)** `ComponentList` gets an `itemKind: 'section' \| 'field'` prop. Under `'field'`, the add button, the picker title, the insertion-point text, the accessible names ("Insert field at position n"), the empty state and the expand/collapse accessible names all say "field". `SectionsField` and `ChildrenField` pass `'field'` when `listsFieldTypes(config.sections)` is true, meaning `sections === 'fieldTypes'` (new `FIELD_TYPES_LIST` constant in `sectionLists.ts`). That covers the config editor's root Fields list and the nested Fields lists in the repeater, tabs and children field-type configs. `InsertionPoint` gains `label` and `insertAtLabel` props, and `ComponentSelectorModal` gains `title`. All of them default to the section strings, so the page editor is unchanged. New strings live in `src/strings/editor.ts`. **(b)** `configs/field-types/block-padding.yaml`: label "Section Padding", description "Responsive section padding field…". The handle stays `block-padding`. **(c)** `AdminPages.php` (both editors): "Declarative migration rules. Each rule renames or deletes orphaned field values at reconciliation time." **(d)** `AdminPages.php`, section editor: a `Description` textarea (handle `description`) after Icon. `ConfigTransformer` already round-trips top-level `description` (`:45`, `:121`); the editor simply had no field for it. **Docs-site follow-through:** `defining-sections/config-editor.mdx` enumerated the section editor's fields, so I added `description`. The post-type sentence in the same paragraph wrongly said "the same shape minus templatePath/category/icon": that editor has no label or handle either. It now lists the post-type editor's actual fields. **String sweep first** (lesson `string-rename-breaks-value-asserting-e2e-specs`): `rg` over `tests/e2e` for "Add a section", "Block Padding", "Declarative", "Insert section" and "Expand all" found three `/add a section/i` hits (premium `kitchen-sink`, `spot-check-live-preview-fragment-update`, `spot-check-relational-dropdown-data-refresh`). All three are on `post.php`, the page editor, so they are unaffected. The config-editor specs use `getByLabel('Label'\|'Handle'\|…)`, and no locator collides with "Description". Vitest assertions on the old strings are all page-editor or inline-array contexts and stay valid. **Retake:** see § For the maker and § Screenshot-4 capture log. |
| L1: the test-library marker trusts the installer's directory pick | Low | Fixed + proved | `Makefile` `WP_TESTS_LIB_ENSURE`: after the trunk check, `grep -qxF "+ EXTRACTED_DIR=wordpress-develop-$$TAG" /tmp/wp-tests-install.txt`. On a miss it exits 1, before the marker is written, with a message telling the user to delete the stale `/tmp/wordpress-develop-*` directories and re-run. I used `grep` because it runs in the container. **Negative proof** (premium php-cli, scratch `TMPDIR` holding a planted `wordpress-develop-0.0.0`, real installer, tag 7.1.2): installer exit 0, 0 `trying trunk` lines, log `+ EXTRACTED_DIR=wordpress-develop-0.0.0`, so the library came from the stale tree and the guard fires. Scratch removed. **Positive control:** the four pds-4-1 install logs all leave the guard silent. **Real recipe:** I deleted the free container's marker and ran `make test-install SITE=free`. It reinstalled 7.1.2 (exit 0, marker `7.1.2`, `EXTRACTED_DIR=wordpress-develop-7.1.2` ×1, `trying trunk` ×0). |
| L2: the clipboard route's `maxLength: 64` is inert | Low | Fixed | `RestController.php`: `section_handle` gets `'validate_callback' => 'rest_validate_request_arg'`, with a comment explaining why. `RestControllerTest`: 65 characters gives 400 `rest_invalid_param`, with `section_handle` in `params`; 64 characters gives 201 and the handle echoed back. **Negative control:** with the line removed, the 65-character test fails with "500 matches expected 400". I restored the file from a backup copy. |
| L3: the docs-site says the CLI can scaffold, but it does not ship | Low | Fixed (nested docs-site) | `getting-started/install.mdx:92-95`: "If you work from the SEK source repository, its `sek` CLI can scaffold the pair for you. The CLI is not part of the plugin: the plugin ZIP, including the copy installed from WordPress.org, does not include it." Verified: `cli` is in `STRIP_TOP_LEVEL` (`package-free.mjs:204`), `build/section-editor-kit/` has no `cli/`, and `cli/package.json` is `"private": true`. |
| L4: pds-4-3a has no `manifest.yaml` or task-creation result | Low | Fixed | I wrote `tasks/pds-4-3a/manifest.yaml`. Base: standard-pipeline. Steps: generator `general.md` (advisory), evaluator `prompt.md`, documentation `deviation.md`. Customisations: the mid-phase insertion from the pds-4-3 gate's revise answer, the binding "importer changes, field does not" decision, the opus generator, the live check folded into the generator, the documentation bookkeeping and Mode B. A header comment says it was reconstructed retroactively; the YAML parses. I also wrote `tasks/pds-4-3a/handoffs/task-creation-result.md`, covering the overview, why it was inserted, the maker decision, template choices, and the concerns noted at insertion. |

**Alternative icon files (sign-off):** I deleted `wporg-assets/source/icon-alternative.svg` and `icon-alternative-256.png` from the working tree; the orchestrator stages the deletion. `wporg-assets/README.md` no longer mentions them. Two stale references elsewhere were updated too: the `scripts/build-wporg-assets.mjs` header comment (now generic, comment-only) and the `commands.json` `build-wporg-assets` note. `check:wporg-assets` exits 0.

**Coordination notes flipped in place** (each body kept verbatim, with a resolution clause appended):

- `progress/session-022.md:87` `[pds-4-3 → pds-4-review]` → `(closed: pds-4-review)`
- `progress/session-020.md:67` `[pds-4-2 → pds-4-review]` → `(closed: pds-4-review)`
- `progress/session-020.md:65` `[pds-4-2 → docs-site]` → `(closed: pds-4-review)`

Each tag has exactly one copy (`rg -F` across `progress/` and `spec.md`).

## Deferred Findings

None.

## New observation (routed to pds-4.5-1 by the maker's second decision)

**The config editor cannot save a section config that has any orphaned top-level key.** When reconcile leaves any top-level `lostValues`, `HiddenInput` serialises the wrapper `{ $sekWrapper, values, lostValues }`, but `ConfigFormHandler` passes it straight to `ConfigTransformer::editorToConfig()`, which has no unwrap.

Probe on the free container: `wp eval` of `editorToConfig(['$sekWrapper'=>true,'values'=>['label'=>'Hero','handle'=>'sek-hero','content'=>[]],'lostValues'=>['image'=>'x.png']],'section')` returns `['fields'=>[]]`. Label, handle and every field are dropped.

Before M2(d), opening either starter section and pressing Save Config took this path. The new Description field removes the starter case: a live save of `sek-hero.yaml` on the throwaway install wrote back a YAML that parses equal to the installed one. The path remains for:

- the valid top-level `image:` key, which `configToEditor()` emits but which still has no section-editor field;
- any other unexpected key.

**Routed to pds-4.5-1.** The maker answered "yes" at the second gate (`handoffs/human-decision-result-2.md`): fix it now, before Phase 5, as fractional Phase 4.5. This review-fix created `pds-4.5-1` (the fix) and `pds-4.5-review`; see § Task Creation (addendum). The pds-4-review documentation step emits `COORDINATION-NOTE (open): [pds-4-review → pds-4.5-1]` for it.

**UX observation (no action):** the expand/collapse visible labels still read "Expand all" / "Collapse all", which is noun-free. Only their accessible names changed. Collapsed field cards are still labelled by type, as the review noted.

## Lesson Changes Applied

- **New `wp-test-library-follows-core-pin`** (platform, weight 2): `lessons/wp-test-library-follows-core-pin.md`, written first, then the index entry appended. `total_lessons` 92 → 93; the index has 93 entries and parses.
- **Sharpened `trace-docs-claims-per-execution-path`**, weight 3 → 4. The index summary adds facets (a) this product's code (free/pro hooks), (b) data-flow claims (enumerate client endpoints including same-origin proxies) and (c) "never"/"only" against opt-in paths. The detail file adds the three facets to "When it applies", a second origin (pds-4-review H1, M1) and an updated Validation section.
- **Sharpened `capture-evidence-verified-not-re-run-for-asset-gates`**, weight 2 → 3. The summary and detail file add "verify that each capture shows the feature working, not only its caption" (empty control, error, Inactive Fields badge, mislabel = product finding before the maker gate), a second origin (pds-4-3) and an updated Validation section.

## Template Catalogue Changes Applied

- **Rec 1 (high):**
  - `templates/evaluator/prompt.md` § Docs Truthfulness Audit: new bullet "Data-flow claims: sweep endpoints, not only hosts". It covers client endpoint strings classified as same-origin-terminal or same-origin-proxying, plus host literals; a host sweep alone is not sufficient.
  - `templates/generator/product-docs-content.md` Discipline 3: new **Data-flow clause**, plus the "never/only vs opt-in paths" re-check.
- **Rec 2:** `product-docs-content.md` § Selection Guidance: new "wp.org `readme.txt` adaptation" sub-section. It covers:
  - Discipline 4 inverted to zero Pro mention, with free-code verification of every hook;
  - an External services section;
  - a captions contract through a `## For <asset task>` block;
  - no links until the real domains exist;
  - content-keyed gates run once, after the final prose pass;
  - the Description equal to the short description, with the `.pot` regenerated.
- **Rec 3:** `templates/generator/node-build-script.md` Discipline 4: a "Committed-artefact variant (`--check` drift guard)" (exit 0/1/2), plus the image-rasteriser worked example:
  - bundled fonts, with fontconfig set before the dynamic `import('sharp')`;
  - an explicit source table;
  - a two-stage dimension gate before any write;
  - fixed encoder options;
  - exported `renderAssets`/`checkAssets`;
  - no `--` in SVG comments.
- **Rec 4:** `templates/composition-diagram.md` § Pipeline Types: a "maker visual-approval gate" single-instance catalogue note beside the `irreversible-operation` note. It records:
  - the shape and its decisions;
  - the gate placed after the evaluator;
  - revise rounds that are not guardrail-counted;
  - `routing:` except on abort;
  - alternatives kept outside the build table;
  - the inserted fractional task with its records;
  - the runbook fallback;
  - promotion to a base pipeline on a second instance.
- **Rec 5:** the quoted-command-loop hazard bullet (`run() { "$@"; echo "exit=$?"; }`, `${=c}`) in `evaluator/prompt.md` § Search-Tool Discipline and in `generator/general.md` § Shell (zsh) hazards, whose reference line is updated.
- **Rec 6:** `templates/documentation/deviation.md` § Your Task: a "Read this file in ranges" note with a section map. Line anchors were computed after the edits and verified: Step 1 :44, Step 3 :95, Step 3b :167, Step 4 :272, Step 6 :382, Output Format :401.
- **Rec 7:** `.frameworks/praxis/routes/work-next/SKILL.md` § E.2: a new "Inserted sibling task" paragraph. Before dispatch, the orchestrator writes `manifest.yaml` and `handoffs/task-creation-result.md`, registers the task in `tasks/index.yaml` and the review's `dependencies`, and uses the `[<id>a]` prefix on every commit, in the monorepo and in nested repos.
- **Rec 8:** `deviation.md` § Step 3b. The allowed owners are now a not-yet-run task id in `tasks/index.yaml`, a phase review, or the closure task. The "named nested repo" owner is replaced, not kept beside the new rule. A nested repo or area names the task that will act, or the phase review. The owner self-check now also rejects an owner that is not in the index.
- **Composition diagram sync:**
  - The `node-build-script.md` subsection gets an "As of the pds-4-review update" paragraph and the pds-4-3 example.
  - The `product-docs-content.md` subsection gets an update paragraph and a "WordPress.org plugin `readme.txt`" Suited-for line.
  - Rec 4's note was added.
  - No template file was created, renamed or removed, so the Template Reference list is unchanged.

## Screenshot-4 capture log (agent-browser, free site)

- **Probe:** `agent-browser open about:blank` exit 0, `close` exit 0. The browser was available, so I wrote no runbook.
- **Before** dump: pds-4-3a's `live-state-dump.php` via `docker cp` and `wp eval-file`, plus the theme-dir check and `git status -- site/web/app/themes/`. Saved to `…/scratchpad/shot4/state-before.txt`. It is the same as pds-4-3's recorded before-state:
  - `starterkit-classic`, `twentytwentyone_installed=no`;
  - `_sek_demo_content[1]=16`, pages 10, attachments 12, max_post_id 42;
  - `sek_starter_*` ABSENT, options_total 140, uploads 114;
  - theme dir ABSENT, themes git status empty.
- **Act:**
  - `wp theme install twentytwentyone --activate` (fresh dir listing: 48 entries) and `npm run build:free` (exit 0).
  - `set media reduced-motion`, `set viewport 1440 900`, login (`snapshot -i`, `@e2`/`@e3`/`@e7`).
  - On `page=sek-config`: **Review the changes** (`@e71`), then **Confirm and install** (`@e70`), giving `notice=starter_installed` and demo page 201.
- **Capture:**
  - `open '…/admin.php?page=sek-config-edit&type=section&path=sek-hero.yaml'`.
  - DOM probe: `desc` equal to the starter description, `inactive: 0`, add button "Add a field", a "Section Padding" card, and the Migrations text without U+2014.
  - Expanded the first card (`@e85`; label input "Eyebrow"), then `window.scrollTo(0,0)`.
  - `agent-browser screenshot --full …/shot4/config-full.png` (1440 x 2112).
  - `get box '#wpbody-content > .wrap'` gave x58 y42 w1362 h2000.4.
  - PIL crop `(48,42,1430,2042)` → `screenshot-4-after.png`, copied to `wporg-assets/screenshot-4.png` (`cmp` ok).
- **Live save round-trip (an addition to the bracket):**
  - Pressed **Save Config** on the throwaway install's `sek-hero.yaml`, which went to `notice=saved`.
  - The saved YAML parses equal to the installed one: description equal, 7 fields, whole-document equal. The bytes differ only in quoting.
  - Because the file changed, **Remove demo install** kept `sections/sek-hero.yaml` (its documented behaviour) and left a `sek_starter_install` record pointing at the throwaway theme.
- **Remove and restore:**
  - **Remove demo install** (`@e73`, not `@e74`), then **Confirm and remove** (`@e70`) → `notice=starter_removed`. The notice listed the kept `sections/sek-hero.yaml`.
  - `wp theme activate starterkit-classic`, then `wp theme delete twentytwentyone` (absent before).
  - `wp option delete sek_starter_install`: the record my save left behind; ABSENT before.
  - After dump (`state-after.txt`): `diff state-before.txt state-after.txt` exit 0, **STATE-IDENTICAL**. Themes git status empty. `agent-browser close`. The container dump script was removed.
- **Departure, recorded:** because of the live save, the theme-dir listing after removal was not identical to the fresh install. It had the extra kept `sections/sek-hero.yaml`, and the whole theme was then deleted. The extra option deletion is the only state step pds-4-3's bracket did not have. As pds-4-3 also recorded, the theme switch rewrites the `sidebars_widgets.time` stamp in existing `theme_mods_*` options, which is outside the dump contract.

## Validation

All gates ran from `/data/projects/wp-component-editor/` one at a time, with exit codes captured.

| Gate | Result |
|---|---|
| Docker preflight | `make isAccessible SITE=free` 0; `SITE=premium` 0 |
| `npm run type-check` / `lint` | 0 / 0 |
| `npm run test -- --run` | 0: 136 files, **2244/2244** (was 2237; +7: SectionsField 2, ChildrenField 1, sectionLists 2, sectionsDataLayer 2) |
| `npm run build:free` / `build:premium` | 0 (`main-BBE0uz2_.js`) / 0 (`main-DVUutZ0o.js`); no tracked `dist/` change |
| `make make-pot` → `make check-pot` | 0 → 0; no `.pot` changed (`git diff --stat -- '*.pot'` empty; none of the changed strings is `__()`-extracted) |
| `make test` | 0. Free `Tests: 805, Assertions: 4673, Skipped: 1` (was 799; +6: AdminPages description field 1 and starter no-orphan ×2, ConfigFormHandler description save 1, REST 65/64 ×2). Premium `OK (317 tests, 1659 assertions)` |
| L2 negative control | without the `validate_callback`, the 65-character test fails (500 vs 400); restored |
| Playwright `spot-check-free` | `--output=test-results/pds-4-review-fix/free`: 0, **25 passed, 2 skipped** (equals pds-4-1/pds-4-review) |
| Playwright `spot-check-premium` | run after free exited, `--output=test-results/pds-4-review-fix/premium`: 0, **33 passed** |
| Plugin Check `plugin_readme` | exit 0, `Success: Checks complete. No errors found.` |
| Pass S (`pcp-baseline.md` § 2, sliced from `[{`) | exactly 3 rows: `.phpunit.result.cache` ERROR hidden_files (B004), `phpunit.xml.dist` ERROR application_detected (B005), `.gitignore` WARNING hidden_files (B044) |
| `npm run package:free` | 0; 410 files, 473 entries, zip sha256 `24212472…`; release-input git status unchanged |
| `npm run check:package` | **1**, `FAIL placeholder-urls` only, on `section-editor-kit.php:31` (`SEK_DOCS_BASE_URL`); `premium-denylist`, `source-parity` and `freshness` all PASS |
| `check:package -- --allow-placeholder-urls` | 0, `BYPASSED placeholder-urls`, hit list `:31` only |
| `cmp build/…/readme.txt …/readme.txt` | 0 |
| `npm run build:wporg-assets` ×2 | 0 / 0; hashes identical to each other and to HEAD (icon-128 `f12111d0…`, icon-256 `fea9b4f7…`, banner-772 `f3930126…`, banner-1544 `c0640ca5…`) |
| `npm run check:wporg-assets` | 0, `fresh: 4 PNG(s) match` |
| Docs gates (`docs-site/`) | build 0 (34 pages); test 0 (101/101); type-check 0 (0 errors, 0 warnings, 0 hints); `check:field-reference` 0 (43 fragments). Built HTML holds both edits (`rg -uu`). No embed was added, so the manifest two-way reconcile is untouched. |
| L1 proof | stale-tree guard fires; 4 recorded logs pass; real `make test-install SITE=free` reinstall green |
| YAML/JSON parse | `lessons/index.yaml` (93/93), `pds-4-3a/manifest.yaml`, `config/commands.json` |
| Voice | `readme.txt`, `install.mdx` and `config-editor.mdx`: `rg -c '—'` exit 1; readme banned-term hits are the exempted "block theme(s)" only |
| `git status --porcelain` | monorepo: only the files below plus the orchestrator's pre-existing review handoffs; docs-site: `install.mdx`, `config-editor.mdx` |

The full closure gate set was re-run after the runtime-source changes, so no residual gate list is handed on.

## Files changed

**Monorepo:**

- **Plugin:**
  - `site/web/app/plugins/section-editor-kit/readme.txt` (H1, M1)
  - `includes/AdminPages.php` (M2c, M2d)
  - `includes/RestController.php` (L2)
  - `configs/field-types/block-padding.yaml` (M2b)
  - `tests/AdminPagesTest.php`, `tests/ConfigFormHandlerTest.php`, `tests/RestControllerTest.php`
- **Editor source:**
  - `src/strings/editor.ts`, `src/lib/sectionLists.ts`
  - `src/components/{ComponentList,InsertionPoint,AddComponentButton,ComponentSelectorModal}.tsx`
  - `src/components/fields/{SectionsField,ChildrenField}.tsx`
  - tests: `src/components/fields/{SectionsField,ChildrenField}.test.tsx`, `src/lib/{sectionLists,sectionsDataLayer}.test.ts`
- **Build and assets:**
  - `Makefile` (L1)
  - `scripts/build-wporg-assets.mjs` (comment only)
  - `wporg-assets/README.md`, `wporg-assets/screenshot-4.png`, and the deletion of `wporg-assets/source/icon-alternative{.svg,-256.png}`
- **Praxis:**
  - `.context/praxis/config/commands.json`
  - lessons: `index.yaml`, `trace-docs-claims-per-execution-path.md`, `capture-evidence-verified-not-re-run-for-asset-gates.md`, new `wp-test-library-follows-core-pin.md`
  - templates: `composition-diagram.md`, `documentation/deviation.md`, `evaluator/prompt.md`, `generator/{general,node-build-script,product-docs-content}.md`
  - `.frameworks/praxis/routes/work-next/SKILL.md`
- **Spec:**
  - `specs/plugin-directory-submission/progress/session-020.md`, `session-022.md` (note flips)
  - `tasks/pds-4-3a/manifest.yaml`, `tasks/pds-4-3a/handoffs/task-creation-result.md` (new)
  - this handoff

**docs-site** (nested repo): `src/content/docs/getting-started/install.mdx` (L3), `src/content/docs/defining-sections/config-editor.mdx` (M2d follow-through).

`handoffs/index.yaml` was not touched by me (the orchestrator's pre-existing edit). No progress session was written here, following the pds-2.5-review precedent; the documentation step writes it (`type: review-fix`).

## Notes for the documentation step

- **Maker gate first:** the orchestrator shows the § For the maker before/after pair and records the answer in the documentation step's input.
- **Commits (orchestrator):**
  - Monorepo, suggested subject: `[pds-4-review]: fix - Correct readme data-flow and install claims, config editor copy and Description field, REST handle cap`.
  - docs-site, suggested subject: `[pds-4-review]: fix - Qualify the sek CLI claim and list the config editor's Description field`. Use the prefix in the nested repo too (Rec 7).
- **Register:**
  - Three notes closed (above).
  - Re-carry `[pds-4-1 → pds-4-review]` as `[pds-4-review → pds-review-full]` (svgPath), per the review.
  - Emit `COORDINATION-NOTE (open): [pds-4-review → pds-4.5-1]` for the config-editor wrapper-save data loss (maker decision 2). pds-4.5-1's documentation step closes it.
  - Record the maker's second decision (`handoffs/human-decision-result-2.md`): screenshot-4 approved, and Phase 4.5 created.
  - `next_task` is left for this documentation step. Expect `pds-4.5-1`: it depends on pds-4-review, and pds-5-1 now also waits for pds-4.5-review.
  - Every other open note is unchanged.
- **Re-review:** recommended by the template, but at the orchestrator's discretion. Every gate above is green at the current tree.

## Task Creation (addendum)

After this result was first returned, the maker answered the post-review-fix questions (`handoffs/human-decision-result-2.md`, verbatim "yes"):

- screenshot-4 is **approved**;
- the config-editor save data loss (§ New observation) is to be fixed **now, before Phase 5**, via the review-fix Task Creation Path as fractional **Phase 4.5**, mirroring sub-phases 1.5 and 2.5.

Created (Task Creation Path of `templates/review/review-fix.md`):

- **`tasks/pds-4.5-1.md`** (task context: the maker's decision, the traced chain, the probe, the required outcome, the files, the patterns, the out-of-scope list).
- **`tasks/pds-4.5-1/`**, base `standard-pipeline.yaml`:
  - `index.yaml`: generator opus, evaluator sonnet, documentation sonnet.
  - `manifest.yaml`: generator `general.md`, evaluator `prompt.md`, documentation `standard.md`, with seven customisations.
  - `generator/prompt.md`: reproduce first; then fix the root cause at the boundary, meaning unwrap `$sekWrapper` in one place and preserve every orphaned top-level key verbatim, on both payload shapes and both editors. Record the decisions on precedence, write-time validation under `additionalProperties: false` and the optional `image` field. Add PHPUnit coverage (wrapped, flat, precedence, post-type, real-YAML round trip) and Vitest coverage (client half), each with reversion proofs. Run a live save check on the free site under pds-4-3's state bracket, including the `sek_starter_install` cleanup. Then all gates, including both Playwright projects in sequence.
  - `evaluator/prompt.md`: the full gate set, the evaluator's own probes across the domain, a root-cause-not-workaround check, verified (not re-run) live evidence and a restored-state check.
  - `documentation/prompt.md`: flips `[pds-4-review → pds-4.5-1]`, with commit prefixes in both repos.
  - `handoffs/index.yaml` (`entries: []`) and `handoffs/task-creation-result.md`.
- **`tasks/pds-4.5-review/`**, base `review-pipeline.yaml`, mirroring pds-2.5-review:
  - `index.yaml`: review opus, then `type: human` human-decision, then optional review-fix (opus), then documentation (sonnet).
  - `manifest.yaml`.
  - `review/prompt.md`: a phase-review overlay with Phase-4.5 focus areas, including an enumerated preservation domain and a `package:free`/`check:package` re-run.
  - `review/human-decision.md`: three gates, with AVL and `image`-field sign-offs.
  - `review/review-fix.md`.
  - `documentation/prompt.md`: on pass, advance to Phase 5; expect `pds-5-1`.
  - `handoffs/index.yaml` (`entries: []`) and `handoffs/task-creation-result.md`.
- **`tasks/index.yaml`**:
  - `meta.phases` gains `4.5` "Review Fix: Config-editor save preserves unknown top-level keys", after phase 4.
  - `pds-4.5-1` (pending, depends on `[pds-4-review]`) and `pds-4.5-review` (pending, depends on `[pds-4.5-1]`) are appended after pds-4-review.
  - `pds-5-1` dependencies are now `[pds-3-review, pds-4-review, pds-4.5-review]`.
  - `pds-review-full` dependencies now include `pds-4.5-review`.
  - `meta.total_tasks` goes from 33 to 35, which equals the 35 task entries.
  - The index YAML parses. `next_task` is unchanged (`pds-4-review`), left for the documentation step.

No sub-phase beyond 4.5 was created. No git command was run.
