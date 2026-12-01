# String & Value-Registry Management + PHP 8.2 Floor — Research Findings

Research conducted 2026-09-22, prompted by unease with the `Strings.php` static-method-per-string pattern (and the `DocsLinks.php` registry that copies its shape) surfaced during the `in-plugin-docs` spec's Phase 5 (`ipd-5-1` added an 11-link hub through `DocsLinks` + a 17-method `Strings` block). Five targeted research agents ran (three web-research passes on WordPress i18n conventions, centralized-string shape, and modern PHP value registries; plus a live WordPress.org PHP-distribution pass); local code was re-grounded directly. This artefact records the findings and the decisions taken, to seed a future spec. **These changes are out of scope for `in-plugin-docs`** (a PHP-only, dist-frozen, docs-orientation spec); they are architecture/compatibility changes and belong in their own spec.

## Driving context

The plugin centralizes user-facing strings in a `Strings` class (~779 lines free, ~228 lines pro) with **one static method per string**, each body `return __('literal', 'section-editor-kit')`. `DocsLinks` (~135 lines, ~14 methods) mirrors that exact shape for **non-translatable** docs-site path slugs. The instinct that triggered this research: putting each string behind a method whose *name describes its content* couples the identifier to the wording, so a copy change tempts a method rename that ripples to every call site — whereas the React app's `src/strings/*.ts` uses a plain key→value object map where the key is a stable role-based identifier and the value changes freely. The question was whether this instinct is sound and what the ecosystem actually does.

## Current-state inventory (verified 2026-09-22 against live source)

- **`Strings.php`** — `site/web/app/plugins/section-editor-kit/includes/Strings.php` (779 lines) + `section-editor-kit-pro/includes/Strings.php` (228 lines). One `public static function xxx(): string` per string, `__()` inline. Docblock rationale: `.pot` extraction parses literals not variables, so the literal + text-domain must sit inline in a real gettext call; methods (not constants) also defer the `__()` call to invocation time so the text domain is loaded.
- **`DocsLinks.php`** — `section-editor-kit/includes/DocsLinks.php` (135 lines, ~14 methods). Plain string-literal returns, **no i18n**. One parameterized method: `fieldTypeAnchor(string $type)` (concatenates `#{$type}` onto the catalogue path). Docblock explicitly states it "mirrors the Strings.php static-method convention."
- **PHP version declarations are inconsistent:**
  - `composer.json` pins `"php": ">=8.2"` in all three packages (`packages/sek-core/composer.json:7`, `section-editor-kit/composer.json:18`, `section-editor-kit-pro/composer.json:9`) — but composer constraints gate **Composer installs only**, not the normal WP zip/admin install.
  - **Neither of our plugins declares a `Requires PHP` header** (only the bundled third-party Yoast + CF7 do, both at 7.4). So the effective runtime install gate today is **nothing**.
  - Language features actually used top out at **PHP 8.0**: constructor promotion (3×), `match` (1×), union return types (`array\|bool`, `int\|string`, `int\|float`). No 8.1+ feature is used yet. **A site on PHP 7.4 can currently activate the plugin and fatal on our 8.0 syntax — a latent bug independent of any refactor.**

## 1. i18n string management (the `Strings.php` question)

**The extraction rationale is real but over-applied.** WordPress orthodoxy is to call `__()`/`esc_html__()` **inline at the point of use** with a string literal; the Plugin Handbook explicitly warns against passing a variable/constant as the text or domain. `.pot` extraction (`wp i18n make-pot` / xgettext) works by *static analysis* and genuinely cannot resolve a variable or constant back to its string — the literal must appear directly inside the gettext call. So the docblock's core claim holds and is not a misunderstanding.

**But the constraint does not force method-per-string.** It only requires each `__()` to carry its own literal argument. WordPress's own officially-documented centralization shape is a flat associative array of `'key' => __('literal', 'domain')` pairs (the `wp_localize_script()` example). That is extraction-safe with a fraction of the boilerplate. The single legitimate advantage the method shape has over a big array *constant* is **lazy evaluation**: a method defers `__()` to call time, so the text domain is guaranteed loaded, whereas an array literal built at file-load time could run before `load_plugin_textdomain()` and return untranslated text. However, a single dispatch method (`match($key)` with one literal per arm) or a method that *returns* an array (built at call time) gets the same laziness without hundreds of stubs. The current design solved a real problem with the heaviest available tool.

**Big plugins inline; method-per-string is not seen in the wild** (WooCommerce, Yoast, EDD, Gravity Forms all inline `__()` at call sites). It is neither endorsed nor condemned in WP guidance — simply absent, which is itself a signal it is not the community norm. 779 lines of one-method-per-string additionally matches the textbook "Large Class" structural smell; the localization literature's scale fix is grouping/namespacing by feature domain, not more accessors.

