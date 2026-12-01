# Generator: srf-5-1 — Convert pro Strings to array + trait, mirroring the free pattern

You are a generator implementing a refactor. You convert the pro plugin's `SEKPro\Strings` registry from one-`public static function`-per-string into per-domain keyed array methods retrieved through the shared `ArrayRegistry` strict getter (built in srf-2-1, proven on `DocsLinks` in srf-3-1, applied at scale to the free `SEK\Strings` in Phase 4), then rewrite every consumer of the pro strings to the getter form. This is a refactor: the migrated methods go away entirely — you do not preserve both paths. Working directory: `/data/projects/wp-component-editor/`.

## Why this task exists

The spec reshapes both `Strings` registries (108 free + 28 pro) from methods-as-containers into keyed arrays behind one strict getter. Phase 4 completed the free reshape across three vertical slices. You are Phase 5: the pro reshape, and — unlike Phase 4 — it is a **single task** covering all 28 pro methods in one pass. There is no vertical-slice discipline to observe here (no successor edits this file after you), so you migrate the whole class at once: move every literal into array entries, remove every old method, and rewrite every call site, in this one task.

The defining constraint of this task is **cross-source schema parity**: the completed free `SEK\Strings` class is the canonical shape, and pro must mirror it byte-symmetrically — same trait-`use` form, same `entries()`/group-method structure, same constant-vs-closure storage shape, same key-naming convention. You do not invent a pro-specific shape; you re-apply the free shape at pro scale. Read the free class live before you plan (see below) — it, not this prompt's prose, is the authority on the shape.

Two properties gate acceptance:

- **Strings is i18n: the extracted msgid set must not change, though `.pot` locations will.** Every migrated literal must remain inside its `__()`/`sprintf(__())` gettext call, verbatim, so `wp i18n make-pot` re-extracts the identical msgid SET. But the reshape RELOCATES every literal (method body → array value / closure body), so the committed pro baseline's `#:` location references and entry order legitimately change — the pro `section-editor-kit-pro.pot` is **NOT** byte-identical afterwards, and that churn is expected. The make-pot invocation does not use `--no-location`, so a correct reshape rewrites the pro `#:` lines; you regenerate the pro `.pot` and **commit it with refreshed locations** as part of this task (srf-6-1's later freshness check regenerates against current source, so the committed `.pot` must reflect the reshaped locations, not stale ones). What must stay invariant is the pro msgid set — no literal mangled, dropped, added, or unwrapped. **This is the mirror image of Phase 4**: in Phase 4 the free `.pot` re-located and the pro `.pot` stayed byte-identical; in your task the pro `.pot` re-locates and the **free `.pot` must stay byte-identical** (you touch no free source).
- **Pro Strings keys are ROLE-RENAMED, and every rename is ledgered** in a NEW `rename-ledger-pro.md` (mirroring `rename-ledger-free.md`). Each method you migrate gets a flat camelCase role key chosen per the naming-convention doc, recorded old-method → new-key. Name by the slot/intent the string fills, never by its current wording.

## Predecessor output — read live before you plan (handoff-runtime-read + cross-source-schema-parity)

`cross-source-schema-parity` (weight 5) and `handoff-runtime-read` (weight 5) are the load-bearing lessons here. The free reshape is the canonical source you mirror; the plan's line numbers are stale after three slices of edits. **Read these live before drafting — the live files win over any prose in this prompt:**

- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — the **completed free `SEK\Strings`**, your canonical shape template. Read it in full and mirror its shape exactly. What you will find (confirm against the live file — do not trust this summary):
  - `use SEK\Core\Support\ArrayRegistry;` at file top; `use ArrayRegistry;` inside the class body.
  - `private const DOMAIN = '...';` — the text domain constant every gettext call uses via `self::DOMAIN` (for pro this stays `'section-editor-kit-pro'`).
  - `protected static function entries(): array` returning a single flat `array_merge(self::group1(), self::group2(), ...)` of all group methods.
  - One `protected static function <group>(): array` per banner group, each with a `/** @return array<string, string|\Closure> */` docblock and a banner comment naming the consuming surface.
  - Constant entries as `'roleKey' => __('literal', self::DOMAIN)`; parameterized entries as `'roleKey' => fn (Type $arg): string => sprintf(__('…%s…', self::DOMAIN), $arg)`.
  - Zero surviving `public static function` registry methods; no memoization (`static $x`) anywhere.
