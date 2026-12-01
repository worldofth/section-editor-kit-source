# Generator: srf-3-1 — Convert DocsLinks to array + trait; update call sites, docblocks, test

You are a generator implementing a refactor. You convert the `SEK\DocsLinks` registry from one-`public static function`-per-value into a single keyed array retrieved through the shared `ArrayRegistry` strict getter built in srf-2-1, then rewrite every consumer to the getter form. This is a refactor: the old method-per-value shape goes away entirely — you do not preserve both paths. Working directory: `/data/projects/wp-component-editor/`.

## Why this task exists

The spec reshapes two string registries (`DocsLinks`, then `Strings` free + pro) from methods-as-containers into keyed arrays behind one strict getter. `DocsLinks` is the smallest, non-i18n registry (15 path slugs, no `__()`), so it goes first as the **pattern-setter**: the array + `entries()` + trait + getter-call-site shape you land here is the exact shape Phases 4–5 apply at scale to the 136-string `Strings` classes. Get the shape clean and unambiguous — a later author will mirror it.

Two properties make this the safe first reshape, and both are load-bearing acceptance criteria:

- **DocsLinks keeps its existing keys.** The 15 method names become the 15 array keys verbatim (`sekYml`, `configEditor`, `fieldTypeAnchor`, …). There is no role-based renaming here — the string-key naming convention (authored in srf-2-3) explicitly scopes `DocsLinks` OUT (it governs only the `Strings` registry in Phases 4–5). So there is no rename ledger for this task and no key-naming judgement to make. A container swap, not a semantic rename.
- **DocsLinks is non-i18n.** Its values are bare URL-path slugs, never wrapped in a gettext call. The committed `.pot` baselines (from srf-2-2) must therefore stay **byte-identical** after your change. If a `.pot` diff appears, you accidentally wrapped a slug in a translation call — a defect, not an expected outcome.

## Predecessor output — read live before you plan

srf-2-1 shipped the shared trait exactly as planned (its handoff records deviations as "None"). Its current public surface, which you consume:

- File: `packages/sek-core/src/Support/ArrayRegistry.php` — `trait ArrayRegistry` in `namespace SEK\Core\Support;`, `declare(strict_types=1)`.
- Abstract supplier you must implement: `abstract protected static function entries(): array;` — returns `array<string, string|\Closure>`, **built at call time** (return it from the method body; never a `const` or a cached static default).
- Concrete getter it provides: `public static function get(string $key, mixed ...$args): string`. It resolves a constant entry verbatim, invokes a `\Closure` entry as `$value(...$args)`, and is loud on an unknown key (throws `\OutOfBoundsException` under `WP_DEBUG`, else `error_log` + returns the key as a visible sentinel). You do not reimplement any of this — you `use` the trait and supply `entries()`.

srf-2-3's naming-convention doc does **not** apply here (DocsLinks keeps its keys). srf-2-2's `.pot` baselines at `site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` and `site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot` are the byte-identical guard.

Read the current state of these files before making changes — do not assume original contents or trust the line numbers in this prompt (they are advisory; locate by structural marker):

- `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` — the registry to convert. Read the whole file: 15 `public static function` methods (14 return a constant slug string; `fieldTypeAnchor(string $type)` computes `'reference/field-types-catalogue/#' . $type`) plus the class-level docblock (which currently says "Mirrors the Strings.php static-method convention" — that sentence must be updated, the shape is no longer method-per-value).
- `packages/sek-core/src/Support/ArrayRegistry.php` — the trait you `use`; confirm the `get()`/`entries()` contract above against the live file.
- `site/web/app/plugins/section-editor-kit/includes/helpers.php` — the `sek_docs_url(string $path): string` consumer. Its contract is unchanged: it prepends `SEK_DOCS_BASE_URL`, strips a leading `/`, and filters. Your `DocsLinks::get('sekYml')` must return the identical bare slug the old `DocsLinks::sekYml()` returned, so `sek_docs_url()` output is unchanged.
- `site/web/app/plugins/section-editor-kit/tests/DocsLinksTest.php` — the value-guard test you rewrite (see below).

## What to build

### 1. Convert `DocsLinks.php` to the array + trait shape

In `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php`:

