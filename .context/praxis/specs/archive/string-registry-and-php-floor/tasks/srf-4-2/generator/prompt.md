# Generator: srf-4-2 — Config/error-prefix family + ConfigFormHandler/AssetLoader/MetaBox

You are a generator implementing a refactor. You migrate the second slice of the free plugin's `SEK\Strings` registry into the keyed-array + strict-getter shape scaffolded by srf-4-1, then rewrite every consumer of the migrated strings to the getter form. This is a refactor: the migrated methods go away entirely. Working directory: `/data/projects/wp-component-editor/`.

## Where this task sits — read srf-4-1's handoff FIRST (handoff-runtime-read)

You are slice 2 of 3 in the free Strings reshape. srf-4-1 already ran and **edited this same `Strings.php` immediately before you** — it added `use SEK\Core\Support\ArrayRegistry;`, per-group array methods, an extensible `entries()` `array_merge`, and migrated the 8 AdminPages chrome clusters (49 methods). The plan's line numbers for `Strings.php` are therefore **stale**. Before you plan anything:

1. Read srf-4-1's generator-result handoff at `.context/praxis/specs/string-registry-and-php-floor/tasks/srf-4-1/handoffs/generator-result.md`. It is the authoritative record of the current `Strings.php` state: the scaffold shape, the names of the group array methods, the `entries()` `array_merge` list, which groups are already migrated (theirs), and which remain as static methods (yours + srf-4-3's). Read the rename ledger at `conventions/rename-ledger-free.md` to see the key style srf-4-1 established — mirror its conventions and APPEND your rows (do not rewrite it).
2. Then read the live `site/web/app/plugins/section-editor-kit/includes/Strings.php` and confirm reality against the handoff.

You extend srf-4-1's scaffold — you do NOT re-scaffold. Add your group array methods and extend the existing `entries()` `array_merge` with them.

## The green-throughout rule (unchanged from srf-4-1)

