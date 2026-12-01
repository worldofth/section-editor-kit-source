# Task Creation Result — bsh-2-1

## Task overview

`bsh-2-1` is the single implementation task of Phase 2 (Free-plugin config-load surfacing). It closes
audit finding H3: `ConfigFileManager` swallows `ParseException` silently at three sites (the
constructor's `.wce.yml` parse, `listSections()`, and `listPostTypes()`), where the sibling
`ConfigLoader` already surfaces the identical exception for the identical operation via a
`basename`-scoped, `esc_html`'d admin notice. The deliverable mirrors `ConfigLoader::addAdminNotice`
into `ConfigFileManager` (a new `private` method, since the reference is `private` and not
cross-class-reusable) and surfaces all three swallows, replacing the silent `return`/`continue` with a
registered notice followed by the unchanged graceful-degradation return. Free PHPUnit regression
coverage lands in `ConfigFileManagerTest`. The change is additive observability with no return-shape or
behaviour change beyond making a previously-silent failure visible to the operator.

## Template catalogue patterns referenced

The generator adapts `templates/generator/general.md` — the plan selected it because H3 is a single
finding, an additive PHP change across three call sites of one pattern, and is neither React, praxis
infrastructure, nor a removal/refactor. The prompt is authored self-contained (annotated runtime-read
list, empty `context` array) rather than via static context files, matching the pattern bsh-1-1
established in Phase 1.

The evaluator and documentation prompts are cloned structurally from bsh-1-1's PHP-only adaptations
(themselves adapted from `templates/evaluator/prompt.md` and `templates/documentation/standard.md`),
because Phase 2 shares Phase 1's PHP-only, full-suite-evaluation shape. The documentation prompt uses
the **standard** variant (not the deviation variant bsh-1-1 used) because H3 is a well-specified mirror
of a named sibling with no pre-flagged deviation branch — contrast bsh-1-1's XOR-at-args expression,
which the plan flagged as a likely in-scope deviation.

The key evaluator adaptation versus bsh-1-1 is the suite retargeting: H3's regression tests land in the
**free** suite, so the named-test-discovery `--testdox`/`--list-tests` step targets the free container
(`wce_free_php_cli`) and `ConfigFileManagerTest`, and the `premium-suite-default-test` enforcement is
framed in its inverse sense — `make test` must run both suites so the free suite (where H3 lands) is
never silently skipped.

## Validations rationale

The validations array is `[php-test]`. The task touches PHP only (`ConfigFileManager.php` plus
`ConfigFileManagerTest.php`); there is no TypeScript, so type-check / lint / `npm run test` / build are
not applicable, and there is no user-facing UI flow to road-test, so `browser` is not applicable. The
`php-test` command (`make test`) was confirmed present in `config/commands.json`. The evaluator marks
the inapplicable checks `not-applicable` rather than running them.

## Prompt design choices

The generator prompt is optimised for fidelity to the in-repo reference. It points the generator at
both `ConfigLoader::addAdminNotice` (the mirror target) and the canonical admin-notice test pattern
(`ConfigLoaderTest::test_malformed_section_yaml_triggers_admin_notice`, which uses
`has_action('admin_notices')` against the malformed-YAML fixture `"key: value\n  bad indent:
broken\n\ttab: mixed"`). It re-states the load-bearing gotchas from the plan: re-locate each site by
identifier not line number (`handoff-runtime-read`); the `add_action('admin_notices')` registration can
only be asserted via `has_action`/`do_action`+output-capture in a unit test, not a real admin render;
and the malformed fixtures must be written into the test's already-isolated throwaway theme dir
(`fixture-isolation-for-round-trip-tests`), never a committed config. It carries the over-surfacing
guardrail explicitly: notices are `basename`-scoped and `esc_html`'d, never the absolute path.

No static context files were created — the prompt is self-contained with a runtime-read list, avoiding
duplication of source the generator must read live anyway (the line numbers in any static copy would go
stale exactly as `handoff-runtime-read` warns).

## Concerns and risks

Scope is tightly bounded (one small free PHP file plus its test file), and the fix has a named sibling
reference, so the risk profile is low — below the spec's per-task deviation budget. The one genuine
risk the plan flags is the admin-notice-registration testing mechanics: `add_action('admin_notices')`
does not fire in a unit context, so a naive test asserting rendered output would fail spuriously. This
is mitigated by pointing the generator at the existing `has_action` pattern that already works in the
free suite. A secondary watch-item is `has_action('admin_notices')` count accumulation across tests
within `WP_UnitTestCase`; the prompt notes a per-test before/after delta as the precise alternative to
an absolute-count assertion, though the existing reference test's `> 0` check is adequate for a
per-site "a notice fired" assertion.