**The identifier↔content coupling instinct is a named, documented pitfall — but its cause was mislocated.** i18n guidance (Locize, Lokalise, Transifex, i18next) is unanimous: name keys by **role/meaning, never by content**, precisely so a wording change does not force an identifier rename. The instinct is textbook-correct. The crucial nuance: the coupling is caused by **content-derived naming**, not by the method container. `Strings::insufficientPermissionsToPerformAction()` is content-named and therefore has the exact coupling problem a content-named map key would have; a role-named method `Strings::permissionDenied()` is just as decoupled as a role-named key. The React `fieldsStrings` feels better largely because its keys (`clearSelectionAria`, `fieldFailedToRender`) are role-named, not because it is an object. **So method-vs-map is a secondary axis; the primary, near-free fix for the coupling worry is a naming convention (role, not content), orthogonal to the container.**

**Steelman for keeping methods:** native IDE rename/find-references works on methods with zero type machinery, whereas a PHP array key typo fails silently at runtime (no compile-time key check); each string gets a natural home for parameters/docblocks/logic; and an interface/trait could enforce a method contract an array cannot. None of this, however, requires content-derived names or one god-class — grouped consts/enums or per-domain classes deliver the same type-safety with far less boilerplate.

## 2. `DocsLinks.php` non-translatable registry → backed enum (DECIDED)

There is **no i18n/extraction constraint here at all** (these are link slugs, never translated), so the method-per-value shape is pure overhead — it exists only to mirror `Strings`, and that consistency buys nothing because the reason `Strings` uses methods (extraction + laziness) does not apply. The idiomatic modern-PHP answer for a small fixed set of named string constants with one source of truth, type-safety, and autocomplete is a **backed string enum** (PHP 8.1+; the plugin already targets 8.2). The one parameterized entry (`fieldTypeAnchor`) is handled by a static method on the enum:

```php
enum DocsSlug: string
{
    case FieldTypes         = 'defining-sections/field-types';
    case LivePreview        = 'editing/live-preview';
    case FieldTypeCatalogue = 'reference/field-types-catalogue';
    // ... remaining ~11 pure-constant cases

    /** Anchor into the field-type catalogue page for one field type. */
    public static function fieldTypeAnchor(string $type): string
    {
        return self::FieldTypeCatalogue->value . '/#' . $type;
    }
}
```

Type-safe (`DocsSlug` param instead of bare `string`), autocompletes over a fixed set, single-place rename, and an invalid case fails to compile (vs. an array key silently returning `null`). Call sites move from `DocsLinks::fieldTypes()` to `DocsSlug::FieldTypes->value` (or a thin 1:1 facade if `->value` at every call site is judged too noisy — but that reintroduces the boilerplate being removed). **Decision: convert `DocsLinks` to a backed enum.**

## 3. PHP version floor (DECIDED: 8.2)

**Live WordPress.org distribution (fetched 2026-09-22 via `api.wordpress.org/stats/php/1.1/`, the endpoint behind the public stats chart):**

| Floor | % of reporting sites **excluded** | Notes |
|-------|-----------------------------------|-------|
| 7.4 | ~6% | matches Yoast / CF7 |
| 8.0 | ~23% | |
| 8.1 | ~27% | enables enums; **EOL since 2025-12-31** |
| **8.2** | **~38%** | matches composer pin; security-only, EOL 2026-12-31 |
| 8.3 | ~61% | untenable for reach |

The gap between an 8.1 and 8.2 floor is exactly the 8.1 bucket (~11pp). **PHP EOL timeline:** 8.1 EOL (Dec 2025); 8.2 security-only (EOL Dec 2026); 8.3 security (EOL Dec 2027); 8.4 active (EOL Dec 2028). WordPress core recommends 8.3+. No major plugin has shipped an 8.2 floor yet — Yoast/CF7 sit at 7.4; WooCommerce only *proposed* raising to 8.1 for Jan 2027.

**Three caveats that shrink the raw ~38%:** (a) the stats skew old — self-reported, dominated by neglected/hobby sites; a commercial WooCommerce-store sample (Metorik 2026) skews far newer, and SEK is a **paid, developer-facing** tool whose addressable audience is better-hosted; (b) exclusion is **graceful** — a declared `Requires PHP` makes WordPress *block activation* with a clean admin notice via `validate_plugin_requirements()`, not a fatal white-screen; (c) 8.1 is already EOL, undercutting any security rationale for choosing it over 8.2.