- Add `use SEK\Core\Support\ArrayRegistry;` (the class is in `namespace SEK;`; the trait is reached via `use`, fully-qualified, not a namespace-relative reference).
- Implement `protected static function entries(): array` returning all 15 keys, built at call time. Fourteen are constant slug strings; `fieldTypeAnchor` is the **one computed entry** and must be a `\Closure`, not a string:

  ```php
  protected static function entries(): array
  {
      return [
          'sekYml'      => 'defining-sections/sek-yml',
          // … the other 13 constant slugs, keys and values byte-identical to the current methods …
          'fieldTypeAnchor' => fn (string $type): string => 'reference/field-types-catalogue/#' . $type,
      ];
  }
  ```

  Every key and every slug value must be **byte-identical** to what the corresponding method returns today (copy them from the live file, do not retype from memory). Preserve the source grouping as comments if it aids the next author (the current file groups by docs-site section — "Defining Sections", "Reference", "Editing", etc.); this is optional polish, not required.
- **Remove all 15 `public static function` methods.** This is a refactor — the old method-per-value shape is deleted, not kept alongside. Do not leave a single old method, a compatibility shim, or a commented-out method "for reference". If a slug has value, it lives in git history.
- Update the **class-level docblock**: it currently describes the method-per-value convention ("Mirrors the Strings.php static-method convention so a post-rewrite slug rename is a one-method edit"). Rewrite it to describe the array + strict-getter shape. Preserve the load-bearing content: the note that these are path strings only (callers build the URL via `sek_docs_url()`), and the "verify against the live Starlight sidebar / built catalogue before trusting a slug" provenance note (the `fieldTypeAnchor` docblock's schema-stable-anchor explanation should survive as an inline comment on the closure entry or in the class docblock — do not silently drop that verification guidance).

### 2. Rewrite every call site to the getter form

Every `DocsLinks::method()` becomes `DocsLinks::get('method')`, and `DocsLinks::fieldTypeAnchor('map')` becomes `DocsLinks::get('fieldTypeAnchor', 'map')`. The keys are unchanged — this is purely a call-form swap.

The verified call-site inventory (locate by structural marker; line numbers are the current snapshot and may shift as you edit):

Production, free plugin (`section-editor-kit/includes/`):
- `AdminPages.php` — 12 sites: `sekYml`, `configEditor`, `configAndYaml`, `fieldTypes`, `fieldTypesCatalogue`, `configuration`, `editingValues`, `historyAndClipboard`, `livePreview`, `lostValues`, `composingPages` (help-hub block, ~lines 296–310), plus a second `sekYml()` (~line 865).
- `DocsHelpTabs.php` — 9 sites: `configAndYaml`, `configuration`, `configEditor`, `fieldTypeAnchor('map')`, `editingValues`, `lostValues`, and three `historyAndClipboard` (~lines 63–151).
- `Settings.php` — 1 site: `fieldTypeAnchor('map')`.

Production, pro plugin (`section-editor-kit-pro/includes/`), fully-qualified `\SEK\DocsLinks::`:
- `DocsHelpTabs.php` — 4 sites: two `massMigration`, `globalSections`, `globalSectionsAuthoring`. Keep the leading-backslash FQN form: `\SEK\DocsLinks::get('massMigration')`.

Tests (free): `tests/DocsHelpTabsTest.php` (7), `tests/AdminPagesTest.php` (6), `tests/SettingsTest.php` (1). Tests (pro): `tests/DocsHelpTabsTest.php` (4). These are name-coupled references (`DocsLinks::method()` inside `sek_docs_url(...)` or asserted directly) — rewrite them to the getter form. The literal slug/URL text they assert is unchanged, so the assertions still pass on the same expected values.

### 3. Rewrite `DocsLinksTest.php`'s registry value assertions

In `site/web/app/plugins/section-editor-kit/tests/DocsLinksTest.php`, the 15 registry assertions (the `assertSame('literal', DocsLinks::method())` block, ~lines 39–109, including the one-arg `fieldTypeAnchor('map')` at ~line 109) become `DocsLinks::get('method')` / `DocsLinks::get('fieldTypeAnchor', 'map')`. The expected literal stays identical — you are changing the call form, not the expected value, so these keep pinning the byte-identical slugs and are your value-parity guard. Leave untouched: the three `sek_docs_url()` tests (~lines 13–32) and the `SEK_VERSION` constant test (~line 116) — neither references `DocsLinks::`.

### 4. The 11 docblock references inside `Strings.php` — they are in the sweep surface

`site/web/app/plugins/section-editor-kit/includes/Strings.php` carries 11 docblock comments of the form `/** Link label for DocsLinks::sekYml(). */` (~lines 714–774). These are **comments, not executable call sites** — but they contain the token `DocsLinks::sekYml(` and therefore **match the completeness sweep regex**. If you leave them, the sweep in Verification below stays at 11, not 0.

Rewrite each of the 11 to the getter form (`DocsLinks::get('sekYml')`) so the docblocks stay accurate to the new shape AND the sweep reaches zero. Do not delete the docblocks — update the reference within them. This is the one non-obvious way the completeness contract fails, so treat these 11 as first-class scope, not an afterthought.

## Completeness sweep — the acceptance contract (enumerate-then-reconcile)

The prescribed lesson `enumerate-then-reconcile-for-completeness-contracts` governs this task's completeness claim. A sample or a "looks done" read does not certify it — run the inventory-independent sweep and reconcile every survivor to a disposition. After your edits:

```bash
cd /data/projects/wp-component-editor/ && rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'
```

This must return **zero matches** (exit code 1) across the whole repo — free + pro, production + tests + the Strings.php docblocks. Before your changes it returns 70 matches (59 executable call sites + 11 Strings.php docblocks); after, it must be 0. Any survivor is either a missed call site or a missed docblock — reconcile it, do not hand-wave it. Put the before/after sweep counts and the final zero-result in your handoff so the completeness claim is auditable by structure, not by prose.

Pair it with a "the getter form is now present" confirmation — a spot `rg -n "DocsLinks::get\(" -g '*.php'` showing the rewritten sites — so the sweep proves both "no old form survives" and "the new form landed".

## Boundaries

- Touch only `DocsLinks.php`, its call sites (AdminPages, free + pro DocsHelpTabs, Settings), the Strings.php docblocks, and the four test files named above. Do **not** touch `Strings.php`'s actual string methods, the `Strings` class shape, or any other registry — those are Phases 4–5.
- Do **not** edit the `ArrayRegistry` trait (srf-2-1's deliverable) or the `.pot` files. The `.pot` files must remain byte-identical; you never hand-edit them.
- `fieldTypeAnchor` is the ONLY closure entry — the other 14 are constant strings. Do not turn a constant slug into a closure.
- Do not memoize `entries()` — return the array fresh each call (the trait's contract; the arrays are tiny).
- Do not add features, helpers, or abstractions beyond the conversion. Keep it a clean container swap.

## Verification before you hand off

- `DocsLinks.php` `use`s `SEK\Core\Support\ArrayRegistry`, implements `entries()` returning 15 keys (14 constant + `fieldTypeAnchor` closure) with byte-identical values, has **no** `public static function` registry methods left, and its class docblock describes the new shape.
- The completeness sweep `rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'` returns zero (exit 1).
- `.pot` byte-identity holds. If the Docker stack is up, regenerate against your converted working tree and diff (this is the objective non-i18n proof). Do NOT `git stash` first — you must regenerate from the converted code, not from HEAD, or the diff is meaningless and your deliverable is left stashed:
  ```bash
  cd /data/projects/wp-component-editor/ && make make-pot >/tmp/srf-3-1-makepot.log 2>&1; echo "exit=$?"
  cd /data/projects/wp-component-editor/ && git diff --stat -- '**/languages/*.pot'
  ```
  A clean (empty) `git diff` on both `.pot` files is the pass signal — the regenerated baselines are byte-identical, so no restore is needed. If a diff appears, you accidentally wrapped a slug in a gettext call (`git checkout -- '**/languages/*.pot'` to restore, then fix the wrap). If `make make-pot` is sandbox-denied or the stack is down, state in your handoff that the `.pot` diff is deferred to the evaluator, and reason it from first principles (you wrapped no slug in a gettext call — DocsLinks has no `__()`).
- The four test files reference `DocsLinks::get(...)` only; `DocsLinksTest.php`'s expected slug literals are unchanged.

## Output

After completing the conversion, write your result using the generator-result handoff format defined in `.context/praxis/templates/handoff/generator-result.md`. Record every file changed, the before→after completeness-sweep counts (70 → 0) with the final zero-result quoted, the `.pot` byte-identity outcome (verified or deferred with reasoning), and cite the srf-2-1 trait surface you consumed. Under "Lessons applied", enumerate both prescribed lessons by id verbatim — `refactors-replace` (the 15 old methods removed, not kept alongside; no shim, no dual path) and `enumerate-then-reconcile-for-completeness-contracts` (the inventory-independent sweep reaching zero, the 11 docblocks reconciled into the greppable surface, not just prose) — with the concrete edits that fired each.

After the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
