# Scope — ftc-8-2

This file enumerates the EXACT set of premium-tier field types this task adds to the premium-tier kitchen-sink fixture and the EXACT set this task does NOT touch. The list is drawn from ftc-1-1's coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md` filtered for `tier=premium` + `kitchen-sink: ❌` and reconciled against ftc-7.5-1's tier reclassification (the 8 still-premium types plus global-section + shortcode = 10 premium YAMLs total).

## In scope (10 field types)

Add one entry per type to `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`'s `fields:` array, and extend the corresponding Chain 1 + Chain 4 assertions in `tests/e2e/premium/kitchen-sink.spec.ts`:

1. `post-object` — relational (single post selector). Needs a deterministic post in the test environment.
2. `taxonomy` — relational (single term selector). Needs a deterministic term in the test environment.
3. `user` — relational (single user selector). Needs a deterministic user in the test environment.
4. `menu` — relational (single nav-menu selector). Needs a deterministic nav menu in the test environment.
5. `address` — compound (street/city/state/zip/country). No fixture instance required.
6. `map` — compound (lat/lng/zoom + address). No fixture instance required.
7. `location` — compound (lat/lng + place name). No fixture instance required.
8. `oembed` — compound (URL + embed metadata). No fixture instance required.
9. `global-section` — relational by UUID (selects a global section by its handle/UUID). Needs a pre-existing global section in the test environment (created via REST POST `/wp-json/wpce/v1/global-sections` in test setup; the pro plugin's `GlobalSectionsRepository` owns the storage).
10. `shortcode` — relational by shortcode tag (selects a registered shortcode). Needs a deterministic shortcode registered via `add_shortcode()` in the mu-plugin.

## Existing kitchen-sink-premium.yaml content (do not duplicate)

Three field types are already in `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`:

1. `text` (handle: `heading`)
2. `textarea` (handle: `body_text`)
3. `link` (handle: `cta_link`) — premium tier compound field; already covered by Chain 4's `cta_link: { url, label, target }` assertion shape.

Preserve these three entries verbatim — they are referenced by Chain 1.1 / Chain 4 / Chain 4.3 / Chain 4.4 / Chain 6 of the existing premium spec.

## Free-tier types (out of scope for this task — handled by ftc-8-1)

DO NOT add these to `kitchen-sink-premium.yaml`. They are reserved for `kitchen-sink-free.yaml` in the sibling task `ftc-8-1`:

- All 26-27 free-tier types enumerated in `tasks/ftc-8-1/generator/scope.md` (email, number, url, password, select, radio, checkbox, switch, button-group, hidden, color, calendar, datetime, date-range, time, range, image, file, gallery, wysiwyg, children, repeater, tabs, sections, block-padding, link, icon — `link` is already present in kitchen-sink-premium.yaml as `cta_link`).

## Intentional absences (also out of scope)

Same as ftc-8-1: `auto-uuid`, `migration-path`, `section-picker`, `tab` (control-plane internal). None of these have premium-tier classification; they are listed here for cross-task clarity.

## Reachability claim — verify before authoring

Per `regression-net-chain-pair-and-reachability` (weight 4): before authoring a Chain 1 Layer-2 / Chain 4 Layer-3 assertion against a new field type, verify the data flow end-to-end. Four checks per field (one more than ftc-8-1, because premium relational fields require fixture instances):

1. **React component exists**: `rg "'<type-handle>'" src/components/FieldRenderer.tsx` returns at least one hit.
2. **YAML file exists in pro directory**: `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/<type-handle>.yaml` does not error.
3. **Blade data-dump surfaces value**: `kitchen-sink-premium.blade.php` includes `_test-data-dump.blade.php` and emits every top-level key (verify against the live Blade template; the existing `cta_link` round-trip is the canonical exemplar).
4. **Fixture instance queryable** (relational + global-section + shortcode only): the deterministic post / term / user / menu / global-section / shortcode is queryable in the premium Docker site at test time. For relational fields: the mu-plugin extension registers the instance. For global-section: the test setup POSTs to `/wp-json/wpce/v1/global-sections` and captures the UUID. For shortcode: the mu-plugin's `add_shortcode()` call registers the tag.

A single reachability gap doesn't fail the task — it changes the assertion shape. The discipline is "don't author dead assertions; explicitly annotate gaps."

## Cross-task consistency

This task is sibling to ftc-8-1 (free-tier kitchen-sink). The two tasks should produce **structurally consistent** Chain extensions:

- If ftc-8-1's generator chose Chain 1.0 (read-only fixture-coverage check), this task should also choose Chain 1.0 for the premium spec.
- If ftc-8-1's generator chose Chain 1.2 (UI-driver round-trip), this task should also choose Chain 1.2.
- If ftc-8-1's generator triggered the 60s chain-split heuristic and split Chain 4, this task should evaluate the same threshold for the premium Chain 4 and document its decision.

Diverging from ftc-8-1's choice is permitted but requires a recorded justification in the generator-result handoff. The reviewer will check cross-task consistency at phase review (ftc-8-review).
