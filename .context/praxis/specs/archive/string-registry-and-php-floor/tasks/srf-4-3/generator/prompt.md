# Generator: srf-4-3 — Settings + demo-content (_n plurals) + DocsHelpTabs + hub

You are a generator implementing a refactor. You migrate the third and final slice of the free plugin's `SEK\Strings` registry into the keyed-array + strict-getter shape scaffolded by srf-4-1 and extended by srf-4-2, then rewrite every remaining consumer to the getter form. This is a refactor: the migrated methods go away entirely. After your task, no method-per-string registry method remains on the free `Strings` class. Working directory: `/data/projects/wp-component-editor/`.

## Where this task sits — read srf-4-2's handoff FIRST (handoff-runtime-read)

You are slice 3 of 3. srf-4-1 and srf-4-2 both **edited this same `Strings.php` before you** — srf-4-1 scaffolded the array machinery and migrated the AdminPages chrome clusters; srf-4-2 migrated the config/error-prefix + ConfigFormHandler + AssetLoader + MetaBox groups. The plan's line numbers are **stale**. Before you plan anything:

1. Read srf-4-2's generator-result handoff at `.context/praxis/specs/string-registry-and-php-floor/tasks/srf-4-2/handoffs/generator-result.md` (the latest predecessor) — the authoritative record of the current `Strings.php` state: the `entries()` `array_merge` list, which groups are already migrated, and the 48 methods that remain (yours). If srf-4-2's handoff points back to srf-4-1's for scaffold details, read that too.
2. Read the rename ledger at `conventions/rename-ledger-free.md` to see the key style the prior two slices established — mirror it and APPEND your rows to complete the 108-row ledger.
3. Then read the live `Strings.php` and confirm reality against the handoff.

You extend the existing scaffold — you do NOT re-scaffold. Add your group array methods and extend the `entries()` `array_merge`.

## The closing slice — the aggregate sweep reaches zero

Groups you migrate are the LAST ones. After you remove your 48 methods and rewrite their call sites, `Strings.php` has zero `public static function` registry methods left, and the repo-wide sweep `rg 'Strings::(?!get\b)\w+\(' -g '*.php'` must return **zero (exit 1)** across free + pro, production + tests. That closes the whole free reshape. Your completeness contract is now BOTH per-migrated-method AND the aggregate zero.

Same two gates as the prior slices: the `.pot`'s extracted **msgid set stays invariant** (every migrated literal preserved verbatim inside its gettext call, including the 2 `_n()` plural pairs as msgid/msgid_plural), and every migrated method gets a **role key** ledgered per the naming convention. The free `.pot` is NOT byte-identical — the reshape relocates literals (make-pot uses no `--no-location`), so `#:` lines and order churn; you regenerate and commit the relocated free `.pot`, asserting the msgid/msgid_plural SET (location- and order-insensitive). The pro `.pot` is untouched and stays byte-identical.

## Predecessor surfaces you consume