**Decision: declare `Requires PHP: 8.2`.** Rationale: it makes the plugin header honest with the composer pin already committed; enums only *need* 8.1, but 8.1 is EOL and declaring a floor at an unsupported runtime is a poor look (especially just after `rest-security-hardening`); 8.2 costs only ~11pp more exclusion than 8.1, and those are sites on an EOL runtime; the block is graceful. This is forward-leaning relative to the ecosystem — acceptable for a niche pro tool, taken consciously.

## Decisions & recommended spec scope

Three separable changes, cheapest/highest-confidence first:

1. **Declare `Requires PHP: 8.2`** (+ `Requires at least` WP version if not present) in both plugin main-file headers **and** `readme.txt` for both free and pro. **Must-do regardless of the rest** — closes the latent "7.4 site activates → fatal" gap. High confidence.
2. **Convert `DocsLinks` → backed string enum** (`DocsSlug`), with `fieldTypeAnchor` as a static method; update all call sites; keep the free/pro consumers working; run both PHPUnit suites. Self-contained, no i18n risk, strictly better. High confidence. This is the artefact that triggered the review, so it is the natural centrepiece.
3. **Adopt role-based naming as a convention** (rename identifiers by meaning, not content) — nearly free, orthogonal to container shape, and the actual fix for the coupling worry. Apply opportunistically.

**Deferred / open (needs a decision at create-spec):**
- **`Strings.php` reshape.** The biggest, churniest change, and the honest payoff is "less boilerplate," not "was broken." The extraction + lazy-evaluation constraints make a naive "one big array constant" conversion *incorrect* (textdomain-timing bug). Viable shapes if pursued: per-domain sub-classes (`Strings\Admin`, `Strings\Fields`), or methods that *return* grouped `'key' => __()` arrays (built at call time, preserving laziness), combined with role-based key naming. Recommendation: **defer** — do not rewrite a shipped, tested, translation-correct class reflexively; decide during create-spec whether the maintenance win justifies the churn, and if so scope it as its own phase with a byte-identical-output guard (the existing `StringsTest`/render regressions as the proof).

## Open questions for create-spec

1. Is the `Strings.php` reshape (deferred item) in scope for this future spec, or a separate later one? If in scope, which shape (per-domain classes vs. array-returning methods) and does it require preserving byte-identical output as a hard gate?
2. For `DocsLinks` → enum: bare `DocsSlug::X->value` at call sites, or a thin facade for ergonomics (accepting some boilerplate back)?
3. Does raising the declared floor to 8.2 warrant also adopting *other* 8.1/8.2 features already available (e.g. `readonly`, first-class callables) opportunistically, or keep the spec narrowly scoped to strings/registry + the header?
4. Pro plugin's `SEK requires at least` / version-gate interaction with a new `Requires PHP` bump — confirm no double-gate surprises.

## Sources (external research)

- WP Plugin Handbook — Internationalization (inline `__()`, no variables): https://developer.wordpress.org/plugins/internationalization/how-to-internationalize-your-plugin/
- WP-CLI i18n make-pot (static-analysis extraction): https://developer.wordpress.org/cli/commands/i18n/make-pot/ ; constraint discussion: https://github.com/wp-cli/i18n-command/issues/251
- Gutenberg ESLint `i18n-no-variables` rule: https://github.com/WordPress/gutenberg (packages/eslint-plugin i18n rule docs)
- `wp_localize_script()` array-of-`__()` centralization example: https://developer.wordpress.org/reference/functions/wp_localize_script/
- i18n key-naming (role not content): https://www.locize.com/blog/guide-to-i18n-key-naming ; https://lokalise.com/blog/translation-keys-naming-and-organizing/ ; https://www.transifex.com/blog/2015/naming-string-identifiers-best-practice ; https://www.i18next.com/principles/best-practices
- "Large Class" code smell: https://www.arhohuttunen.com/large-class/
- PHP backed enums: https://www.php.net/manual/en/language.enumerations.backed.php ; methods: https://www.php.net/manual/en/language.enumerations.methods.php ; https://stitcher.io/blog/php-enums
- PHP supported versions / EOL: https://www.php.net/supported-versions.php
- Live WP PHP distribution: https://api.wordpress.org/stats/php/1.1/ (behind https://wordpress.org/about/stats/)
- WP requirements (recommends 8.3+): https://wordpress.org/about/requirements/
- `Requires PHP` header gating: https://developer.wordpress.org/plugins/plugin-basics/header-requirements/ ; https://developer.wordpress.org/reference/functions/validate_plugin_requirements/
- WooCommerce PHP 8.1 proposal (Sept 2026): https://developer.woocommerce.com/2026/09/08/from-php-7-4-to-8-1/
- Metorik WooCommerce store PHP sample (2026 cross-check): https://metorik.com/blog/woocommerce-php-version-statistics