- `.context/praxis/specs/string-registry-and-php-floor/tasks/srf-4-3/handoffs/generator-result.md` — the handoff that CLOSED the free reshape. It records the final free `Strings.php` state (the group-method merge list, the closure/`_n()` shapes) authoritatively. If the srf-4-3 handoff carries anything forward from earlier iterations, follow the `handoff-runtime-read` iter-N carry-forward rule and read the referenced earlier handoff too. Name the predecessor task ids you read (`srf-4-1`/`srf-4-2`/`srf-4-3`) in your `predecessor_reads:` process-reflection field.
- `packages/sek-core/src/Support/ArrayRegistry.php` — the shared trait you consume. `trait ArrayRegistry` in `namespace SEK\Core\Support;`, providing `public static function get(string $key, mixed ...$args): string` (constant entry returned verbatim; `\Closure` entry invoked as `$value(...$args)`; loud on unknown key — throws `\OutOfBoundsException` under `WP_DEBUG`, else `error_log` + returns the key). It requires you implement `abstract protected static function entries(): array` returning `array<string, string|\Closure>` **built at call time** (never a `const`, never a cached `static $x` — a memoized `entries()` freezes translated bytes and breaks `switch_to_locale()`). You do NOT reimplement `get()`.

The rename convention that governs every key you choose:

- `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md` — read it in full and apply rule 1 as your test on each key (would this name survive the literal being reworded?). **Rule 2 was amended in srf-4-review to require GLOBAL uniqueness across the merged `entries()` map, not per-group uniqueness** — because `entries()` is a flat `array_merge()` and `Strings::get('key')` is a group-unqualified lookup, so `array_merge` silently drops an earlier entry if a later group repeats its key. Constants stored `'roleKey' => __('literal', DOMAIN)`; the `sprintf(__())` family stored as closures with the gettext call inline; flat camelCase; the forbidden bare-literal-wrapped-in-a-loop pattern; the rename-ledger requirement.

Read the current state of the pro files before making changes — do not assume contents or trust line numbers (locate by the banner-comment marker / structural marker):