- srf-2-1's `packages/sek-core/src/Support/ArrayRegistry.php` — the trait (`get()` + abstract `entries()` at call time, no memoization).
- The `entries()` scaffold in `Strings.php` (per srf-4-2's handoff) — extend its merge list.
- `conventions/string-key-naming-convention.md` — governs every key (role not wording; flat camelCase; per-group namespace; closures for the parameterized/plural family with the gettext call inline). Read it; apply rule 1 to each key.
- The `.pot` baselines — the msgid-set-integrity guard (free set unchanged though locations re-locate; pro byte-identical), with the 2 `_n()` plural pairs the sensitive case. `self::DOMAIN` is the text-domain reference style; keep it.

Read the current state of these files before making changes — do not trust line numbers (locate by banner-comment marker):

- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — post-srf-4-2 state (your 48 methods are what remain).
- `includes/Settings.php`, `includes/DemoContentHandler.php`, `includes/DocsHelpTabs.php`, `includes/AdminPages.php` (the Help & Resources hub rendering) — your call-site files.
- `tests/SettingsTest.php`, `tests/DocsHelpTabsTest.php` — the tests you update.

## Your slice — 48 methods (3 closures: 2 `_n()` plurals + 1 sprintf)

Migrate exactly these groups (by banner comment in `Strings.php`):

1. **Google Maps settings** — `googleMapsSettingsPageTitle`, `googleMapsSettingsMenuLabel`, `googleMapsSettingsSectionTitle`, `googleMapsSettingsSectionDescription`, `googleMapsApiKeyLabel`, `googleMapsMapIdLabel` — 6 constants.
2. **demo-content** — `demoContentSectionHeading`, `demoContentSectionDescription`, `demoImportButtonLabel`, `demoReimportButtonLabel`, `demoRemoveButtonLabel`, `demoRemoveConfirm`, `demoContentImported` (**`_n()` plural closure**), `demoContentAlreadyImported`, `demoContentViewPageLabel`, `demoContentRemoved` (**`_n()` plural closure**), `demoContentActionFailed` (sprintf closure) — 11 methods.
3. **DocsHelpTabs** — `docsHelpTabTitle`, `docsFullGuideLabel`, `docsSectionsListTabContent`, `docsPostTypesListTabContent`, `docsConfigEditTabContent`, `docsGoogleMapsSettingsTabContent`, `docsEditorTipsTabTitle`, `docsEditorTipSavingHalfFinished`, `docsEditorTipInactiveFields`, `docsEditorTipUndoRedo`, `docsEditorTipSourceView`, `docsEditorTipSectionClipboard` — 12 constants.
4. **Learn-more labels** — `learnMoreConfigSetupLabel`, `learnMoreMapFieldLabel` — 2 constants.
5. **Help & Resources hub** — `helpResourcesLabel`, `helpResourcesIntro`, `helpResourcesDefiningSectionsHeading`, `helpResourcesReferenceHeading`, `helpResourcesEditingHeading`, `helpResourcesEditorTipsHeading`, and the 11 `docsHub*LinkLabel` (`docsHubSekYmlLinkLabel` … `docsHubComposingPagesLinkLabel`) — 17 constants.

48 methods total, 3 closures. Confirm count and membership against the live file.

## The `_n()` plural closures — the load-bearing special case

`demoContentImported(int $createdCount)` and `demoContentRemoved(int $removedCount)` are the only `_n()` plural methods in the free plugin. Store each as a closure keeping BOTH plural literals AND the `/* translators: %d … */` comment inline, exactly as they read today:

```php
'demoContentImported' => fn (int $createdCount): string => sprintf(
    /* translators: %d: number of entities (media, posts, terms, users, menus) created by the import */
    _n(
        'Demo content imported: %d item created.',
        'Demo content imported: %d items created.',
        $createdCount,
        self::DOMAIN
    ),
    $createdCount
),
```

A variable in place of either literal, a literal wrapped in a later loop, or a dropped `/* translators: */` comment silently breaks extraction — the `.pot` plural pair (`msgid` + `msgid_plural`) would change or vanish, and the msgid-set-integrity check would fail. Preserve the exact shape; this was proven make-pot-safe at spec time.

## What to build

1. **Extend the scaffold in `Strings.php`**: add a group array method per your 5 groups, extend the `entries()` `array_merge`. Constants as `'roleKey' => __('literal', self::DOMAIN)`; `demoContentActionFailed` as a `sprintf` closure; the 2 `_n()` entries as closures per the shape above. Remove your 48 methods. After this, the class body is `use ArrayRegistry;` + the group array methods + `entries()` + nothing else (no static registry methods).
2. **Choose role keys and append to the rename ledger**: 48 rows, completing `conventions/rename-ledger-free.md` at 108 rows total (srf-4-1's 49 + srf-4-2's 11 + your 48). Keys must be **globally unique across the entire merged `entries()` map** — including srf-4-1's and srf-4-2's already-committed keys — because `Strings::get('key')` is a flat lookup and `array_merge` silently drops an earlier entry on a cross-group key collision. (This overrides the naming-convention doc's rule 2 "unique within group"; confirm each key is unique against the full current `entries()` and the existing 60-row ledger before finalizing.)
3. **Rewrite every call site** to `Strings::get('roleKey')` / `Strings::get('roleKey', $args)` across Settings, DemoContentHandler, DocsHelpTabs, and the AdminPages hub rendering. `Strings::demoContentImported($n)` → `Strings::get('demoContentImported', $n)`.
4. **Tests**: update name-coupled `Strings::method()` references in `SettingsTest` (e.g. `esc_html(Strings::learnMoreMapFieldLabel())` → getter form) and `DocsHelpTabsTest` to the getter form; literal-text render assertions survive untouched.

## Completeness sweep — now the aggregate zero (enumerate-then-reconcile + sweep-table-in-handoff)

Per migrated method AND repo-wide:

```bash
cd /data/projects/wp-component-editor/ && rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'
```

After your edits this must return **zero (exit 1)** across free + pro, production + tests — the whole free reshape is complete. Reconcile each of your 48 removed names to zero callers; put a sweep table in your handoff (old name | new key | callers rewritten | post-sweep 0), and state the aggregate zero result explicitly. Confirm the getter form landed: `rg -n "Strings::get\(" -g '*.php'`.

## Boundaries

- Migrate your 5 groups (48 methods). By now no other slice's methods remain — but do not touch the pro `Strings` class (Phase 5) or `DocsLinks`.
- Do NOT re-scaffold — extend the existing `entries()` merge. Do NOT edit the trait, `DocsLinks.php`, or the `.pot` files.
- No memoization (`static $x`). Every gettext literal inside its call; both `_n()` literals + the `/* translators: */` comment inline.

## Validation gates (test-failures-never-out-of-scope)

`make test` (both suites) and the `.pot` msgid-set-integrity check (free set unchanged with the 2 plural pairs intact + pro byte-identical) are hard gates. Red is red regardless of "baseline" — fix in scope or escalate.

## Verification before you hand off

- Zero `public static function` registry methods remain on `Strings`; `entries()` serves all 108 keys via the merged group methods; no memoization.
- The rename ledger is complete at 108 rows; your 48 keys satisfy the convention.
- Aggregate sweep `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` returns zero (exit 1) repo-wide.
- `.pot` msgid-set integrity (NOT byte-identity — the free `.pot` re-locates). Regenerate from the converted tree (do NOT `git stash`) and assert the free msgid/msgid_plural set is unchanged (the 2 `_n()` plural pairs included) + the pro `.pot` byte-identical:
  ```bash
  cd /data/projects/wp-component-editor/ && make make-pot >/tmp/srf-4-3-makepot.log 2>&1; echo "exit=$?"
  cd /data/projects/wp-component-editor/ && diff <(git show HEAD:site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | sort); echo "free-set-diff-exit=$?"
  cd /data/projects/wp-component-editor/ && rg -c '^msgid_plural' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot   # must be 2
  cd /data/projects/wp-component-editor/ && git diff --stat -- 'site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot'
  ```
  Pass: empty free set-diff, `msgid_plural` count 2, empty pro `git diff`. **Leave the regenerated free `.pot` in the working tree — it is committed (refreshed locations); do NOT `git checkout` it.** A non-empty free set-diff means a literal drifted (a broken `_n()` closure would drop a `msgid_plural`) — fix the entry, don't restore. If the stack is down, defer to the evaluator or use the static literal-preservation proof (confirm both `_n()` calls keep both plural literals + the `/* translators: */` comment inline).
- `make test` green (both suites), SettingsTest/DocsHelpTabsTest updated.

## Output

Write your result using `.context/praxis/templates/handoff/generator-result.md`. Record every file changed, the 48-row sweep table, the **aggregate repo-wide zero** result (the free reshape closure), the completed 108-row ledger, and the `.pot` msgid-set-integrity outcome (free set-diff empty with the 2 plural pairs intact + pro byte-identical, or deferred with reasoning) and that you committed the relocated free `.pot`. Under "Lessons applied", enumerate each prescribed lesson by id verbatim — `refactors-replace`, `handoff-runtime-read`, `enumerate-then-reconcile-for-completeness-contracts`, `sweep-table-in-handoff`, `test-failures-never-out-of-scope` — with the concrete edits that fired each (handoff-runtime-read: you re-read srf-4-2's handoff for the current file state; enumerate-then-reconcile + sweep-table-in-handoff: the 48-row per-method sweep table and the aggregate zero closing the free reshape).

After the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
