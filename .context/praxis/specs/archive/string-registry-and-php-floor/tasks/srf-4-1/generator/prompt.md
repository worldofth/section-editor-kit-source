# Generator: srf-4-1 — Free Strings scaffold + AdminPages chrome clusters

You are a generator implementing a refactor. You convert the first slice of the free plugin's `SEK\Strings` registry from one-`public static function`-per-string into per-domain keyed array methods retrieved through the shared `ArrayRegistry` strict getter (built in srf-2-1, proven on `DocsLinks` in srf-3-1), then rewrite every consumer of the migrated strings to the getter form. This is a refactor: the migrated methods go away entirely — you do not preserve both paths. Working directory: `/data/projects/wp-component-editor/`.

## Why this task exists, and the green-throughout rule

The spec reshapes `Strings` (108 free + 28 pro) from methods-as-containers into keyed arrays behind one strict getter. The free reshape is split into three vertical slices (srf-4-1, srf-4-2, srf-4-3) so `Strings.php` stays green at every intermediate state. You are slice 1: you **scaffold** the array machinery (the trait `use`, the per-group array methods, the `entries()` supplier) and migrate the 8 AdminPages chrome clusters. srf-4-2 and srf-4-3 then extend `entries()` with their groups and remove their methods.

The load-bearing rule for a vertical slice: **migrate a group means (a) move its literals into array entries, (b) remove its old methods, AND (c) rewrite all of its call sites — all three in this one task.** Any group you do NOT migrate stays as intact `public static function` methods with intact call sites. A half-migrated group (methods removed but a caller left on the old form) fatals at runtime. So `Strings.php` after your task is a hybrid: array `entries()` for your 8 clusters, plus 59 surviving static methods for the clusters srf-4-2/srf-4-3 own. That hybrid is correct and expected — do not migrate anything outside your slice.

Two properties gate acceptance and differ from the DocsLinks pattern-setter:

- **Strings is i18n: the extracted msgid set must not change, though `.pot` locations will.** Every migrated literal must remain inside its `__()`/`sprintf(__())` gettext call, verbatim, so `wp i18n make-pot` re-extracts the identical msgid/msgid_plural SET. But the reshape RELOCATES every literal (method body → array value / closure body), so the committed baseline's `#:` location references and entry order legitimately change — the free `section-editor-kit.pot` is **NOT** byte-identical afterwards, and that churn is expected. The make-pot invocation does not use `--no-location`, so a correct reshape rewrites all 108 `#:` lines; you regenerate the `.pot` and **commit it with refreshed locations** as part of this task (srf-6-1's later freshness check regenerates against current source, so the committed `.pot` must reflect the reshaped locations, not stale ones). What must stay invariant is the msgid set — no literal mangled, dropped, added, or unwrapped. A changed msgid set is a defect; changed `#:` lines are the expected, correct output.
- **Strings keys are ROLE-RENAMED, and every rename is ledgered.** Unlike DocsLinks (which kept its keys), each method you migrate gets a new flat camelCase **role key** chosen per the naming-convention doc, and every rename is recorded old-method → new-key in a rename ledger you create. This is judgement work: name by the slot/intent the string fills, never by its current wording.

## Predecessor output — read live before you plan

srf-2-1 shipped the shared trait; srf-3-1 proved the consumption shape on `DocsLinks`. Their current surfaces, which you consume:

- `packages/sek-core/src/Support/ArrayRegistry.php` — `trait ArrayRegistry` in `namespace SEK\Core\Support;`. Provides `public static function get(string $key, mixed ...$args): string` (resolves a constant entry verbatim; invokes a `\Closure` entry as `$value(...$args)`; loud on unknown key — throws `\OutOfBoundsException` under `WP_DEBUG`, else `error_log` + returns the key). Requires you implement `abstract protected static function entries(): array` returning `array<string, string|\Closure>` **built at call time** (never a `const`, never a cached `static $x` — the trait's contract; a memoized `entries()` freezes translated bytes and breaks `switch_to_locale()`). You do NOT reimplement `get()`.
- `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` — srf-3-1's converted registry. **Read it as the shape template**: `use SEK\Core\Support\ArrayRegistry;` at class top, a single `protected static function entries(): array` returning the keyed array with grouping comments, constant entries as plain values, the one computed entry as a `fn (...) => ...` closure, and no surviving old methods. You mirror this shape — but `Strings` differs in three ways: it has per-domain *grouped* array methods merged in `entries()` (not one flat array), it role-renames its keys (DocsLinks kept its keys), and it keeps un-migrated methods alive during the slice.

The rename convention that governs every key you choose (read it in full and apply rule 1 as your test on each key):

- `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md` — name by role/slot/intent, never wording; per-group namespace keeps keys short (do NOT prefix a key with its group name); flat camelCase; constants stored `'roleKey' => __('literal', DOMAIN)`, the `sprintf(__())` family stored as closures with the gettext call inline; the forbidden bare-literal-wrapped-in-a-loop pattern; the rename-ledger requirement. Its worked examples are real free-plugin methods (`insufficientPermissionsToPerformAction()` → `permissionDeniedForAction`; `saveConfigButton()` → `saveButton`).

The `.pot` baselines whose extracted msgid set you must preserve: `site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` (108 free `Strings.php` msgids of 115 total, 2 plural pairs) and `.../section-editor-kit-pro/languages/section-editor-kit-pro.pot`. Regenerate with `make make-pot` (both plugins; timestamp normalisation lives inside the Makefile target). The free `.pot` re-locates — its `#:` lines change and it is committed with refreshed locations, so you assert its msgid SET is unchanged (location-insensitive), not byte-identity; the pro `.pot` is untouched and stays byte-identical — see Verification.

Read the current state of these files before making changes — do not assume original contents or trust the line numbers in this prompt (they are advisory; locate by the group's banner-comment marker):

- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — the source of truth. Read the whole file. `private const DOMAIN = 'section-editor-kit';` is the text domain constant every gettext call uses (`self::DOMAIN`); keep that reference style — the srf-2-2 make-pot pipeline handles it via `--ignore-domain`. The 108 methods are grouped by banner comments naming the consuming surface.
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — the heaviest call-site file (≈88 of the 140 free call sites). Most of your slice's call sites live here.
- `site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` — the test file you update (name-coupled references) and extend (folded capability/security render coverage — see below).
- `packages/sek-core/src/Support/ArrayRegistry.php` and `.../includes/DocsLinks.php` — confirm the trait contract and the shape template against the live files.

## Your slice — the 8 AdminPages chrome clusters (49 methods)

Migrate exactly these groups (identified by their banner comments in `Strings.php`). Every literal moves byte-identical; every method name becomes a ledgered role key.

1. **menu/page titles** (`pageEditorTitle`, `menuEditorTitle`, `sectionsLabel`, `postTypesLabel`, `editConfigurationFileTitle` — 5).
2. **capability/security messages** (`insufficientPermissionsToAccessPage`, `insufficientPermissionsToPerformAction`, `insufficientPermissionsBare`, `securityCheckFailed`, `noFileSpecified` — 5).
3. **Sections / Post Types list tables** (`addNewLabel`, `noSectionConfigsFound`, `noPostTypeConfigsFound`, `handleColumnHeader`, `labelColumnHeader`, `categoryColumnHeader`, `filePathColumnHeader`, `filenameColumnHeader`, `actionsColumnHeader`, `editLabel`, `duplicateLabel`, `deleteLabel`, `confirmDeleteConfig` — 13).
4. **renderEditorPage titles + Save** (`createNewPostType`, `editPostType`, `createNewSection`, `editSection`, `saveConfigButton` — 5).
5. **renderEmptyState .sek.yml form** (`sekConfigEditorSetupHeading`, `noConfigFileFoundDescription`, `sectionsDirectoryLabel`, `sectionsDirectoryDescription`, `postTypesDirectoryLabel`, `postTypesDirectoryDescription`, `createConfigurationButton` — 7).
6. **handleCreateConfig notices** (`sekYmlAlreadyExists`, `couldNotWriteSekYml`, and the 5 parameterized `directoryPath*` — `directoryPathEmpty`, `directoryPathNotRelative`, `directoryPathNotValid`, `directoryPathInvalidChars`, `directoryPathTraversal` — 7).
7. **renderAdminNotices** (`configFileDeletedSuccessfully`, `configFileDuplicatedSuccessfully`, `sekYmlCreatedSuccessfully`, `anErrorOccurred` — 4).
8. **renderFieldTypeLoadErrors** (the 3 parameterized `fieldTypeParseError`, `fieldTypeSchemaError`, `fieldTypeHandleCollision` — 3).

That is 49 methods, 8 of which are `sprintf(__())` closures (the 5 `directoryPath*` + the 3 `fieldType*`). Confirm the exact count and membership against the live file — if the file's grouping has shifted, the banner comments win over this list.

## What to build

### 1. Scaffold the array machinery in `Strings.php`

- Add `use SEK\Core\Support\ArrayRegistry;` at the class top (class is `namespace SEK;`; the trait is reached fully-qualified via `use`).
- Add one `protected static function` per migrated group, each returning that group's keyed array (mirror the existing banner-group boundaries — the naming convention says the per-domain group *is* the namespace). Wire `protected static function entries(): array` to `array_merge()` the group methods together. Structure it so srf-4-2/srf-4-3 can add their group methods and extend the `array_merge()` with minimal churn — leave the `entries()` merge list obviously extensible.
- **Constant entries**: `'roleKey' => __('literal', self::DOMAIN)` — the literal byte-identical to the method it replaces, copied from the live file, not retyped from memory.
- **Closure entries** (the 8 parameterized): keep the `sprintf(__())` call and its placeholder(s) inline, exactly as they read today, e.g. `'directoryPathEmpty' => fn (string $fieldLabel): string => sprintf(__('%s must not be empty.', self::DOMAIN), $fieldLabel)`. `self::DOMAIN` resolves correctly inside a `fn` in a static method. Do NOT turn a constant into a closure or a closure into a constant.
- **Remove the 49 migrated `public static function` methods.** This is a refactor — the old shape is deleted, not kept alongside. No shim, no dual path, no commented-out method. Leave the other 59 methods (srf-4-2/srf-4-3's groups) exactly as they are.
- Preserve any load-bearing per-method docblock guidance as a comment on the array entry where it still carries signal (e.g. the "shared by X and Y" notes explaining why two surfaces use one key). Update the class-level docblock's opening framing from "Static methods (not constants) because…" to describe the array + strict-getter shape while preserving the LOCALISED-INSTALL NOTE and the escaping-stays-at-call-sites guidance.

### 2. Choose role keys and write the rename ledger

For each of the 49 methods, choose a flat camelCase role key per the convention (rule 1: would this name survive the literal being reworded?). **Keys must be globally unique across the entire merged `entries()` map, not merely unique within their group**: `Strings::get('key')` is a flat lookup with no group qualifier, and `array_merge` silently drops an earlier entry if a later group repeats its key. (This overrides the naming-convention doc's rule 2, which says a key need only be unique within its group — that reads well but is mechanically unsafe under the flat getter; keep keys short by role, but confirm each is unique across all 49 you add here.) Before finalizing a key, confirm it appears nowhere else in `entries()`. Create `.context/praxis/specs/string-registry-and-php-floor/conventions/rename-ledger-free.md` and record every rename as a row: old method name → new role key → group → one-line "why the name is role-not-wording". This ledger is the greppable completeness artefact for the rename (`enumerate-then-reconcile`): it is how the reviewer confirms all 49 methods landed somewhere, not just the sampled ones. srf-4-2 and srf-4-3 append their rows to this same file.

### 3. Rewrite every call site of a migrated method to the getter form

`Strings::oldMethod()` → `Strings::get('newRoleKey')`; `Strings::directoryPathEmpty($label)` → `Strings::get('directoryPathEmpty', $label)`. Locate call sites by reading the live consumer files — do not trust line numbers. Most are in `AdminPages.php`; the escaping context is unchanged (`esc_html(Strings::get('sectionsLabel'))`, `esc_js(Strings::get('confirmDeleteConfig'))`, raw as a menu arg, etc.).

**The cross-file caller trap (load-bearing).** Migrating a method obliges rewriting ALL of its callers, wherever they live — not only the ones in "this task's file". `anErrorOccurred()` is in your renderAdminNotices group, but it is *also* called from `ConfigFormHandler.php` (which srf-4-2 owns); you must rewrite that caller too, because you removed the method. Any migrated method shared across files (the docblocks flag several `Shared by…`) has the same obligation. The per-method sweep below is what proves you caught them all.

### 4. Update and extend `AdminPagesTest.php`

- **Update** name-coupled references: any `Strings::oldMethod()` in the test becomes `Strings::get('newRoleKey')`. Literal-text render assertions (`'Add New'`, `'Save Config'`, `'Create Configuration'`, …) that assert the rendered output string survive untouched — you are changing call form and key, never the expected literal.
- **Extend** with folded render coverage for the **capability/security message family** (your group 2). Today only the `wp_die`-fired path is asserted; there is no coverage that the capability/security *message text* reaches its surface. Add targeted assertions that these messages render/return their expected literals through the getter, so a wrong-key wiring (valid key, wrong string) is caught. This is the spec's targeted-coverage requirement (A5) folded into the task per the plan's Test Planning note. Keep it proportionate — cover the message family, not every string.

## Completeness sweep — the acceptance contract (enumerate-then-reconcile + sweep-table-in-handoff)

Your completeness claim is **per migrated method**, not repo-wide (the aggregate sweep only reaches zero at srf-4-3). For each of your 49 removed methods, its old-form callers must be gone:

```bash
cd /data/projects/wp-component-editor/ && rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'
```

Before your task this returns the full old-form inventory (all 108 methods' call sites). After your task it must return **only the 59 un-migrated methods' call sites** — and **zero** hits for any of your 49 migrated method names. Reconcile by enumerating your 49 removed names and confirming each returns zero `Strings::<oldName>(` callers. Put a **sweep table in your handoff** (`sweep-table-in-handoff`): one row per migrated method — old name | new key | call sites rewritten (file count) | `Strings::<oldName>(` post-sweep count (must be 0). A structure the reviewer can audit by scanning, not by re-reading prose.

Pair it with a positive confirmation that the getter form landed: `rg -n "Strings::get\(" -g '*.php'` should now show your rewritten sites.

## Boundaries

- Migrate ONLY your 8 clusters (49 methods). Do NOT touch srf-4-2's groups (error-prefix family, ConfigFormHandler, AssetLoader, MetaBox) or srf-4-3's groups (Google Maps settings, demo-content, DocsHelpTabs, Learn-more, hub) — leave those methods and their call sites alone. Except: when one of YOUR migrated methods is called from a file another slice owns, you rewrite that call (the cross-file trap) — that is rewriting a caller of your method, not migrating another slice's method.
- Do NOT edit the `ArrayRegistry` trait or `DocsLinks.php`. Never hand-edit the `.pot` files — only regenerate them via `make make-pot`. The pro `.pot` must remain byte-identical (untouched by this phase); the free `.pot` legitimately re-locates and is committed with refreshed locations (its msgid set unchanged).
- Do NOT memoize `entries()` or the group methods — return the arrays fresh each call (the trait's contract; the arrays are tiny). No `static $x` cache.
- Keep every gettext literal inside its `__()`/`sprintf(__())` call — never the forbidden bare-literal-wrapped-in-a-loop pattern. Every `%s`/`%d` placeholder stays inside the literal.
- Do not add features, helpers, or abstractions beyond the conversion and the folded test coverage.

## Validation gates (test-failures-never-out-of-scope)

`make test` (both suites — the premium suite runs via `WP_TESTS_LOAD_SEK_PRO=1`) and the `.pot` msgid-set-integrity check (free set unchanged + pro byte-identical) are hard gates. A red gate fails the task even if it looks pre-existing or "baseline" — green is green, red is red, no yellow. Do not pass a task with a red gate; fix it in scope or escalate as a blocker.

## Verification before you hand off

- `Strings.php` `use`s `SEK\Core\Support\ArrayRegistry`, has group array methods + an extensible `entries()` `array_merge`, your 49 methods are gone, the other 59 survive intact, and no `entries()`/group method memoizes.
- The rename ledger exists with a row per migrated method; every new key satisfies the convention (role, not wording; flat camelCase; not group-prefixed).
- Per-method sweep: `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` returns zero hits for each of your 49 migrated names (only un-migrated methods remain). The handoff sweep table reconciles all 49.
- `.pot` msgid-set integrity holds (NOT byte-identity — the free `.pot` legitimately re-locates). If the Docker stack is up, regenerate from your converted working tree (do NOT `git stash` first) and assert the msgid/msgid_plural set is unchanged against the committed baseline (location- and order-insensitive):
  ```bash
  cd /data/projects/wp-component-editor/ && make make-pot >/tmp/srf-4-1-makepot.log 2>&1; echo "exit=$?"
  # free: msgid/msgid_plural SET must match the committed baseline (locations + entry order will differ — expected):
  cd /data/projects/wp-component-editor/ && diff <(git show HEAD:site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | sort); echo "free-set-diff-exit=$?"
  # pro: untouched by this phase → its .pot MUST stay byte-identical:
  cd /data/projects/wp-component-editor/ && git diff --stat -- 'site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot'
  ```
  Pass signal: an empty free set-diff (`free-set-diff-exit=0`) AND an empty pro `git diff`. **Leave the regenerated free `.pot` in the working tree — it is committed with this task (refreshed locations); do NOT `git checkout` it.** A non-empty free set-diff means a literal was mangled, dropped, added, or unwrapped — inspect it and fix the offending entry (never restore the `.pot` to hide a set change). If `make make-pot` is sandbox-denied or the stack is down, state in your handoff that the msgid-set check is deferred to the evaluator, and reason from first principles (you moved every literal verbatim into its gettext call and added/removed none).
- `make test` is green with both suites run, including your new capability/security coverage.

## Output

After completing the conversion, write your result using the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`. Record: every file changed; the per-method **sweep table** (49 rows: old name | new key | callers rewritten | post-sweep count 0); the rename-ledger path and row count; the `.pot` msgid-set-integrity outcome (free set-diff empty + pro byte-identical, or deferred with reasoning) and that you committed the relocated free `.pot`; the `entries()` scaffold shape you left for srf-4-2/srf-4-3 to extend (name the group methods and the `array_merge` list so successors re-read this, not the plan); and the folded capability/security coverage added. Because srf-4-2 and srf-4-3 edit this same file next, your handoff IS their authoritative record of the current `Strings.php` state — be precise about what is migrated and what remains. Under "Lessons applied", enumerate each prescribed lesson by id verbatim — `refactors-replace`, `handoff-runtime-read`, `enumerate-then-reconcile-for-completeness-contracts`, `sweep-table-in-handoff`, `test-failures-never-out-of-scope` — with the concrete edits that fired each.

After the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