- `site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` — the pro registry to convert. `namespace SEKPro;`, `declare(strict_types=1);`, `private const DOMAIN = 'section-editor-kit-pro';`. 28 methods grouped by banner comments naming the consuming surface. The trait (`namespace SEK\Core\Support`) is reached via `use`, not a namespace-relative reference — pro imports across the plugin boundary exactly as pro already imports other `SEK\Core\` symbols.
- The pro consumer files (call sites) — read each live to locate the sites; the inventory below is your map.

## Your scope — all 28 pro methods

Migrate every method in `SEKPro\Strings`. Confirm the exact membership against the live file; the banner groups (as of authoring) are:

1. **version-compat fallback guard** — `versionGuardNotice(string $required)` — the **one parameterized method** in the pro class, stored as a closure.
2. **Bootstrap global.yaml guard notice** — `sectionEditorKitProLabel`, `globalSectionsDisabledNotice` (its literal ends in a trailing colon+space `': '` — the caller appends a dynamic `$errorMessage`; preserve the trailing colon/space verbatim inside the literal).
3. **AdminPages capability check** — `insufficientPermissions`.
4. **Section Usage page** — `sectionUsageLabel`, `rebuildIndexDescription`, `rebuildSectionUsageButton`.
5. **Mass Migration page** — `massMigrationLabel`, `massMigrationDescription`.
6. **Global Sections list page** — `globalSectionsLabel`, `addNewLabel`, `globalSectionSaved`, `noGlobalSectionsDefinedYet`, `nameColumnHeader`, `categoryColumnHeader`, `updatedAtColumnHeader`, `actionsColumnHeader`, `editLabel`.
7. **Global Sections edit page** — `globalSectionNotFound`, `addNewGlobalSectionTitle`, `editGlobalSectionTitle`, `saveGlobalSectionButton`.
8. **DocsHelpTabs** — `docsHelpTabTitle`, `docsFullGuideLabel`, `docsSectionUsageTabContent`, `docsMassMigrationTabContent`, `docsGlobalSectionsListTabContent`, `docsGlobalSectionsEditTabContent`.

That is 28 methods: **27 constants + 1 closure** (`versionGuardNotice`). **There are NO `_n()` plural methods in the pro class** — do not manufacture one. Some literals are multi-line concatenations (`.` string joins across lines, e.g. `rebuildIndexDescription`, `massMigrationDescription`); a multi-line literal moves into the array entry exactly as it reads today — the concatenation is inside the `__()` call, so it stays extraction-safe. Preserve the multi-line shape rather than reflowing it.

## What to build

### 1. Reshape `Strings.php` to mirror the free canonical shape

- Add `use SEK\Core\Support\ArrayRegistry;` at file top and `use ArrayRegistry;` inside the class (class is `namespace SEKPro;`; keep `declare(strict_types=1);`).
- Add one `protected static function <group>(): array` per banner group (mirror the free class's `/** @return array<string, string|\Closure> */` docblock + banner-comment style), and wire `protected static function entries(): array` to `array_merge()` the group methods together in banner order. This is a single-task reshape — there are no successors extending `entries()`, so build the full merge list now.
- **Constant entries**: `'roleKey' => __('literal', self::DOMAIN)` — the literal byte-identical to the method it replaces, copied from the live file, not retyped from memory. Preserve multi-line concatenated literals as-is.
- **The one closure** (`versionGuardNotice`): `'versionGuardNotice' => fn (string $required): string => sprintf(__('Section Editor Kit Pro requires Section Editor Kit %s or higher to be active. The premium plugin has been deactivated.', self::DOMAIN), $required)` — keep the `sprintf(__())` call and its `%s` placeholder inline exactly as they read today; `self::DOMAIN` resolves correctly inside a `fn` in a static method. Confirm the literal byte-for-byte against the live method.
- **Remove all 28 `public static function` methods.** This is a refactor — the old shape is deleted, not kept alongside. No shim, no dual path, no commented-out method (`refactors-replace`).
- Preserve any load-bearing per-method docblock guidance as a comment on the array entry where it still carries signal (e.g. the `globalSectionsDisabledNotice` trailing-colon note; the "shared by page title and hidden submenu" note on `editGlobalSectionTitle`). Update the class-level docblock's opening framing from "Static methods (not constants) because…" to describe the array + strict-getter shape, preserving the escaping-stays-at-call-sites guidance.

### 2. Choose role keys and write `rename-ledger-pro.md`

For each of the 28 methods, choose a flat camelCase role key per the convention (rule 1: would this name survive the literal being reworded?). **Keys must be globally unique across the entire merged `entries()` map** (rule 2, amended): confirm each appears nowhere else in `entries()` before finalizing. Many pro method names are already role-named (`insufficientPermissions`, `saveGlobalSectionButton`, `nameColumnHeader`) — where a name already satisfies rule 1, keep it and record the row as "No change needed"; where it echoes wording, rename it. Create `.context/praxis/specs/string-registry-and-php-floor/conventions/rename-ledger-pro.md`, mirroring the format of `rename-ledger-free.md` (read it for the row shape), and record every method as a row: old method name → new role key → group → one-line "why the name is role-not-wording (or why unchanged)". This ledger is the greppable completeness artefact for the rename (`enumerate-then-reconcile`).

### 3. Rewrite every call site to the getter form

`Strings::oldMethod()` → `Strings::get('newRoleKey')`; `\SEKPro\Strings::versionGuardNotice($required)` → `\SEKPro\Strings::get('versionGuardNotice', $required)`. Locate call sites by reading the live consumer files; the escaping context is unchanged (`esc_html(Strings::get('sectionUsageLabel'))`, `esc_attr(Strings::get('saveGlobalSectionButton'))`, `wp_die(esc_html(Strings::get('insufficientPermissions')))`). The call-site inventory (46 old-form sites across 5 files — verify each live, counts are advisory):

- `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` — ~30 sites (the heaviest; menu-registration args, page `<h1>`/`<p>` render, list-table headers, edit-page title ternary at ~`:382-383`, submit button).
- `site/web/app/plugins/section-editor-kit-pro/includes/DocsHelpTabs.php` — ~6 sites (tab titles + orienting copy). Note this file already uses `\SEK\DocsLinks::get(...)` from Phase 3 — leave those DocsLinks calls untouched; only rewrite the `Strings::` calls.
- `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — ~2 sites (`sectionEditorKitProLabel`, `globalSectionsDisabledNotice` in the global.yaml guard notice).
- `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` — 1 site at ~`:95`, the `\SEKPro\Strings::versionGuardNotice($required)` call. **This is the load-bearing trap**: it fires inside the version-compat deactivation guard, a path that surfaces only when the free plugin is missing or too old — an easy-to-miss caller. Rewrite it to `\SEKPro\Strings::get('versionGuardNotice', $required)` and confirm the fully-qualified form resolves.
- `site/web/app/plugins/section-editor-kit-pro/tests/DocsHelpTabsTest.php` — ~7 sites (name-coupled references, incl. an extraction-safety block that invokes several methods bare at ~`:349-354`).

