# String/Registry Reshape — Spec-Time Verification Evidence

Companion to `string-and-value-registry-management-research.md` and the spec at
`.context/praxis/specs/string-registry-and-php-floor/`. Records the five research
passes and two container smoke-tests run during create-spec (2026-09-22) that
turned the reshape's load-bearing assumptions from reasoning into proof.

## Smoke-test 1 — array-returning-function extraction (PASS)

Ran `wp i18n make-pot` (WP-CLI 2.12.0) inside the `sek_premium_php_cli` container
against a throwaway probe holding both the current method-per-string shape and the
proposed `function(): array { return ['key' => __('literal', 'section-editor-kit'), …]; }`
shape. All literals inside the array's `__()`/`esc_html__()` values extracted as
msgids exactly like the method shape. Negative controls confirmed the constraints:
a variable argument (`__($var, …)`) extracted nothing, and the trap pattern (bare
literals in an array wrapped in a later `foreach { __($label, …) }`) extracted
nothing. Text domain is load-bearing — a mismatched `--domain` extracted zero.

## Smoke-test 2 — `_n()` and `__()` inside closures stored as array values (PASS)

The one corner smoke-test 1 left open. A probe stored closures as array values —
including `fn(int $n) => sprintf(_n('%d item created.', '%d items created.', $n, DOMAIN), $n)`.
make-pot produced a correct plural entry (`msgid "%d item created."` +
`msgid_plural "%d items created."`), extracted `__()` and `esc_html__()` inside
closures, and correctly skipped a variable-arg trap. This confirms the uniform
"closures-in-array + variadic getter" shape is extraction-safe for the whole
136-string set including the parameterized/plural minority.

## Inventory (verified against live source)

108 free + 28 pro translatable strings; 15 `DocsLinks` entries. ~208 `Strings::`
call sites (~179 code, ~29 test), ~59 real `DocsLinks::` call sites plus 11 docblock
references inside `Strings.php`. Zero registry call sites in Blade; zero dynamic
dispatch. Non-constant methods: 17 free + 1 pro `sprintf(__())` parameterized, 2
free `_n()` plural. Files already banner-grouped by consuming class/surface,
mapping ~1:1 onto the planned per-domain grouping.

## Guard audit

No per-string value guard over `Strings` exists (must be built). `DocsLinksTest`
pins all 15 slug values by byte (method-name-coupled). `ConfigFileManagerTest`
pins the composed error-prefix literals. A few literal render assertions
(`Add New`, `Save Config`, `Create Configuration`, `Global Sections`) survive a
rename untouched. Silent-empty is a real hazard: 93 escaped-echo call sites. No
`.pot`/`languages/`/make-pot script in either plugin (only precedent is the Sage
theme). No `__callStatic`/dynamic dispatch. Pro plugin has no `phpunit.xml` of its
own — relies on the free harness.

## WP 6.7 JIT translation loading

The lazy-eval constraint is real and, since WP 6.7, enforced by a `_doing_it_wrong`
notice when a domain loads before `init`. A file-load-time array constant of `__()`
pairs trips it and returns untranslated text. Call-time array-returning functions
(and doubly-deferred closure bodies) are the correct fix. Recommended floor:
`Requires at least: 6.7` paired with `Requires PHP: 8.2`.

## PHP floor / double-gate

The new `Requires PHP: 8.2` header (enforced by WP core `validate_plugin_requirements()`
at activation, from WP 5.2+) and the pro plugin's runtime `version_compare` gate
against free `SEK_VERSION >= 1.1.0` (at `plugins_loaded` priority 10/20) are
orthogonal and cannot both fire. Side-findings: the free `Version: 1.0.0` header is
stale vs the `SEK_VERSION = '1.1.0'` constant (reconcile when adding readme.txt);
neither plugin has a `readme.txt` today; the pro `SEK requires at least` headers are
non-core/documentary.