Migrate a group means (a) move its literals into array entries, (b) remove its old methods, AND (c) rewrite all of its call sites — all three in this one task. Groups you do not own (srf-4-3's: Google Maps settings, demo-content, DocsHelpTabs, Learn-more, hub) stay as intact static methods with intact call sites. A half-migrated group fatals. `Strings.php` after your task: srf-4-1's groups + your groups as array `entries()`, plus srf-4-3's 48 methods still static.

Two gates, same as srf-4-1: the `.pot`'s extracted **msgid set must not change** (every migrated literal preserved verbatim inside its `__()`/`sprintf(__())` call), and every migrated method gets a **role key** ledgered per the naming convention. Note the `.pot` is NOT byte-identical — the reshape relocates literals, so the free `.pot`'s `#:` lines and order churn; you regenerate and commit the relocated free `.pot`, and the invariant you assert is the msgid/msgid_plural SET (location- and order-insensitive). The pro `.pot` is untouched and stays byte-identical.

## Predecessor surfaces you consume

- srf-2-1's `packages/sek-core/src/Support/ArrayRegistry.php` — the trait (`get()` + abstract `entries()` built at call time, no memoization). Confirm against the live file.
- srf-4-1's scaffold in `Strings.php` (per its handoff) — the `entries()` merge list you extend and the group-method pattern you mirror.
- `conventions/string-key-naming-convention.md` — governs every key you choose (role, not wording; flat camelCase; per-group namespace; closures for the `sprintf` family with the gettext call inline). Read it and apply rule 1 as your test on each key.
- The `.pot` baselines (`site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` and the pro one) — the msgid-set-integrity guard (the free `.pot`'s set stays unchanged though it re-locates and is committed; the pro `.pot` stays byte-identical). `self::DOMAIN` is the text-domain reference style; keep it (the make-pot pipeline handles it via `--ignore-domain`).

Read the current state of these files before making changes — do not trust line numbers (locate by banner-comment marker):

- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — post-srf-4-1 state.
- `includes/ConfigLoader.php`, `includes/ConfigFileManager.php`, `includes/ConfigFormHandler.php`, `includes/AssetLoader.php`, `includes/MetaBox.php` — your call-site files.
- `tests/ConfigFileManagerTest.php` — the pre-existing error-prefix output guard (esc_html(...) assertions on the composed literals) that must stay green through the reshaped getter.

## Your slice — 11 methods (6 closures)

Migrate exactly these groups (by banner comment in `Strings.php`):

1. **`'Section Editor Kit: '` error-prefix family** — `failedToParseSekYml`, `failedToParseSectionConfig`, `failedToParsePostTypeConfig`, `duplicateSectionHandle`, `migrationConflict` — all 5 are `sprintf(__())` closures. `failedToParseSectionConfig` and `failedToParsePostTypeConfig` are shared VERBATIM between `ConfigLoader.php` and `ConfigFileManager.php` — both call sites must be rewritten (the in-slice cross-file caller obligation).
2. **ConfigFormHandler** — `configSavedSuccessfully`, `missingConfigData`, `invalidJsonData` (sprintf closure), `configFileAlreadyExists` — 4 methods.
3. **AssetLoader** — `yoastVersionNotice` — 1 constant.
4. **MetaBox** — `noConfigFoundForPostType` — 1 constant.

11 methods total, 6 `sprintf(__())` closures. Confirm count and membership against the live file.

## What to build

1. **Extend the scaffold in `Strings.php`**: add a group array method per your groups (mirroring srf-4-1's group-method shape) and extend the existing `entries()` `array_merge` with them. Constants as `'roleKey' => __('literal', self::DOMAIN)`; the 6 parameterized entries as `\Closure`s keeping `sprintf(__('…', self::DOMAIN), $args)` inline (multi-arg where the method takes several, e.g. `duplicateSectionHandle(string $handle, string $file)` → `fn (string $handle, string $file): string => sprintf(__('…"%s"…"%s"…', self::DOMAIN), $handle, $file)`). Remove your 11 methods. Preserve the load-bearing error-prefix group docblock (the note that `failedToParseSectionConfig`/`failedToParsePostTypeConfig` are shared and pinned by `ConfigFileManagerTest`).
2. **Choose role keys and append to the rename ledger**: 11 rows old-method → new-key → group → why-role-not-wording, appended to `conventions/rename-ledger-free.md`. Keys must be **globally unique across the entire merged `entries()` map** — including srf-4-1's already-committed keys, not just your 11 — because `Strings::get('key')` is a flat lookup and `array_merge` silently drops an earlier entry on a cross-group key collision. (This overrides the naming-convention doc's rule 2 "unique within group"; keep keys short by role, but confirm each is unique against the full current `entries()` and the existing ledger before finalizing.)
3. **Rewrite every call site** of a migrated method to `Strings::get('roleKey')` / `Strings::get('roleKey', $args)` across the five consumer files. Both shared-error-prefix callers (ConfigLoader + ConfigFileManager) must move.
4. **Test coverage**: confirm `ConfigFileManagerTest`'s pre-existing error-prefix output assertions (they assert the composed OUTPUT literal via `esc_html(...)`, so they survive the rename untouched — only the underlying getter path changed) stay green. Fold targeted render coverage for any error/notice surface in this slice still unasserted — e.g. ConfigFormHandler's `invalidJsonData`/`configFileAlreadyExists` or MetaBox's `noConfigFoundForPostType` — so a wrong-key wiring is caught. Keep it proportionate.

## Completeness sweep (enumerate-then-reconcile + sweep-table-in-handoff)

Per migrated method (the aggregate sweep is still non-zero — srf-4-3's methods remain):

```bash
cd /data/projects/wp-component-editor/ && rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'
```

Must return **zero hits for each of your 11 migrated method names**. Reconcile each removed name to zero `Strings::<oldName>(` callers; put a sweep table in your handoff (old name | new key | callers rewritten | post-sweep count 0). Confirm the getter form landed: `rg -n "Strings::get\(" -g '*.php'`.

## Boundaries

- Migrate ONLY your 4 groups (11 methods). Do NOT touch srf-4-3's groups. Except: rewrite cross-file callers of YOUR migrated methods wherever they live.
- Do NOT re-scaffold — extend srf-4-1's `entries()` merge. Do NOT edit the trait, `DocsLinks.php`, or the `.pot` files.
- No memoization (`static $x`). Every gettext literal inside its call; every `%s` inside the literal.
- `ConfigFileManagerTest`'s error-prefix assertions assert composed output — do NOT alter their expected literals; they must pass unchanged.

## Validation gates (test-failures-never-out-of-scope)

`make test` (both suites) and the `.pot` msgid-set-integrity check (free set unchanged + pro byte-identical) are hard gates. Red is red regardless of "baseline" — fix in scope or escalate; never pass a red gate.

## Verification before you hand off

- Your 11 methods gone; srf-4-1's groups and srf-4-3's 48 methods untouched; `entries()` extended, no memoization.
- 11 ledger rows appended; keys satisfy the convention.
- Per-method sweep: zero hits for each of your 11 migrated names (both shared error-prefix callers rewritten).
- `.pot` msgid-set integrity (NOT byte-identity — the free `.pot` re-locates). Regenerate from the converted tree (do NOT `git stash`) and assert the free msgid set is unchanged + the pro `.pot` is byte-identical:
  ```bash
  cd /data/projects/wp-component-editor/ && make make-pot >/tmp/srf-4-2-makepot.log 2>&1; echo "exit=$?"
  cd /data/projects/wp-component-editor/ && diff <(git show HEAD:site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | sort); echo "free-set-diff-exit=$?"
  cd /data/projects/wp-component-editor/ && git diff --stat -- 'site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot'
  ```
  Pass: empty free set-diff AND empty pro `git diff`. **Leave the regenerated free `.pot` in the working tree — it is committed (refreshed locations); do NOT `git checkout` it.** A non-empty free set-diff means a literal drifted — fix the entry, don't restore. If the stack is down, defer to the evaluator or use the static literal-preservation proof (every removed literal reappears byte-identical in a gettext call; none added/removed).
- `make test` green (both suites), including `ConfigFileManagerTest`'s error-prefix assertions and any folded coverage.

## Output

Write your result using `.context/praxis/templates/handoff/generator-result.md`. Record every file changed, the 11-row sweep table, the appended ledger rows, the `.pot` outcome, and the current `entries()` state you leave for srf-4-3 (name the merge list so srf-4-3 re-reads this handoff, not the plan). Under "Lessons applied", enumerate each prescribed lesson by id verbatim — `refactors-replace`, `handoff-runtime-read`, `enumerate-then-reconcile-for-completeness-contracts`, `sweep-table-in-handoff`, `test-failures-never-out-of-scope` — with the concrete edits that fired each (handoff-runtime-read especially: state that you re-read srf-4-1's handoff for the current file state; sweep-table-in-handoff: the 11-row per-method sweep table).

After the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