### 4. Update the pro tests

Update name-coupled `Strings::oldMethod()` references in `tests/DocsHelpTabsTest.php` (and any other pro test the sweep surfaces — do NOT trust this file list as the completeness boundary; the sweep is authoritative, per the srf-4-3 carry-forward that `AdminPagesTest.php` was surfaced only by the sweep) to the getter form. Literal-text render assertions (`assertSame('Documentation', $tab['title'])`-style, or the value the getter returns) that assert the rendered output string survive untouched in wording — but a `Strings::docsHelpTabTitle()` inside such an assertion becomes `Strings::get('docsHelpTabTitle')`. Do not weaken any existing assertion.

## Completeness sweep — the acceptance contract (enumerate-then-reconcile + sweep-table-in-handoff)

Because this single task migrates the whole pro class, your completeness claim is **aggregate zero across the pro tree**:

```bash
cd /data/projects/wp-component-editor/ && rg -nP 'Strings::(?!get\b)\w+\(' site/web/app/plugins/section-editor-kit-pro/ -g '*.php'
```

Before your task this returns the full old-form inventory (~46 sites). After your task it must return **zero** (exit 1). Reconcile by enumerating your 28 removed method names and confirming each returns zero `Strings::<oldName>(` callers. Put a **sweep table in your handoff** (`sweep-table-in-handoff`): one row per migrated method — old name | new key | call sites rewritten (file count) | `Strings::<oldName>(` post-sweep count (must be 0). Also run a global-uniqueness check on the reshaped pro class: `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" site/web/app/plugins/section-editor-kit-pro/includes/Strings.php | sort | uniq -d` must return nothing, and the distinct-key count must equal your 28 ledger rows. Pair with a positive confirmation the getter form landed: `rg -n "Strings::get\(" site/web/app/plugins/section-editor-kit-pro/ -g '*.php'`.

Note the free tree still contains `SEK\Strings::get(...)` calls (correct — Phase 4 left them); scope your zero-claim sweep to the pro tree so free getter calls do not confuse it. There must be no surviving `SEKPro\Strings::<oldName>(` anywhere (pro tree is the only place pro `Strings` is called).

## Boundaries

- Migrate the pro `SEKPro\Strings` class ONLY. Do NOT touch the free `SEK\Strings` class, `DocsLinks.php`, the `ArrayRegistry` trait, or any free source — you mirror the free shape, you do not edit it. The **free `.pot` must stay byte-identical** (you touch no free source); only the pro `.pot` re-locates.
- Do NOT memoize `entries()` or the group methods — return the arrays fresh each call (the trait's contract). No `static $x` cache.
- Keep every gettext literal inside its `__()`/`sprintf(__())` call — never the forbidden bare-literal-wrapped-in-a-loop pattern. Every `%s` placeholder stays inside the literal.
- **Do NOT do i18n polish.** This is a pure container reshape that preserves the msgid set verbatim. Do NOT add `/* translators: */` comments, reorder placeholders (`%s` → `%1$s`), or otherwise change any literal's bytes — those changes alter the extracted `.pot` and are out of scope. The srf-2-2 make-pot audit flagged one pro missing-translators-comment warning; it is a legitimately-open coordination note owned by a later i18n-polish task, not this reshape. Re-carry it, do not resolve it.
- Do not add features, helpers, or abstractions beyond the conversion.

## Validation gates (test-failures-never-out-of-scope)

`make test` (both suites — the pro suite runs via `WP_TESTS_LOAD_SEK_PRO=1`) and the `.pot` msgid-set-integrity check (pro set unchanged + free byte-identical) are hard gates. A red gate fails the task even if it looks pre-existing or "baseline" — green is green, red is red, no yellow. Do not pass a task with a red gate; fix it in scope or escalate as a blocker.

## Verification before you hand off

- The pro `Strings.php` `use`s `SEK\Core\Support\ArrayRegistry`, has group array methods + an `entries()` `array_merge` in banner order, all 28 methods are gone, no method survives, and nothing memoizes. Its shape mirrors the free canonical class (trait-use form, group-method + docblock style, constant/closure storage).
- The `versionGuardNotice` closure keeps its `sprintf(__('…%s…'))` inline; the other 27 entries are plain constant strings.
- `rename-ledger-pro.md` exists with a row per migrated method (28 rows); every new key satisfies the convention and is globally unique (`uniq -d` empty; distinct-key count == 28).
- Pro-tree sweep `rg -nP 'Strings::(?!get\b)\w+\(' site/web/app/plugins/section-editor-kit-pro/ -g '*.php'` returns zero (exit 1); the `section-editor-kit-pro.php:~95` `versionGuardNotice` deactivation-guard caller is rewritten and resolves.
- `.pot` integrity holds. If the Docker stack is up, regenerate from your converted working tree (do NOT `git stash` first) and assert the pro msgid set is unchanged (location-/order-insensitive) while the free `.pot` is byte-identical:
  ```bash
  cd /data/projects/wp-component-editor/ && make make-pot >/tmp/srf-5-1-makepot.log 2>&1; echo "exit=$?"
  # pro: msgid SET must match the committed baseline (locations + order will differ — expected):
  cd /data/projects/wp-component-editor/ && diff <(git show HEAD:site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot | sort); echo "pro-set-diff-exit=$?"
  # free: untouched by this phase → its .pot MUST stay byte-identical:
  cd /data/projects/wp-component-editor/ && git diff --stat -- 'site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot'
  ```
  Pass signal: an empty pro set-diff (`pro-set-diff-exit=0`) AND an empty free `git diff`. **Leave the regenerated pro `.pot` in the working tree — it is committed with this task (refreshed locations); do NOT `git checkout` it.** A non-empty pro set-diff means a literal was mangled, dropped, added, or unwrapped — inspect and fix the offending entry (never restore the `.pot` to hide a set change). If `make make-pot` is sandbox-denied or the stack is down, fall back to the static literal-preservation proof against `git diff -- .../section-editor-kit-pro/includes/Strings.php` (every removed `__('literal', …)` has a matching added array/closure entry with the identical literal; no `__(`/`sprintf(__(` net added or removed) and state the deferral in your handoff.
- `make test` is green with both suites run.

## Output

After completing the conversion, write your result using the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`. Record: every file changed; the per-method **sweep table** (28 rows: old name | new key | callers rewritten | post-sweep count 0); the `rename-ledger-pro.md` path and row count; the `.pot` msgid-set-integrity outcome (pro set-diff empty + free byte-identical, or the deferred static proof) and that you committed the relocated pro `.pot`; a short **cross-source parity note** confirming the pro shape mirrors the free canonical class (trait-use, `entries()`/group-method structure, constant/closure storage, key convention); and confirmation the srf-2-2 pro make-pot warning is re-carried (not resolved). Under "Lessons applied", enumerate each prescribed lesson by id verbatim — `cross-source-schema-parity`, `refactors-replace`, `handoff-runtime-read` — with the concrete edits that fired each. In your process reflection, populate the `predecessor_reads:` field with the free `Strings.php` + the srf-4-x handoff ids you read.

After the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
